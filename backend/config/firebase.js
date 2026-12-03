import {
  initializeApp,
  cert,
  getApps,
  getApp
} from "firebase-admin/app";

import { getFirestore } from "firebase-admin/firestore";
import dotenv from "dotenv";
import { readFileSync } from "node:fs";

dotenv.config();

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : JSON.parse(
      readFileSync(
        new URL("../serviceAccountKey.json", import.meta.url),
        "utf8"
      )
    );

const app =
  getApps().length === 0
    ? initializeApp({
        credential: cert(serviceAccount)
      })
    : getApp();

const db = getFirestore(app);

export default db;