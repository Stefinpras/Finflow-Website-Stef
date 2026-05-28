// =============================================
//  FINFLOW — App Logic
// =============================================

// ---- STATE ----
let currentType = 'income';
let currentFilter = 'all';
let financeData = JSON.parse(localStorage.getItem('ff_finance') || '[]');
let scheduleData = JSON.parse(localStorage.getItem('ff_schedule') || '[]');

// ---- CHART INSTANCES ----
let financeChart, activityChart, fullFinanceChart, fullActivityChart;

// ---- MOTIVASI QUOTES ----
const quotes = [
  '"Setiap rupiah yang kamu kelola adalah langkah menuju kebebasan finansial."',
  '"Keuangan yang sehat bukan tentang seberapa banyak yang kamu hasilkan, tapi seberapa bijak kamu mengelolanya."',
  '"Investasi terbaik adalah investasi pada dirimu sendiri."',
  '"Catat setiap pengeluaran kecil — dari situlah kebocoran finansial dimulai."',
  '"Hari ini menabung, esok hari berbuah tenang."',
  '"Disiplin finansial hari ini adalah kebebasan di masa depan."',
  '"Jangan tunda apa yang bisa dicatat hari ini — keuangan yang rapi dimulai dari kebiasaan kecil."',
  '"Setiap langkah kecil menuju tujuan keuanganmu itu berarti."',
  '"Kelola waktumu seperti mengelola uang — dengan penuh kesadaran."',
  '"Jadwal yang teratur adalah fondasi produktivitas yang luar biasa."',
];

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setupNav();
  setDefaultDates();
  updateClock();
  setInterval(updateClock, 1000);
  refreshGreeting();
  setInterval(refreshGreeting, 60000);
  renderAll();
});

// ---- NAV ----
function setupNav() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = btn.dataset.page;
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('page-' + page).classList.add('active');
      if (page === 'history') renderHistoryCharts();
    });
  });
}

// ---- CLOCK ----
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('nav-clock').textContent = `${h}:${m}`;
}

// ---- GREETING ----
function refreshGreeting() {
  const hour = new Date().getHours();
  let greeting = '';
  if (hour < 12) greeting = 'Selamat pagi 🌿';
  else if (hour < 15) greeting = 'Selamat siang ☀️';
  else if (hour < 18) greeting = 'Selamat sore 🌤️';
  else greeting = 'Selamat malam 🌙';
  document.getElementById('greeting-text').textContent = greeting;

  const dateEl = document.getElementById('welcome-date');
  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  dateEl.textContent = new Date().toLocaleDateString('id-ID', opts);
}

// ---- DEFAULT DATES ----
function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0];
  const timeNow = new Date().toTimeString().slice(0, 5);
  document.getElementById('fin-date').value = today;
  document.getElementById('sch-date').value = today;
  document.getElementById('sch-time').value = timeNow;
}

// ---- TYPE TOGGLE ----
function setType(type) {
  currentType = type;
  const btnIncome = document.getElementById('btn-income');
  const btnExpense = document.getElementById('btn-expense');
  btnIncome.classList.remove('active', 'income-active', 'expense-active');
  btnExpense.classList.remove('active', 'income-active', 'expense-active');
  if (type === 'income') {
    btnIncome.classList.add('active', 'income-active');
    btnExpense.classList.remove('active');
  } else {
    btnExpense.classList.add('active', 'expense-active');
    btnIncome.classList.remove('active');
  }
}

// ---- ADD FINANCE ----
function addFinance() {
  const desc = document.getElementById('fin-desc').value.trim();
  const amount = parseFloat(document.getElementById('fin-amount').value);
  const date = document.getElementById('fin-date').value;

  if (!desc) return showToast('⚠️ Isi keterangan dulu ya!');
  if (!amount || amount <= 0) return showToast('⚠️ Masukkan jumlah yang valid!');
  if (!date) return showToast('⚠️ Pilih tanggal dulu!');

  const entry = {
    id: Date.now(),
    type: currentType,
    desc,
    amount,
    date,
    createdAt: new Date().toISOString()
  };

  financeData.unshift(entry);
  saveData();
  clearFinanceForm();
  renderAll();
  showToast(`✅ ${currentType === 'income' ? 'Pemasukan' : 'Pengeluaran'} berhasil dicatat!`);
}

function clearFinanceForm() {
  document.getElementById('fin-desc').value = '';
  document.getElementById('fin-amount').value = '';
}

// ---- ADD SCHEDULE ----
function addSchedule() {
  const title = document.getElementById('sch-title').value.trim();
  const date = document.getElementById('sch-date').value;
  const time = document.getElementById('sch-time').value;
  const note = document.getElementById('sch-note').value.trim();

  if (!title) return showToast('⚠️ Isi nama kegiatan dulu!');
  if (!date) return showToast('⚠️ Pilih tanggal!');
  if (!time) return showToast('⚠️ Pilih waktu!');

  const entry = {
    id: Date.now(),
    title,
    date,
    time,
    note,
    createdAt: new Date().toISOString()
  };

  scheduleData.unshift(entry);
  saveData();
  clearScheduleForm();
  renderAll();
  showToast('📅 Jadwal berhasil disimpan!');
}

function clearScheduleForm() {
  document.getElementById('sch-title').value = '';
  document.getElementById('sch-note').value = '';
}

// ---- DELETE ----
function deleteFinance(id) {
  financeData = financeData.filter(f => f.id !== id);
  saveData();
  renderAll();
  showToast('🗑️ Transaksi dihapus');
}

function deleteSchedule(id) {
  scheduleData = scheduleData.filter(s => s.id !== id);
  saveData();
  renderAll();
  showToast('🗑️ Jadwal dihapus');
}

// ---- SAVE TO LOCALSTORAGE ----
function saveData() {
  localStorage.setItem('ff_finance', JSON.stringify(financeData));
  localStorage.setItem('ff_schedule', JSON.stringify(scheduleData));
}

// ---- RENDER ALL ----
function renderAll() {
  renderDashboard();
  renderMiniLists();
  renderHistoryPage();
}

// ---- FORMAT CURRENCY ----
function formatRp(n) {
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}

// ---- RENDER DASHBOARD ----
function renderDashboard() {
  // Calculate totals
  const income = financeData.filter(f => f.type === 'income').reduce((a, b) => a + b.amount, 0);
  const expense = financeData.filter(f => f.type === 'expense').reduce((a, b) => a + b.amount, 0);
  const balance = income - expense;

  document.getElementById('dash-income').textContent = formatRp(income);
  document.getElementById('dash-expense').textContent = formatRp(expense);
  document.getElementById('dash-balance').textContent = formatRp(balance);

  // Recent finance (last 5)
  const recentEl = document.getElementById('dash-finance-list');
  if (financeData.length === 0) {
    recentEl.innerHTML = `<div class="empty-state glass-pill"><i class="fa-regular fa-folder-open"></i> Belum ada transaksi</div>`;
  } else {
    recentEl.innerHTML = financeData.slice(0, 5).map(f => financeItemHTML(f, true)).join('');
  }

  // Announcements / schedule today
  renderAnnouncements();

  // Dashboard charts
  renderDashboardCharts();
}

// ---- RENDER ANNOUNCEMENTS ----
function renderAnnouncements() {
  const todayStr = new Date().toISOString().split('T')[0];
  const annEl = document.getElementById('announce-list');

  // Get today + next 7 days schedules
  const relevant = scheduleData
    .filter(s => s.date >= todayStr)
    .sort((a, b) => `${a.date}${a.time}` > `${b.date}${b.time}` ? 1 : -1)
    .slice(0, 6);

  if (relevant.length === 0) {
    annEl.innerHTML = `<div class="announce-empty glass-pill"><i class="fa-regular fa-calendar-xmark"></i><span>Tidak ada jadwal mendatang</span></div>`;
    return;
  }

  annEl.innerHTML = relevant.map(s => {
    const isToday = s.date === todayStr;
    const dateFmt = isToday ? 'Hari ini' : new Date(s.date + 'T00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
    return `<div class="announce-item ${isToday ? 'today' : 'upcoming'}">
      <div>
        <div class="ann-time">${s.time}</div>
        <div class="ann-date">${dateFmt}</div>
      </div>
      <div>
        <div class="ann-title">${escHtml(s.title)}</div>
        ${s.note ? `<div class="ann-date">${escHtml(s.note.slice(0, 40))}${s.note.length > 40 ? '…' : ''}</div>` : ''}
      </div>
    </div>`;
  }).join('');
}

// ---- RENDER MINI LISTS ----
function renderMiniLists() {
  // Mini finance
  const mfEl = document.getElementById('mini-finance-list');
  if (financeData.length === 0) {
    mfEl.innerHTML = `<div class="empty-state glass-pill"><i class="fa-regular fa-folder-open"></i> Kosong</div>`;
  } else {
    mfEl.innerHTML = financeData.slice(0, 4).map(f => financeItemHTML(f, true)).join('');
  }

  // Mini schedule
  const msEl = document.getElementById('mini-schedule-list');
  if (scheduleData.length === 0) {
    msEl.innerHTML = `<div class="empty-state glass-pill"><i class="fa-regular fa-folder-open"></i> Kosong</div>`;
  } else {
    msEl.innerHTML = scheduleData.slice(0, 4).map(s => scheduleItemHTML(s)).join('');
  }
}

// ---- RENDER HISTORY PAGE ----
function renderHistoryPage() {
  const listEl = document.getElementById('full-history-list');
  let allItems = [];

  if (currentFilter === 'all' || currentFilter === 'income') {
    financeData.filter(f => f.type === 'income').forEach(f => allItems.push({ ...f, _type: 'income' }));
  }
  if (currentFilter === 'all' || currentFilter === 'expense') {
    financeData.filter(f => f.type === 'expense').forEach(f => allItems.push({ ...f, _type: 'expense' }));
  }
  if (currentFilter === 'all' || currentFilter === 'schedule') {
    scheduleData.forEach(s => allItems.push({ ...s, _type: 'schedule' }));
  }

  // Sort by date desc
  allItems.sort((a, b) => {
    const da = a._type === 'schedule' ? `${a.date}T${a.time}` : a.createdAt;
    const db = b._type === 'schedule' ? `${b.date}T${b.time}` : b.createdAt;
    return da > db ? -1 : 1;
  });

  if (allItems.length === 0) {
    listEl.innerHTML = `<div class="empty-state glass-pill"><i class="fa-regular fa-folder-open"></i> Belum ada data</div>`;
  } else {
    listEl.innerHTML = allItems.map(item => {
      if (item._type === 'schedule') return scheduleItemHTML(item);
      return financeItemHTML(item, false);
    }).join('');
  }

  // Motivasi
  document.getElementById('moti-quote').textContent = quotes[Math.floor(Math.random() * quotes.length)];
}

// ---- ITEM HTML ----
function financeItemHTML(f, mini) {
  const isIncome = f.type === 'income';
  const dateStr = new Date(f.date + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  return `<div class="history-item">
    <div class="hi-icon ${f.type}">
      <i class="fa-solid ${isIncome ? 'fa-arrow-up' : 'fa-arrow-down'}"></i>
    </div>
    <div class="hi-body">
      <div class="hi-title">${escHtml(f.desc)}</div>
      <div class="hi-meta">${isIncome ? 'Pemasukan' : 'Pengeluaran'} • ${dateStr}</div>
    </div>
    <span class="hi-amount ${f.type}">${isIncome ? '+' : '-'}${formatRp(f.amount)}</span>
    <button class="hi-delete" onclick="deleteFinance(${f.id})" title="Hapus"><i class="fa-solid fa-xmark"></i></button>
  </div>`;
}

function scheduleItemHTML(s) {
  const dateStr = new Date(s.date + 'T00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return `<div class="history-item">
    <div class="hi-icon schedule">
      <i class="fa-solid fa-calendar-check"></i>
    </div>
    <div class="hi-body">
      <div class="hi-title">${escHtml(s.title)}</div>
      <div class="hi-meta">${dateStr} • ${s.time}${s.note ? ' — ' + escHtml(s.note.slice(0, 40)) : ''}</div>
    </div>
    <button class="hi-delete" onclick="deleteSchedule(${s.id})" title="Hapus"><i class="fa-solid fa-xmark"></i></button>
  </div>`;
}

// ---- FILTER ----
function setFilter(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderHistoryPage();
}

// ---- MOTIVASI REFRESH ----
function refreshMotivasi() {
  const q = document.getElementById('moti-quote');
  q.style.opacity = '0';
  setTimeout(() => {
    q.textContent = quotes[Math.floor(Math.random() * quotes.length)];
    q.style.transition = 'opacity 0.4s';
    q.style.opacity = '1';
  }, 300);
}

// ---- CHARTS ----
function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

function getDayLabel(dateStr) {
  return new Date(dateStr + 'T00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
}

const chartDefaults = {
  color: 'rgba(240,253,244,0.7)',
  borderColor: 'rgba(74,222,128,0.2)',
  gridColor: 'rgba(74,222,128,0.08)',
};

function chartOptions(title) {
  return {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        labels: { color: chartDefaults.color, font: { family: 'DM Sans', size: 11 } }
      },
      tooltip: {
        backgroundColor: 'rgba(10,46,26,0.95)',
        borderColor: 'rgba(74,222,128,0.3)',
        borderWidth: 1,
        titleColor: '#4ade80',
        bodyColor: '#f0fdf4',
        cornerRadius: 10,
      }
    },
    scales: {
      x: {
        ticks: { color: chartDefaults.color, font: { size: 10 } },
        grid: { color: chartDefaults.gridColor }
      },
      y: {
        ticks: { color: chartDefaults.color, font: { size: 10 } },
        grid: { color: chartDefaults.gridColor }
      }
    }
  };
}

function renderDashboardCharts() {
  const days = getLast7Days();
  const labels = days.map(getDayLabel);

  const incomeByDay = days.map(d =>
    financeData.filter(f => f.type === 'income' && f.date === d).reduce((a, b) => a + b.amount, 0)
  );
  const expenseByDay = days.map(d =>
    financeData.filter(f => f.type === 'expense' && f.date === d).reduce((a, b) => a + b.amount, 0)
  );
  const scheduleByDay = days.map(d =>
    scheduleData.filter(s => s.date === d).length
  );

  // Finance chart
  const fcCanvas = document.getElementById('finance-chart');
  if (financeChart) financeChart.destroy();
  financeChart = new Chart(fcCanvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Pemasukan',
          data: incomeByDay,
          borderColor: '#4ade80',
          backgroundColor: 'rgba(74,222,128,0.12)',
          fill: true,
          tension: 0.45,
          pointBackgroundColor: '#4ade80',
          pointRadius: 4,
        },
        {
          label: 'Pengeluaran',
          data: expenseByDay,
          borderColor: '#f87171',
          backgroundColor: 'rgba(248,113,113,0.1)',
          fill: true,
          tension: 0.45,
          pointBackgroundColor: '#f87171',
          pointRadius: 4,
        }
      ]
    },
    options: chartOptions()
  });

  // Activity chart
  const acCanvas = document.getElementById('activity-chart');
  if (activityChart) activityChart.destroy();
  activityChart = new Chart(acCanvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Kegiatan',
        data: scheduleByDay,
        backgroundColor: 'rgba(96,165,250,0.4)',
        borderColor: '#60a5fa',
        borderWidth: 2,
        borderRadius: 8,
      }]
    },
    options: chartOptions()
  });
}

function renderHistoryCharts() {
  // Get all months from finance data
  const allDates = [...new Set([
    ...financeData.map(f => f.date.slice(0, 7)),
    ...scheduleData.map(s => s.date.slice(0, 7))
  ])].sort().slice(-6);

  if (allDates.length === 0) {
    allDates.push(new Date().toISOString().slice(0, 7));
  }

  const labels = allDates.map(m => {
    const [y, mo] = m.split('-');
    return new Date(y, mo - 1).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
  });

  const incomeByMonth = allDates.map(m =>
    financeData.filter(f => f.type === 'income' && f.date.startsWith(m)).reduce((a, b) => a + b.amount, 0)
  );
  const expenseByMonth = allDates.map(m =>
    financeData.filter(f => f.type === 'expense' && f.date.startsWith(m)).reduce((a, b) => a + b.amount, 0)
  );
  const schedByMonth = allDates.map(m =>
    scheduleData.filter(s => s.date.startsWith(m)).length
  );

  const fcCanvas = document.getElementById('full-finance-chart');
  if (fullFinanceChart) fullFinanceChart.destroy();
  fullFinanceChart = new Chart(fcCanvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Pemasukan',
          data: incomeByMonth,
          backgroundColor: 'rgba(74,222,128,0.5)',
          borderColor: '#4ade80',
          borderWidth: 2,
          borderRadius: 8,
        },
        {
          label: 'Pengeluaran',
          data: expenseByMonth,
          backgroundColor: 'rgba(248,113,113,0.4)',
          borderColor: '#f87171',
          borderWidth: 2,
          borderRadius: 8,
        }
      ]
    },
    options: chartOptions()
  });

  // Pie chart for activity
  const acCanvas = document.getElementById('full-activity-chart');
  if (fullActivityChart) fullActivityChart.destroy();
  fullActivityChart = new Chart(acCanvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: schedByMonth.length > 0 && schedByMonth.some(v => v > 0) ? schedByMonth : [1],
        backgroundColor: [
          'rgba(74,222,128,0.7)', 'rgba(96,165,250,0.7)', 'rgba(250,204,21,0.7)',
          'rgba(251,146,60,0.7)', 'rgba(167,139,250,0.7)', 'rgba(248,113,113,0.7)'
        ],
        borderColor: 'rgba(10,46,26,0.8)',
        borderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: 'rgba(240,253,244,0.7)', font: { family: 'DM Sans', size: 11 }, padding: 12 }
        },
        tooltip: {
          backgroundColor: 'rgba(10,46,26,0.95)',
          borderColor: 'rgba(74,222,128,0.3)',
          borderWidth: 1,
          titleColor: '#4ade80',
          bodyColor: '#f0fdf4',
          cornerRadius: 10,
        }
      }
    }
  });
}

// ---- TOAST ----
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ---- ESCAPE HTML ----
function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
