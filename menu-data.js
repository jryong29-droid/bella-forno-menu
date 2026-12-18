/* ข้อมูลเมนู (Mock-up) — แก้ไขราคา/คำอธิบายได้ที่ไฟล์นี้ไฟล์เดียว ทุกหน้าจะอัปเดตตาม */
const MENU = {
  shop: {
    name: "Bella Forno",
    kicker: "WOOD-FIRED PIZZERIA",
    tagline: "พิซซ่าอบเตาฟืน ทำสดใหม่ทุกถาด",
    hours: "เปิดทุกวัน 11:00 – 22:00",
    address: "123 ถนนสุขุมวิท กรุงเทพฯ (ที่อยู่ตัวอย่าง)",
    phone: "02-000-0000 (เบอร์ตัวอย่าง)"
  },
  sizes: [
    { id: "M",  inch: 4,  serve: "ไซส์ชิม · 1 ท่าน" },
    { id: "L",  inch: 8,  serve: "1 – 2 ท่าน" },
    { id: "XL", inch: 12, serve: "2 – 4 ท่าน" }
  ],
  categories: [
    {
      id: "pizza", th: "พิซซ่า", en: "Wood-fired Pizza",
      note: "ทุกถาดนวดแป้งสดใหม่ อบด้วยเตาฟืนอุณหภูมิ 400°C",
      items: [
        { id: "hawaiian", art: "hawaiian", th: "ฮาวายเอี้ยน", en: "Hawaiian",
          desc: "แฮมรมควันหั่นชิ้นพอดีคำ สับปะรดหวานฉ่ำ ซอสมะเขือเทศเข้มข้น และมอสซาเรลลาละลายเยิ้ม",
          prices: { M: 79, L: 169, XL: 269 } },
        { id: "seafood", art: "seafood", th: "ซีฟู้ด", en: "Seafood",
          desc: "กุ้งตัวโต หมึกกรอบ ปูอัด พริกหวานและหอมแดง ราดซอสมะเขือเทศกระเทียมเนยหอม ๆ",
          badge: "แนะนำ", prices: { M: 99, L: 199, XL: 319 } },
        { id: "hamcheese", art: "hamcheese", th: "แฮมชีส", en: "Ham & Cheese",
          desc: "แฮมนุ่ม ชีสสามชนิด มอสซาเรลลา เชดดาร์ พาร์เมซาน โรยออริกาโนและมะกอกดำ",
          prices: { M: 79, L: 169, XL: 259 } },
        { id: "pepperoni", art: "pepperoni", th: "เปปเปอร์โรนี", en: "Pepperoni",
          desc: "เปปเปอร์โรนีรสเผ็ดนิด ๆ ชีสยืดเยิ้ม โรยใบโหระพาสดและพริกป่นกลิ่นหอม",
          badge: "ขายดี", prices: { M: 89, L: 189, XL: 299 } }
      ]
    },
    {
      id: "sides", th: "ของทานเล่น", en: "Sides",
      items: [
        { id: "spinach", art: "spinach", th: "ผักโขมอบชีส", en: "Baked Spinach & Cheese",
          desc: "ผักโขมสดอบกับครีมซอสและชีสสามชนิด ออกจากเตาร้อน ๆ ชีสยืดเยิ้ม",
          price: 89, unit: "ต่อที่" },
        { id: "chicken", art: "chicken", th: "ไก่ทอด", en: "Crispy Fried Chicken",
          desc: "ไก่ชุบแป้งสูตรเฉพาะ ทอดกรอบนอกนุ่มใน เสิร์ฟ 5 ชิ้น พร้อมซอสพริกหวาน",
          badge: "ขายดี", price: 99, unit: "5 ชิ้น" }
      ]
    },
    {
      id: "drinks", th: "เครื่องดื่ม", en: "Drinks",
      items: [
        { id: "cola", art: "cola", th: "น้ำโคล่า", en: "Ice-cold Cola",
          desc: "เย็นซ่า สดชื่น เสิร์ฟพร้อมน้ำแข็งและเลมอนสไลซ์",
          price: 35, unit: "แก้ว 16 ออนซ์" }
      ]
    }
  ]
};

// ใช้ร่วมกันทั้งหน้าเมนูและหน้า A4
MENU.findItem = (id) => MENU.categories.flatMap(c => c.items).find(i => i.id === id);
