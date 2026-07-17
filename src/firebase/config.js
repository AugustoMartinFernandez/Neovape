import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDmMKFJc9Ti4KPhcu3T1yHK5QEFaM9jGpA",
  authDomain: "vaper-9c6a0.firebaseapp.com",
  projectId: "vaper-9c6a0",
  storageBucket: "vaper-9c6a0.appspot.com",
  messagingSenderId: "605800348867",
  appId: "1:605800348867:web:fe6bc0624ff4908d3f7676",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
