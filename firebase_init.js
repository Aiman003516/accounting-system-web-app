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


// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);

// Get service instances
const auth = firebase.auth();
const db = firebase.firestore();

// You can optionally set persistence here if needed, for example:
// auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)
//     .then(() => {
//         console.log("Firebase persistence set to LOCAL.");
//     })
//     .catch((error) => {
//         console.error("Error setting persistence:", error);
//     });