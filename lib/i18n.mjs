export const messages = {
 th: {buyer:"ผู้ซื้อ",seller:"ผู้ขาย",createDeal:"สร้างดีล",dealCode:"หมายเลขดีล",copyLink:"คัดลอกลิงก์",payment:"ชำระเงิน",shipping:"การจัดส่ง",tracking:"เลขพัสดุ",received:"ได้รับสินค้าแล้ว",dispute:"แจ้งปัญหา",chat:"สนทนา",pending:"รอดำเนินการ",fee:"ค่าบริการ",total:"ยอดรวม",language:"ภาษา"},
 en: {buyer:"Buyer",seller:"Seller",createDeal:"Create deal",dealCode:"Deal ID",copyLink:"Copy link",payment:"Payment",shipping:"Shipping",tracking:"Tracking number",received:"Item received",dispute:"Report a problem",chat:"Chat",pending:"Pending",fee:"Service fee",total:"Total",language:"Language"}
};
export function translate(key, locale="th") {
 return messages[locale]?.[key] ?? messages.th[key] ?? key;
}
