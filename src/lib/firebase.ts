import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Firestore,
} from "firebase/firestore";
import type { Budget, CategoryId, Expense } from "../types/expense";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const hasFirebaseConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

if (hasFirebaseConfig) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

const userId = "demo-user";

// Firestore schema:
// users/{userId}/expenses/{expenseId}: { amount, category, timestamp, createdAt }
// users/{userId}/settings/budget: { monthlyLimit, currency }
export async function fetchExpensesFromFirestore(): Promise<Expense[]> {
  if (!db) return [];

  const expensesRef = collection(db, "users", userId, "expenses");
  const expensesQuery = query(expensesRef, orderBy("timestamp", "desc"), limit(120));
  const snapshot = await getDocs(expensesQuery);

  return snapshot.docs.map((expenseDoc) => {
    const data = expenseDoc.data();
    return {
      id: expenseDoc.id,
      amount: Number(data.amount),
      category: normalizeCategory(data.category),
      timestamp: Number(data.timestamp),
    };
  });
}

export async function addExpenseToFirestore(expense: Omit<Expense, "id">) {
  if (!db) return;

  const expensesRef = collection(db, "users", userId, "expenses");
  await addDoc(expensesRef, {
    ...expense,
    createdAt: serverTimestamp(),
  });
}

export async function saveBudgetToFirestore(budget: Budget) {
  if (!db) return;
  await setDoc(doc(db, "users", userId, "settings", "budget"), budget, { merge: true });
}

function normalizeCategory(category: string): CategoryId {
  if (category === "food" || category === "travel" || category === "shopping" || category === "college") {
    return category;
  }

  return "misc";
}
