// Firebase Configuration
// Replace with your Firebase project config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCcMDWUvvaqFoLtyVozcbj5Kjw6xDNhmHs",
  authDomain: "toko-buah-online.firebaseapp.com",
  databaseURL: "https://toko-buah-online-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "toko-buah-online",
  storageBucket: "toko-buah-online.firebasestorage.app",
  messagingSenderId: "226096003560",
  appId: "1:226096003560:web:c27b331d858c936dd4cc5d",
  measurementId: "G-5S2C0T9R55"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// Export for use in other files
window.auth = auth;
window.db = db;
window.storage = storage;
