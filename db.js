import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getFirestore, doc } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { firebaseConfig } from "./config.js";
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const publicDoc = doc(db, "public", "queue");    // token numbers only
export const privateDoc = doc(db, "private", "queue");  // names, staff only
