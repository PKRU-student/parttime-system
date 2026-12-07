/**
 * University Part-time Job System - Admin Management Logic
 * จัดการงานในมหาวิทยาลัย (ไม่มีการสัมภาษณ์ อนุมัติเริ่มงานตามตารางเรียน)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const loginContainer = document.getElementById('login-container');
  const adminDashboardContainer = document.getElementById('admin-dashboard-container');
  const adminLoginForm = document.getElementById('admin-login-form');
  const adminUsernameInput = document.getElementById('admin-username');
  const adminPasswordInput = document.getElementById('admin-password');
  const btnTogglePwd = document.getElementById('btn-toggle-pwd');
  const btnAdminLogout = document.getElementById('btn-admin-logout');
  const currentAdminName = document.getElementById('current-admin-name');

  // Tabs
  const tabButtons = document.querySelectorAll('.admin-tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const tabJobsBadge = document.getElementById('tab-jobs-badge');
  const tabAppsBadge = document.getElementById('tab-apps-badge');
  const tabStudentsBadge = document.getElementById('tab-students-badge');
  const tabBlacklistBadge = document.getElementById('tab-blacklist-badge');
  const btnGotoApps = document.getElementById('btn-goto-apps');

  // Student History Elements
  const adminStudentsSearch = document.getElementById('admin-students-search');
  const adminStudentsFilter = document.getElementById('admin-students-filter');
  const adminStudentsTableBody = document.getElementById('admin-students-table-body');

  // Blacklist Elements
  const adminBlacklistSearch = document.getElementById('admin-blacklist-search');
  const adminBlacklistTableBody = document.getElementById('admin-blacklist-table-body');
  const btnOpenBanModal = document.getElementById('btn-open-ban-modal');

  // Overview Elements (NO INTERVIEW)
  const metricActiveJobs = document.getElementById('metric-active-jobs');
  const metricTotalApps = document.getElementById('metric-total-apps');
  const metricPendingApps = document.getElementById('metric-pending-apps');
  const metricAcceptedApps = document.getElementById('metric-accepted-apps');
  const overviewRecentTable = document.getElementById('overview-recent-table');

  // Jobs Management Elements
  const adminJobsSearch = document.getElementById('admin-jobs-search');
  const btnOpenAddJob = document.getElementById('btn-open-add-job');
  const adminJobsTableBody = document.getElementById('admin-jobs-table-body');
  const modalJobForm = document.getElementById('modal-job-form');
  const btnCloseJobForm = document.getElementById('btn-close-job-form');
  const btnCancelJobForm = document.getElementById('btn-cancel-job-form');
  const formJobSave = document.getElementById('form-job-save');
  const modalJobFormTitle = document.getElementById('modal-job-form-title');

  // Job Form Inputs
  const formJobId = document.getElementById('form-job-id');
  const jobTitleInput = document.getElementById('job-title');
  const jobLocationInput = document.getElementById('job-location');
  const jobNatureInput = document.getElementById('job-nature');
  const jobDressCodeInput = document.getElementById('job-dress-code');
  const jobWorkDatesInput = document.getElementById('job-work-dates');
  const jobWorkHoursInput = document.getElementById('job-work-hours');
  const jobWageTypeInput = document.getElementById('job-wage-type');
  const jobWageAmountInput = document.getElementById('job-wage-amount');
  const jobDescriptionInput = document.getElementById('job-description');
  const jobRequirementsInput = document.getElementById('job-requirements');
  const jobContactInput = document.getElementById('job-contact');
  const jobVacanciesInput = document.getElementById('job-vacancies');
  const jobUrgentInput = document.getElementById('job-urgent');
  const jobStatusInput = document.getElementById('job-status');
  const jobForceFullInput = document.getElementById('job-force-full');

  // Form Calendar Picker Elements
  const formCalPrev = document.getElementById('form-cal-prev');
  const formCalNext = document.getElementById('form-cal-next');
  const formCalMonthYear = document.getElementById('form-cal-month-year');
  const formCalDaysGrid = document.getElementById('form-cal-days-grid');
  const formCalSelectedChips = document.getElementById('form-cal-selected-chips');
  const formCalSelectedCount = document.getElementById('form-cal-selected-count');
  const btnClearWorkDates = document.getElementById('btn-clear-work-dates');
  let formCalYear = new Date().getFullYear();
  let formCalMonth = new Date().getMonth();
  let selectedFormWorkDates = [];

  // Admin Calendar Elements
  const adminCalMonthYear = document.getElementById('admin-cal-month-year');
  const adminCalGrid = document.getElementById('admin-cal-grid');
  const btnAdminCalPrev = document.getElementById('btn-admin-cal-prev');
  const btnAdminCalNext = document.getElementById('btn-admin-cal-next');
  let adminCalYear = 2026;
  let adminCalMonth = 9;

  // Applications Management Elements
  const adminAppsSearch = document.getElementById('admin-apps-search');
  const adminAppsFilterJob = document.getElementById('admin-apps-filter-job');
  const adminAppsFilterStatus = document.getElementById('admin-apps-filter-status');
  const btnExportCsv = document.getElementById('btn-export-csv');
  const adminAppsTableBody = document.getElementById('admin-apps-table-body');

  // Application Review Modal Elements (NO INTERVIEW)
  const modalAppReview = document.getElementById('modal-app-review');
  const btnCloseAppReview = document.getElementById('btn-close-app-review');
  const btnCancelAppReview = document.getElementById('btn-cancel-app-review');
  const btnSaveAppReview = document.getElementById('btn-save-app-review');
  const btnDeleteAppCurrent = document.getElementById('btn-delete-app-current');
  let currentReviewAppId = null;

  // Settings Elements
  const formChangePwd = document.getElementById('form-change-pwd');
  const pwdCurrent = document.getElementById('pwd-current');
  const pwdNew = document.getElementById('pwd-new');
  const pwdConfirm = document.getElementById('pwd-confirm');
  const btnExportJson = document.getElementById('btn-export-json');
  const inputImportJson = document.getElementById('input-import-json');
  const btnResetDemo = document.getElementById('btn-reset-demo');
  const btnSyncFirebase = document.getElementById('btn-sync-firebase');
  const cloudStatusBadge = document.getElementById('cloud-status-badge');

  checkAuth();

  function checkAuth() {
    if (window.dataStore.isAdminLoggedIn()) {
      showDashboard();
    } else {
      showLogin();
    }
  }

  function showLogin() {
    loginContainer.classList.remove('hidden');
    adminDashboardContainer.classList.add('hidden');
  }

  function showDashboard() {
    loginContainer.classList.add('hidden');
    adminDashboardContainer.classList.remove('hidden');
    
    const auth = window.dataStore.getAdminAuth();
    if (currentAdminName) {
      currentAdminName.textContent = auth.name || 'เจ้าหน้าที่ ' + auth.username;
    }

    updateCloudStatusBadge();
    refreshDashboardData();

    // Listen to real-time changes
    window.dataStore.addChangeListener((type) => {
      refreshDashboardData();
    });
  }

  function updateCloudStatusBadge() {
    if (!cloudStatusBadge) return;
    if (window.dataStore && window.dataStore.isCloudMode()) {
      cloudStatusBadge.className = 'px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-600 flex items-center gap-1.5';
      cloudStatusBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> <span>Supabase Cloud (Online)</span>';
    } else {
      cloudStatusBadge.className = 'px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-950/80 text-amber-300 border border-amber-600 flex items-center gap-1.5';
      cloudStatusBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-400"></span> <span>โหมด Local (รอ Config Supabase)</span>';
    }
  }

  function refreshDashboardData() {
    updateOverviewMetrics();
    renderJobsTable();
    populateJobDropdownFilter();
    renderApplicationsTable();
    renderAdminCalendar();
    renderStudentHistory();
    renderBlacklistTable();
  }

  // Overview Tab Metrics (NO INTERVIEW)
  function updateOverviewMetrics() {
    const jobs = window.dataStore.getJobs();
    const apps = window.dataStore.getApplications();

    const activeJobs = jobs.filter(j => j.status === 'open').length;
    const pendingApps = apps.filter(a => a.status === 'pending').length;
    const acceptedApps = apps.filter(a => a.status === 'accepted').length;

    metricActiveJobs.textContent = activeJobs;
    metricTotalApps.textContent = apps.length;
    metricPendingApps.textContent = pendingApps;
    metricAcceptedApps.textContent = acceptedApps;

    tabJobsBadge.textContent = jobs.length;
    tabAppsBadge.textContent = apps.length;

    overviewRecentTable.innerHTML = '';
    const recent = apps.slice(0, 5);

    if (recent.length === 0) {
      overviewRecentTable.innerHTML = `<tr><td colspan="6" class="px-6 py-8 text-center text-slate-400">ยังไม่มีนิสิตยื่นสมัครในระบบ</td></tr>`;
      return;
    }

    recent.forEach(app => {
      const job = window.dataStore.getJobById(app.jobId);
      const locText = (job && job.location) ? job.location : (app.company || '');
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition';
      tr.innerHTML = `
        <td class="px-6 py-4 font-mono font-bold text-orange-600">${app.trackingCode}</td>
        <td class="px-6 py-4 font-semibold text-slate-900">
          <div>${app.applicantName} <span class="text-slate-400 font-normal">(${app.nickname})</span></div>
          <div class="text-[11px] text-orange-600 font-mono">รหัส: ${app.studentId || '-'}</div>
        </td>
        <td class="px-6 py-4 text-slate-600">
          <div>${app.faculty || '-'}</div>
          <div class="text-[10px] text-slate-400">${app.year || ''}</div>
        </td>
        <td class="px-6 py-4 max-w-xs">
          <div class="font-medium text-slate-800 truncate">${app.jobTitle}</div>
          ${locText ? `<div class="text-[11px] text-orange-600 truncate"><i class="fa-solid fa-location-dot mr-1"></i>${locText}</div>` : ''}
        </td>
        <td class="px-6 py-4">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${window.dataStore.getStatusBadgeClass(app.status)}">
            ${window.dataStore.getStatusLabel(app.status)}
          </span>
        </td>
        <td class="px-6 py-4 text-right">
          <button data-id="${app.id}" class="btn-review-quick px-3 py-1 bg-slate-100 hover:bg-orange-50 text-orange-600 rounded-lg font-medium transition text-xs">
            ตรวจสอบ & อนุมัติ
          </button>
        </td>
      `;

      tr.querySelector('.btn-review-quick').addEventListener('click', () => {
        openApplicationReviewModal(app.id);
      });

      overviewRecentTable.appendChild(tr);
    });
  }

  // Jobs Management Table
  function renderJobsTable() {
    const jobs = window.dataStore.getJobs();
    const query = adminJobsSearch.value.trim().toLowerCase();

    const filtered = jobs.filter(job => {
      if (query) {
        const titleMatch = (job.title || '').toLowerCase().includes(query);
        const locMatch = (job.location || '').toLowerCase().includes(query);
        const compMatch = (job.company || '').toLowerCase().includes(query);
        const natureMatch = (job.jobNature || '').toLowerCase().includes(query);
        if (!titleMatch && !locMatch && !compMatch && !natureMatch) return false;
      }
      return true;
    });

    adminJobsTableBody.innerHTML = '';

    if (filtered.length === 0) {
      adminJobsTableBody.innerHTML = `<tr><td colspan="7" class="px-6 py-8 text-center text-slate-400">ไม่พบตำแหน่งงาน</td></tr>`;
      return;
    }

    filtered.forEach(job => {
      const occupancy = window.dataStore.getJobOccupancy(job.id);
      const isOpen = job.status === 'open';
      const jobApps = window.dataStore.getApplications().filter(a => a.jobId === job.id);
      const pendingCount = jobApps.filter(a => a.status === 'pending').length;

      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition';
      tr.innerHTML = `
        <td class="px-6 py-4 max-w-xs">
          <div class="font-bold text-slate-900 text-sm flex items-center gap-2">
            <span>${job.title}</span>
            ${job.urgent ? '<span class="text-[10px] px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">ด่วน</span>' : ''}
          </div>
          ${job.jobNature ? `
            <div class="text-[11px] text-orange-700 mt-1 line-clamp-1 bg-orange-50/70 p-1 rounded">
              <i class="fa-solid fa-clipboard-list mr-1"></i> ${job.jobNature}
            </div>
          ` : ''}
        </td>
        <td class="px-6 py-4">
          <span class="px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200 font-medium">${job.location || job.company || '-'}</span>
        </td>
        <td class="px-6 py-4 font-bold text-orange-700">
          ${job.wageText || (job.wageAmount + ' บาท')}
        </td>
        <td class="px-6 py-4 text-center">
          <div class="font-bold text-slate-800">${occupancy.vacancies} / ${occupancy.acceptedCount}</div>
          <div class="text-[10px] ${occupancy.isFull ? 'text-rose-500 font-bold' : 'text-emerald-600'}">
            ${occupancy.isFull ? 'เต็มจำนวนแล้ว' : `ว่าง ${occupancy.remaining} ที่`}
          </div>
        </td>
        <td class="px-6 py-4 text-center">
          <button data-job-id="${job.id}" class="btn-toggle-job-full px-2.5 py-1 rounded-full text-[11px] font-bold transition ${occupancy.isFull ? 'bg-rose-100 text-rose-700 hover:bg-rose-200 border border-rose-300' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-300'}">
            <i class="fa-solid ${occupancy.isFull ? 'fa-lock mr-1' : 'fa-lock-open mr-1'}"></i>
            ${occupancy.isFull ? 'คนเต็มแล้ว' : 'ยังไม่เต็ม'}
          </button>
        </td>
        <td class="px-6 py-4 text-center">
          <button data-job-id="${job.id}" class="btn-toggle-job-status px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${isOpen ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}">
            ${isOpen ? 'เปิดรับ' : 'ปิดรับ'}
          </button>
        </td>
        <td class="px-6 py-4 text-right whitespace-nowrap space-x-1">
          <button data-job-id="${job.id}" class="btn-job-applicants px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${pendingCount > 0 ? 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm' : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200'}" title="ดูรายชื่อผู้สมัครและอนุมัติ">
            <i class="fa-solid fa-users mr-1"></i>ผู้สมัคร (${jobApps.length})${pendingCount > 0 ? ` • รอ ${pendingCount}` : ''}
          </button>
          <button data-job-id="${job.id}" class="btn-edit-job p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition" title="แก้ไข">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button data-job-id="${job.id}" class="btn-delete-job p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition" title="ลบ">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </td>
      `;

      tr.querySelector('.btn-job-applicants').addEventListener('click', () => {
        openJobApplicantsModal(job.id);
      });

      tr.querySelector('.btn-toggle-job-full').addEventListener('click', () => {
        window.dataStore.toggleJobForceFull(job.id);
        renderJobsTable();
        renderAdminCalendar();
        updateOverviewMetrics();
      });

      tr.querySelector('.btn-toggle-job-status').addEventListener('click', () => {
        window.dataStore.toggleJobStatus(job.id);
        renderJobsTable();
        updateOverviewMetrics();
      });

      tr.querySelector('.btn-edit-job').addEventListener('click', () => {
        openJobEditModal(job.id);
      });

      tr.querySelector('.btn-delete-job').addEventListener('click', () => {
        confirmDeleteJob(job.id, job.title);
      });

      adminJobsTableBody.appendChild(tr);
    });
  }

  // EmailJS Config & Helper
  const EMAILJS_SERVICE_ID = 'service_24rhs8c';
  const EMAILJS_TEMPLATE_ID = 'template_lu3vq9w';
  const EMAILJS_PUBLIC_KEY = 'BA7sxKd_khoRZUQ5I';

  if (typeof emailjs !== 'undefined') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  async function sendApprovalEmail(app, overrideReportingInfo = '') {
    if (typeof emailjs === 'undefined') {
      return { ok: false, reason: 'โหลด EmailJS SDK ไม่สำเร็จ (กรุณารีเฟรชหน้าเว็บ)' };
    }
    if (!app) {
      return { ok: false, reason: 'ไม่พบข้อมูลใบสมัคร' };
    }
    const stuAccount = app.studentId ? window.dataStore.getStudentByStudentId(app.studentId) : null;
    const toEmail = (app.email || (stuAccount && stuAccount.email) || '').trim();
    if (!toEmail) {
      return { ok: false, reason: 'ใบสมัครนี้ไม่มีอีเมลนักศึกษา' };
    }

    const job = window.dataStore.getJobById(app.jobId);
    const locationText = (job && job.location) ? job.location : (app.company || '-');
    const reportingText = overrideReportingInfo || app.reportingInfo || `รายงานตัวที่ ${locationText}`;

    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        to_email: toEmail,
        student_name: app.applicantName || 'นักศึกษา',
        job_title: app.jobTitle || (job ? job.title : '-'),
        location: locationText,
        reporting_info: reportingText,
        tracking_code: app.trackingCode || '-'
      });
      return { ok: true, toEmail };
    } catch (err) {
      console.error('EmailJS send error:', err);
      const errMsg = (err && (err.text || err.message)) ? (err.text || err.message) : 'เกิดข้อผิดพลาดจาก EmailJS';
      return { ok: false, reason: errMsg };
    }
  }

  // Per-Location / Per-Job Applicant Approval Modal
  function openJobApplicantsModal(jobId) {
    const job = window.dataStore.getJobById(jobId);
    if (!job) return;

    const jobApps = window.dataStore.getApplications().filter(a => a.jobId === jobId);
    const occupancy = window.dataStore.getJobOccupancy(jobId);
    const locationLabel = job.location || job.company || '-';

    const listHtml = jobApps.length === 0
      ? `<div class="py-8 text-center text-slate-400 text-sm">ยังไม่มีนักศึกษาสมัครในสถานที่นี้</div>`
      : jobApps.map(app => {
          const statusCls = window.dataStore.getStatusBadgeClass(app.status);
          const statusTxt = window.dataStore.getStatusLabel(app.status);
          return `
            <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 text-left space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="font-bold text-slate-900 text-sm">${app.applicantName} <span class="text-slate-400 font-normal">(${app.nickname || '-'})</span></div>
                  <div class="text-[11px] text-orange-700 font-mono font-semibold">รหัส: ${app.studentId || '-'} | ${app.faculty || '-'} (${app.year || '-'})</div>
                  <div class="text-[11px] text-slate-500">โทร: ${app.phone || '-'} ${app.lineId ? '| LINE: ' + app.lineId : ''}</div>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${statusCls}">${statusTxt}</span>
              </div>
              <div class="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70">
                ${app.status !== 'accepted' ? `
                  <button type="button" data-action="accept" data-app-id="${app.id}" class="btn-quick-decide px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">
                    ✅ อนุมัติเข้าทำงาน
                  </button>
                ` : ''}
                ${app.status !== 'rejected' ? `
                  <button type="button" data-action="reject" data-app-id="${app.id}" class="btn-quick-decide px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition">
                    ❌ ไม่ผ่าน
                  </button>
                ` : ''}
                <button type="button" data-action="detail" data-app-id="${app.id}" class="btn-quick-decide px-3 py-1 rounded-lg bg-white hover:bg-orange-50 text-orange-700 border border-slate-200 text-xs font-medium ml-auto transition">
                  ⚙️ ตรวจสอบละเอียด
                </button>
              </div>
            </div>
          `;
        }).join('');

    Swal.fire({
      title: `<div class="text-base sm:text-lg font-bold text-slate-900">${job.title}</div><div class="text-xs font-medium text-orange-600 mt-1"><i class="fa-solid fa-location-dot mr-1"></i>สถานที่: ${locationLabel} (อนุมัติแล้ว ${occupancy.acceptedCount}/${occupancy.vacancies} คน)</div>`,
      html: `<div class="space-y-2.5 max-h-96 overflow-y-auto pr-1 mt-2">${listHtml}</div>`,
      width: 640,
      showConfirmButton: true,
      confirmButtonText: 'ปิดหน้าต่าง',
      confirmButtonColor: '#ea580c',
      didOpen: (popup) => {
        popup.querySelectorAll('.btn-quick-decide').forEach(btn => {
          btn.addEventListener('click', async () => {
            const action = btn.getAttribute('data-action');
            const appId = btn.getAttribute('data-app-id');
            if (action === 'accept') {
              const appObj = window.dataStore.getApplicationById(appId);
              const reportText = `รายงานตัวที่ ${locationLabel}`;
              await window.dataStore.updateApplication(appId, {
                status: 'accepted',
                reportingInfo: reportText
              });
              const mailRes = await sendApprovalEmail(appObj, reportText);
              refreshDashboardData();
              await Swal.fire({
                icon: mailRes.ok ? 'success' : 'warning',
                title: mailRes.ok ? 'อนุมัติและส่งอีเมลแล้ว' : 'อนุมัติแล้ว แต่ส่งอีเมลไม่สำเร็จ',
                text: mailRes.ok ? `ส่งแจ้งเตือนไปที่ ${mailRes.toEmail} เรียบร้อย` : `สาเหตุ: ${mailRes.reason}`,
                confirmButtonColor: '#ea580c'
              });
              openJobApplicantsModal(jobId);
            } else if (action === 'reject') {
              window.dataStore.updateApplication(appId, { status: 'rejected' });
              refreshDashboardData();
              openJobApplicantsModal(jobId);
            } else if (action === 'detail') {
              Swal.close();
              openApplicationReviewModal(appId);
            }
          });
        });
      }
    });
  }

  // Form Calendar Picker Helpers
  const thaiMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const thaiMonthsFull = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

  function renderFormCalendar() {
    if (!formCalDaysGrid || !formCalMonthYear) return;
    formCalMonthYear.textContent = `${thaiMonthsFull[formCalMonth]} ${formCalYear + 543}`;
    formCalDaysGrid.innerHTML = '';

    const firstDay = new Date(formCalYear, formCalMonth, 1).getDay();
    const daysInMonth = new Date(formCalYear, formCalMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('div');
      empty.className = 'h-8';
      formCalDaysGrid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const m = String(formCalMonth + 1).padStart(2, '0');
      const d = String(day).padStart(2, '0');
      const dateStr = `${formCalYear}-${m}-${d}`;
      const isSelected = selectedFormWorkDates.includes(dateStr);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = day;
      btn.className = `h-8 rounded-lg text-xs font-medium transition flex items-center justify-center ${
        isSelected
          ? 'bg-orange-600 text-white font-bold shadow-sm'
          : 'hover:bg-orange-100 text-slate-700'
      }`;
      btn.addEventListener('click', () => {
        if (selectedFormWorkDates.includes(dateStr)) {
          selectedFormWorkDates = selectedFormWorkDates.filter(x => x !== dateStr);
        } else {
          selectedFormWorkDates.push(dateStr);
          selectedFormWorkDates.sort();
        }
        syncFormWorkDatesUI();
        renderFormCalendar();
      });
      formCalDaysGrid.appendChild(btn);
    }
  }

  function syncFormWorkDatesUI() {
    jobWorkDatesInput.value = selectedFormWorkDates.join(', ');
    if (formCalSelectedCount) formCalSelectedCount.textContent = selectedFormWorkDates.length;
    if (!formCalSelectedChips) return;

    if (selectedFormWorkDates.length === 0) {
      formCalSelectedChips.innerHTML = '<span class="text-slate-400 italic">ยังไม่ได้เลือกวันที่ทำงาน</span>';
      return;
    }

    formCalSelectedChips.innerHTML = '';
    selectedFormWorkDates.forEach(dateStr => {
      const parts = dateStr.split('-');
      const label = parts.length === 3
        ? `${parseInt(parts[2], 10)} ${thaiMonthsShort[parseInt(parts[1], 10) - 1]} ${parseInt(parts[0], 10) + 543}`
        : dateStr;
      const chip = document.createElement('span');
      chip.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200 font-medium';
      chip.innerHTML = `<span>${label}</span><button type="button" class="hover:text-rose-600 font-bold ml-0.5" aria-label="ลบ">&times;</button>`;
      chip.querySelector('button').addEventListener('click', () => {
        selectedFormWorkDates = selectedFormWorkDates.filter(x => x !== dateStr);
        syncFormWorkDatesUI();
        renderFormCalendar();
      });
      formCalSelectedChips.appendChild(chip);
    });
  }

  if (formCalPrev) {
    formCalPrev.addEventListener('click', () => {
      formCalMonth--;
      if (formCalMonth < 0) { formCalMonth = 11; formCalYear--; }
      renderFormCalendar();
    });
  }
  if (formCalNext) {
    formCalNext.addEventListener('click', () => {
      formCalMonth++;
      if (formCalMonth > 11) { formCalMonth = 0; formCalYear++; }
      renderFormCalendar();
    });
  }
  if (btnClearWorkDates) {
    btnClearWorkDates.addEventListener('click', () => {
      selectedFormWorkDates = [];
      syncFormWorkDatesUI();
      renderFormCalendar();
    });
  }

  // Job Modal (Add/Edit)
  function openJobAddModal() {
    formJobSave.reset();
    formJobId.value = '';
    modalJobFormTitle.textContent = 'เพิ่มตำแหน่งงานใหม่';
    jobUrgentInput.checked = false;
    jobStatusInput.checked = true;
    jobForceFullInput.checked = false;
    selectedFormWorkDates = [];
    const now = new Date();
    formCalYear = now.getFullYear();
    formCalMonth = now.getMonth();
    syncFormWorkDatesUI();
    renderFormCalendar();
    modalJobForm.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function openJobEditModal(jobId) {
    const job = window.dataStore.getJobById(jobId);
    if (!job) return;

    modalJobFormTitle.textContent = 'แก้ไขข้อมูลตำแหน่งงาน';
    formJobId.value = job.id;
    jobTitleInput.value = job.title || '';
    jobLocationInput.value = job.location || job.company || '';
    jobNatureInput.value = job.jobNature || '';
    jobDressCodeInput.value = job.dressCode || '';
    selectedFormWorkDates = Array.isArray(job.workDates) ? [...job.workDates].sort() : [];
    if (selectedFormWorkDates.length > 0) {
      const firstParts = selectedFormWorkDates[0].split('-');
      if (firstParts.length === 3) {
        formCalYear = parseInt(firstParts[0], 10);
        formCalMonth = parseInt(firstParts[1], 10) - 1;
      }
    } else {
      const now = new Date();
      formCalYear = now.getFullYear();
      formCalMonth = now.getMonth();
    }
    syncFormWorkDatesUI();
    renderFormCalendar();

    jobWorkHoursInput.value = job.workHours || '';
    jobWageTypeInput.value = job.wageType || 'hour';
    jobWageAmountInput.value = job.wageAmount || '';
    jobDescriptionInput.value = job.description || '';
    jobRequirementsInput.value = (job.requirements || []).join('\n');
    jobContactInput.value = job.contactInfo || '';
    jobVacanciesInput.value = job.vacancies || 1;
    jobUrgentInput.checked = Boolean(job.urgent);
    jobStatusInput.checked = job.status === 'open';
    jobForceFullInput.checked = Boolean(job.forceFull);

    modalJobForm.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeJobModal() {
    modalJobForm.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Save Job
  formJobSave.addEventListener('submit', (e) => {
    e.preventDefault();

    const jobId = formJobId.value;
    const reqLines = jobRequirementsInput.value.split('\n').map(s => s.trim()).filter(Boolean);
    const datesArr = [...selectedFormWorkDates];
    const wageAmt = parseFloat(jobWageAmountInput.value) || 0;
    const wageUnitMap = { hour: 'ชม.', day: 'วัน', piece: 'งาน' };
    const wageTextFormatted = `${wageAmt} บาท / ${wageUnitMap[jobWageTypeInput.value] || 'งาน'}`;

    const jobData = {
      title: jobTitleInput.value.trim(),
      company: jobLocationInput.value.trim(),
      location: jobLocationInput.value.trim(),
      jobNature: jobNatureInput.value.trim(),
      dressCode: jobDressCodeInput.value.trim(),
      workDates: datesArr,
      workHours: jobWorkHoursInput.value.trim(),
      wageType: jobWageTypeInput.value,
      wageAmount: wageAmt,
      wageText: wageTextFormatted,
      vacancies: parseInt(jobVacanciesInput.value) || 1,
      description: jobDescriptionInput.value.trim(),
      requirements: reqLines,
      contactInfo: jobContactInput.value.trim(),
      urgent: jobUrgentInput.checked,
      status: jobStatusInput.checked ? 'open' : 'closed',
      forceFull: jobForceFullInput.checked
    };

    if (jobId) {
      window.dataStore.updateJob(jobId, jobData);
      Swal.fire({
        icon: 'success',
        title: 'บันทึกการแก้ไขตำแหน่งงานเรียบร้อย',
        timer: 1500,
        showConfirmButton: false
      });
    } else {
      window.dataStore.addJob(jobData);
      Swal.fire({
        icon: 'success',
        title: 'เพิ่มตำแหน่งงานใหม่เรียบร้อย',
        timer: 1500,
        showConfirmButton: false
      });
    }

    closeJobModal();
    refreshDashboardData();
  });

  function confirmDeleteJob(jobId, jobTitle) {
    Swal.fire({
      title: `ลบตำแหน่งงาน?`,
      text: `คุณแน่ใจหรือไม่ว่าต้องการลบตำแหน่ง "${jobTitle}"`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ลบตำแหน่งงาน',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        window.dataStore.deleteJob(jobId);
        refreshDashboardData();
        Swal.fire({
          icon: 'success',
          title: 'ลบเรียบร้อยแล้ว',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  }

  // Admin Calendar
  function renderAdminCalendar() {
    if (!adminCalGrid) return;

    const thaiMonths = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];

    adminCalMonthYear.textContent = `${thaiMonths[adminCalMonth]} ${adminCalYear + 543}`;
    adminCalGrid.innerHTML = '';

    const firstDayIndex = new Date(adminCalYear, adminCalMonth, 1).getDay();
    const totalDaysInMonth = new Date(adminCalYear, adminCalMonth + 1, 0).getDate();
    const prevMonthDays = new Date(adminCalYear, adminCalMonth, 0).getDate();

    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const cell = document.createElement('div');
      cell.className = 'min-h-[85px] p-1.5 rounded-2xl bg-slate-50 text-slate-300 border border-slate-100 flex flex-col justify-between text-xs font-semibold';
      cell.innerHTML = `<span>${prevMonthDays - i}</span>`;
      adminCalGrid.appendChild(cell);
    }

    for (let day = 1; day <= totalDaysInMonth; day++) {
      const monthStr = String(adminCalMonth + 1).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      const dateKey = `${adminCalYear}-${monthStr}-${dayStr}`;

      const cell = document.createElement('div');
      const jobsOnDate = window.dataStore.getJobsByDate(dateKey);

      cell.className = 'min-h-[85px] p-2 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between';

      let jobsBadgeHtml = '';
      if (jobsOnDate.length > 0) {
        jobsBadgeHtml = '<div class="space-y-1 mt-1">';
        jobsOnDate.forEach(j => {
          const occ = window.dataStore.getJobOccupancy(j.id);
          const badgeColor = occ.isFull ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700';
          jobsBadgeHtml += `
            <div class="p-1 rounded text-[10px] font-semibold ${badgeColor} truncate" title="${j.title} (รับ ${occ.vacancies} / อนุมัติ ${occ.acceptedCount})">
              ${j.title}: ${occ.isFull ? 'เต็มแล้ว' : 'ว่าง ' + occ.remaining}
            </div>
          `;
        });
        jobsBadgeHtml += '</div>';
      }

      cell.innerHTML = `
        <div>
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-800">${day}</span>
            <span class="text-[10px] text-slate-400">${jobsOnDate.length} งาน</span>
          </div>
          ${jobsBadgeHtml}
        </div>
      `;

      adminCalGrid.appendChild(cell);
    }

    const currentCells = firstDayIndex + totalDaysInMonth;
    const remainingPadding = (currentCells % 7 === 0) ? 0 : 7 - (currentCells % 7);
    for (let day = 1; day <= remainingPadding; day++) {
      const cell = document.createElement('div');
      cell.className = 'min-h-[85px] p-1.5 rounded-2xl bg-slate-50 text-slate-300 border border-slate-100 flex flex-col justify-between text-xs font-semibold';
      cell.innerHTML = `<span>${day}</span>`;
      adminCalGrid.appendChild(cell);
    }
  }

  // Applications Table (NO INTERVIEW)
  function populateJobDropdownFilter() {
    const jobs = window.dataStore.getJobs();
    const currentVal = adminAppsFilterJob.value;
    adminAppsFilterJob.innerHTML = '<option value="all">ทุกตำแหน่งงาน</option>';
    jobs.forEach(j => {
      const opt = document.createElement('option');
      opt.value = j.id;
      opt.textContent = j.location ? `${j.title} — ${j.location}` : j.title;
      adminAppsFilterJob.appendChild(opt);
    });
    adminAppsFilterJob.value = currentVal;
  }

  function renderApplicationsTable() {
    const apps = window.dataStore.getApplications();
    const query = adminAppsSearch.value.trim().toLowerCase();
    const jobId = adminAppsFilterJob.value;
    const status = adminAppsFilterStatus.value;

    const filtered = apps.filter(app => {
      if (query) {
        const nameMatch = (app.applicantName || '').toLowerCase().includes(query);
        const nickMatch = (app.nickname || '').toLowerCase().includes(query);
        const codeMatch = (app.trackingCode || '').toLowerCase().includes(query);
        const studentIdMatch = (app.studentId || '').includes(query);
        const phoneMatch = (app.phone || '').includes(query);
        if (!nameMatch && !nickMatch && !codeMatch && !studentIdMatch && !phoneMatch) return false;
      }
      if (jobId !== 'all' && app.jobId !== jobId) return false;
      if (status !== 'all' && app.status !== status) return false;
      return true;
    });

    adminAppsTableBody.innerHTML = '';

    if (filtered.length === 0) {
      adminAppsTableBody.innerHTML = `<tr><td colspan="7" class="px-6 py-8 text-center text-slate-400">ไม่พบใบสมัครตามเงื่อนไขที่กำหนด</td></tr>`;
      return;
    }

    filtered.forEach(app => {
      const job = window.dataStore.getJobById(app.jobId);
      const locText = (job && job.location) ? job.location : (app.company || '');
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition';
      tr.innerHTML = `
        <td class="px-6 py-4">
          <div class="font-mono font-bold text-orange-600">${app.trackingCode}</div>
          <div class="text-[10px] text-slate-400">${new Date(app.createdAt).toLocaleDateString('th-TH')}</div>
        </td>
        <td class="px-6 py-4">
          <div class="font-bold text-slate-900">${app.applicantName} (${app.nickname || '-'})</div>
          <div class="text-[11px] text-orange-700 font-mono font-semibold">รหัส: ${app.studentId || '-'}</div>
        </td>
        <td class="px-6 py-4">
          <div class="text-slate-800 font-medium">${app.faculty || '-'}</div>
          <div class="text-[11px] text-slate-400">${app.department || ''} (${app.year || ''})</div>
        </td>
        <td class="px-6 py-4">
          <div class="font-semibold text-slate-800 line-clamp-1">${app.jobTitle}</div>
          ${locText ? `<div class="text-[11px] text-orange-600 line-clamp-1"><i class="fa-solid fa-location-dot mr-1"></i>${locText}</div>` : ''}
        </td>
        <td class="px-6 py-4 text-[11px] text-slate-600">
          ${app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
        </td>
        <td class="px-6 py-4 text-center">
          <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${window.dataStore.getStatusBadgeClass(app.status)}">
            ${window.dataStore.getStatusLabel(app.status)}
          </span>
        </td>
        <td class="px-6 py-4 text-right space-x-1">
          <button data-id="${app.id}" class="btn-review-app px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg font-semibold text-xs transition">
            <i class="fa-solid fa-sliders mr-1"></i> ตรวจสอบ
          </button>
          <button data-id="${app.id}" class="btn-delete-app p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition" title="ลบใบสมัคร">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </td>
      `;

      tr.querySelector('.btn-review-app').addEventListener('click', () => {
        openApplicationReviewModal(app.id);
      });

      tr.querySelector('.btn-delete-app').addEventListener('click', () => {
        confirmDeleteApp(app.id, app.applicantName);
      });

      adminAppsTableBody.appendChild(tr);
    });
  }

  // Application Review Modal (NO INTERVIEW)
  function openApplicationReviewModal(appId) {
    const app = window.dataStore.getApplicationById(appId);
    if (!app) return;

    currentReviewAppId = app.id;

    document.getElementById('rev-tracking-code').textContent = app.trackingCode;
    document.getElementById('rev-applicant-name').textContent = `${app.applicantName} (${app.nickname})`;
    document.getElementById('rev-student-id').textContent = app.studentId || '-';
    document.getElementById('rev-faculty').textContent = app.faculty || '-';
    document.getElementById('rev-dept-year').textContent = `${app.department || '-'} (${app.year || '-'})`;
    document.getElementById('rev-job-title').textContent = app.jobTitle;
    document.getElementById('rev-phone').textContent = app.phone;
    document.getElementById('rev-contact').textContent = `LINE: ${app.lineId || '-'} | Email: ${app.email || '-'}`;
    document.getElementById('rev-experience').textContent = app.experience || 'ไม่มีข้อมูลเพิ่มเติม';

    document.getElementById('rev-status-select').value = app.status || 'pending';
    document.getElementById('rev-reporting-info').value = app.reportingInfo || '';
    document.getElementById('rev-admin-note').value = app.adminNotes || '';

    modalAppReview.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeApplicationReviewModal() {
    modalAppReview.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Save Application Review (NO INTERVIEW)
  btnSaveAppReview.addEventListener('click', async () => {
    if (!currentReviewAppId) return;

    const newStatus = document.getElementById('rev-status-select').value;
    const reportingInfo = document.getElementById('rev-reporting-info').value.trim();
    const adminNotes = document.getElementById('rev-admin-note').value.trim();
    const appObj = window.dataStore.getApplicationById(currentReviewAppId);

    await window.dataStore.updateApplication(currentReviewAppId, {
      status: newStatus,
      reportingInfo,
      adminNotes
    });

    let mailRes = { ok: false, reason: '' };
    if (newStatus === 'accepted' && appObj) {
      mailRes = await sendApprovalEmail(appObj, reportingInfo);
    }

    closeApplicationReviewModal();
    refreshDashboardData();

    Swal.fire({
      icon: (newStatus === 'accepted' && !mailRes.ok) ? 'warning' : 'success',
      title: 'บันทึกผลการพิจารณาเรียบร้อยแล้ว',
      text: newStatus === 'accepted'
        ? (mailRes.ok ? `อนุมัติและส่งอีเมลแจ้งเตือนไปที่ ${mailRes.toEmail} เรียบร้อยแล้ว` : `อนุมัติแล้ว แต่ส่งอีเมลไม่สำเร็จ: ${mailRes.reason}`)
        : '',
      confirmButtonColor: '#ea580c'
    });
  });

  btnDeleteAppCurrent.addEventListener('click', () => {
    if (!currentReviewAppId) return;
    confirmDeleteApp(currentReviewAppId, 'นิสิตท่านนี้');
  });

  function confirmDeleteApp(appId, name) {
    Swal.fire({
      title: `ลบใบสมัคร?`,
      text: `คุณต้องการลบข้อมูลใบสมัครของ "${name}" ใช่หรือไม่`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ลบใบสมัคร',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        window.dataStore.deleteApplication(appId);
        closeApplicationReviewModal();
        refreshDashboardData();
        Swal.fire({
          icon: 'success',
          title: 'ลบใบสมัครสำเร็จ',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  }

  // Export CSV
  btnExportCsv.addEventListener('click', () => {
    const csvContent = window.dataStore.exportApplicationsCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `university_parttime_students_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    Swal.fire({
      icon: 'success',
      title: 'ส่งออกไฟล์ CSV สำเร็จแล้ว',
      timer: 2000,
      showConfirmButton: false
    });
  });

  // Tab switching
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });
  });

  if (btnGotoApps) {
    btnGotoApps.addEventListener('click', () => {
      switchTab('applications');
    });
  }

  function switchTab(tabName) {
    tabButtons.forEach(btn => {
      const isSelected = btn.dataset.tab === tabName;
      if (isSelected) {
        btn.classList.add('text-orange-600', 'border-orange-600', 'font-semibold');
        btn.classList.remove('text-slate-600', 'border-transparent');
      } else {
        btn.classList.remove('text-orange-600', 'border-orange-600', 'font-semibold');
        btn.classList.add('text-slate-600', 'border-transparent');
      }
    });

    tabPanes.forEach(pane => {
      if (pane.id === `tab-content-${tabName}`) {
        pane.classList.remove('hidden');
      } else {
        pane.classList.add('hidden');
      }
    });

    if (tabName === 'calendar') {
      renderAdminCalendar();
    }
  }

  // Auth
  adminLoginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const password = adminPasswordInput.value;

    const res = window.dataStore.adminLogin('', password);
    if (res.success) {
      showDashboard();
      Swal.fire({
        icon: 'success',
        title: 'ยินดีต้อนรับเข้าสู่ระบบเจ้าหน้าที่',
        timer: 1200,
        showConfirmButton: false
      });
    } else {
      Swal.fire({
        icon: 'error',
        title: 'เข้าสู่ระบบไม่สำเร็จ',
        text: res.message || 'รหัสผ่านไม่ถูกต้อง',
        confirmButtonColor: '#ea580c'
      });
    }
  });

  btnAdminLogout.addEventListener('click', () => {
    Swal.fire({
      title: 'ต้องการออกจากระบบหรือไม่?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ออกจากระบบ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444'
    }).then((res) => {
      if (res.isConfirmed) {
        window.dataStore.adminLogout();
        showLogin();
      }
    });
  });

  btnTogglePwd.addEventListener('click', () => {
    const isPwd = adminPasswordInput.type === 'password';
    adminPasswordInput.type = isPwd ? 'text' : 'password';
    btnTogglePwd.innerHTML = isPwd ? '<i class="fa-regular fa-eye-slash text-sm"></i>' : '<i class="fa-regular fa-eye text-sm"></i>';
  });

  // Settings
  formChangePwd.addEventListener('submit', (e) => {
    e.preventDefault();
    if (pwdNew.value !== pwdConfirm.value) {
      Swal.fire({
        icon: 'warning',
        title: 'รหัสผ่านใหม่ไม่ตรงกัน',
        confirmButtonColor: '#2563eb'
      });
      return;
    }

    const res = window.dataStore.changeAdminPassword(pwdNew.value, pwdCurrent.value);
    if (res.success) {
      Swal.fire({
        icon: 'success',
        title: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว',
        timer: 1500,
        showConfirmButton: false
      });
      formChangePwd.reset();
    } else {
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: res.message
      });
    }
  });

  btnExportJson.addEventListener('click', () => {
    const jsonStr = window.dataStore.exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `university_parttime_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  inputImportJson.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      const res = window.dataStore.importDataJSON(content);
      if (res.success) {
        refreshDashboardData();
        Swal.fire({
          icon: 'success',
          title: 'นำเข้าข้อมูลสำเร็จ',
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'นำเข้าข้อมูลไม่สำเร็จ',
          text: res.message
        });
      }
      inputImportJson.value = '';
    };
    reader.readAsText(file);
  });

  if (btnSyncFirebase) {
    btnSyncFirebase.addEventListener('click', async () => {
      if (!window.dataStore.isCloudMode()) {
        Swal.fire({
          icon: 'warning',
          title: 'ยังไม่ได้เชื่อมต่อ Supabase',
          html: `
            <div class="text-left text-xs text-slate-600 space-y-2">
              <p>กรุณาตรวจสอบค่าเชื่อมต่อในไฟล์:</p>
              <div class="p-2 bg-slate-100 rounded font-mono font-bold text-orange-700">js/supabase-config.js</div>
            </div>
          `,
          confirmButtonColor: '#ea580c'
        });
        return;
      }

      Swal.fire({
        title: 'กำลังซิงค์ข้อมูลขึ้น Cloud...',
        text: 'โปรดรอสักครู่ ระบบกำลังอัปโหลดตำแหน่งงานและใบสมัครขึ้น Firestore',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
      });

      const res = await window.dataStore.syncDemoDataToFirebase();
      if (res.success) {
        Swal.fire({
          icon: 'success',
          title: 'ซิงค์ข้อมูลขึ้น Cloud สำเร็จ!',
          text: `อัปโหลดข้อมูลงานและใบสมัครขึ้น Firebase Firestore เรียบร้อยแล้ว ตอนนี้ข้อมูลจะเชื่อมต่อกันแบบ Real-time ทุกเครื่อง`,
          confirmButtonColor: '#2563eb'
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'เกิดข้อผิดพลาดในการซิงค์',
          text: res.message
        });
      }
    });
  }

  btnResetDemo.addEventListener('click', () => {
    Swal.fire({
      title: 'ต้องการรีเซ็ตข้อมูลทั้งหมด?',
      text: 'ข้อมูลงานและใบสมัครจะถูกแทนที่ด้วยข้อมูลตัวอย่างงานในมหาวิทยาลัยเริ่มต้น',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ยืนยันการรีเซ็ต',
      cancelButtonText: 'ยกเลิก'
    }).then((res) => {
      if (res.isConfirmed) {
        window.dataStore.resetToDefault();
        refreshDashboardData();
        Swal.fire({
          icon: 'success',
          title: 'รีเซ็ตข้อมูลตัวอย่างเรียบร้อยแล้ว',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  });

  // Calendar nav
  btnAdminCalPrev.addEventListener('click', () => {
    adminCalMonth--;
    if (adminCalMonth < 0) {
      adminCalMonth = 11;
      adminCalYear--;
    }
    renderAdminCalendar();
  });

  btnAdminCalNext.addEventListener('click', () => {
    adminCalMonth++;
    if (adminCalMonth > 11) {
      adminCalMonth = 0;
      adminCalYear++;
    }
    renderAdminCalendar();
  });

  // Filters
  // ================= STUDENT WORK HISTORY & BLACKLIST =================
  function getGroupedStudents() {
    const apps = window.dataStore.getApplications();
    const regStudents = window.dataStore.getStudents();
    const map = new Map();

    // Start with registered student accounts
    regStudents.forEach(stu => {
      const key = (stu.studentId && stu.studentId.trim()) ? stu.studentId.trim() : stu.id;
      map.set(key, {
        key,
        accountId: stu.id,
        studentId: stu.studentId || '-',
        applicantName: stu.fullName || '-',
        nickname: stu.nickname || '',
        faculty: stu.faculty || '-',
        department: stu.department || '',
        year: stu.year || '',
        phone: stu.phone || '-',
        lineId: stu.lineId || '',
        email: stu.email || '',
        profileImage: stu.profileImage || '',
        studentAccount: stu,
        applications: []
      });
    });

    apps.forEach(app => {
      const key = (app.studentId && app.studentId.trim()) ? app.studentId.trim() : (app.applicantName || 'ไม่ระบุชื่อ').trim();
      if (!map.has(key)) {
        map.set(key, {
          key,
          accountId: app.studentAccountId || '',
          studentId: app.studentId || '-',
          applicantName: app.applicantName || '-',
          nickname: app.nickname || '',
          faculty: app.faculty || '-',
          department: app.department || '',
          year: app.year || '',
          phone: app.phone || '-',
          lineId: app.lineId || '',
          email: app.email || '',
          profileImage: app.profileImage || '',
          studentAccount: null,
          applications: []
        });
      }
      const entry = map.get(key);
      if (!entry.profileImage && app.profileImage) entry.profileImage = app.profileImage;
      entry.applications.push(app);
    });

    return Array.from(map.values());
  }

  function renderStudentHistory() {
    if (!adminStudentsTableBody) return;

    const students = getGroupedStudents();
    if (tabStudentsBadge) tabStudentsBadge.textContent = students.length;

    const query = (adminStudentsSearch ? adminStudentsSearch.value : '').trim().toLowerCase();
    const filterMode = adminStudentsFilter ? adminStudentsFilter.value : 'all';

    const filtered = students.filter(st => {
      const workedApps = st.applications.filter(a => a.status === 'accepted');
      if (filterMode === 'worked' && workedApps.length === 0) return false;
      if (filterMode === 'pending' && workedApps.length > 0) return false;

      if (query) {
        const matchBasic =
          (st.studentId || '').toLowerCase().includes(query) ||
          (st.applicantName || '').toLowerCase().includes(query) ||
          (st.faculty || '').toLowerCase().includes(query);
        const matchJobs = st.applications.some(a => (a.jobTitle || '').toLowerCase().includes(query));
        if (!matchBasic && !matchJobs) return false;
      }
      return true;
    });

    adminStudentsTableBody.innerHTML = '';

    if (filtered.length === 0) {
      adminStudentsTableBody.innerHTML = `<tr><td colspan="5" class="px-6 py-8 text-center text-slate-400">ไม่พบประวัตินักศึกษา</td></tr>`;
      return;
    }

    filtered.forEach(st => {
      const workedApps = st.applications.filter(a => a.status === 'accepted');
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50 transition';

      const jobPills = st.applications.map(a => {
        const badgeCls = a.status === 'accepted'
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : a.status === 'rejected'
            ? 'bg-rose-50 text-rose-700 border-rose-200'
            : 'bg-amber-50 text-amber-700 border-amber-200';
        const icon = a.status === 'accepted' ? '✅' : a.status === 'rejected' ? '❌' : '⏳';
        return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${badgeCls}">${icon} ${a.jobTitle || '-'}</span>`;
      }).join(' ');

      const isBanned = st.studentAccount && window.dataStore.isStudentBanned(st.studentAccount);
      const avatarHtml = st.profileImage
        ? `<img src="${st.profileImage}" alt="" class="w-10 h-10 rounded-full object-cover border border-orange-300 shrink-0 bg-white">`
        : `<div class="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center shrink-0"><i class="fa-solid fa-user"></i></div>`;

      tr.innerHTML = `
        <td class="px-6 py-4">
          <div class="flex items-center gap-3">
            ${avatarHtml}
            <div>
              <div class="font-bold text-slate-900 flex items-center gap-1.5">
                <span>${st.applicantName}</span>
                ${st.nickname ? `<span class="text-slate-400 font-normal">(${st.nickname})</span>` : ''}
                ${isBanned ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">ถูกแบน</span>' : ''}
              </div>
              <div class="text-[11px] text-orange-600 font-mono font-semibold">รหัส: ${st.studentId}</div>
              ${st.email ? `<div class="text-[10px] text-slate-400">${st.email}</div>` : ''}
            </div>
          </div>
        </td>
        <td class="px-6 py-4">
          <div class="text-slate-800 font-medium">${st.faculty}</div>
          <div class="text-[11px] text-slate-400">${st.department} ${st.year ? `(${st.year})` : ''}</div>
          <div class="text-[11px] text-slate-500 mt-0.5"><i class="fa-solid fa-phone mr-1 text-orange-500"></i>${st.phone}</div>
        </td>
        <td class="px-6 py-4 text-center">
          <div class="text-base font-extrabold ${workedApps.length > 0 ? 'text-emerald-600' : 'text-slate-400'}">${workedApps.length} งาน</div>
          <div class="text-[10px] text-slate-400">สมัครทั้งหมด ${st.applications.length} ครั้ง</div>
        </td>
        <td class="px-6 py-4 max-w-sm">
          <div class="flex flex-wrap gap-1">${jobPills || '<span class="text-slate-400 text-[11px]">ยังไม่ได้สมัครงาน</span>'}</div>
        </td>
        <td class="px-6 py-4 text-right whitespace-nowrap space-x-1">
          <button class="btn-view-student-history px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-lg font-semibold text-xs transition">
            <i class="fa-solid fa-clock-rotate-left mr-1"></i> ประวัติ
          </button>
          ${st.studentAccount ? (
            isBanned
              ? `<button class="btn-unban-stu px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-semibold text-xs transition"><i class="fa-solid fa-lock-open mr-1"></i>ปลดแบน</button>`
              : `<button class="btn-ban-stu px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-semibold text-xs transition"><i class="fa-solid fa-ban mr-1"></i>แบน</button>`
          ) : ''}
        </td>
      `;

      tr.querySelector('.btn-view-student-history').addEventListener('click', () => {
        openStudentHistoryModal(st);
      });
      const banBtn = tr.querySelector('.btn-ban-stu');
      if (banBtn) {
        banBtn.addEventListener('click', () => openBanModal(st.studentAccount.id));
      }
      const unbanBtn = tr.querySelector('.btn-unban-stu');
      if (unbanBtn) {
        unbanBtn.addEventListener('click', async () => {
          await window.dataStore.unbanStudent(st.studentAccount.id);
          refreshDashboardData();
          Swal.fire({ icon: 'success', title: 'ปลดแบนเรียบร้อยแล้ว', timer: 1200, showConfirmButton: false });
        });
      }

      adminStudentsTableBody.appendChild(tr);
    });
  }

  function openStudentHistoryModal(st) {
    const itemsHtml = st.applications.map(app => {
      const job = window.dataStore.getJobById(app.jobId);
      const workDatesText = job && Array.isArray(job.workDates) && job.workDates.length > 0
        ? job.workDates.join(', ')
        : 'ไม่ระบุวันที่';
      const locationText = job && job.location ? job.location : (app.company || '-');
      return `
        <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 text-left space-y-1">
          <div class="flex items-center justify-between gap-2">
            <span class="font-bold text-slate-900 text-sm">${app.jobTitle || '-'}</span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold ${window.dataStore.getStatusBadgeClass(app.status)}">
              ${window.dataStore.getStatusLabel(app.status)}
            </span>
          </div>
          <div class="text-xs text-slate-600"><i class="fa-solid fa-location-dot text-orange-500 mr-1"></i> สถานที่: ${locationText}</div>
          <div class="text-xs text-slate-600"><i class="fa-solid fa-calendar-days text-orange-500 mr-1"></i> วันที่ทำงาน: ${workDatesText}</div>
          <div class="text-[11px] text-slate-400">รหัสติดตาม: ${app.trackingCode || '-'}</div>
        </div>
      `;
    }).join('');

    Swal.fire({
      title: `ประวัตินักศึกษา: ${st.applicantName}`,
      html: `
        <div class="text-left text-xs text-slate-600 mb-3 p-3 rounded-xl bg-orange-50 border border-orange-200">
          <div><b>รหัสนักศึกษา:</b> ${st.studentId}</div>
          <div><b>คณะ / ชั้นปี:</b> ${st.faculty} ${st.department ? '- ' + st.department : ''} (${st.year || '-'})</div>
          <div><b>เบอร์โทร:</b> ${st.phone} ${st.lineId ? '| <b>LINE:</b> ' + st.lineId : ''}</div>
        </div>
        <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
          ${itemsHtml}
        </div>
      `,
      width: 600,
      confirmButtonText: 'ปิดหน้าต่าง',
      confirmButtonColor: '#ea580c'
    });
  }

  if (adminStudentsSearch) adminStudentsSearch.addEventListener('input', renderStudentHistory);
  if (adminStudentsFilter) adminStudentsFilter.addEventListener('change', renderStudentHistory);

  // ================= BLACKLIST MANAGEMENT =================
  function renderBlacklistTable() {
    if (!adminBlacklistTableBody) return;
    const bannedList = window.dataStore.getBannedStudents();
    if (tabBlacklistBadge) tabBlacklistBadge.textContent = bannedList.length;

    const query = (adminBlacklistSearch ? adminBlacklistSearch.value : '').trim().toLowerCase();
    const filtered = bannedList.filter(stu => {
      if (!query) return true;
      return (
        (stu.studentId || '').toLowerCase().includes(query) ||
        (stu.fullName || '').toLowerCase().includes(query) ||
        (stu.email || '').toLowerCase().includes(query)
      );
    });

    adminBlacklistTableBody.innerHTML = '';
    if (filtered.length === 0) {
      adminBlacklistTableBody.innerHTML = `<tr><td colspan="5" class="px-6 py-8 text-center text-slate-400">ไม่มีนักศึกษาในแบล็คลิสต์</td></tr>`;
      return;
    }

    filtered.forEach(stu => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-rose-50/30 transition';
      tr.innerHTML = `
        <td class="px-6 py-4">
          <div class="flex items-center gap-3">
            <img src="${stu.profileImage || 'images/logo.jpg'}" alt="" class="w-10 h-10 rounded-full object-cover border border-rose-300 bg-white">
            <div>
              <div class="font-bold text-slate-900">${stu.fullName}</div>
              <div class="text-[11px] text-rose-700 font-mono font-semibold">รหัส: ${stu.studentId}</div>
            </div>
          </div>
        </td>
        <td class="px-6 py-4">
          <div class="text-slate-700">${stu.email || '-'}</div>
          <div class="text-[11px] text-slate-400">${stu.phone || '-'}</div>
        </td>
        <td class="px-6 py-4">
          <span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 font-bold text-[11px]">${stu.banDurationText || '-'}</span>
          <div class="text-[11px] text-slate-500 mt-1">ถึง: ${new Date(stu.bannedUntil).toLocaleString('th-TH')}</div>
        </td>
        <td class="px-6 py-4 max-w-xs text-slate-700">
          ${stu.banReason || '-'}
        </td>
        <td class="px-6 py-4 text-right">
          <button class="btn-unban-row px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs transition">
            <i class="fa-solid fa-lock-open mr-1"></i> ปลดแบน
          </button>
        </td>
      `;

      tr.querySelector('.btn-unban-row').addEventListener('click', async () => {
        await window.dataStore.unbanStudent(stu.id);
        refreshDashboardData();
        Swal.fire({ icon: 'success', title: `ปลดแบน ${stu.fullName} แล้ว`, timer: 1200, showConfirmButton: false });
      });

      adminBlacklistTableBody.appendChild(tr);
    });
  }

  function openBanModal(preselectedStudentId = '') {
    const students = window.dataStore.getStudents();
    if (students.length === 0) {
      Swal.fire({ icon: 'info', title: 'ยังไม่มีนักศึกษาลงทะเบียนในระบบ', confirmButtonColor: '#ea580c' });
      return;
    }

    const optionsHtml = students.map(s =>
      `<option value="${s.id}" ${s.id === preselectedStudentId ? 'selected' : ''}>${s.studentId} - ${s.fullName} (${s.email})</option>`
    ).join('');

    Swal.fire({
      title: 'แบนนักศึกษา (Blacklist)',
      html: `
        <div class="text-left space-y-3 text-sm mt-2">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">เลือกนักศึกษา</label>
            <select id="swal-ban-student" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${optionsHtml}</select>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">จำนวนระยะเวลา</label>
              <input type="number" id="swal-ban-duration" min="1" value="7" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">หน่วยเวลา</label>
              <select id="swal-ban-unit" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
                <option value="days">วัน (Days)</option>
                <option value="months">เดือน (Months)</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">เหตุผลการแบน</label>
            <textarea id="swal-ban-reason" rows="2" placeholder="เช่น ขาดงานโดยไม่แจ้งล่วงหน้า..." class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"></textarea>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'ยืนยันการแบน',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#e11d48',
      preConfirm: () => {
        const studentId = document.getElementById('swal-ban-student').value;
        const duration = parseInt(document.getElementById('swal-ban-duration').value, 10);
        const unit = document.getElementById('swal-ban-unit').value;
        const reason = document.getElementById('swal-ban-reason').value.trim();
        if (!duration || duration < 1) {
          Swal.showValidationMessage('กรุณากรอกจำนวนวันหรือเดือนให้ถูกต้อง');
          return false;
        }
        return { studentId, duration, unit, reason };
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        const { studentId, duration, unit, reason } = result.value;
        await window.dataStore.banStudent(studentId, duration, unit, reason);
        refreshDashboardData();
        Swal.fire({ icon: 'success', title: 'เพิ่มเข้าแบล็คลิสต์เรียบร้อยแล้ว', timer: 1400, showConfirmButton: false });
      }
    });
  }

  if (adminBlacklistSearch) adminBlacklistSearch.addEventListener('input', renderBlacklistTable);
  if (btnOpenBanModal) btnOpenBanModal.addEventListener('click', () => openBanModal());

  adminJobsSearch.addEventListener('input', renderJobsTable);
  btnOpenAddJob.addEventListener('click', openJobAddModal);
  btnCloseJobForm.addEventListener('click', closeJobModal);
  btnCancelJobForm.addEventListener('click', closeJobModal);

  adminAppsSearch.addEventListener('input', renderApplicationsTable);
  adminAppsFilterJob.addEventListener('change', renderApplicationsTable);
  adminAppsFilterStatus.addEventListener('change', renderApplicationsTable);
  btnCloseAppReview.addEventListener('click', closeApplicationReviewModal);
  btnCancelAppReview.addEventListener('click', closeApplicationReviewModal);
});
