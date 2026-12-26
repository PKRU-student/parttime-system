/**
 * University Part-time Job System - User Facing Portal Logic
 * ระบบหางานในมหาวิทยาลัย (ไม่มีการสัมภาษณ์)
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentJobs = [];
  let selectedScheduleFilter = 'all';
  let activeModalJobId = null;

  // Calendar State (Default: October 2026)
  let calendarYear = 2026;
  let calendarMonth = 9; // 0-indexed: 9 = October
  let selectedDateStr = null;

  // View Switcher DOM Elements
  const viewModeList = document.getElementById('view-mode-list');
  const viewModeCalendar = document.getElementById('view-mode-calendar');
  const sectionListView = document.getElementById('section-list-view');
  const sectionCalendarView = document.getElementById('section-calendar-view');
  const filterContainer = document.getElementById('filter-container');

  // List View DOM Elements
  const jobsGrid = document.getElementById('jobs-grid');
  const resultsCountEl = document.getElementById('results-count');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('search-input');
  const filterCategory = document.getElementById('filter-category');
  const filterQuotaStatus = document.getElementById('filter-quota-status');
  const sortSelect = document.getElementById('sort-select');
  const btnSearchTrigger = document.getElementById('btn-search-trigger');
  const activeFilterIndicator = document.getElementById('active-filter-indicator');
  const btnResetFilters = document.getElementById('btn-reset-filters');
  const btnEmptyReset = document.getElementById('btn-empty-reset');

  // Calendar DOM Elements
  const calendarMonthYear = document.getElementById('calendar-month-year');
  const calendarDaysGrid = document.getElementById('calendar-days-grid');
  const btnCalPrev = document.getElementById('btn-cal-prev');
  const btnCalNext = document.getElementById('btn-cal-next');
  const btnCalToday = document.getElementById('btn-cal-today');
  const calendarDateDetails = document.getElementById('calendar-date-details');
  const selectedDateTitle = document.getElementById('selected-date-title');
  const selectedDateJobsList = document.getElementById('selected-date-jobs-list');
  const btnCloseDateDetails = document.getElementById('btn-close-date-details');

  // Modals
  const jobDetailModal = document.getElementById('job-detail-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBackBtn = document.getElementById('modal-back-btn');
  const modalApplyBtn = document.getElementById('modal-apply-btn');

  const applyModal = document.getElementById('apply-modal');
  const applyCloseBtn = document.getElementById('apply-close-btn');
  const applyCancelBtn = document.getElementById('apply-cancel-btn');
  const applyForm = document.getElementById('apply-form');

  const trackingModal = document.getElementById('tracking-modal');
  const btnOpenTracking = document.getElementById('btn-open-tracking');
  const trackingCloseBtn = document.getElementById('tracking-close-btn');
  const btnDoTrack = document.getElementById('btn-do-track');
  const trackingSearchInput = document.getElementById('tracking-search-input');
  const trackingResultsArea = document.getElementById('tracking-results-area');

  // Initialize
  initViewSwitcher();
  loadAndRenderJobs();
  renderCalendar();
  setupEventListeners();

  // View Switcher logic
  function initViewSwitcher() {
    viewModeList.addEventListener('click', () => {
      viewModeList.className = 'px-5 py-2 rounded-xl text-sm font-bold bg-white text-orange-600 shadow-sm transition flex items-center gap-2';
      viewModeCalendar.className = 'px-5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-2';
      sectionListView.classList.remove('hidden');
      sectionCalendarView.classList.add('hidden');
      if (filterContainer) filterContainer.classList.remove('hidden');
    });

    viewModeCalendar.addEventListener('click', () => {
      viewModeCalendar.className = 'px-5 py-2 rounded-xl text-sm font-bold bg-white text-orange-600 shadow-sm transition flex items-center gap-2';
      viewModeList.className = 'px-5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-2';
      sectionCalendarView.classList.remove('hidden');
      sectionListView.classList.add('hidden');
      if (filterContainer) filterContainer.classList.add('hidden');
      renderCalendar();
    });
  }

  // ================= LIST VIEW LOGIC =================
  function loadAndRenderJobs() {
    const allJobs = window.dataStore.getJobs().filter(j => j.status === 'open');
    currentJobs = filterAndSortJobs(allJobs);
    renderJobCards(currentJobs);
    updateResultsCount(currentJobs.length);
  }

  function filterAndSortJobs(jobs) {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const category = filterCategory ? filterCategory.value : 'all';
    const quotaStatus = filterQuotaStatus ? filterQuotaStatus.value : 'all';
    const schedule = selectedScheduleFilter;
    const sort = sortSelect ? sortSelect.value : 'newest';

    let filtered = jobs.filter(job => {
      const occupancy = window.dataStore.getJobOccupancy(job.id);

      // Search matching
      if (query) {
        const titleMatch = (job.title || '').toLowerCase().includes(query);
        const compMatch = (job.company || '').toLowerCase().includes(query);
        const locMatch = (job.location || '').toLowerCase().includes(query);
        const natureMatch = (job.jobNature || '').toLowerCase().includes(query);
        if (!titleMatch && !compMatch && !locMatch && !natureMatch) return false;
      }

      if (category !== 'all' && job.category !== category) return false;

      if (schedule !== 'all' && job.scheduleType !== schedule && job.scheduleType !== 'flexible') {
        return false;
      }

      if (quotaStatus === 'available' && occupancy.isFull) return false;
      if (quotaStatus === 'full' && !occupancy.isFull) return false;

      return true;
    });

    filtered.sort((a, b) => {
      if (sort === 'wage-high') {
        return (b.wageAmount || 0) - (a.wageAmount || 0);
      } else if (sort === 'wage-low') {
        return (a.wageAmount || 0) - (b.wageAmount || 0);
      } else {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    const isFiltered = query || category !== 'all' || quotaStatus !== 'all' || schedule !== 'all';
    if (activeFilterIndicator) {
      activeFilterIndicator.classList.toggle('hidden', !isFiltered);
    }

    return filtered;
  }

  function renderJobCards(jobs) {
    jobsGrid.innerHTML = '';

    if (jobs.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');

    jobs.forEach(job => {
      const card = createJobCardElement(job);
      jobsGrid.appendChild(card);
    });
  }

  function createJobCardElement(job) {
    const card = document.createElement('div');
    card.className = 'job-card bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col justify-between hover:border-orange-400 transition cursor-pointer';

    const occupancy = window.dataStore.getJobOccupancy(job.id);

    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          ${job.location ? `
            <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200 truncate max-w-[60%]">
              <i class="fa-solid fa-location-dot mr-1"></i>${job.location}
            </span>
          ` : '<span></span>'}
          ${occupancy.isFull ? `
            <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 border border-rose-300 flex items-center gap-1">
              <i class="fa-solid fa-circle-xmark text-rose-600"></i>
              <span>คนเต็มแล้ว</span>
            </span>
          ` : `
            <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300 flex items-center gap-1">
              <i class="fa-solid fa-circle-check text-emerald-600"></i>
              <span>ว่างอีก ${occupancy.remaining} ที่</span>
            </span>
          `}
        </div>

        <h3 class="text-lg font-bold text-slate-900 group-hover:text-orange-600 line-clamp-2 leading-snug">
          ${job.title}
        </h3>
        <p class="text-xs font-medium text-slate-500 mt-1 flex items-center gap-1.5">
          <i class="fa-solid fa-building-columns text-orange-500"></i>
          <span class="truncate">${job.company}</span>
        </p>

        <!-- Wage -->
        <div class="mt-3.5 p-3 rounded-2xl bg-orange-50/70 border border-orange-100 flex items-center justify-between">
          <span class="text-xs font-medium text-slate-600">ค่าตอบแทนนักศึกษา</span>
          <span class="text-base font-extrabold text-orange-700">${job.wageText || (job.wageAmount + ' บาท')}</span>
        </div>

        <!-- ลักษณะงาน -->
        ${job.jobNature ? `
          <div class="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
            <span class="font-bold text-slate-700 flex items-center gap-1 mb-0.5">
              <i class="fa-solid fa-briefcase text-orange-500 text-[11px]"></i> ลักษณะงาน:
            </span>
            <p class="text-slate-600 line-clamp-2 leading-relaxed">${job.jobNature}</p>
          </div>
        ` : ''}

        <div class="mt-3 space-y-1 text-xs text-slate-500">
          <div class="flex items-start gap-2">
            <i class="fa-solid fa-location-dot mt-0.5 text-rose-400 shrink-0"></i>
            <span class="line-clamp-1">${job.location}</span>
          </div>
          <div class="flex items-start gap-2">
            <i class="fa-solid fa-clock mt-0.5 text-amber-500 shrink-0"></i>
            <span class="line-clamp-1">${job.workHours || 'จัดตามเวลาว่าง'}</span>
          </div>
        </div>
      </div>

      <div class="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <span class="text-[11px] text-slate-400">
          <i class="fa-solid fa-user-check text-emerald-500 mr-1"></i> ไม่ต้องสัมภาษณ์
        </span>
        <button 
          data-job-id="${job.id}" 
          class="btn-view-job px-4 py-2 rounded-xl ${occupancy.isFull ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-orange-600 text-white hover:bg-orange-700'} font-medium text-xs shadow-sm transition flex items-center gap-1.5"
        >
          <span>${occupancy.isFull ? 'ดูรายละเอียด' : 'ดูงาน & สมัคร'}</span>
          <i class="fa-solid fa-angle-right text-[10px]"></i>
        </button>
      </div>
    `;

    card.addEventListener('click', () => {
      openJobModal(job.id);
    });

    return card;
  }

  function updateResultsCount(count) {
    if (resultsCountEl) {
      resultsCountEl.textContent = `${count} ตำแหน่ง`;
    }
  }

  // ================= CALENDAR VIEW LOGIC =================
  function renderCalendar() {
    const thaiMonths = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];

    calendarMonthYear.textContent = `${thaiMonths[calendarMonth]} ${calendarYear + 543}`;
    calendarDaysGrid.innerHTML = '';

    const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay();
    const totalDaysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const prevMonthDays = new Date(calendarYear, calendarMonth, 0).getDate();

    // 1. Previous month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const cell = document.createElement('div');
      cell.className = 'min-h-[90px] sm:min-h-[110px] p-1.5 sm:p-2 rounded-2xl bg-slate-50/60 text-slate-300 border border-slate-100 flex flex-col justify-between';
      cell.innerHTML = `<span class="text-xs font-semibold">${dayNum}</span>`;
      calendarDaysGrid.appendChild(cell);
    }

    // 2. Current month days
    for (let day = 1; day <= totalDaysInMonth; day++) {
      const monthStr = String(calendarMonth + 1).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      const dateKey = `${calendarYear}-${monthStr}-${dayStr}`;

      const cell = document.createElement('div');
      const isToday = (calendarYear === 2026 && calendarMonth === 9 && day === 8);
      const isSelected = selectedDateStr === dateKey;

      cell.className = `min-h-[90px] sm:min-h-[110px] p-1.5 sm:p-2 rounded-2xl border transition flex flex-col justify-between cursor-pointer hover:shadow-md ${
        isSelected ? 'bg-orange-50/80 border-orange-400 ring-2 ring-orange-400' :
        isToday ? 'bg-amber-50/70 border-amber-300 ring-1 ring-amber-300' : 'bg-white border-slate-200 hover:border-orange-300'
      }`;

      const jobsOnDate = window.dataStore.getJobsByDate(dateKey);

      let badgesHtml = '';
      if (jobsOnDate.length > 0) {
        badgesHtml = '<div class="space-y-1 mt-1 overflow-hidden">';
        jobsOnDate.slice(0, 2).forEach(j => {
          const occ = window.dataStore.getJobOccupancy(j.id);
          const badgeClass = occ.isFull 
            ? 'bg-rose-100 text-rose-800 border-rose-200' 
            : 'bg-emerald-100 text-emerald-800 border-emerald-200';
          const statusText = occ.isFull ? 'เต็มแล้ว' : `ว่าง ${occ.remaining}`;
          badgesHtml += `
            <div class="px-1.5 py-0.5 rounded text-[10px] font-semibold border ${badgeClass} truncate flex items-center justify-between" title="${j.title} (${statusText})">
              <span class="truncate">${j.title}</span>
              <span class="ml-1 shrink-0 text-[9px] font-bold">${statusText}</span>
            </div>
          `;
        });

        if (jobsOnDate.length > 2) {
          badgesHtml += `<div class="text-[10px] text-slate-400 font-semibold text-center">+${jobsOnDate.length - 2} งานเพิ่มเติม</div>`;
        }
        badgesHtml += '</div>';
      }

      cell.innerHTML = `
        <div>
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold ${isToday ? 'text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded-full' : 'text-slate-800'}">${day}</span>
            ${jobsOnDate.length > 0 ? `
              <span class="w-2 h-2 rounded-full ${jobsOnDate.some(j => !window.dataStore.getJobOccupancy(j.id).isFull) ? 'bg-emerald-500' : 'bg-rose-500'}"></span>
            ` : ''}
          </div>
          ${badgesHtml}
        </div>
      `;

      cell.addEventListener('click', () => {
        selectCalendarDate(dateKey, day, thaiMonths[calendarMonth]);
      });

      calendarDaysGrid.appendChild(cell);
    }

    // 3. Next month padding
    const currentCells = firstDayIndex + totalDaysInMonth;
    const remainingPadding = (currentCells % 7 === 0) ? 0 : 7 - (currentCells % 7);
    for (let day = 1; day <= remainingPadding; day++) {
      const cell = document.createElement('div');
      cell.className = 'min-h-[90px] sm:min-h-[110px] p-1.5 sm:p-2 rounded-2xl bg-slate-50/60 text-slate-300 border border-slate-100 flex flex-col justify-between';
      cell.innerHTML = `<span class="text-xs font-semibold">${day}</span>`;
      calendarDaysGrid.appendChild(cell);
    }
  }

  function selectCalendarDate(dateKey, day, monthName) {
    selectedDateStr = dateKey;
    renderCalendar();

    const jobsOnDate = window.dataStore.getJobsByDate(dateKey);
    selectedDateTitle.textContent = `วันที่ ${day} ${monthName} ${calendarYear + 543} (พบ ${jobsOnDate.length} ตำแหน่งงาน)`;
    selectedDateJobsList.innerHTML = '';

    if (jobsOnDate.length === 0) {
      selectedDateJobsList.innerHTML = `
        <div class="col-span-full py-8 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <i class="fa-regular fa-calendar-xmark text-3xl mb-2 text-slate-300"></i>
          <p class="text-sm font-semibold text-slate-600">ไม่มีตารางงานที่เปิดรับในวันนี้</p>
        </div>
      `;
    } else {
      jobsOnDate.forEach(job => {
        const card = createJobCardElement(job);
        selectedDateJobsList.appendChild(card);
      });
    }

    calendarDateDetails.classList.remove('hidden');
    calendarDateDetails.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ================= MODAL LOGIC =================
  function openJobModal(jobId) {
    const job = window.dataStore.getJobById(jobId);
    if (!job) return;

    activeModalJobId = jobId;
    const occupancy = window.dataStore.getJobOccupancy(job.id);

    const badgesContainer = document.getElementById('modal-badges');
    badgesContainer.innerHTML = `
      ${job.category ? `
        <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200">
          ${job.category}
        </span>
      ` : ''}
      <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
        <i class="fa-solid fa-check mr-1"></i> ไม่ต้องสัมภาษณ์
      </span>
      ${occupancy.isFull ? `
        <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-300">
          <i class="fa-solid fa-circle-xmark mr-1"></i> คนเต็มแล้ว
        </span>
      ` : `
        <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300">
          <i class="fa-solid fa-circle-check mr-1"></i> ว่างอีก ${occupancy.remaining} อัตรา
        </span>
      `}
    `;

    // Occupancy Banner
    const quotaBanner = document.getElementById('modal-quota-banner');
    if (occupancy.isFull) {
      quotaBanner.className = 'p-4 rounded-2xl flex items-center justify-between border bg-rose-50 border-rose-200 text-rose-800';
      quotaBanner.innerHTML = `
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center text-lg shrink-0">
            <i class="fa-solid fa-user-xmark"></i>
          </div>
          <div>
            <div class="font-bold text-sm">ตำแหน่งนี้มีนิสิต/นักศึกษาได้รับการอนุมัติครบแล้ว (คนเต็มแล้ว)</div>
            <div class="text-xs text-rose-600">รับ ${occupancy.vacancies} อัตรา | อนุมัติแล้ว ${occupancy.acceptedCount} คน</div>
          </div>
        </div>
        <span class="px-3 py-1 bg-rose-600 text-white text-xs font-bold rounded-lg shrink-0">ปิดรับสมัคร</span>
      `;
    } else {
      quotaBanner.className = 'p-4 rounded-2xl flex items-center justify-between border bg-emerald-50 border-emerald-200 text-emerald-800';
      quotaBanner.innerHTML = `
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-lg shrink-0">
            <i class="fa-solid fa-circle-check"></i>
          </div>
          <div>
            <div class="font-bold text-sm">เปิดรับสมัครอยู่! ไม่ต้องสัมภาษณ์ (อนุมัติเริ่มงานตามตารางเรียน)</div>
            <div class="text-xs text-emerald-600">รับทั้งหมด ${occupancy.vacancies} อัตรา | ว่างอีก <span class="font-bold">${occupancy.remaining}</span> อัตรา</div>
          </div>
        </div>
        <span class="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg shrink-0">ว่างอยู่</span>
      `;
    }

    document.getElementById('modal-job-title').textContent = job.title;
    document.getElementById('modal-company').innerHTML = `<i class="fa-solid fa-building-columns"></i> ${job.company}`;
    document.getElementById('modal-wage').textContent = job.wageText || (job.wageAmount + ' บาท');

    const workTypeMap = { onsite: 'ในมหาวิทยาลัย (On-site)', wfh: 'ออนไลน์ (Online)', hybrid: 'ไฮบริด (Hybrid)' };
    document.getElementById('modal-work-type').textContent = workTypeMap[job.workType] || job.workType;

    const scheduleMap = {
      weekday: 'วันธรรมดา (จันทร์-ศุกร์)',
      weekend: 'เสาร์-อาทิตย์',
      flexible: 'จัดตารางตามเวลาว่าง',
      night: 'กะเย็น'
    };
    document.getElementById('modal-schedule').textContent = scheduleMap[job.scheduleType] || 'ยืดหยุ่น';
    document.getElementById('modal-vacancies').textContent = `${job.vacancies} อัตรา (อนุมัติแล้ว ${occupancy.acceptedCount})`;

    document.getElementById('modal-job-nature').textContent = job.jobNature || job.description || '-';
    document.getElementById('modal-work-env').textContent = job.workEnvironment || 'ห้องปฏิบัติการ / สำนักงานในมหาวิทยาลัย';
    document.getElementById('modal-dress-code').textContent = job.dressCode || 'ชุดนักศึกษา หรือชุดสุภาพ';

    const calDatesContainer = document.getElementById('modal-calendar-dates');
    calDatesContainer.innerHTML = '';
    if (Array.isArray(job.workDates) && job.workDates.length > 0) {
      job.workDates.forEach(d => {
        const span = document.createElement('span');
        span.className = 'px-2.5 py-1 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg text-xs font-semibold';
        span.textContent = d;
        calDatesContainer.appendChild(span);
      });
    } else {
      calDatesContainer.innerHTML = '<span class="text-xs text-slate-400">ยืดหยุ่นตามตารางเรียน</span>';
    }

    document.getElementById('modal-location').textContent = job.location;
    document.getElementById('modal-work-hours').textContent = job.workHours || 'ตามตารางเรียน';
    document.getElementById('modal-description').textContent = job.description || '-';

    const reqList = document.getElementById('modal-requirements');
    reqList.innerHTML = '';
    (job.requirements || []).forEach(req => {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2 text-slate-600';
      li.innerHTML = `<i class="fa-solid fa-check text-emerald-500 mt-0.5 text-xs"></i> <span>${req}</span>`;
      reqList.appendChild(li);
    });

    const benList = document.getElementById('modal-benefits');
    benList.innerHTML = '';
    (job.benefits || []).forEach(ben => {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2 text-slate-600';
      li.innerHTML = `<i class="fa-solid fa-gift text-purple-500 mt-0.5 text-xs"></i> <span>${ben}</span>`;
      benList.appendChild(li);
    });

    document.getElementById('modal-contact').textContent = job.contactInfo || '-';

    if (occupancy.isFull) {
      modalApplyBtn.className = 'px-6 py-2.5 rounded-xl bg-slate-300 text-slate-500 font-medium text-sm cursor-not-allowed flex items-center gap-2';
      modalApplyBtn.innerHTML = '<span>คนเต็มแล้ว (ปิดรับสมัคร)</span> <i class="fa-solid fa-lock text-xs"></i>';
    } else {
      modalApplyBtn.className = 'px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-medium text-sm shadow-md shadow-orange-500/20 transition flex items-center gap-2';
      modalApplyBtn.innerHTML = '<span>กรอกใบสมัครงาน</span> <i class="fa-solid fa-arrow-right"></i>';
    }

    jobDetailModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeJobModal() {
    jobDetailModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function parseTimeRanges(workHoursStr) {
    if (!workHoursStr) return [];
    const ranges = [];
    const regex = /(\d{1,2})[:.](\d{2})\s*[-–ถึง]\s*(\d{1,2})[:.](\d{2})/g;
    let match;
    while ((match = regex.exec(workHoursStr)) !== null) {
      const start = parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
      const end = parseInt(match[3], 10) * 60 + parseInt(match[4], 10);
      if (end > start) ranges.push([start, end]);
    }
    return ranges;
  }

  function hasTimeOverlap(hoursA, hoursB) {
    const rangesA = parseTimeRanges(hoursA);
    const rangesB = parseTimeRanges(hoursB);
    if (rangesA.length > 0 && rangesB.length > 0) {
      return rangesA.some(([s1, e1]) =>
        rangesB.some(([s2, e2]) => s1 < e2 && s2 < e1)
      );
    }
    const normA = (hoursA || '').trim().toLowerCase();
    const normB = (hoursB || '').trim().toLowerCase();
    return Boolean(normA && normB && normA === normB);
  }

  function checkStudentApplicationConflict(targetJob, currentStudent) {
    if (!targetJob || !currentStudent) return null;
    const apps = window.dataStore.getApplications();
    const stuId = (currentStudent.studentId || '').trim();
    const stuEmail = (currentStudent.email || '').trim().toLowerCase();

    const myActiveApps = apps.filter(app => {
      if (app.status === 'rejected') return false;
      if (app.studentAccountId && app.studentAccountId === currentStudent.id) return true;
      if (stuId && (app.studentId || '').trim() === stuId) return true;
      if (stuEmail && (app.email || '').trim().toLowerCase() === stuEmail) return true;
      return false;
    });

    // 1. Check duplicate application to the same job
    const duplicate = myActiveApps.find(app => app.jobId === targetJob.id);
    if (duplicate) {
      return {
        title: 'คุณสมัครงานนี้ไปแล้ว',
        html: `บัญชีของคุณได้ยื่นสมัครตำแหน่ง <b>${targetJob.title}</b> ไปแล้ว (รหัสติดตาม: <b>${duplicate.trackingCode}</b>)<br>ไม่สามารถสมัครงานเดิมซ้ำ 2 รอบได้ครับ`
      };
    }

    // 2. Check date + time conflict on the same day
    const targetDates = Array.isArray(targetJob.workDates) ? targetJob.workDates : [];
    if (targetDates.length > 0) {
      for (const app of myActiveApps) {
        const otherJob = window.dataStore.getJobById(app.jobId);
        if (!otherJob || !Array.isArray(otherJob.workDates)) continue;
        const commonDates = targetDates.filter(d => otherJob.workDates.includes(d));
        if (commonDates.length > 0 && hasTimeOverlap(targetJob.workHours, otherJob.workHours)) {
          return {
            title: 'เวลาทำงานซ้ำซ้อนกับงานที่สมัครไว้แล้ว',
            html: `วันที่ <b>${commonDates.join(', ')}</b> เวลา <b>${targetJob.workHours || '-'}</b><br>ชนกับงาน <b>${otherJob.title}</b> (${otherJob.workHours || '-'}) ที่คุณสมัครไว้แล้วครับ`
          };
        }
      }
    }

    return null;
  }

  function openApplyModal(jobId) {
    const job = window.dataStore.getJobById(jobId);
    if (!job) return;

    const currentStudent = window.dataStore.getCurrentStudent();
    if (!currentStudent) {
      closeJobModal();
      Swal.fire({
        icon: 'info',
        title: 'กรุณาเข้าสู่ระบบหรือลงทะเบียนก่อน',
        text: 'ต้องลงทะเบียนด้วยอีเมลมหาวิทยาลัย (@pkru.ac.th) และรูปโปรไฟล์ก่อนสมัครงาน',
        confirmButtonText: 'เข้าสู่ระบบ / ลงทะเบียน',
        confirmButtonColor: '#ea580c'
      }).then(() => {
        openAuthModal('login');
      });
      return;
    }

    if (window.dataStore.isStudentBanned(currentStudent)) {
      Swal.fire({
        icon: 'error',
        title: 'บัญชีของคุณถูกระงับสิทธิ์ชั่วคราว (Blacklist)',
        html: `
          <div class="text-sm text-slate-600 space-y-1">
            <div><b>เหตุผล:</b> ${currentStudent.banReason || '-'}</div>
            <div><b>ระยะเวลาแบน:</b> ${currentStudent.banDurationText || '-'}</div>
            <div><b>สิ้นสุดการแบนวันที่:</b> ${new Date(currentStudent.bannedUntil).toLocaleString('th-TH')}</div>
          </div>
        `,
        confirmButtonColor: '#ea580c'
      });
      return;
    }

    const conflict = checkStudentApplicationConflict(job, currentStudent);
    if (conflict) {
      Swal.fire({
        icon: 'warning',
        title: conflict.title,
        html: `<div class="text-sm text-slate-600">${conflict.html}</div>`,
        confirmButtonColor: '#ea580c'
      });
      return;
    }

    const occupancy = window.dataStore.getJobOccupancy(job.id);
    if (occupancy.isFull) {
      Swal.fire({
        icon: 'error',
        title: 'ตำแหน่งงานนี้คนเต็มแล้ว',
        text: 'ขออภัยครับ ขณะนี้มีนิสิต/นักศึกษาได้รับการอนุมัติครบตามจำนวนแล้ว โปรดเลือกสมัครตำแหน่งอื่น',
        confirmButtonColor: '#ea580c'
      });
      return;
    }

    closeJobModal();
    document.getElementById('apply-job-id').value = job.id;
    document.getElementById('apply-job-title').textContent = `${job.title} (${job.location || job.company || ''})`;
    applyForm.reset();

    // Auto-fill from logged-in student profile
    document.getElementById('app-student-id').value = currentStudent.studentId || '';
    document.getElementById('app-name').value = currentStudent.fullName || '';
    document.getElementById('app-nickname').value = currentStudent.nickname || '';
    document.getElementById('app-faculty').value = currentStudent.faculty || '';
    document.getElementById('app-dept').value = currentStudent.department || '';
    document.getElementById('app-year').value = currentStudent.year || 'ปี 1';
    document.getElementById('app-phone').value = currentStudent.phone || '';
    document.getElementById('app-line').value = currentStudent.lineId || '';
    document.getElementById('app-email').value = currentStudent.email || '';

    applyModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeApplyModal() {
    applyModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Submit Application Form
  applyForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const currentStudent = window.dataStore.getCurrentStudent();
    if (currentStudent && window.dataStore.isStudentBanned(currentStudent)) {
      Swal.fire({ icon: 'error', title: 'บัญชีของคุณถูกระงับสิทธิ์ชั่วคราว', confirmButtonColor: '#ea580c' });
      return;
    }

    const jobId = document.getElementById('apply-job-id').value;
    const job = window.dataStore.getJobById(jobId);

    const conflict = checkStudentApplicationConflict(job, currentStudent);
    if (conflict) {
      Swal.fire({
        icon: 'warning',
        title: conflict.title,
        html: `<div class="text-sm text-slate-600">${conflict.html}</div>`,
        confirmButtonColor: '#ea580c'
      });
      return;
    }

    const appData = {
      jobId: jobId,
      jobTitle: job ? job.title : '',
      company: job ? (job.location || job.company || '') : '',
      studentAccountId: currentStudent ? currentStudent.id : '',
      profileImage: currentStudent ? currentStudent.profileImage : '',
      studentId: document.getElementById('app-student-id').value.trim(),
      applicantName: document.getElementById('app-name').value.trim(),
      nickname: document.getElementById('app-nickname').value.trim(),
      faculty: document.getElementById('app-faculty').value.trim(),
      department: document.getElementById('app-dept').value.trim(),
      year: document.getElementById('app-year').value,
      phone: document.getElementById('app-phone').value.trim(),
      lineId: document.getElementById('app-line').value.trim(),
      email: document.getElementById('app-email').value.trim(),
      availableDays: [],
      availableShifts: [],
      experience: document.getElementById('app-experience').value.trim()
    };

    const newApp = await window.dataStore.addApplication(appData);

    closeApplyModal();

    Swal.fire({
      icon: 'success',
      title: 'ส่งใบสมัครสำเร็จแล้ว!',
      html: `
        <div class="text-left text-sm text-slate-600 space-y-3 mt-3">
          <p>ใบสมัครของคุณถูกส่งถึงเจ้าหน้าที่เรียบร้อยแล้ว <b>(ระบบนี้ไม่มีการสัมภาษณ์)</b></p>
          <div class="bg-orange-50 border border-orange-200 p-4 rounded-2xl text-center">
            <div class="text-xs text-orange-600 font-semibold uppercase">รหัสติดตามผลการสมัคร</div>
            <div class="text-2xl font-extrabold text-orange-700 tracking-wider my-1">${newApp.trackingCode}</div>
            <div class="text-xs text-slate-500">สามารถใช้รหัสนี้ หรือรหัสนักศึกษา (${newApp.studentId}) เพื่อตรวจผลการอนุมัติได้ตลอดเวลา</div>
          </div>
          <div class="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-900">
            <b><i class="fa-solid fa-envelope mr-1"></i> การแจ้งเตือนผลทางอีเมล (${newApp.email || 'อีเมลมหาวิทยาลัย'}):</b><br>
            <span class="text-rose-700 font-bold">*หมายเหตุ โปรดรอเช็คข้อความใน E-mail ในช่อง สแปม*</span>
          </div>
        </div>
      `,
      confirmButtonText: 'รับทราบและคัดลอกรหัส',
      confirmButtonColor: '#ea580c',
      showCancelButton: true,
      cancelButtonText: 'ปิด'
    }).then((result) => {
      if (result.isConfirmed) {
        navigator.clipboard?.writeText(newApp.trackingCode);
      }
    });
  });

  // Tracking Modal Logic (NO INTERVIEW)
  function openTrackingModal() {
    trackingModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeTrackingModal() {
    trackingModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function performTrack(query) {
    if (!query) query = trackingSearchInput.value.trim();
    if (!query) return;

    const apps = window.dataStore.findApplicationByTrackingOrStudentId(query);
    if (!apps || apps.length === 0) {
      trackingResultsArea.innerHTML = `
        <div class="p-6 bg-slate-50 text-center rounded-2xl border border-dashed border-slate-300">
          <i class="fa-solid fa-triangle-exclamation text-amber-500 text-2xl mb-2"></i>
          <div class="font-bold text-slate-800 text-sm">ไม่พบข้อมูลการสมัครงาน</div>
          <p class="text-xs text-slate-500 mt-1">โปรดตรวจสอบรหัสติดตาม หรือรหัสนักศึกษาอีกครั้ง</p>
        </div>
      `;
      return;
    }

    trackingResultsArea.innerHTML = '';
    apps.forEach(app => {
      const card = document.createElement('div');
      card.className = 'bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4';

      const isPending = app.status === 'pending';
      const isAccepted = app.status === 'accepted';
      const isRejected = app.status === 'rejected';

      const statusBadge = {
        pending: { text: 'รอเจ้าหน้าที่ตรวจสอบ', class: 'bg-amber-100 text-amber-800 border-amber-300', icon: 'fa-hourglass-half' },
        accepted: { text: 'อนุมัติรับเข้าทำงาน', class: 'bg-emerald-100 text-emerald-800 border-emerald-300', icon: 'fa-circle-check' },
        rejected: { text: 'ไม่ผ่านการพิจารณา', class: 'bg-rose-100 text-rose-800 border-rose-300', icon: 'fa-circle-xmark' }
      }[app.status] || { text: app.status, class: 'bg-slate-100 text-slate-800 border-slate-300', icon: 'fa-info' };

      card.innerHTML = `
        <div class="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <div class="text-xs font-semibold text-slate-400">รหัสติดตาม: <span class="text-slate-800 font-mono font-bold">${app.trackingCode}</span></div>
            <h4 class="font-bold text-slate-900 text-base mt-0.5">${app.jobTitle}</h4>
            <div class="text-xs text-slate-500">นิสิต: ${app.applicantName} | รหัส: ${app.studentId || '-'} (${app.faculty || '-'})</div>
          </div>
          <span class="text-xs font-semibold px-3 py-1 rounded-full border ${statusBadge.class} flex items-center gap-1.5 shrink-0">
            <i class="fa-solid ${statusBadge.icon}"></i>
            <span>${statusBadge.text}</span>
          </span>
        </div>

        <!-- 3-STEP TIMELINE (NO INTERVIEW) -->
        <div class="grid grid-cols-3 gap-2 text-center text-xs pt-1">
          <div class="p-2 rounded-xl bg-orange-600 text-white font-semibold shadow-sm">
            1. ยื่นใบสมัครแล้ว
          </div>
          <div class="p-2 rounded-xl ${isPending ? 'bg-amber-500 text-white font-semibold' : (isAccepted || isRejected ? 'bg-orange-600 text-white font-semibold' : 'bg-slate-200 text-slate-500')}">
            2. ตรวจสอบคุณสมบัติ
          </div>
          <div class="p-2 rounded-xl ${isAccepted ? 'bg-emerald-600 text-white font-semibold' : (isRejected ? 'bg-rose-600 text-white font-semibold' : 'bg-slate-200 text-slate-400')}">
            3. ผลการอนุมัติ
          </div>
        </div>

        <!-- Reporting Info or Rejection Box -->
        ${isAccepted ? `
          <div class="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs space-y-1.5">
            <div class="font-bold text-emerald-900 flex items-center gap-1.5 text-sm">
              <i class="fa-solid fa-circle-check text-emerald-600"></i> ยินดีด้วย! คุณได้รับการอนุมัติเข้าทำงาน (ไม่ต้องสัมภาษณ์)
            </div>
            ${app.reportingInfo ? `
              <div class="text-emerald-800 font-medium">📍 รายละเอียดการรายงานตัวเริ่มงาน: ${app.reportingInfo}</div>
            ` : `
              <div class="text-emerald-800">เจ้าหน้าที่รับข้อมูลเรียบร้อยและจะติดต่อผ่านเบอร์โทร/LINE เพื่อเริ่มงานตามตาราง</div>
            `}
          </div>
        ` : ''}

        ${isRejected ? `
          <div class="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800">
            ขอขอบคุณที่ให้ความสนใจ เนื่องจากมีผู้สมัครครบตามโควตาที่เปิดรับแล้ว ระบบจึงขออนุญาตเก็บประวัติของท่านไว้สำหรับการเปิดรับในรอบถัดไป
          </div>
        ` : ''}

        <div class="text-[11px] text-slate-400 pt-1 flex justify-between">
          <span>วันที่ยื่นสมัคร: ${new Date(app.createdAt).toLocaleDateString('th-TH')}</span>
          <span>คณะ: ${app.faculty || '-'}</span>
        </div>
      `;

      trackingResultsArea.appendChild(card);
    });
  }

  // Event Listeners
  function setupEventListeners() {
    if (searchInput) searchInput.addEventListener('input', loadAndRenderJobs);
    if (filterCategory) filterCategory.addEventListener('change', loadAndRenderJobs);
    if (filterQuotaStatus) filterQuotaStatus.addEventListener('change', loadAndRenderJobs);
    if (sortSelect) sortSelect.addEventListener('change', loadAndRenderJobs);
    if (btnSearchTrigger) btnSearchTrigger.addEventListener('click', loadAndRenderJobs);

    // Schedule pills
    document.querySelectorAll('.schedule-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.schedule-pill').forEach(p => {
          p.classList.remove('bg-orange-600', 'text-white');
          p.classList.add('bg-slate-100', 'text-slate-600');
        });
        pill.classList.remove('bg-slate-100', 'text-slate-600');
        pill.classList.add('bg-orange-600', 'text-white');
        selectedScheduleFilter = pill.dataset.schedule;
        loadAndRenderJobs();
      });
    });

    // Calendar month navigation
    btnCalPrev.addEventListener('click', () => {
      calendarMonth--;
      if (calendarMonth < 0) {
        calendarMonth = 11;
        calendarYear--;
      }
      renderCalendar();
    });

    btnCalNext.addEventListener('click', () => {
      calendarMonth++;
      if (calendarMonth > 11) {
        calendarMonth = 0;
        calendarYear++;
      }
      renderCalendar();
    });

    btnCalToday.addEventListener('click', () => {
      calendarYear = 2026;
      calendarMonth = 9; // October 2026
      renderCalendar();
    });

    btnCloseDateDetails.addEventListener('click', () => {
      calendarDateDetails.classList.add('hidden');
      selectedDateStr = null;
      renderCalendar();
    });

    // Modals
    modalCloseBtn.addEventListener('click', closeJobModal);
    modalBackBtn.addEventListener('click', closeJobModal);
    modalApplyBtn.addEventListener('click', () => {
      if (activeModalJobId) openApplyModal(activeModalJobId);
    });

    applyCloseBtn.addEventListener('click', closeApplyModal);
    applyCancelBtn.addEventListener('click', closeApplyModal);

    btnOpenTracking.addEventListener('click', openTrackingModal);
    trackingCloseBtn.addEventListener('click', closeTrackingModal);
    btnDoTrack.addEventListener('click', () => performTrack());

    document.querySelectorAll('.tracking-demo-code').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.code;
        trackingSearchInput.value = code;
        performTrack(code);
      });
    });
  }

  // ================= STUDENT REGISTRATION & LOGIN =================
  const btnOpenAuth = document.getElementById('btn-open-auth');
  const navStudentProfile = document.getElementById('nav-student-profile');
  const navStudentAvatar = document.getElementById('nav-student-avatar');
  const navStudentName = document.getElementById('nav-student-name');
  const navStudentId = document.getElementById('nav-student-id');
  const btnStudentLogout = document.getElementById('btn-student-logout');

  const studentAuthModal = document.getElementById('student-auth-modal');
  const authCloseBtn = document.getElementById('auth-close-btn');
  const authTabLogin = document.getElementById('auth-tab-login');
  const authTabRegister = document.getElementById('auth-tab-register');
  const gotoRegisterLink = document.getElementById('goto-register-link');
  const studentLoginForm = document.getElementById('student-login-form');
  const studentRegisterForm = document.getElementById('student-register-form');

  const regAvatarInput = document.getElementById('reg-avatar-input');
  const regAvatarPreview = document.getElementById('reg-avatar-preview');
  const regAvatarStatus = document.getElementById('reg-avatar-status');
  let regAvatarBase64 = '';

  function updateStudentNavbar() {
    const stu = window.dataStore.getCurrentStudent();
    if (stu) {
      if (btnOpenAuth) btnOpenAuth.classList.add('hidden');
      if (navStudentProfile) navStudentProfile.classList.remove('hidden');
      if (navStudentAvatar) navStudentAvatar.src = stu.profileImage || 'images/logo.jpg';
      if (navStudentName) navStudentName.textContent = stu.fullName || 'นักศึกษา';
      if (navStudentId) {
        const isBanned = window.dataStore.isStudentBanned(stu);
        navStudentId.textContent = isBanned ? '⚠️ ถูกระงับสิทธิ์' : (stu.studentId || '');
        navStudentId.className = isBanned ? 'text-[10px] text-rose-600 font-bold' : 'text-[10px] text-orange-700 font-mono';
      }
    } else {
      if (btnOpenAuth) btnOpenAuth.classList.remove('hidden');
      if (navStudentProfile) navStudentProfile.classList.add('hidden');
    }
  }

  function openAuthModal(mode = 'login') {
    if (!studentAuthModal) return;
    switchAuthTab(mode);
    studentAuthModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeAuthModal() {
    if (!studentAuthModal) return;
    studentAuthModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function switchAuthTab(mode) {
    if (mode === 'register') {
      authTabRegister.className = 'py-2 rounded-xl text-sm font-bold bg-white text-orange-600 shadow-sm transition';
      authTabLogin.className = 'py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-orange-700 transition';
      studentRegisterForm.classList.remove('hidden');
      studentLoginForm.classList.add('hidden');
    } else {
      authTabLogin.className = 'py-2 rounded-xl text-sm font-bold bg-white text-orange-600 shadow-sm transition';
      authTabRegister.className = 'py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-orange-700 transition';
      studentLoginForm.classList.remove('hidden');
      studentRegisterForm.classList.add('hidden');
    }
  }

  function compressAvatarImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const size = 200;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = reject;
        img.src = ev.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  if (regAvatarInput) {
    regAvatarInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        regAvatarBase64 = await compressAvatarImage(file);
        regAvatarPreview.src = regAvatarBase64;
        regAvatarStatus.textContent = '✅ อัปโหลดรูปโปรไฟล์เรียบร้อยแล้ว';
        regAvatarStatus.className = 'text-[11px] text-emerald-600 font-semibold mt-1.5';
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'ไม่สามารถอ่านไฟล์รูปภาพได้', confirmButtonColor: '#ea580c' });
      }
    });
  }

  if (btnOpenAuth) btnOpenAuth.addEventListener('click', () => openAuthModal('login'));
  if (authCloseBtn) authCloseBtn.addEventListener('click', closeAuthModal);
  if (authTabLogin) authTabLogin.addEventListener('click', () => switchAuthTab('login'));
  if (authTabRegister) authTabRegister.addEventListener('click', () => switchAuthTab('register'));
  if (gotoRegisterLink) gotoRegisterLink.addEventListener('click', () => switchAuthTab('register'));

  if (btnStudentLogout) {
    btnStudentLogout.addEventListener('click', () => {
      window.dataStore.logoutStudent();
      updateStudentNavbar();
      Swal.fire({ icon: 'info', title: 'ออกจากระบบแล้ว', timer: 1200, showConfirmButton: false });
    });
  }

  if (studentLoginForm) {
    studentLoginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const identifier = document.getElementById('login-identifier').value;
      const password = document.getElementById('login-password').value;
      const res = window.dataStore.loginStudent(identifier, password);
      if (res.success) {
        updateStudentNavbar();
        closeAuthModal();
        Swal.fire({ icon: 'success', title: `ยินดีต้อนรับ ${res.student.fullName}`, timer: 1400, showConfirmButton: false });
      } else {
        Swal.fire({
          icon: 'error',
          title: res.banned ? 'บัญชีถูกระงับสิทธิ์ (Blacklist)' : 'เข้าสู่ระบบไม่สำเร็จ',
          text: res.message,
          confirmButtonColor: '#ea580c'
        });
      }
    });
  }

  if (studentRegisterForm) {
    studentRegisterForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!regAvatarBase64) {
        Swal.fire({ icon: 'warning', title: 'กรุณาอัปโหลดรูปโปรไฟล์', text: 'บังคับต้องมีรูปโปรไฟล์ในการลงทะเบียน', confirmButtonColor: '#ea580c' });
        return;
      }

      const email = document.getElementById('reg-email').value.trim();
      if (!window.dataStore.isValidUniversityEmail(email)) {
        Swal.fire({ icon: 'warning', title: 'อีเมลไม่ถูกต้อง', text: 'กรุณาใช้อีเมลมหาวิทยาลัยที่ลงท้ายด้วย @pkru.ac.th เท่านั้น', confirmButtonColor: '#ea580c' });
        return;
      }

      const pwd = document.getElementById('reg-password').value;
      const confirmPwd = document.getElementById('reg-confirm-password').value;
      if (pwd !== confirmPwd) {
        Swal.fire({ icon: 'warning', title: 'รหัสผ่านไม่ตรงกัน', text: 'กรุณากรอกรหัสผ่านทั้ง 2 ช่องให้ตรงกัน', confirmButtonColor: '#ea580c' });
        return;
      }

      const res = await window.dataStore.registerStudent({
        profileImage: regAvatarBase64,
        studentId: document.getElementById('reg-student-id').value,
        fullName: document.getElementById('reg-fullname').value,
        nickname: document.getElementById('reg-nickname').value,
        faculty: document.getElementById('reg-faculty').value,
        department: document.getElementById('reg-dept').value,
        year: document.getElementById('reg-year').value,
        phone: document.getElementById('reg-phone').value,
        lineId: document.getElementById('reg-line').value,
        email: email,
        password: pwd
      });

      if (res.success) {
        regAvatarBase64 = '';
        studentRegisterForm.reset();
        regAvatarPreview.src = 'images/logo.jpg';
        updateStudentNavbar();
        closeAuthModal();
        Swal.fire({ icon: 'success', title: 'ลงทะเบียนสำเร็จ!', text: 'สามารถเลือกสมัครงานได้ทันที', timer: 1600, showConfirmButton: false });
      } else {
        Swal.fire({ icon: 'error', title: 'ลงทะเบียนไม่สำเร็จ', text: res.message, confirmButtonColor: '#ea580c' });
      }
    });
  }

  // ================= STUDENT PROFILE & WORK HISTORY =================
  const btnOpenProfile = document.getElementById('btn-open-profile');
  const studentProfileModal = document.getElementById('student-profile-modal');
  const profileCloseBtn = document.getElementById('profile-close-btn');
  const profileCancelBtn = document.getElementById('profile-cancel-btn');
  const profileTabInfo = document.getElementById('profile-tab-info');
  const profileTabHistory = document.getElementById('profile-tab-history');
  const studentProfileForm = document.getElementById('student-profile-form');
  const profilePaneHistory = document.getElementById('profile-pane-history');

  const profileHeaderAvatar = document.getElementById('profile-header-avatar');
  const profileHeaderName = document.getElementById('profile-header-name');
  const profileHeaderStudentId = document.getElementById('profile-header-student-id');
  const profileHeaderMeta = document.getElementById('profile-header-meta');
  const profileHeaderStatus = document.getElementById('profile-header-status');
  const profileHistoryBadge = document.getElementById('profile-history-badge');

  const editAvatarPreview = document.getElementById('edit-avatar-preview');
  const editAvatarInput = document.getElementById('edit-avatar-input');
  const editAvatarStatus = document.getElementById('edit-avatar-status');
  const btnSaveProfile = document.getElementById('btn-save-profile');

  const historyStatAccepted = document.getElementById('history-stat-accepted');
  const historyStatPending = document.getElementById('history-stat-pending');
  const historyStatTotal = document.getElementById('history-stat-total');
  const profileHistoryList = document.getElementById('profile-history-list');

  let editAvatarBase64 = '';
  let activeHistoryFilter = 'all';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatThaiDateShort(dateStr) {
    const parts = String(dateStr || '').split('-');
    if (parts.length !== 3) return dateStr;
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d) || !months[m]) return dateStr;
    return `${d} ${months[m]} ${y + 543}`;
  }

  function getLocalDateKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function switchProfileTab(tab = 'info') {
    if (!profileTabInfo || !profileTabHistory) return;
    if (tab === 'history') {
      profileTabHistory.className = 'py-2 rounded-xl text-sm font-bold bg-white text-orange-600 shadow-sm transition flex items-center justify-center gap-2';
      profileTabInfo.className = 'py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-orange-700 transition flex items-center justify-center gap-2';
      if (profilePaneHistory) profilePaneHistory.classList.remove('hidden');
      if (studentProfileForm) studentProfileForm.classList.add('hidden');
      renderProfileWorkHistory();
    } else {
      profileTabInfo.className = 'py-2 rounded-xl text-sm font-bold bg-white text-orange-600 shadow-sm transition flex items-center justify-center gap-2';
      profileTabHistory.className = 'py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-orange-700 transition flex items-center justify-center gap-2';
      if (studentProfileForm) studentProfileForm.classList.remove('hidden');
      if (profilePaneHistory) profilePaneHistory.classList.add('hidden');
    }
  }

  function populateProfileModal(stu) {
    if (!stu) return;
    const avatarSrc = stu.profileImage || 'images/logo.jpg';
    const isBanned = window.dataStore.isStudentBanned(stu);

    if (profileHeaderAvatar) profileHeaderAvatar.src = avatarSrc;
    if (profileHeaderName) profileHeaderName.textContent = stu.fullName || 'นักศึกษา';
    if (profileHeaderStudentId) profileHeaderStudentId.textContent = `รหัสนักศึกษา: ${stu.studentId || '-'}`;
    if (profileHeaderMeta) {
      const parts = [stu.faculty, stu.department, stu.year, stu.email].filter(Boolean);
      profileHeaderMeta.textContent = parts.join(' • ') || '-';
    }
    if (profileHeaderStatus) {
      profileHeaderStatus.innerHTML = isBanned
        ? `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-300"><i class="fa-solid fa-ban"></i> บัญชีถูกระงับสิทธิ์</span>`
        : `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-300"><i class="fa-solid fa-circle-check"></i> บัญชีใช้งานได้ปกติ</span>`;
    }

    editAvatarBase64 = stu.profileImage || '';
    if (editAvatarPreview) editAvatarPreview.src = avatarSrc;
    if (editAvatarInput) editAvatarInput.value = '';
    if (editAvatarStatus) {
      editAvatarStatus.textContent = 'รองรับไฟล์รูปภาพ .jpg, .png (ระบบจะย่อขนาดอัตโนมัติ)';
      editAvatarStatus.className = 'text-[11px] text-slate-500 mt-1.5';
    }

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || '';
    };
    setVal('edit-fullname', stu.fullName);
    setVal('edit-student-id', stu.studentId);
    setVal('edit-phone', stu.phone);
    setVal('edit-nickname', stu.nickname);
    setVal('edit-faculty', stu.faculty);
    setVal('edit-dept', stu.department);
    setVal('edit-year', stu.year || 'ปี 1');
    setVal('edit-line', stu.lineId);
    setVal('edit-email', stu.email);
  }

  function renderProfileWorkHistory() {
    const stu = window.dataStore.getCurrentStudent();
    if (!stu || !profileHistoryList) return;

    const allApps = window.dataStore.getStudentApplications(stu);
    const acceptedApps = allApps.filter(a => a.status === 'accepted');
    const pendingApps = allApps.filter(a => a.status === 'pending');

    if (profileHistoryBadge) profileHistoryBadge.textContent = allApps.length;
    if (historyStatAccepted) historyStatAccepted.textContent = acceptedApps.length;
    if (historyStatPending) historyStatPending.textContent = pendingApps.length;
    if (historyStatTotal) historyStatTotal.textContent = allApps.length;

    const filtered = activeHistoryFilter === 'all'
      ? allApps
      : allApps.filter(a => a.status === activeHistoryFilter);

    profileHistoryList.innerHTML = '';

    if (filtered.length === 0) {
      const emptyMsg = allApps.length === 0
        ? 'คุณยังไม่มีประวัติการสมัครหรือการทำงานในระบบ'
        : 'ไม่พบประวัติการทำงานในสถานะที่เลือก';
      profileHistoryList.innerHTML = `
        <div class="py-10 px-6 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
          <div class="w-12 h-12 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center mx-auto mb-3 text-lg">
            <i class="fa-solid fa-briefcase"></i>
          </div>
          <div class="font-bold text-slate-700 text-sm">${escapeHtml(emptyMsg)}</div>
          <p class="text-xs text-slate-500 mt-1">สามารถเลือกดูตำแหน่งงานที่เปิดรับและกดสมัครได้จากหน้าหลัก</p>
          ${allApps.length === 0 ? `<button type="button" id="btn-history-browse-jobs" class="mt-4 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition">ไปดูตำแหน่งงาน</button>` : ''}
        </div>
      `;
      const browseBtn = document.getElementById('btn-history-browse-jobs');
      if (browseBtn) browseBtn.addEventListener('click', closeProfileModal);
      return;
    }

    const todayKey = getLocalDateKey();

    filtered.forEach(app => {
      const job = window.dataStore.getJobById(app.jobId);
      const locationText = (job && job.location) ? job.location : (app.company || '-');
      const wageText = (job && (job.wageText || job.wageAmount))
        ? (job.wageText || `${job.wageAmount} บาท`)
        : '-';
      const jobNature = (job && (job.jobNature || job.description)) || '';
      const workHours = (job && job.workHours) ? job.workHours : '';
      const workDates = (job && Array.isArray(job.workDates)) ? job.workDates : [];

      const statusBadgeCls = window.dataStore.getStatusBadgeClass(app.status);
      const statusLabel = window.dataStore.getStatusLabel(app.status);

      let workProgressBadge = '';
      if (app.status === 'accepted' && workDates.length > 0) {
        const sortedDates = [...workDates].sort();
        const latestDate = sortedDates[sortedDates.length - 1];
        if (latestDate < todayKey) {
          workProgressBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-white">ปฏิบัติงานแล้ว</span>`;
        } else {
          workProgressBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-700 border border-orange-200">มีกำหนดปฏิบัติงาน</span>`;
        }
      }

      const datesHtml = workDates.length > 0
        ? workDates.map(d => `<span class="px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-medium">${escapeHtml(formatThaiDateShort(d))}</span>`).join(' ')
        : `<span class="text-slate-400 text-[11px]">ยืดหยุ่นตามตารางเรียน</span>`;

      const card = document.createElement('div');
      card.className = 'p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3';
      card.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-slate-100 pb-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="text-[11px] font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">${escapeHtml(app.trackingCode || '-')}</span>
              ${workProgressBadge}
            </div>
            <h4 class="font-bold text-slate-900 text-sm sm:text-base leading-snug">${escapeHtml(app.jobTitle || (job ? job.title : '-'))}</h4>
            <div class="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span><i class="fa-solid fa-location-dot text-rose-500 mr-1"></i>${escapeHtml(locationText)}</span>
              ${wageText !== '-' ? `<span class="text-orange-700 font-semibold"><i class="fa-solid fa-coins text-amber-500 mr-1"></i>${escapeHtml(wageText)}</span>` : ''}
            </div>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-semibold shrink-0 self-start ${statusBadgeCls}">
            ${escapeHtml(statusLabel)}
          </span>
        </div>

        ${jobNature ? `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
            <div class="font-bold text-slate-700 mb-0.5"><i class="fa-solid fa-clipboard-list text-orange-500 mr-1"></i>รายละเอียด / หน้าที่ที่ปฏิบัติ:</div>
            <p class="text-slate-600 leading-relaxed">${escapeHtml(jobNature)}</p>
          </div>
        ` : ''}

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div>
            <div class="text-slate-500 font-semibold mb-1"><i class="fa-solid fa-calendar-days text-orange-500 mr-1"></i>วันที่ปฏิบัติงาน:</div>
            <div class="flex flex-wrap gap-1">${datesHtml}</div>
          </div>
          <div>
            <div class="text-slate-500 font-semibold mb-1"><i class="fa-solid fa-clock text-amber-500 mr-1"></i>ช่วงเวลาปฏิบัติงาน:</div>
            <div class="text-slate-700">${escapeHtml(workHours || 'ตามตารางงานที่กำหนด')}</div>
          </div>
        </div>

        ${app.status === 'accepted' && app.reportingInfo ? `
          <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            <span class="font-bold"><i class="fa-solid fa-circle-check text-emerald-600 mr-1"></i>จุดรายงานตัว / หมายเหตุเริ่มงาน:</span>
            <span>${escapeHtml(app.reportingInfo)}</span>
          </div>
        ` : ''}

        <div class="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
          <span>วันที่ยื่นสมัคร: ${app.createdAt ? new Date(app.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}</span>
          <span>รหัสผู้สมัครในใบสมัคร: ${escapeHtml(app.studentId || '-')}</span>
        </div>
      `;

      profileHistoryList.appendChild(card);
    });
  }

  function openProfileModal(defaultTab = 'info') {
    const stu = window.dataStore.getCurrentStudent();
    if (!stu) {
      openAuthModal('login');
      return;
    }
    if (!studentProfileModal) return;

    populateProfileModal(stu);
    renderProfileWorkHistory();
    switchProfileTab(defaultTab);
    studentProfileModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeProfileModal() {
    if (!studentProfileModal) return;
    studentProfileModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  if (btnOpenProfile) btnOpenProfile.addEventListener('click', () => openProfileModal('info'));
  if (profileCloseBtn) profileCloseBtn.addEventListener('click', closeProfileModal);
  if (profileCancelBtn) profileCancelBtn.addEventListener('click', closeProfileModal);
  if (studentProfileModal) {
    studentProfileModal.addEventListener('click', (e) => {
      if (e.target === studentProfileModal) closeProfileModal();
    });
  }
  if (profileTabInfo) profileTabInfo.addEventListener('click', () => switchProfileTab('info'));
  if (profileTabHistory) profileTabHistory.addEventListener('click', () => switchProfileTab('history'));

  document.querySelectorAll('.history-filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.history-filter-pill').forEach(p => {
        p.classList.remove('bg-orange-600', 'text-white', 'font-bold');
        p.classList.add('bg-slate-100', 'text-slate-600', 'font-semibold');
      });
      pill.classList.remove('bg-slate-100', 'text-slate-600', 'font-semibold');
      pill.classList.add('bg-orange-600', 'text-white', 'font-bold');
      activeHistoryFilter = pill.dataset.historyFilter || 'all';
      renderProfileWorkHistory();
    });
  });

  if (editAvatarInput) {
    editAvatarInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        editAvatarBase64 = await compressAvatarImage(file);
        if (editAvatarPreview) editAvatarPreview.src = editAvatarBase64;
        if (editAvatarStatus) {
          editAvatarStatus.textContent = '✅ เลือกรูปภาพใหม่เรียบร้อย กด "บันทึกการแก้ไขโปรไฟล์" เพื่อยืนยัน';
          editAvatarStatus.className = 'text-[11px] text-emerald-600 font-semibold mt-1.5';
        }
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'ไม่สามารถอ่านไฟล์รูปภาพได้', confirmButtonColor: '#ea580c' });
      }
    });
  }

  if (studentProfileForm) {
    studentProfileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentStudent = window.dataStore.getCurrentStudent();
      if (!currentStudent) {
        closeProfileModal();
        openAuthModal('login');
        return;
      }

      if (btnSaveProfile) {
        btnSaveProfile.disabled = true;
        btnSaveProfile.classList.add('opacity-70', 'cursor-not-allowed');
      }

      try {
        const res = await window.dataStore.updateStudentProfile(currentStudent.id, {
          fullName: document.getElementById('edit-fullname')?.value,
          studentId: document.getElementById('edit-student-id')?.value,
          phone: document.getElementById('edit-phone')?.value,
          nickname: document.getElementById('edit-nickname')?.value,
          faculty: document.getElementById('edit-faculty')?.value,
          department: document.getElementById('edit-dept')?.value,
          year: document.getElementById('edit-year')?.value,
          lineId: document.getElementById('edit-line')?.value,
          profileImage: editAvatarBase64 || currentStudent.profileImage
        });

        if (res.success) {
          updateStudentNavbar();
          populateProfileModal(res.student);
          renderProfileWorkHistory();
          Swal.fire({
            icon: 'success',
            title: 'บันทึกโปรไฟล์เรียบร้อยแล้ว!',
            timer: 1400,
            showConfirmButton: false
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'ไม่สามารถบันทึกโปรไฟล์ได้',
            text: res.message,
            confirmButtonColor: '#ea580c'
          });
        }
      } finally {
        if (btnSaveProfile) {
          btnSaveProfile.disabled = false;
          btnSaveProfile.classList.remove('opacity-70', 'cursor-not-allowed');
        }
      }
    });
  }

  updateStudentNavbar();
  window.dataStore.addChangeListener((type) => {
    if (type === 'students') {
      updateStudentNavbar();
      if (studentProfileModal && !studentProfileModal.classList.contains('hidden')) {
        const stu = window.dataStore.getCurrentStudent();
        if (stu) populateProfileModal(stu);
      }
    } else if (type === 'jobs' || type === 'applications') {
      loadAndRenderJobs();
      renderCalendar();
      if (studentProfileModal && !studentProfileModal.classList.contains('hidden')) {
        renderProfileWorkHistory();
      }
    }
  });
});
