import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase, ref, set, get, child, onValue, update } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyAPPZgVrZF9SEaS42xx8RcsnM2i8EpenUQ",
  authDomain: "creadit-loan-5203b.firebaseapp.com",
  databaseURL: "https://creadit-loan-5203b-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "creadit-loan-5203b",
  messagingSenderId: "95634892627",
  appId: "1:95634892627:web:1500052cb60f3b7e4823a6",
  measurementId: "G-V60FZSL5V1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const rtdb = getDatabase(app);

// Helper to sign in anonymously if there's no active user session
export async function initializeAnonymousSession() {
  if (!auth.currentUser) {
    try {
      const credential = await signInAnonymously(auth);
      return credential.user;
    } catch (e) {
      console.error("Firebase Anonymous Auth Failed:", e);
    }
  }
  return auth.currentUser;
}
