import type { MessageSchema } from './en'

export default {
  app: { title: 'คลังข้อความ', theme: 'สว่างหรือมืด', loadError: 'เปิดพื้นที่จัดเก็บไม่ได้ กรุณาโหลดหน้าใหม่', comingSoon: 'หน้านี้จะมาในเฟสถัดไป' },
  nav: { scripts: 'ข้อความ', gallery: 'รูปภาพ', notes: 'บันทึก', settings: 'ตั้งค่า' },
  action: { copy: 'คัดลอก', clear: 'ล้าง', edit: 'แก้ไข', remove: 'ลบ', search: 'ค้นหา', add: 'เพิ่ม' },
  notes: { untitled: 'บันทึก', add: 'บันทึกใหม่', name: 'ชื่อบันทึก', placeholder: 'จดรายละเอียดลูกค้า' },
  settings: { languages: 'ภาษา', categories: 'หมวดหมู่', newCategory: 'หมวดหมู่ใหม่', code: 'รหัส', label: 'ชื่อ', badge: 'ป้าย', backup: 'สำรองข้อมูล', export: 'ส่งออก JSON', import: 'นำเข้า JSON' },
  confirm: { clear: 'ล้างบันทึกนี้?', remove: 'ลบรายการนี้?', replace: 'แทนที่ข้อมูลทั้งหมดด้วยไฟล์สำรองนี้?' },
  scripts: { new: 'เพิ่ม', title: 'ชื่อ', plain: 'ข้อความธรรมดา', checklist: 'เช็กลิสต์', variable: 'มี $ตัวแปร', all: 'ทั้งหมด', anyLanguage: 'ทุกภาษา', empty: 'ยังไม่มีข้อความ กด เพิ่ม เพื่อสร้าง', noMatch: 'ไม่พบข้อความตามตัวกรองนี้', reset: 'ล้างตัวแปร', drag: 'ลากเพื่อจัดลำดับ', intro: 'ข้อความเปิด', items: 'หนึ่งรายการต่อบรรทัด', outro: 'ข้อความปิด', body: 'เนื้อหา', save: 'บันทึก', cancel: 'ยกเลิก', discard: 'ทิ้งการแก้ไขที่ยังไม่บันทึก?', required: 'ใส่ชื่อ และข้อความอย่างน้อยหนึ่งภาษา' },
  toast: { copied: 'คัดลอกแล้ว', copyFailed: 'คัดลอกไม่สำเร็จ กรุณาเลือกข้อความแล้วคัดลอกเอง', failed: 'ทำรายการไม่สำเร็จ ตรวจสอบข้อมูลหรือไฟล์แล้วลองอีกครั้ง' },
} satisfies MessageSchema
