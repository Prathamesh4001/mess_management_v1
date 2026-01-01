// Backend/config/firebase.js
const admin = require("firebase-admin");

const credentialsBase64 = process.env.FIREBASE_CREDENTIALS_BASE64;
if (!credentialsBase64) {
  throw new Error("FIREBASE_CREDENTIALS_BASE64 is missing in .env");
}

const serviceAccount = JSON.parse(
  Buffer.from(credentialsBase64, "base64").toString("utf-8")
);

// NOTE: you're using DATABASE_URL in your .env for the Firebase RTDB URL.
// This file uses process.env.DATABASE_URL to match what you provided.
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.DATABASE_URL,
});

const db = admin.database();
module.exports = db;
