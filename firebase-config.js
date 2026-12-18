// ============================================================
// Firebase Configuration - Score (score-c678a)
// ใช้แบบ compat (ไม่ใช้ import) ให้โหลดกับ <script> ได้
// ============================================================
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

// Initialize Firebase (compat SDK)
if (typeof firebase !== 'undefined') {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
} else {
  console.error('Firebase SDK ยังไม่โหลด — ตรวจสอบ script tags ใน HTML');
}

var auth = (typeof firebase !== 'undefined') ? firebase.auth() : null;
var db = (typeof firebase !== 'undefined') ? firebase.firestore() : null;

// Offline persistence (optional)
if (db) {
  try {
    db.enablePersistence({ synchronizeTabs: true }).catch(function (err) {
      if (err.code === 'failed-precondition') {
        console.warn('Persistence: มีหลายแท็บเปิดอยู่');
      } else if (err.code === 'unimplemented') {
        console.warn('Persistence ไม่รองรับบนเบราว์เซอร์นี้');
      }
    });
  } catch (e) { /* ignore */ }
}
