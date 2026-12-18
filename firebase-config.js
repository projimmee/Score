// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB8bN0-pydOOXXz2gMYUkQRTPP1rIXKf8s",
  authDomain: "score-c678a.firebaseapp.com",
  projectId: "score-c678a",
  storageBucket: "score-c678a.firebasestorage.app",
  messagingSenderId: "718619659422",
  appId: "1:718619659422:web:86bd19683af8160bc6ff8f",
  measurementId: "G-7DJ889517Y"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);