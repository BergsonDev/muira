import {readFileSync} from 'node:fs';
import {cert, initializeApp} from 'firebase-admin/app'
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";


const key = JSON.parse(readFileSync("./serviceAccountKey.json","utf-8"));

initializeApp({credential : cert(key)})

export const db = getFirestore();
export const auth = getAuth();