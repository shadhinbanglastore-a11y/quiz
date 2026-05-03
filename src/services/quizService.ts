import { 
  collection, 
  getDocs, 
  query, 
  where, 
  limit, 
  addDoc, 
  serverTimestamp, 
  doc, 
  updateDoc, 
  increment,
  orderBy,
  getDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Category, Question, QuizResult, LeaderboardEntry } from '../types';

export const quizService = {
  // Categories
  async getCategories(): Promise<Category[]> {
    try {
      const snap = await getDocs(collection(db, 'categories'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Category));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'categories');
      return [];
    }
  },

  // Questions
  async getQuestionsByCategory(categoryId: string, count: number = 10): Promise<Question[]> {
    try {
      const q = query(collection(db, 'questions'), where('categoryId', '==', categoryId), limit(count));
      const snap = await getDocs(q);
      // Simple random shuffle for mockup
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Question)).sort(() => Math.random() - 0.5);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'questions');
      return [];
    }
  },

  // Results
  async saveQuizResult(result: QuizResult): Promise<void> {
    try {
      await addDoc(collection(db, 'results'), {
        ...result,
        completedAt: serverTimestamp()
      });

      // Update user total
      const userRef = doc(db, 'users', result.userId);
      await updateDoc(userRef, {
        totalScore: increment(result.score),
        quizzesTaken: increment(1)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'results');
    }
  },

  // Leaderboard
  async getLeaderboard(limitCount: number = 10): Promise<LeaderboardEntry[]> {
    try {
      const q = query(collection(db, 'users'), orderBy('totalScore', 'desc'), limit(limitCount));
      const snap = await getDocs(q);
      return snap.docs.map((d, index) => ({
        userId: d.id,
        displayName: d.data().displayName,
        photoURL: d.data().photoURL,
        totalScore: d.data().totalScore,
        district: d.data().district || 'Explorer',
        rank: index + 1
      } as LeaderboardEntry));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
      return [];
    }
  },

  // Admin Tools
  async addQuestion(question: Omit<Question, 'id'>): Promise<void> {
    try {
      await addDoc(collection(db, 'questions'), question);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'questions');
    }
  },

  async addCategory(category: Omit<Category, 'id'>): Promise<void> {
    try {
      await addDoc(collection(db, 'categories'), category);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'categories');
    }
  },

  async deleteCategory(id: string): Promise<void> {
    try {
      // In a real app, you'd also delete questions, but for now just the category
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'categories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'categories');
    }
  },

  async deleteQuestion(id: string): Promise<void> {
    try {
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'questions', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'questions');
    }
  }
};
