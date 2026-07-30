import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD8AwMJDVj1oEQqlAMiSiAVhxvNeIYCzf8",
  authDomain: "teachsphere-ai.firebaseapp.com",
  projectId: "teachsphere-ai",
  storageBucket: "teachsphere-ai.firebasestorage.app",
  messagingSenderId: "908951313250",
  appId: "1:908951313250:web:c5f9a2eea2726c8869ea3b",
  measurementId: "G-YP20J867CH"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export { signInWithPopup };

