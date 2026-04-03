# 🌽 ระบบจับคู่คำสั่งซื้อขาย (Order Matching System)

[cite_start]แอปพลิเคชันเว็บแบบ Full-stack สำหรับการซื้อขายสินค้าโภคภัณฑ์เกษตร ประมวลผลด้วยอัลกอริทึมการจับคู่แบบ **Price-Time-Volume Priority** ตามข้อกำหนดของ Work Sample Test [cite: 1, 60]

## ✨ คุณสมบัติหลัก (Core Features)
- [cite_start]**Matching Engine**: ตรรกะการจับคู่คำสั่งซื้อขาย (Limit Order Matching) อ้างอิงลำดับความสำคัญ ราคา > เวลา > จำนวน [cite: 60, 67]
- [cite_start]**Order Management**: ฟอร์มส่งคำสั่งซื้อ/ขาย พร้อมบันทึกข้อมูลลงตาราง Orders [cite: 50, 51]
- [cite_start]**Trade History**: แสดงผลรายการที่จับคู่สำเร็จพร้อมข้อมูล Matching ID, Seller/Buyer ID, Product, Price และ Volume [cite: 84, 85]
- [cite_start]**Scalable Architecture**: ออกแบบฐานข้อมูลรองรับสินค้าหลายประเภท (Multi-product support) [cite: 47, 62]

## [cite_start]🗄️ โครงสร้างฐานข้อมูล (Database Schema) [cite: 22]
ระบบใช้ PostgreSQL (Supabase) ประกอบด้วยตารางหลักดังนี้:
- [cite_start]`users`: ข้อมูลผู้ใช้งาน (Name, Email, Phone) [cite: 23]
- [cite_start]`products`: ข้อมูลชนิดสินค้า [cite: 47]
- [cite_start]`order_types`: ประเภทคำสั่ง (Buy/Sell) [cite: 29]
- [cite_start]`orders`: คำสั่งซื้อขายที่รอการจับคู่ [cite: 32]
- [cite_start]`matchings`: บันทึกรายการที่จับคู่สำเร็จ [cite: 40]

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)
- **Frontend**: React.js
- **Backend**: Node.js / Express
- [cite_start]**Database**: Supabase (PostgreSQL) [cite: 22]

## 🚀 วิธีการติดตั้งและรันโปรเจกต์
1. Clone Repository: `git clone https://www.reddit.com/r/grammar/comments/4r9d5v/of_you_or_of_yours/?tl=th`
2. ติดตั้ง Library: `npm install` (ทำทั้งในโฟลเดอร์ Client และ Server)
3. ตั้งค่า `.env`: ระบุ `SUPABASE_URL` และ `SUPABASE_KEY`
4. เริ่มรัน Backend: `node index.js`
5. เริ่มรัน Frontend: `npm start`