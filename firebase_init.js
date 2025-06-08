

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBLqzuMRR5aNQWCWGc-wxaDEVbYXfbOLL0",
  authDomain: "accontingsystem-40699.firebaseapp.com",
  projectId: "accontingsystem-40699",
  storageBucket: "accontingsystem-40699.firebasestorage.app",
  messagingSenderId: "540162203859",
  appId: "1:540162203859:web:2a356a8199562fa1a37426",
  measurementId: "G-D2ZCR5MDFE"
};

// firebase_init.js

// Initialize Firebase App using the compat library's global 'firebase' object
const app = firebase.initializeApp(firebaseConfig);

// Get service instances using the namespaced syntax from the compat libraries
const auth = firebase.auth();
const db = firebase.firestore();

// Make auth, db, and FieldValue (for timestamps) globally accessible
// This is crucial for other scripts in your HTML to use them
window.auth = auth;
window.db = db;
window.FieldValue = firebase.firestore.FieldValue; // Make FieldValue accessible globally

console.log("Firebase initialized successfully from firebase_init.js!");

// Optional: Set persistence (if needed, uncomment and use)
// This must also use the namespaced syntax
/*
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)
    .then(() => {
        console.log("Firebase persistence set to LOCAL.");
    })
    .catch((error) => {
        console.error("Error setting persistence:", error);
    });
*/