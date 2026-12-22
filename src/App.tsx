// App: component แม่ เก็บข้อมูลและส่งลงไปให้ลูก
//
// CP1 หน้าจอนิ่ง (ยังไม่มี state)
//   - const items = loadItems();
//   - ใส่ <EquipmentList items={items} />
//   - แสดงบรรทัดสรุป "มีอุปกรณ์ 4 รายการ · ว่าง 2" นับที่ว่างด้วย listAvailable(items)
//
// CP2 ยืม คืน ลบ
//   - เปลี่ยน items เป็น useState<Equipment[]>(loadItems)
//   - เขียน handleBorrow, handleReturn, handleRemove
//     แต่ละตัว: เรียกกฎจาก borrowRules.ts ได้ array ใหม่ → setItems → saveItems
//   - ส่งฟังก์ชันลงไปทาง props: onBorrow, onReturn, onRemove
//
// CP3 ฟอร์มและข้อความ error
//   - เพิ่ม state message แล้วแสดงด้วย <p role="alert"> เมื่อมีข้อความ
//   - เขียน handleAdd ส่งให้ <AddForm> คืน true เมื่อเพิ่มสำเร็จc
//
// CP4 ชื่อแท็บ และซ่อนฟอร์ม
//   1. useEffect ตั้ง document.title เป็น "ว่าง 2 ชิ้น" ตามจำนวนที่ว่าง
//   2. เพิ่ม state open (เริ่มที่ true) กับปุ่ม "ซ่อนฟอร์ม" / "เปิดฟอร์ม"
//      แล้วแสดงฟอร์มด้วย {open && <AddForm ... />}
//   3. หลังเรียนช่วง F: ย้าย useEffect จากข้อ 1 ไปไว้ที่ src/hooks/useDocumentTitle.ts

import { EquipmentList } from "./components/EquipmentList";
import { loadItems, saveItems } from "./data/store";
import {
  borrowItem,
  listAvailable,
  returnItem,
  removeItem,
  addItem,
} from "./domain/borrowRules";

import { useState} from "react";

import type { Equipment } from "./types";
import { AddForm } from "./components/AddForm";
import { useDocumentTitle } from "./hooks/useDocumentTitle";

// ผู้ยืมของแอปนี้ ลบ // ข้างหน้าเมื่อเริ่ม CP2
const USER_ID = "ก้อง";

export default function App() {
  // const items = loadItems();
  const [items, setItems] = useState<Equipment[]>(loadItems);

  const [message, setMessage] = useState("");

  const [open, setOpen] = useState(true);
  
  function handleBorrow(id: number) {
    try {
      const nextBorrow = borrowItem(items, id, USER_ID);
      setItems(nextBorrow);
      saveItems(nextBorrow);
      setMessage("")
    } catch (err) {
      setMessage("ไม่ยืมเพิ่ม และหน้าจอไม่ว่าง");
    }
  }

  function handleReturn(id: number) {
    try {
      const reItem = returnItem(items, id);
      setItems(reItem);
      saveItems(reItem);
      setMessage(""); 
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    }
  }

  function handleRemove(id: number) {
    const remove = removeItem(items, id);
    setItems(remove);
    saveItems(remove);
  }

  function handleAdd(name: string): boolean {
    try {
      const item = addItem(items, name);
      setItems(item);
      saveItems(item);
      setMessage("");

      return true;
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      return false;
    }
  }

  // useEffect (()=>{
  //   document.title = `ว่าง ${listAvailable(items).length} ชิ้น`
  // })

  useDocumentTitle(`ว่าง ${listAvailable(items).length} ชิ้น`)


  return (
    <main>
      <h1>ระบบยืม-คืนอุปกรณ์</h1>

      {/* <AddForm onAdd={handleAdd} /> */}
      {open && <AddForm onAdd={handleAdd} />}

      <button onClick={()=> setOpen(!open)}>
        {open ? "ซ่อนฟอร์ม" : "เปิดฟอร์ม"}
      </button>


      {message && <p role="alert">{message}</p>}
      <EquipmentList
        items={items}
        onBorrow={handleBorrow}
        onRemove={handleRemove}
        onReturn={handleReturn}
      />
      <p>
        มีอุปกรณ์ {items.length} รายการ · ว่าง {listAvailable(items).length}{" "}
        รายการ{" "}
      </p>

    </main>
  );
}
