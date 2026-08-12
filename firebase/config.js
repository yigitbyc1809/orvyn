import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAKgeXV6AjEtdqt2Vav41UGu2RBLdktgjU",
  authDomain: "orvyn-973fd.firebaseapp.com",
  projectId: "orvyn-973fd",
  storageBucket: "orvyn-973fd.firebasestorage.app",
  messagingSenderId: "540873505686",
  appId: "1:540873505686:web:3b7db9ce15204a71e3fbb7",
  measurementId: "G-SPM9YQYWZX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
