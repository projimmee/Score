# กีฬาวันค่ายเจ้าพระยาจักรี
## กองกำกับการตำรวจตระเวนชายแดนที่ 31

เว็บไซต์รายงานผลการแข่งขันกีฬา  
ชนิดกีฬา: ฟุตบอล • วอลเลย์บอล • ตะกร้อ • เปตอง  
ธีมสีม่วง | ระบบ Login | ตารางการแข่งขัน | จัดการผล | ตั้งค่าเว็บไซต์ | เชื่อม Firebase

## โครงสร้างไฟล์

```
sports-website/
├── index.html          # หน้าแรก
├── schedule.html       # ตารางการแข่งขัน
├── results.html        # ผลการแข่งขัน
├── login.html          # เข้าสู่ระบบ
├── admin.html          # จัดการผล + ตั้งค่าเว็บไซต์ (ต้อง login)
├── firebase-config.js  # ตั้งค่า Firebase
├── auth.js             # Authentication
├── data.js             # จัดการข้อมูล + ตั้งค่าเว็บไซต์
├── logo.jpg
├── banner.jpg
└── README.md
```

## วิธีใช้งาน Offline

1. เปิด `index.html` หรือรัน:
   ```bash
   python3 -m http.server 8080
   ```
2. บัญชีทดสอบ: `admin` / `admin123` หรือ `staff` / `staff123`

## ฟีเจอร์ Admin

หลัง Login ไปที่ **จัดการผล**:

### แท็บ จัดการผลการแข่งขัน
- เพิ่ม / แก้ไข / ลบ ผลการแข่งขัน

### แท็บ ตั้งค่าเว็บไซต์
- แก้ไขชื่อเว็บ / ชื่องาน
- แก้ไขชื่อหน่วยงาน
- แก้ไขคำโปรย (Tagline)
- แก้ไขอีเมล / เบอร์โทรติดต่อ
- แก้ไขข้อความ Footer
- เปลี่ยน URL โลโก้ และภาพแบนเนอร์

การตั้งค่าจะสะท้อนไปทุกหน้าอัตโนมัติ

## เชื่อม Firebase

1. สร้างโปรเจกต์ที่ https://console.firebase.google.com
2. เพิ่ม Web App → คัดลอก config
3. เปิด Authentication (Email/Password) + สร้าง user
4. เปิด Firestore Database (test mode)
5. ใส่ค่าใน `firebase-config.js`
6. รีเฟรชเว็บ → ขึ้น "เชื่อมต่อ Firebase แล้ว"

## เทคโนโลยี

HTML5 + Tailwind CSS + Font Awesome + Firebase Auth/Firestore + localStorage fallback
