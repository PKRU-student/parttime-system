/**
 * Google Firebase Configuration & Initialization
 * สำหรับเชื่อมต่อฐานข้อมูลคลาวด์จริง (Firestore) ใช้งานร่วมกันข้ามเครื่องแบบ Real-time
 */

// ---------------------------------------------------------------------------------
// 1. นำข้อมูล Firebase Config จาก Firebase Console (https://console.firebase.google.com)
//    มาวางแทนที่ค่าด้านล่างนี้:
// ---------------------------------------------------------------------------------
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC6E9s1C-cINGeAnc-Q0aD730j_2PThmu0",
  authDomain: "pkru-parttime2.firebaseapp.com",
  projectId: "pkru-parttime2",
  storageBucket: "pkru-parttime2.firebasestorage.app",
  messagingSenderId: "955175331746",
  appId: "1:955175331746:web:5cab05594ac9a9ef6474fb",
  measurementId: "G-2LVGKRBV2B"
};

let db = null;
let isFirebaseConnected = false;

// ตรวจสอบว่าได้ใส่ Config หรือยัง
if (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && typeof firebase !== 'undefined') {
  try {
    firebase.initializeApp(FIREBASE_CONFIG);
    db = firebase.firestore();
    // Enable offline persistence
    db.enablePersistence({ synchronizeTabs: true }).catch((err) => {
      console.warn("Firestore offline persistence warning:", err.code);
    });
    isFirebaseConnected = true;
    console.log("✅ Google Firebase Firestore เชื่อมต่อสำเร็จ พร้อมใช้งานแบบ Real-time");
  } catch (err) {
    console.error("❌ ไม่สามารถเชื่อมต่อ Firebase ได้:", err);
    isFirebaseConnected = false;
  }
} else {
  console.log("ℹ️ ระบบกำลังทำงานในโหมด Local Database (ยังไม่ได้ระบุ Firebase Config ใน firebase-config.js)");
}

window.firebaseDB = db;
window.isFirebaseConnected = isFirebaseConnected;
