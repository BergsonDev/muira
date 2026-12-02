import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBl_RwAsozkbF_sRyK5oDxMGF2OaOIRBMQ",
  authDomain: "muira-cb78d.firebaseapp.com",
  projectId: "muira-cb78d",
  storageBucket: "muira-cb78d.firebasestorage.app",
  messagingSenderId: "436609412744",
  appId: "1:436609412744:web:3a99ff091290105a3d393d",
  measurementId: "G-1WFMCH1Y4Y",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
};
