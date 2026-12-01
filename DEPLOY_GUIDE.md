# คู่มือการนำระบบไปใช้งานจริง (Production Deployment Guide)
### สำหรับระบบรับสมัครงานพาร์ทไทม์ในมหาวิทยาลัย (UniWork Part-Time)

คู่มือนี้จะแนะนำขั้นตอนการนำระบบขึ้นออนไลน์จริง เพื่อให้นิสิตนักศึกษาทุกคนสามารถเข้าใช้งานผ่านมือถือได้ และเจ้าหน้าที่สามารถดูข้อมูลและอนุมัติงานผ่านคอมพิวเตอร์ได้แบบ **Real-time ร่วมกันข้ามเครื่อง โดยไม่มีค่าใช้จ่าย (ฟรี 100%)**

---

## 📌 สรุปขั้นตอนทั้งหมด (ใช้เวลาประมาณ 3-5 นาที)

```text
[ขั้นตอนที่ 1] สร้างฐานข้อมูลกลาง Firebase (ฟรี) 
      ↓
[ขั้นตอนที่ 2] นำคีย์มาวางใน js/firebase-config.js
      ↓
[ขั้นตอนที่ 3] นำทั้งโฟลเดอร์ขึ้น Netlify (ได้ลิงก์ HTTPS ใช้งานจริงทันที)
```

---

## 🚀 ขั้นตอนที่ 1: สร้างฐานข้อมูลคลาวด์ฟรี (Google Firebase Firestore)

เพื่อให้ข้อมูลใบสมัครของนิสิตจากมือถือ ส่งตรงไปยังคอมพิวเตอร์ของเจ้าหน้าที่ทันที:

1. เข้าเว็บไซต์: [https://console.firebase.google.com](https://console.firebase.google.com) (ล็อกอินด้วยบัญชี Google หรือ Gmail ของคุณ)
2. คลิกปุ่ม **"Add project"** (สร้างโปรเจกต์)
   - ตั้งชื่อโปรเจกต์ เช่น `uniwork-parttime`
   - กด Continue (ส่วน Google Analytics สามารถเปิดหรือปิดก็ได้) แล้วกด **Create project**
3. สร้างฐานข้อมูล Firestore:
   - ที่เมนูด้านซ้าย เลือก **Build** -> **Firestore Database**
   - คลิกปุ่ม **Create database**
   - เลือก Location: **asia-southeast1 (Singapore)** (เพื่อความเร็วสูงสุดในไทย)
   - ในหน้า Secure rules ให้เลือก **Start in test mode** แล้วกด **Create**
4. รับโค้ด Config เชื่อมต่อเว็บ:
   - คลิกไอคอนรูปฟันเฟือง ⚙️ ด้านบนซ้าย -> เลือก **Project settings**
   - เลื่อนลงมาด้านล่างสุดที่หัวข้อ *Your apps* -> คลิกไอคอนเว็บ **`</>`**
   - ตั้งชื่อแอป เช่น `UniWork Web` แล้วคลิก **Register app**
   - คุณจะเห็นโค้ด `const firebaseConfig = { ... };` คล้ายแบบนี้:
     ```javascript
     const firebaseConfig = {
       apiKey: "AIzaSyD-xxxxxxxxxxxxxxxxx",
       authDomain: "uniwork-parttime.firebaseapp.com",
       projectId: "uniwork-parttime",
       storageBucket: "uniwork-parttime.appspot.com",
       messagingSenderId: "1234567890",
       appId: "1:1234567890:web:xxxxxxxxxxxx"
     };
     ```

---

## 🔑 ขั้นตอนที่ 2: นำ Config มาใส่ในโค้ดของระบบ

1. เปิดไฟล์:
   ```text
   parttime-system/js/firebase-config.js
   ```
2. นำค่าจาก Firebase มาวางแทนที่ในตัวแปร `FIREBASE_CONFIG`:
   ```javascript
   const FIREBASE_CONFIG = {
     apiKey: "AIzaSyD-xxxxxxxxxxxxxxxxx",
     authDomain: "uniwork-parttime.firebaseapp.com",
     projectId: "uniwork-parttime",
     storageBucket: "uniwork-parttime.appspot.com",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:xxxxxxxxxxxx"
   };
   ```
3. บันทึก (Save) ไฟล์ `firebase-config.js`
4. เปิดไฟล์ `admin.html` ในเครื่อง -> ไปที่แท็บ **"ตั้งค่า & สำรองข้อมูล"** -> คลิกปุ่ม **"⚡ ส่งข้อมูลขึ้น Cloud ทันที"** ข้อมูลตำแหน่งงานในมหาวิทยาลัยทั้งหมดจะถูกนำขึ้น Cloud ทันที!

---

## 🌐 ขั้นตอนที่ 3: นำเว็บไซต์ขึ้นออนไลน์ฟรี (Netlify Drop)

เพื่อให้ได้ลิงก์จริงที่มี `https://` ส่งให้นิสิตใช้งาน:

1. เข้าเว็บไซต์: [https://app.netlify.com/drop](https://app.netlify.com/drop) (สามารถล็อกอินด้วย Email, GitHub หรือสมัครฟรีได้ทันที)
2. เปิดหน้าโฟลเดอร์ในคอมพิวเตอร์ของคุณ:
   ```text
   C:\Users\kunak\OneDrive\งานพี่เกียร์\parttime-system
   ```
3. **ลากทั้งโฟลเดอร์ `parttime-system`** ไปวางในช่องวงกลมประของหน้าเว็บ Netlify Drop
4. ภายใน 10-15 วินาที ระบบจะสร้างเว็บไซต์พร้อมใช้งานจริงให้ทันที!
5. คุณจะได้ลิงก์เว็บไซต์ เช่น:
   ```text
   https://uniwork-campus.netlify.app
   ```
   *(สามารถเข้าไปเปลี่ยนชื่อ Subdomain ใน Site settings -> Change site name ได้ตามต้องการ เช่น `tu-parttime.netlify.app` หรือ `chula-parttime.netlify.app`)*

---

## 📱 ขั้นตอนที่ 4: เริ่มต้นเปิดใช้งานจริง

1. **สำหรับนิสิต/นักศึกษา:**
   - ส่งลิงก์เว็บหลักให้นิสิต (เช่น `https://your-site.netlify.app/`)
   - นิสิตเปิดดูตำแหน่งงาน ค้นหาตามวันว่างในปฏิทิน เช็คว่างานไหนคนเต็ม และยื่นใบสมัครได้ทันทีผ่านมือถือ
2. **สำหรับเจ้าหน้าที่/ผู้ดูแลระบบ:**
   - เข้าลิงก์หลังบ้าน (เช่น `https://your-site.netlify.app/admin.html`)
   - ล็อกอินด้วยบัญชี:
     - **Username:** `admin`
     - **Password:** `admin123` *(แนะนำให้เปลี่ยนรหัสผ่านทันทีในแท็บตั้งค่า)*
   - เมื่อมีนิสิตสมัครเข้ามา ข้อมูลจะเด้งขึ้นหน้าจอเจ้าหน้าที่ทันทีแบบ Real-time โดยไม่ต้องกดรีเฟรชหน้าเว็บ!
   - เจ้าหน้าที่สามารถกด **"อนุมัติรับเข้าทำงาน"** ได้ทันที พร้อมระบุจุดรายงานตัวเริ่มงาน

---

## 🛡️ การตั้งค่า Security Rules ใน Firebase (สำหรับใช้งานระยะยาว)

ใน Firebase Console -> เมนู **Firestore Database** -> แท็บ **Rules** แนะนำให้กำหนดกฎดังนี้เพื่อความปลอดภัย:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // ให้นิสิตและทุกคนสามารถอ่านตำแหน่งงานได้
    match /jobs/{jobId} {
      allow read: if true;
      allow write: if true; // หรือจำกัดเฉพาะแอดมิน
    }
    // ให้นิสิตสามารถส่งใบสมัครได้ และเจ้าหน้าที่ตรวจสอบได้
    match /applications/{appId} {
      allow read, write: if true;
    }
  }
}
```
*(กดปุ่ม **Publish** เพื่อบันทึกกฎ)*
