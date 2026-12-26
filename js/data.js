/**
 * University Part-time Job System - Data Management Layer (Hybrid Cloud & Local)
 * รองรับทั้ง Google Firebase Firestore (Real-time Cloud Database) และ LocalStorage Fallback
 */

const STORAGE_KEYS = {
  JOBS: 'pt_uni_jobs_v3',
  APPLICATIONS: 'pt_uni_applications_v3',
  ADMIN_AUTH: 'pt_uni_admin_auth_v3',
  STUDENTS: 'pt_uni_students_v3',
  STUDENT_SESSION: 'pt_uni_student_session_v3'
};

// ตำแหน่งงานพาร์ทไทม์ตัวอย่างภายในมหาวิทยาลัย
const DEFAULT_JOBS = [
  {
    id: 'job-101',
    title: 'ผู้ช่วยบรรณารักษ์ & บริการยืม-คืนหนังสือ (ห้องสมุดกลาง)',
    category: 'ห้องสมุดและศูนย์การเรียนรู้',
    company: 'สำนักหอสมุดกลาง มหาวิทยาลัย',
    location: 'อาคารหอสมุดกลาง ชั้น 2',
    jobNature: 'จัดเรียงหนังสือเข้าชั้นตามหมวดหมู่ ตรวจสอบหนังสือคืน ให้บริการยืม-คืนหนังสือหน้าเคาน์เตอร์ และดูแลความเงียบเรียบร้อยในโซนอ่านหนังสือ',
    workEnvironment: 'ทำงานในห้องแอร์ บรรยากาศเงียบสงบ มีการเดินตรวจชั้นหนังสือเป็นระยะ',
    dressCode: 'ชุดนิสิต/นักศึกษาถูกระเบียบ หรือชุดไปรเวทสุภาพ (สวมเอี๊ยมเจ้าหน้าที่ห้องสมุดที่เตรียมไว้ให้)',
    wageType: 'hour',
    wageAmount: 60,
    wageText: '60 บาท / ชั่วโมง (เบิกตามงบมหาวิทยาลัย)',
    workType: 'onsite',
    scheduleType: 'flexible',
    workHours: 'เลือกลงกะตามตารางเรียน: กะบ่าย (12:00-16:00) หรือ กะเย็น (16:00-20:00)',
    vacancies: 4,
    forceFull: false,
    workDates: ['2026-10-10', '2026-10-11', '2026-10-17', '2026-10-18', '2026-10-24', '2026-10-25'],
    urgent: true,
    status: 'open',
    description: 'เปิดรับนิสิต/นักศึกษาทุกคณะและทุกชั้นปี ช่วยงานจัดระเบียบหนังสือและดูแลผู้เข้าใช้บริการห้องสมุด สามารถจัดตารางให้สอดคล้องกับวิชาเรียนได้',
    requirements: [
      'เป็นนิสิต/นักศึกษาปัจจุบันของมหาวิทยาลัย (ระดับ ป.ตรี ทุกชั้นปี)',
      'มีความละเอียดรอบคอบ สามารถจัดเรียงตามระบบทศนิยมดิวอี้ได้ (มีการอบรมให้ก่อนเริ่มงาน)',
      'ตรงต่อเวลา มีความรับผิดชอบ และมีใจรักงานบริการ'
    ],
    benefits: [
      'สามารถอ่านหนังสือและใช้ห้องค้นคว้าได้สะดวก',
      'ได้รับใบรับรองการปฏิบัติงานกิจกรรมมหาวิทยาลัย (กยศ. / ชั่วโมงจิตอาสา)',
      'จัดตารางงานสอดคล้องกับตารางเรียน'
    ],
    contactInfo: 'โทร. 02-123-4567 ต่อ 801 (พี่นก หอสมุดกลาง) หรือ Line: @unilib_staff',
    createdAt: '2026-10-01T10:00:00.000Z'
  },
  {
    id: 'job-102',
    title: 'ผู้ช่วยดูแลห้องปฏิบัติการคอมพิวเตอร์ (Lab Proctor)',
    category: 'เทคโนโลยีและคอมพิวเตอร์',
    company: 'สำนักบริการคอมพิวเตอร์และไอที',
    location: 'อาคารศูนย์ไอที ชั้น 3 ห้อง Lab 301-304',
    jobNature: 'เปิด-ปิดห้องปฏิบัติการคอมพิวเตอร์ ตรวจเช็คอุปกรณ์เมาส์/คีย์บอร์ด ช่วยเหลือนักศึกษาและอาจารย์ในการเชื่อมต่อ Wi-Fi และระบบโปรเจกเตอร์',
    workEnvironment: 'ห้องปฏิบัติการคอมพิวเตอร์ปรับอากาศ บรรยากาศเงียบ มีโต๊ะปฏิบัติการประจำ',
    dressCode: 'ชุดนักศึกษาหรือชุดสุภาพ',
    wageType: 'hour',
    wageAmount: 65,
    wageText: '65 บาท / ชั่วโมง',
    workType: 'onsite',
    scheduleType: 'flexible',
    workHours: 'เลือกลงได้ตามช่วงเวลาว่าง: ช่วงเช้า (08:30-12:30) หรือ ช่วงบ่าย (12:30-16:30)',
    vacancies: 3,
    forceFull: false,
    workDates: ['2026-10-12', '2026-10-13', '2026-10-14', '2026-10-15', '2026-10-16'],
    urgent: false,
    status: 'open',
    description: 'ดูแลความเรียบร้อยและแก้ปัญหาการใช้งานคอมพิวเตอร์เบื้องต้นในห้องเรียนรวม เหมาะสำหรับนักศึกษาที่มีเวลาว่างระหว่างคาบเรียน',
    requirements: [
      'นักศึกษาชั้นปีที่ 1 - 4 (ไม่จำกัดคณะ หากมีความรู้คอมพิวเตอร์เบื้องต้นจะดีมาก)',
      'ใช้งานคอมพิวเตอร์ Windows และแก้ปัญหาเบื้องต้นได้',
      'ตรงต่อเวลาและไม่ทิ้งห้องปฏิบัติการระหว่างกะ'
    ],
    benefits: [
      'ใช้คอมพิวเตอร์และทำงานส่วนตัวได้ในช่วงที่ไม่มีคาบเรียน',
      'เก็บชั่วโมงกิจกรรมเสริมทักษะดิจิทัล'
    ],
    contactInfo: 'โทร. 02-123-4568 (พี่ยศ ศูนย์คอมพ์)',
    createdAt: '2026-10-02T11:30:00.000Z'
  },
  {
    id: 'job-103',
    title: 'สตาฟกิจกรรมงาน Open House & นิทรรศการวิชาการมหาวิทยาลัย',
    category: 'กิจกรรมและอีเวนต์มหาวิทยาลัย',
    company: 'กองกิจการนิสิตนักศึกษา',
    location: 'อาคารหอประชุมใหญ่ และลานอเนกประสงค์กลาง',
    jobNature: 'ลงทะเบียนผู้เข้าร่วมงาน แจกของที่ระลึกและสูจิบัตร แนะนำเส้นทางอาคารแก่คณะครูและนักเรียนมัธยม ประสานงานตามซุ้มกิจกรรม',
    workEnvironment: 'ทั้งในร่มและกลางแจ้ง คนร่วมงานจำนวนมาก บรรยากาศคึกคัก ต้องเดินและพูดคุยต้อนรับ',
    dressCode: 'เสื้อยืดสตาฟงาน Open House (แจกฟรี) กางเกงยีนส์ขายาว รองเท้าผ้าใบ',
    wageType: 'day',
    wageAmount: 500,
    wageText: '500 บาท / วัน (รวม 1,000 บาท 2 วันเต็ม)',
    workType: 'onsite',
    scheduleType: 'weekend',
    workHours: 'เสาร์-อาทิตย์ เวลา 08:00 - 17:00 น. (พัก 1 ชม.)',
    vacancies: 2,
    forceFull: true,
    workDates: ['2026-10-17', '2026-10-18'],
    urgent: true,
    status: 'open',
    description: 'งานกิจกรรมใหญ่ประจำปีของมหาวิทยาลัย ต้องการสตาฟพลังบวกช่วยดูแลต้อนรับผู้เข้าชมงานนับหมื่นคน',
    requirements: [
      'นักศึกษาปัจจุบันทุกชั้นปี บุคลิกภาพยิ้มแย้ม แจ่มใส มีมนุษยสัมพันธ์ดี',
      'พร้อมทำงานเต็มวันทั้งวันเสาร์และอาทิตย์'
    ],
    benefits: [
      'อาหารกลางวัน เครื่องดื่ม และอาหารว่างฟรีตลอด 2 วัน',
      'เสื้อยืดรุ่นพิเศษ Staff Open House 2026',
      'ใบประกาศเกียรติคุณการช่วยงานมหาวิทยาลัย'
    ],
    contactInfo: 'Line: @uni_openhouse2026',
    createdAt: '2026-10-04T09:15:00.000Z'
  },
  {
    id: 'job-104',
    title: 'ผู้ช่วยงานธุรการและประสานงานเอกสาร คณะวิศวกรรมศาสตร์',
    category: 'งานธุรการและสำนักงานคณะ',
    company: 'สำนักงานคณบดี คณะวิศวกรรมศาสตร์',
    location: 'อาคารเรียนรวมวิศวกรรมศาสตร์ ชั้น 1 ห้องสำนักงานเลขานุการ',
    jobNature: 'ช่วยจัดเรียงเอกสารคำร้องของนักศึกษา เดินเอกสารหนังสือราชการระหว่างภาควิชา สแกนเอกสารเข้าระบบ e-Document และต้อนรับผู้มาติดต่อ',
    workEnvironment: 'สำนักงานคณะติดเครื่องปรับอากาศ ทำงานร่วมกับเจ้าหน้าที่ธุรการคณะ',
    dressCode: 'ชุดนักศึกษาเรียบร้อย',
    wageType: 'hour',
    wageAmount: 60,
    wageText: '60 บาท / ชั่วโมง',
    workType: 'onsite',
    scheduleType: 'weekday',
    workHours: 'เลือกลงวันจันทร์ - ศุกร์ วันละ 2 - 4 ชั่วโมง ตามเวลาว่าง',
    vacancies: 2,
    forceFull: false,
    workDates: ['2026-10-12', '2026-10-14', '2026-10-16', '2026-10-19', '2026-10-21'],
    urgent: false,
    status: 'open',
    description: 'เปิดรับนักศึกษาช่วยงานธุรการสำนักงานคณะ ไม่จำกัดคณะที่สังกัด งานไม่หนักสามารถอ่านหนังสือหรือทำการบ้านได้หากงานเสร็จเรียบร้อย',
    requirements: [
      'นักศึกษาชั้นปีที่ 1 - 4 ละเอียดรอบคอบ ซื่อสัตย์ ไว้วางใจได้',
      'มีความรู้โปรแกรม Word, Excel และ Google Docs เบื้องต้น'
    ],
    benefits: [
      'เบิกจ่ายเงินค่าตอบแทนตรงเวลารายปักษ์',
      'เก็บชั่วโมงจิตอาสาหรือ กยศ.'
    ],
    contactInfo: 'โทร. 02-123-7788 (พี่เมย์ สำนักงานคณบดี)',
    createdAt: '2026-10-05T14:20:00.000Z'
  },
  {
    id: 'job-105',
    title: 'ครีเอเตอร์ถ่ายภาพ & ตัดต่อคลิปสั้น ประชาสัมพันธ์มหาวิทยาลัย',
    category: 'สื่อและประชาสัมพันธ์',
    company: 'ฝ่ายสื่อสารองค์กร มหาวิทยาลัย',
    location: 'อาคารสำนักงานอธิการบดี ชั้น 2 (และทำงานออนไลน์)',
    jobNature: 'ถ่ายภาพกิจกรรมภายในแคมปัส ตัดต่อวิดีโอสั้นรีวิวชีวิตในรั้วมหาวิทยาลัยลง TikTok และ Reels มหาวิทยาลัย (สัปดาห์ละ 2-3 คลิป)',
    workEnvironment: 'ทำงานยืดหยุ่นสูง ออกกองถ่ายในมหาวิทยาลัย และตัดต่อจากที่พักได้',
    dressCode: 'แต่งกายสุภาพตามความสะดวก',
    wageType: 'piece',
    wageAmount: 400,
    wageText: '400 บาท / คลิป (ส่งงานเป็นรอบสัปดาห์)',
    workType: 'hybrid',
    scheduleType: 'flexible',
    workHours: 'ยืดหยุ่น ไม่จำกัดเวลา ส่งงานตรงเวลา',
    vacancies: 2,
    forceFull: false,
    workDates: ['2026-10-10', '2026-10-15', '2026-10-20', '2026-10-25'],
    urgent: false,
    status: 'open',
    description: 'เปิดรับนักศึกษาที่มีใจรักการทำสื่อ คอนเทนต์ ครีเอทีฟ มาร่วมเล่าเรื่องราวกิจกรรมในมหาวิทยาลัย',
    requirements: [
      'ใช้แอป CapCut หรือโปรแกรมตัดต่อ Premiere Pro / Final Cut ได้คล่อง',
      'มีความคิดสร้างสรรค์และเข้าใจเทรนด์โซเชียลมีเดียของวัยรุ่น'
    ],
    benefits: [
      'มีอุปกรณ์และกล้องของมหาวิทยาลัยให้ยืมใช้งาน',
      'ผลงานเผยแพร่ในช่องทาง Official ของมหาวิทยาลัย ใช้เป็น Portfolio ได้'
    ],
    contactInfo: 'Email: pr.media@university.ac.th',
    createdAt: '2026-10-06T16:00:00.000Z'
  },
  {
    id: 'job-106',
    title: 'ผู้ช่วยงานร้านค้าสหกรณ์ & ศูนย์หนังสือมหาวิทยาลัย',
    category: 'ร้านค้าและบริการ',
    company: 'สหกรณ์ร้านค้าและศูนย์หนังสือนิสิต',
    location: 'อาคารกิจกรรมนักศึกษา ชั้น 1',
    jobNature: 'คิดเงินหน้าร้านผ่านระบบ POS จัดเรียงเครื่องเขียน ชุดนักศึกษา และอุปกรณ์การเรียนลงชั้นวาง ตรวจนับสต็อก',
    workEnvironment: 'ร้านค้าติดแอร์ สภาพแวดล้อมเป็นกันเอง มีเพื่อนนักศึกษาและอาจารย์แวะเวียนมาใช้บริการตลอดวัน',
    dressCode: 'ชุดนักศึกษา หรือเสื้อโปโลสุภาพ',
    wageType: 'hour',
    wageAmount: 60,
    wageText: '60 บาท / ชั่วโมง',
    workType: 'onsite',
    scheduleType: 'flexible',
    workHours: 'กะเช้า (08:30-12:30) หรือ กะบ่าย (12:30-16:30) วันจันทร์-ศุกร์',
    vacancies: 3,
    forceFull: false,
    workDates: ['2026-10-12', '2026-10-13', '2026-10-14', '2026-10-15', '2026-10-16'],
    urgent: true,
    status: 'open',
    description: 'ช่วยงานหน้าร้านสหกรณ์ช่วงเปิดเทอม งานสนุก ได้เจอเพื่อนๆ ต่างคณะ',
    requirements: [
      'นักศึกษาปัจจุบันทุกชั้นปี คิดเงินรอบคอบ ซื่อสัตย์สุจริต',
      'มีอัธยาศัยดี ยิ้มแย้มแจ่มใส'
    ],
    benefits: [
      'ส่วนลดค่าเครื่องเขียนและอุปกรณ์การเรียน 15%',
      'น้ำดื่มและขนมทานเล่นระหว่างกะ'
    ],
    contactInfo: 'โทร. 02-123-9999 (พี่ต้อย สหกรณ์)',
    createdAt: '2026-10-07T12:00:00.000Z'
  }
];

const DEFAULT_APPLICATIONS = [
  {
    id: 'app-501',
    trackingCode: 'UNI-6801',
    jobId: 'job-101',
    jobTitle: 'ผู้ช่วยบรรณารักษ์ & บริการยืม-คืนหนังสือ (ห้องสมุดกลาง)',
    applicantName: 'นายพงศธร รัตนเวช',
    nickname: 'พงศ์',
    studentId: '66010145',
    faculty: 'คณะมนุษยศาสตร์',
    department: 'สาขาวิชาสารสนเทศศาสตร์',
    year: 'ปี 3',
    phone: '0812345678',
    email: 'pongsathorn.r@student.ac.th',
    lineId: 'pong_lib',
    age: 21,
    gender: 'ชาย',
    availableDays: ['เสาร์', 'อาทิตย์'],
    availableShifts: ['กะบ่าย (12:00-16:00)', 'กะเย็น (16:00-20:00)'],
    experience: 'เคยเป็นนักเรียนช่วยงานห้องสมุดโรงเรียนมัธยม มีความรู้เรื่องการจัดหมวดหมู่หนังสือครับ',
    status: 'accepted',
    reportingInfo: 'เริ่มปฏิบัติงานวันเสาร์ที่ 10 ต.ค. เวลา 12:00 น. รายงานตัวที่เคาน์เตอร์ชั้น 2 หอสมุดกลาง',
    adminNotes: 'คุณสมบัติตรงตามที่ต้องการ สาขาตรงสาย อนุมัติรับเข้าทำงานทันที',
    createdAt: '2026-10-06T11:20:00.000Z'
  },
  {
    id: 'app-502',
    trackingCode: 'UNI-6802',
    jobId: 'job-103',
    jobTitle: 'สตาฟกิจกรรมงาน Open House & นิทรรศการวิชาการมหาวิทยาลัย',
    applicantName: 'นางสาวกานต์พิชชา วงศ์สว่าง',
    nickname: 'มายด์',
    studentId: '67020890',
    faculty: 'คณะวิทยาการจัดการ',
    department: 'สาขาการตลาด',
    year: 'ปี 2',
    phone: '0898765432',
    email: 'karnpicha.m@student.ac.th',
    lineId: 'mind_karn',
    age: 20,
    gender: 'หญิง',
    availableDays: ['เสาร์', 'อาทิตย์'],
    availableShifts: ['เต็มวัน (8 ชม.)'],
    experience: 'เคยเป็นลีดคณะ และช่วยงานฝ่ายต้อนรับกิจกรรมรับน้องของมหาวิทยาลัยค่ะ',
    status: 'accepted',
    reportingInfo: 'นัดรับเสื้อสตาฟและบรีฟงานวันศุกร์ที่ 16 ต.ค. เวลา 16:30 น. ณ หอประชุมใหญ่',
    adminNotes: 'อนุมัติเข้าร่วมทีมสตาฟฝ่ายต้อนรับและลงทะเบียน',
    createdAt: '2026-10-05T13:45:00.000Z'
  },
  {
    id: 'app-503',
    trackingCode: 'UNI-6803',
    jobId: 'job-102',
    jobTitle: 'ผู้ช่วยดูแลห้องปฏิบัติการคอมพิวเตอร์ (Lab Proctor)',
    applicantName: 'นายณัฐดนัย สมประสงค์',
    nickname: 'นัท',
    studentId: '68030112',
    faculty: 'คณะวิศวกรรมศาสตร์',
    department: 'วิศวกรรมคอมพิวเตอร์',
    year: 'ปี 1',
    phone: '0865551234',
    email: 'natdanai.s@student.ac.th',
    lineId: 'nat_engineer',
    age: 19,
    gender: 'ชาย',
    availableDays: ['จันทร์', 'พุธ', 'ศุกร์'],
    availableShifts: ['กะเช้า (08:30-12:30)'],
    experience: 'สามารถแก้ปัญหาคอมพิวเตอร์และลงโปรแกรมได้ครับ สนใจทำงานระหว่างคาบเรียน',
    status: 'pending',
    reportingInfo: '',
    adminNotes: 'อยู่ระหว่างตรวจสอบตารางเรียนเทียบกับคาบว่างห้องแล็บ',
    createdAt: '2026-10-07T16:10:00.000Z'
  }
];

class DataStore {
  constructor() {
    this.changeListeners = [];
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.JOBS)) {
      localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(this.isCloudMode() ? [] : DEFAULT_JOBS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.APPLICATIONS)) {
      localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(this.isCloudMode() ? [] : DEFAULT_APPLICATIONS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.STUDENTS)) {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH)) {
      const defaultAdmin = {
        username: 'admin',
        password: '1223',
        name: 'ฝ่ายกิจการนิสิต / ผู้ดูแลระบบ',
        isLoggedIn: false
      };
      localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(defaultAdmin));
    } else {
      try {
        const existingAuth = JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH));
        if (existingAuth && existingAuth.password === 'admin123') {
          existingAuth.password = '1223';
          localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(existingAuth));
        }
      } catch (e) {}
    }

    // ถ้าเชื่อมต่อ Supabase อยู่แล้ว ให้ดึงข้อมูลและตั้งตัวดักฟัง Real-time
    if (this.isCloudMode()) {
      this.initSupabaseListeners();
    }
  }

  isCloudMode() {
    return Boolean(window.isSupabaseConnected && window.supabaseClient);
  }

  async fetchTableFromSupabase(tableName, storageKey, notifyType) {
    const sb = window.supabaseClient;
    if (!sb) return;
    try {
      const { data, error } = await sb.from(tableName).select('id, data');
      if (error) {
        console.warn(`Supabase fetch ${tableName} error:`, error.message);
        return;
      }
      const items = (data || []).map(row => ({ id: row.id, ...(row.data || {}) }));
      localStorage.setItem(storageKey, JSON.stringify(items));
      this.notifyChange(notifyType);
    } catch (e) {
      console.warn(`Supabase fetch ${tableName} exception:`, e);
    }
  }

  async upsertToSupabase(tableName, id, record) {
    const sb = window.supabaseClient;
    if (!sb) return { ok: false, error: 'ไม่พบ Supabase Client' };
    try {
      const { error } = await sb.from(tableName).upsert({
        id,
        data: record,
        updated_at: new Date().toISOString()
      });
      if (error) {
        console.error(`Supabase upsert ${tableName} error:`, error.message);
        return { ok: false, error: error.message };
      }
      return { ok: true };
    } catch (e) {
      console.error(`Supabase upsert ${tableName} exception:`, e);
      return { ok: false, error: e.message || 'เกิดข้อผิดพลาด' };
    }
  }

  async deleteFromSupabase(tableName, id) {
    const sb = window.supabaseClient;
    if (!sb) return;
    try {
      const { error } = await sb.from(tableName).delete().eq('id', id);
      if (error) console.error(`Supabase delete ${tableName} error:`, error.message);
    } catch (e) {
      console.error(`Supabase delete ${tableName} exception:`, e);
    }
  }

  // Real-time synchronization กับ Supabase PostgreSQL
  initSupabaseListeners() {
    const sb = window.supabaseClient;
    if (!sb) return;

    this.fetchTableFromSupabase('jobs', STORAGE_KEYS.JOBS, 'jobs');
    this.fetchTableFromSupabase('applications', STORAGE_KEYS.APPLICATIONS, 'applications');
    this.fetchTableFromSupabase('students', STORAGE_KEYS.STUDENTS, 'students');

    sb.channel('pkru-parttime-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jobs' }, () => {
        this.fetchTableFromSupabase('jobs', STORAGE_KEYS.JOBS, 'jobs');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, () => {
        this.fetchTableFromSupabase('applications', STORAGE_KEYS.APPLICATIONS, 'applications');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, () => {
        this.fetchTableFromSupabase('students', STORAGE_KEYS.STUDENTS, 'students');
      })
      .subscribe();
  }

  addChangeListener(fn) {
    if (typeof fn === 'function') {
      this.changeListeners.push(fn);
    }
  }

  notifyChange(type) {
    this.changeListeners.forEach(fn => {
      try { fn(type); } catch (e) { console.error(e); }
    });
  }

  // อัปโหลดข้อมูลขึ้น Supabase Cloud ทันทีด้วยคลิกเดียว
  async syncDemoDataToFirebase() {
    if (!this.isCloudMode()) {
      return { success: false, message: 'ยังไม่ได้ระบุ Supabase Config ใน supabase-config.js' };
    }
    try {
      const jobs = this.getJobs();
      for (const job of jobs) {
        const res = await this.upsertToSupabase('jobs', job.id, job);
        if (!res.ok) return { success: false, message: `jobs: ${res.error}` };
      }
      const apps = this.getApplications();
      for (const app of apps) {
        const res = await this.upsertToSupabase('applications', app.id, app);
        if (!res.ok) return { success: false, message: `applications: ${res.error}` };
      }
      const students = this.getStudents();
      for (const stu of students) {
        const res = await this.upsertToSupabase('students', stu.id, stu);
        if (!res.ok) return { success: false, message: `students: ${res.error}` };
      }
      return { success: true, count: jobs.length };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  // Jobs CRUD
  getJobs() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.JOBS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  getJobById(id) {
    const jobs = this.getJobs();
    return jobs.find(j => j.id === id) || null;
  }

  saveJobs(jobs) {
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(jobs));
    this.notifyChange('jobs');
  }

  async addJob(jobData) {
    const jobs = this.getJobs();
    const newId = 'job-' + Date.now();
    const newJob = {
      id: newId,
      createdAt: new Date().toISOString(),
      status: 'open',
      urgent: false,
      forceFull: false,
      workDates: [],
      jobNature: '',
      workEnvironment: '',
      dressCode: '',
      vacancies: 1,
      ...jobData
    };
    jobs.unshift(newJob);
    this.saveJobs(jobs);

    // Sync to Cloud
    if (this.isCloudMode()) {
      await this.upsertToSupabase('jobs', newId, newJob);
    }

    return newJob;
  }

  async updateJob(id, updatedFields) {
    const jobs = this.getJobs();
    const index = jobs.findIndex(j => j.id === id);
    if (index !== -1) {
      jobs[index] = { ...jobs[index], ...updatedFields, updatedAt: new Date().toISOString() };
      this.saveJobs(jobs);

      // Sync to Cloud
      if (this.isCloudMode()) {
        await this.upsertToSupabase('jobs', id, jobs[index]);
      }

      return jobs[index];
    }
    return null;
  }

  async deleteJob(id) {
    const jobs = this.getJobs();
    const filtered = jobs.filter(j => j.id !== id);
    this.saveJobs(filtered);

    // Sync to Cloud
    if (this.isCloudMode()) {
      await this.deleteFromSupabase('jobs', id);
    }

    return true;
  }

  async toggleJobStatus(id) {
    const jobs = this.getJobs();
    const job = jobs.find(j => j.id === id);
    if (job) {
      job.status = job.status === 'open' ? 'closed' : 'open';
      this.saveJobs(jobs);
      if (this.isCloudMode()) {
        this.upsertToSupabase('jobs', id, job);
      }
      return job.status;
    }
    return null;
  }

  async toggleJobForceFull(id) {
    const jobs = this.getJobs();
    const job = jobs.find(j => j.id === id);
    if (job) {
      job.forceFull = !job.forceFull;
      this.saveJobs(jobs);
      if (this.isCloudMode()) {
        this.upsertToSupabase('jobs', id, job);
      }
      return job.forceFull;
    }
    return false;
  }

  getJobOccupancy(jobId) {
    const job = this.getJobById(jobId);
    if (!job) return { isFull: false, remaining: 0, acceptedCount: 0, vacancies: 0 };

    const apps = this.getApplications();
    const acceptedCount = apps.filter(a => a.jobId === jobId && a.status === 'accepted').length;
    const vacancies = parseInt(job.vacancies) || 1;

    const isFull = Boolean(job.forceFull) || (acceptedCount >= vacancies);
    const remaining = Math.max(0, vacancies - acceptedCount);

    return {
      isFull,
      remaining: isFull ? 0 : remaining,
      acceptedCount,
      vacancies
    };
  }

  getJobsByDate(dateStr) {
    const jobs = this.getJobs().filter(j => j.status === 'open');
    return jobs.filter(job => {
      if (Array.isArray(job.workDates) && job.workDates.includes(dateStr)) {
        return true;
      }
      return false;
    });
  }

  // Applications CRUD
  getApplications() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.APPLICATIONS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  getApplicationById(id) {
    const apps = this.getApplications();
    return apps.find(a => a.id === id || a.trackingCode === id) || null;
  }

  findApplicationByTrackingOrStudentId(query) {
    if (!query) return null;
    const cleanQuery = query.trim().toUpperCase();
    const apps = this.getApplications();
    return apps.filter(a => 
      a.trackingCode.toUpperCase() === cleanQuery || 
      (a.studentId && a.studentId.trim() === cleanQuery) ||
      (a.phone && a.phone.replace(/[^0-9]/g, '') === cleanQuery.replace(/[^0-9]/g, ''))
    );
  }

  saveApplications(apps) {
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(apps));
    this.notifyChange('applications');
  }

  async addApplication(appData) {
    const apps = this.getApplications();
    const newId = 'app-' + Date.now();
    const randomCode = 'UNI-' + Math.floor(6800 + Math.random() * 2000);
    const newApp = {
      id: newId,
      trackingCode: randomCode,
      status: 'pending',
      reportingInfo: '',
      adminNotes: '',
      createdAt: new Date().toISOString(),
      ...appData
    };
    apps.unshift(newApp);
    this.saveApplications(apps);

    // Sync to Cloud
    if (this.isCloudMode()) {
      await this.upsertToSupabase('applications', newId, newApp);
    }

    return newApp;
  }

  async updateApplication(id, updatedFields) {
    const apps = this.getApplications();
    const index = apps.findIndex(a => a.id === id || a.trackingCode === id);
    if (index !== -1) {
      apps[index] = { ...apps[index], ...updatedFields, updatedAt: new Date().toISOString() };
      this.saveApplications(apps);

      // Sync to Cloud
      if (this.isCloudMode()) {
        await this.upsertToSupabase('applications', apps[index].id, apps[index]);
      }

      return apps[index];
    }
    return null;
  }

  async deleteApplication(id) {
    const apps = this.getApplications();
    const filtered = apps.filter(a => a.id !== id);
    this.saveApplications(filtered);

    // Sync to Cloud
    if (this.isCloudMode()) {
      await this.deleteFromSupabase('applications', id);
    }

    return true;
  }

  // Admin Auth
  getAdminAuth() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
      return data ? JSON.parse(data) : { username: 'admin', password: '1223', isLoggedIn: false };
    } catch (e) {
      return { username: 'admin', password: '1223', isLoggedIn: false };
    }
  }

  saveAdminAuth(auth) {
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(auth));
  }

  adminLogin(username, password) {
    const auth = this.getAdminAuth();
    if (auth.password === (password || '').trim()) {
      auth.isLoggedIn = true;
      auth.lastLogin = new Date().toISOString();
      this.saveAdminAuth(auth);
      return { success: true, user: auth };
    }
    return { success: false, message: 'รหัสผ่านไม่ถูกต้อง' };
  }

  adminLogout() {
    const auth = this.getAdminAuth();
    auth.isLoggedIn = false;
    this.saveAdminAuth(auth);
    return true;
  }

  isAdminLoggedIn() {
    const auth = this.getAdminAuth();
    return Boolean(auth && auth.isLoggedIn);
  }

  changeAdminPassword(newPassword, currentPassword) {
    const auth = this.getAdminAuth();
    if (auth.password !== currentPassword) {
      return { success: false, message: 'รหัสผ่านเดิมไม่ถูกต้อง' };
    }
    auth.password = newPassword;
    this.saveAdminAuth(auth);
    return { success: true, message: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว' };
  }

  resetToDefault() {
    localStorage.setItem(STORAGE_KEYS.JOBS, JSON.stringify(DEFAULT_JOBS));
    localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(DEFAULT_APPLICATIONS));
    const auth = this.getAdminAuth();
    auth.username = 'admin';
    auth.password = '1223';
    this.saveAdminAuth(auth);
    this.notifyChange('reset');
    return true;
  }

  exportDataJSON() {
    const data = {
      jobs: this.getJobs(),
      applications: this.getApplications(),
      exportedAt: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  importDataJSON(jsonStr) {
    try {
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed.jobs)) {
        this.saveJobs(parsed.jobs);
      }
      if (Array.isArray(parsed.applications)) {
        this.saveApplications(parsed.applications);
      }
      return { success: true };
    } catch (err) {
      return { success: false, message: 'ไฟล์ข้อมูล JSON ไม่ถูกต้อง: ' + err.message };
    }
  }

  exportApplicationsCSV() {
    const apps = this.getApplications();
    const jobs = this.getJobs();
    const jobMap = {};
    jobs.forEach(j => { jobMap[j.id] = j.title; });

    const headers = [
      'รหัสติดตาม',
      'ตำแหน่งงาน',
      'รหัสนักศึกษา',
      'ชื่อ-นามสกุล',
      'ชื่อเล่น',
      'คณะ',
      'สาขาวิชา',
      'ชั้นปี',
      'เบอร์โทร',
      'อีเมล',
      'LINE ID',
      'วันที่สะดวกทำงาน',
      'กะที่สะดวก',
      'สถานะการพิจารณา',
      'วันที่ยื่นสมัคร',
      'ข้อมูลการรายงานตัว/เริ่มงาน',
      'หมายเหตุเจ้าหน้าที่'
    ];

    const rows = apps.map(a => [
      `"${a.trackingCode}"`,
      `"${a.jobTitle || jobMap[a.jobId] || ''}"`,
      `"${a.studentId || ''}"`,
      `"${a.applicantName || ''}"`,
      `"${a.nickname || ''}"`,
      `"${a.faculty || ''}"`,
      `"${a.department || ''}"`,
      `"${a.year || ''}"`,
      `"${a.phone || ''}"`,
      `"${a.email || ''}"`,
      `"${a.lineId || ''}"`,
      `"${(a.availableDays || []).join(', ')}"`,
      `"${(a.availableShifts || []).join(', ')}"`,
      `"${this.getStatusLabel(a.status)}"`,
      `"${new Date(a.createdAt).toLocaleString('th-TH')}"`,
      `"${(a.reportingInfo || '').replace(/"/g, '""')}"`,
      `"${(a.adminNotes || '').replace(/"/g, '""')}"`
    ]);

    return '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  }

  // ================= STUDENT ACCOUNTS & BLACKLIST =================
  getStudents() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  saveStudents(students) {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    this.notifyChange('students');
  }

  getStudentById(id) {
    return this.getStudents().find(s => s.id === id) || null;
  }

  getStudentByStudentId(studentId) {
    const target = (studentId || '').trim();
    return this.getStudents().find(s => (s.studentId || '').trim() === target) || null;
  }

  isValidUniversityEmail(email) {
    return /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)*pkru\.ac\.th$/i.test((email || '').trim());
  }

  isStudentBanned(student) {
    if (!student || !student.bannedUntil) return false;
    return new Date(student.bannedUntil).getTime() > Date.now();
  }

  getBannedStudents() {
    return this.getStudents().filter(s => this.isStudentBanned(s));
  }

  async registerStudent(data) {
    const email = (data.email || '').trim().toLowerCase();
    const studentId = (data.studentId || '').trim();
    const password = (data.password || '').trim();

    if (!data.profileImage) {
      return { success: false, message: 'กรุณาอัปโหลดรูปโปรไฟล์' };
    }
    if (!this.isValidUniversityEmail(email)) {
      return { success: false, message: 'กรุณาใช้อีเมลของมหาวิทยาลัย (@pkru.ac.th) เท่านั้น' };
    }
    if (password.length < 4) {
      return { success: false, message: 'กรุณาตั้งรหัสผ่านอย่างน้อย 4 ตัวอักษร' };
    }

    const students = this.getStudents();
    if (students.some(s => (s.email || '').toLowerCase() === email)) {
      return { success: false, message: 'อีเมลมหาวิทยาลัยนี้ถูกลงทะเบียนไว้แล้ว' };
    }
    if (students.some(s => (s.studentId || '').trim() === studentId)) {
      return { success: false, message: 'รหัสนักศึกษานี้ถูกลงทะเบียนไว้แล้ว' };
    }

    const newId = 'stu-' + Date.now();
    const newStudent = {
      id: newId,
      studentId,
      fullName: (data.fullName || '').trim(),
      nickname: (data.nickname || '').trim(),
      faculty: (data.faculty || '').trim(),
      department: (data.department || '').trim(),
      year: data.year || 'ปี 1',
      phone: (data.phone || '').trim(),
      lineId: (data.lineId || '').trim(),
      email,
      password,
      profileImage: data.profileImage,
      bannedUntil: null,
      banReason: '',
      banDurationText: '',
      bannedAt: null,
      createdAt: new Date().toISOString()
    };

    students.unshift(newStudent);
    this.saveStudents(students);
    localStorage.setItem(STORAGE_KEYS.STUDENT_SESSION, newId);

    if (this.isCloudMode()) {
      await this.upsertToSupabase('students', newId, newStudent);
    }

    return { success: true, student: newStudent };
  }

  loginStudent(identifier, password) {
    const key = (identifier || '').trim().toLowerCase();
    const pwd = (password || '').trim();
    const students = this.getStudents();
    const student = students.find(
      s => (s.email || '').toLowerCase() === key || (s.studentId || '').trim().toLowerCase() === key
    );

    if (!student || student.password !== pwd) {
      return { success: false, message: 'อีเมล/รหัสนักศึกษา หรือรหัสผ่านไม่ถูกต้อง' };
    }

    if (this.isStudentBanned(student)) {
      return {
        success: false,
        banned: true,
        student,
        message: `บัญชีของคุณถูกระงับการใช้งาน (Blacklist) จนถึงวันที่ ${new Date(student.bannedUntil).toLocaleString('th-TH')}`
      };
    }

    localStorage.setItem(STORAGE_KEYS.STUDENT_SESSION, student.id);
    return { success: true, student };
  }

  getCurrentStudent() {
    const sessionId = localStorage.getItem(STORAGE_KEYS.STUDENT_SESSION);
    if (!sessionId) return null;
    return this.getStudentById(sessionId);
  }

  logoutStudent() {
    localStorage.removeItem(STORAGE_KEYS.STUDENT_SESSION);
  }

  getStudentApplications(student) {
    if (!student) return [];
    const apps = this.getApplications();
    const stuId = (student.studentId || '').trim();
    const stuEmail = (student.email || '').trim().toLowerCase();

    return apps
      .filter(app => {
        if (app.studentAccountId && app.studentAccountId === student.id) return true;
        if (stuId && (app.studentId || '').trim() === stuId) return true;
        if (stuEmail && (app.email || '').trim().toLowerCase() === stuEmail) return true;
        return false;
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  async updateStudentProfile(studentDocId, updates) {
    const students = this.getStudents();
    const idx = students.findIndex(s => s.id === studentDocId);
    if (idx === -1) {
      return { success: false, message: 'ไม่พบบัญชีนักศึกษา' };
    }

    const current = students[idx];
    const newFullName = (updates.fullName ?? current.fullName ?? '').trim();
    const newStudentId = (updates.studentId ?? current.studentId ?? '').trim();
    const newPhone = (updates.phone ?? current.phone ?? '').trim();
    const newProfileImage = updates.profileImage || current.profileImage;

    if (!newFullName) {
      return { success: false, message: 'กรุณากรอกชื่อ - นามสกุล' };
    }
    if (!newStudentId) {
      return { success: false, message: 'กรุณากรอกรหัสนักศึกษา' };
    }
    if (!/^[0-9]{9,10}$/.test(newPhone)) {
      return { success: false, message: 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (ตัวเลข 9-10 หลัก)' };
    }
    if (!newProfileImage) {
      return { success: false, message: 'กรุณาเลือกรูปโปรไฟล์' };
    }

    const duplicateStudentId = students.some(
      s => s.id !== studentDocId && (s.studentId || '').trim() === newStudentId
    );
    if (duplicateStudentId) {
      return { success: false, message: 'รหัสนักศึกษานี้ถูกใช้งานโดยบัญชีอื่นแล้ว' };
    }

    const oldStudentId = (current.studentId || '').trim();
    const stuEmail = (current.email || '').trim().toLowerCase();

    const updatedStudent = {
      ...current,
      fullName: newFullName,
      studentId: newStudentId,
      phone: newPhone,
      profileImage: newProfileImage,
      nickname: (updates.nickname ?? current.nickname ?? '').trim(),
      faculty: (updates.faculty ?? current.faculty ?? '').trim(),
      department: (updates.department ?? current.department ?? '').trim(),
      year: updates.year ?? current.year ?? 'ปี 1',
      lineId: (updates.lineId ?? current.lineId ?? '').trim(),
      updatedAt: new Date().toISOString()
    };

    students[idx] = updatedStudent;
    this.saveStudents(students);

    if (this.isCloudMode()) {
      const stuSync = await this.upsertToSupabase('students', updatedStudent.id, updatedStudent);
      if (!stuSync.ok) {
        students[idx] = current;
        this.saveStudents(students);
        return { success: false, message: `ไม่สามารถบันทึกโปรไฟล์ลง Cloud ได้: ${stuSync.error}` };
      }
    }

    // Sync updated profile info onto existing applications of this student
    const apps = this.getApplications();
    const modifiedApps = [];
    const updatedApps = apps.map(app => {
      const belongsToStudent =
        (app.studentAccountId && app.studentAccountId === studentDocId) ||
        (oldStudentId && (app.studentId || '').trim() === oldStudentId) ||
        (stuEmail && (app.email || '').trim().toLowerCase() === stuEmail);

      if (!belongsToStudent) return app;

      const nextApp = {
        ...app,
        studentAccountId: studentDocId,
        studentId: updatedStudent.studentId,
        applicantName: updatedStudent.fullName,
        nickname: updatedStudent.nickname,
        faculty: updatedStudent.faculty,
        department: updatedStudent.department,
        year: updatedStudent.year,
        phone: updatedStudent.phone,
        lineId: updatedStudent.lineId,
        profileImage: updatedStudent.profileImage,
        updatedAt: new Date().toISOString()
      };
      modifiedApps.push(nextApp);
      return nextApp;
    });

    if (modifiedApps.length > 0) {
      this.saveApplications(updatedApps);
      if (this.isCloudMode()) {
        for (const modApp of modifiedApps) {
          await this.upsertToSupabase('applications', modApp.id, modApp);
        }
      }
    }

    return { success: true, student: updatedStudent };
  }

  async banStudent(studentDocId, durationValue, durationUnit, reason) {
    const students = this.getStudents();
    const idx = students.findIndex(s => s.id === studentDocId || s.studentId === studentDocId);
    if (idx === -1) return { success: false, message: 'ไม่พบบัญชีนักศึกษา' };

    const val = Math.max(1, parseInt(durationValue, 10) || 1);
    const until = new Date();
    let unitLabel = 'วัน';
    if (durationUnit === 'months') {
      until.setMonth(until.getMonth() + val);
      unitLabel = 'เดือน';
    } else {
      until.setDate(until.getDate() + val);
      unitLabel = 'วัน';
    }

    students[idx] = {
      ...students[idx],
      bannedUntil: until.toISOString(),
      banReason: (reason || '').trim() || 'ไม่ระบุเหตุผล',
      banDurationText: `${val} ${unitLabel}`,
      bannedAt: new Date().toISOString()
    };

    this.saveStudents(students);

    if (this.isCloudMode()) {
      await this.upsertToSupabase('students', students[idx].id, students[idx]);
    }

    return { success: true, student: students[idx] };
  }

  async unbanStudent(studentDocId) {
    const students = this.getStudents();
    const idx = students.findIndex(s => s.id === studentDocId);
    if (idx === -1) return false;

    students[idx] = {
      ...students[idx],
      bannedUntil: null,
      banReason: '',
      banDurationText: '',
      bannedAt: null
    };

    this.saveStudents(students);

    if (this.isCloudMode()) {
      await this.upsertToSupabase('students', students[idx].id, students[idx]);
    }

    return true;
  }

  getStatusLabel(status) {
    const labels = {
      pending: 'รอตรวจสอบคุณสมบัติ',
      accepted: 'อนุมัติรับเข้าทำงาน',
      rejected: 'ไม่ผ่านการพิจารณา'
    };
    return labels[status] || status;
  }

  getStatusBadgeClass(status) {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800 border border-amber-300';
      case 'accepted':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
      case 'rejected':
        return 'bg-rose-100 text-rose-800 border border-rose-300';
      default:
        return 'bg-slate-100 text-slate-800 border border-slate-200';
    }
  }
}

window.dataStore = new DataStore();
