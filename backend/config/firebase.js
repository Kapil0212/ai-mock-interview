import {
  initializeApp,
  cert,
  getApps,
  getApp
} from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";
import dotenv from "dotenv";

dotenv.config();

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

if (!serviceAccountJson) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT environment variable is required");
}

const serviceAccount = JSON.parse(serviceAccountJson);

const app =
  getApps().length === 0
    ? initializeApp({
        credential: cert(serviceAccount)
      })
    : getApp();

const db = getFirestore(app);

export default db;