import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCNLl5fmwUndq1y_zpv8R5SHH4C-8NQmrs",
  authDomain: "claude-code-treasure-game.firebaseapp.com",
  projectId: "claude-code-treasure-game",
  storageBucket: "claude-code-treasure-game.firebasestorage.app",
  messagingSenderId: "78923986863",
  appId: "1:78923986863:web:3685248c8164a687fb215a",
  measurementId: "G-T8RZNS41EW",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
