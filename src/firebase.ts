import { readFileSync } from "node:fs";
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const key =  process.env.FIREBASE_SERVICE_ACCOUNT_KEY ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY) : JSON.parse(readFileSync("./serviceAccountKey.json", "utf-8"));
console.log("teste aqui\n");
console.log(process.env.FIREBASE_SERVICE_ACCOUNT_KEY );
initializeApp({
  credential: cert(key),
  projectId: key.project_id,
});

export const db = getFirestore();
export const auth = getAuth();
