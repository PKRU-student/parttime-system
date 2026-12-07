/**
 * Supabase Configuration & Initialization
 * สำหรับเชื่อมต่อฐานข้อมูลกลาง Supabase PostgreSQL แบบ Real-time
 */

const SUPABASE_URL = "https://mcyvmoxgafpkuopcnfej.supabase.co";
const SUPABASE_KEY = "sb_publishable_vZgBxtNxuWzve7RujbgppQ_Y_fbh5p1";

let supabaseClient = null;
let isSupabaseConnected = false;

if (SUPABASE_URL && SUPABASE_KEY && typeof window.supabase !== 'undefined') {
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    isSupabaseConnected = true;
    console.log("✅ Supabase เชื่อมต่อสำเร็จ พร้อมใช้งานแบบ Real-time");
  } catch (err) {
    console.error("❌ ไม่สามารถเชื่อมต่อ Supabase ได้:", err);
    isSupabaseConnected = false;
  }
} else {
  console.log("ℹ️ ระบบกำลังทำงานในโหมด Local Database (ยังไม่ได้ระบุ Supabase Config)");
}

window.supabaseClient = supabaseClient;
window.isSupabaseConnected = isSupabaseConnected;
