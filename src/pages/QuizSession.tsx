import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { quizService } from '../services/quizService';
import { Question, Category } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Trophy, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';

const QuizSession: React.FC = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30); 
  const [loading, setLoading] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const loadQuizData = async () => {
      if (!categoryId) return;
      try {
        const [qs, cats] = await Promise.all([
          quizService.getQuestionsByCategory(categoryId),
          quizService.getCategories()
        ]);
        
        const currentCat = cats.find(c => c.id === categoryId);
        if (!currentCat || qs.length === 0) {
          navigate('/');
          return;
        }

        setQuestions(qs);
        setCategory(currentCat);
        // If the category has a global duration, we might want to handle it differently, 
        // but for now let's stick to per-question timer or implement a global one if category.duration exists.
        // Let's use 30s as default or category.duration divided by question count if logically applicable.
        // But the user said "design duration", usually that means total time. 
        // Let's implement active total countdown if category.duration exists.
        if (currentCat.duration) {
          setTimeLeft(currentCat.duration);
        } else {
          setTimeLeft(30 * qs.length); // Default fallback
        }
        
        setLoading(false);
      } catch (err) {
        console.error(err);
        navigate('/');
      }
    };
    loadQuizData();
  }, [categoryId]);

  useEffect(() => {
    if (loading || isFinished) return;

    if (timeLeft === 0) {
      finishQuiz();
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, loading, isFinished]);

  const handleAnswer = (optionIndex: number) => {
    if (isAnswered) return;
    
    setSelectedOption(optionIndex);
    setIsAnswered(true);
    
    const currentQuestion = questions[currentIndex];
    if (optionIndex === currentQuestion.correctOptionIndex) {
      setScore(prev => prev + 10);
    }

    if (timerRef.current) clearInterval(timerRef.current);
  };

  const nextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setIsFinished(true);
    if (user && categoryId) {
      const finalResult = {
        userId: user.uid,
        categoryName: categoryId, // We use Category ID for now, maybe fetch name later
        score: score,
        totalQuestions: questions.length,
        timeTaken: 0, // Could track total time if needed
        completedAt: new Date(),
      };
      await quizService.saveQuizResult(finalResult);
      navigate('/result', { state: { score, total: questions.length, categoryId } });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <motion.div 
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-16 h-16 bg-emerald-600 rounded-2xl"
        />
        <p className="text-slate-500 font-medium animate-pulse">Preparing your challenge...</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto px-4 space-y-6">
      {/* Quiz Progress Header */}
      <div className="flex items-center justify-between bg-white px-8 py-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none mb-1">Current Points</p>
            <p className="text-2xl font-bold text-primary-600 tracking-tight">{score} XP</p>
          </div>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Question</span>
            <span className="text-sm font-bold text-slate-800">{currentIndex + 1} of {questions.length}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none mb-1">Time Remaining</p>
            <p className={`text-2xl font-bold tracking-tight ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-slate-900'}`}>
              {timeLeft}s
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar Container */}
      <div className="bg-white p-1 rounded-full border border-slate-200 shadow-sm">
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            className="h-full bg-primary-600"
          />
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          className="bg-white p-8 md:p-12 rounded-[2rem] border border-slate-200 shadow-xl space-y-8"
        >
          <div className="space-y-4">
            <span className="bg-primary-50 text-primary-600 text-[10px] font-black px-2 py-0.5 rounded-lg uppercase tracking-widest">Multiple Choice</span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
              {currentQuestion.questionText}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {currentQuestion.options.map((option, idx) => {
              const isCorrect = idx === currentQuestion.correctOptionIndex;
              const isSelected = idx === selectedOption;
              
              let style = "border-slate-100 hover:border-primary-200 hover:bg-slate-50";
              if (isAnswered) {
                if (isCorrect) style = "bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-200";
                else if (isSelected) style = "bg-red-50 border-red-100 text-red-700";
                else style = "opacity-40 border-slate-100";
              } else if (isSelected) {
                style = "border-primary-600 bg-primary-50 text-primary-900 ring-4 ring-primary-50";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={isAnswered}
                  className={`group relative flex items-center justify-between p-5 rounded-xl border-2 text-left font-bold transition-all ${style}`}
                >
                  <div className="flex items-center gap-4">
                    <span className={`w-8 h-8 flex items-center justify-center rounded-lg border-2 text-xs transition-colors ${
                      isCorrect && isAnswered ? 'bg-white text-primary-600 border-white' : 'border-slate-200 text-slate-400 group-hover:border-primary-400 group-hover:text-primary-400'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {option}
                  </div>
                  
                  {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-white" />}
                  {isAnswered && isSelected && !isCorrect && <AlertCircle className="w-5 h-5 text-red-500" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="space-y-6 pt-6 border-t border-slate-100"
            >
              <div className="p-6 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Explanation</p>
                <p className="text-slate-600 text-sm leading-relaxed border-l-2 border-primary-600 pl-4">{currentQuestion.explanation}</p>
              </div>

              <button
                onClick={nextQuestion}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-4 rounded-xl font-bold text-sm tracking-widest uppercase hover:bg-primary-600 transition-all shadow-xl active:scale-95"
              >
                {currentIndex + 1 === questions.length ? 'Finalize Quiz' : 'Proceed to Next'}
                <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default QuizSession;
