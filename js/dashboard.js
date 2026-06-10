/* ==========================================
   Dashboard Logic
   ========================================== */

let weeklyChart = null;
let monthlyChart = null;

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    renderDashboard();
  }, 600);
});

function renderDashboard() {
  const user = App.getUser();
  if (!user) return;

  updateGreeting(user);
  updateSidebarUser(user);
  renderStats();
  renderCharts();
  renderProgress();
  renderStudentInfo(user);
  renderRecentActivities();
}

function updateGreeting(user) {
  const greeting = App.getGreeting();
  const nameEl = document.getElementById('greetingName');
  const greetingEl = document.getElementById('navbarGreeting');
  if (nameEl) nameEl.textContent = user.name?.split(' ')[0] || 'Siswa';
  if (greetingEl) greetingEl.innerHTML = `${greeting}, <strong>${user.name?.split(' ')[0] || 'Siswa'}</strong>`;
}

function updateSidebarUser(user) {
  const avatar = document.getElementById('sidebarAvatar');
  const name = document.getElementById('sidebarName');
  const role = document.getElementById('sidebarRole');
  if (avatar) avatar.textContent = (user.name || 'A')[0].toUpperCase();
  if (name) name.textContent = user.name || 'Ahmad Fauzi';
  if (role) {
    const roles = { siswa: 'Siswa', pembimbing: 'Pembimbing', admin: 'Admin' };
    role.textContent = roles[user.role] || 'Siswa';
  }
}

function renderStats() {
  const stats = App.getStats();
  const container = document.getElementById('statsContainer');
  if (!container) return;

  container.innerHTML = `
    <div class="stat-card blue animate-fadeInUp">
      <div class="stat-icon">📝</div>
      <div class="stat-value">${stats.total}</div>
      <div class="stat-label">Total Laporan</div>
      <div class="stat-change positive">↑ ${stats.total > 0 ? 'Aktif' : 'Belum ada'}</div>
    </div>
    <div class="stat-card green animate-fadeInUp" style="animation-delay:0.1s">
      <div class="stat-icon">✅</div>
      <div class="stat-value">${stats.verified}</div>
      <div class="stat-label">Terverifikasi</div>
    </div>
    <div class="stat-card orange animate-fadeInUp" style="animation-delay:0.2s">
      <div class="stat-icon">⏳</div>
      <div class="stat-value">${stats.pending}</div>
      <div class="stat-label">Menunggu</div>
    </div>
    <div class="stat-card purple animate-fadeInUp" style="animation-delay:0.3s">
      <div class="stat-icon">📅</div>
      <div class="stat-value">${stats.totalDays}</div>
      <div class="stat-label">Total Hari PKL</div>
    </div>
  `;
}

function renderCharts() {
  renderWeeklyChart();
  renderMonthlyChart();
}

function renderWeeklyChart() {
  const ctx = document.getElementById('weeklyChart');
  if (!ctx || typeof Chart === 'undefined') return;

  const weekStats = App.getWeeklyStats();
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

  if (weeklyChart) weeklyChart.destroy();

  weeklyChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: days,
      datasets: [{
        label: 'Laporan',
        data: weekStats,
        backgroundColor: [
          'rgba(37, 99, 235, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(245, 158, 11, 0.7)',
          'rgba(124, 58, 237, 0.7)',
          'rgba(6, 182, 212, 0.7)',
          'rgba(239, 68, 68, 0.7)',
          'rgba(236, 72, 153, 0.7)',
        ],
        borderRadius: 6,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, color: '#94a3b8' },
          grid: { color: 'rgba(255,255,255,0.05)' },
        },
        x: {
          ticks: { color: '#94a3b8', font: { size: 10 } },
          grid: { display: false },
        }
      }
    }
  });
}

function renderMonthlyChart() {
  const ctx = document.getElementById('monthlyChart');
  if (!ctx || typeof Chart === 'undefined') return;

  const currentYear = new Date().getFullYear();
  const monthlyStats = App.getMonthlyStats(currentYear);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  if (monthlyChart) monthlyChart.destroy();

  monthlyChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: 'Laporan',
        data: monthlyStats,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointRadius: 4,
        pointHoverRadius: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, color: '#94a3b8' },
          grid: { color: 'rgba(255,255,255,0.05)' },
        },
        x: {
          ticks: { color: '#94a3b8', font: { size: 10 } },
          grid: { display: false },
        }
      }
    }
  });
}

function renderProgress() {
  const stats = App.getStats();
  const progressEl = document.getElementById('progressValue');
  const barEl = document.getElementById('progressBar');
  const daysEl = document.getElementById('daysCompleted');
  const remainingEl = document.getElementById('daysRemaining');

  if (progressEl) progressEl.textContent = `${stats.progress}%`;
  if (barEl) barEl.style.width = `${stats.progress}%`;
  if (daysEl) daysEl.textContent = `${stats.totalDays} Hari`;
  if (remainingEl) remainingEl.textContent = `${Math.max(0, stats.pklTarget - stats.totalDays)} Hari`;
}

function renderStudentInfo(user) {
  const container = document.getElementById('studentInfo');
  if (!container) return;

  const fields = [
    { label: 'Nama Lengkap', value: user.name || '-' },
    { label: 'NISN', value: user.nisn || '-' },
    { label: 'Kelas', value: user.class || '-' },
    { label: 'Jurusan', value: user.major || '-' },
    { label: 'Sekolah', value: user.school || '-' },
    { label: 'Tempat PSG', value: user.psgPlace || '-' },
    { label: 'Pembimbing', value: user.mentor || '-' },
  ];

  container.innerHTML = fields.map(f => `
    <div>
      <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px;font-weight:600;">${f.label}</div>
      <div style="font-size:14px;font-weight:600;color:var(--text-primary);margin-top:2px;">${f.value}</div>
    </div>
  `).join('');
}

function renderRecentActivities() {
  const container = document.getElementById('recentActivities');
  if (!container) return;

  const reports = App.getReports().slice(0, 5);

  if (reports.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding:30px 20px;">
        <div style="font-size:40px;margin-bottom:10px;">📝</div>
        <p style="color:var(--text-muted);font-size:13px;">Belum ada laporan. Mulai buat laporan pertama Anda!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = reports.map(r => {
    const statusColors = { pending: 'badge-warning', verified: 'badge-success', rejected: 'badge-danger' };
    const statusLabels = { pending: 'Menunggu', verified: 'Terverifikasi', rejected: 'Ditolak' };
    const icons = ['📝', '💻', '📊', '🔧', '📚', '🎯'];
    const randomIcon = icons[Math.floor(Math.random() * icons.length)];

    return `
      <div class="activity-item animate-fadeIn" style="cursor:pointer;" onclick="window.location.href='detail-laporan.html?id=${r.id}'">
        <div class="activity-icon blue">${randomIcon}</div>
        <div class="activity-info">
          <div class="activity-title">${r.activity ? r.activity.substring(0, 50) + (r.activity.length > 50 ? '...' : '') : 'Kegiatan'}</div>
          <div class="activity-meta">${App.formatDate(r.date || r.createdAt)} • ${r.psgPlace || '-'}</div>
        </div>
        <span class="badge ${statusColors[r.status] || 'badge-warning'}">${statusLabels[r.status] || 'Menunggu'}</span>
      </div>
    `;
  }).join('');
}

function handleExportPDF() {
  App.exportToPDF('Laporan PSG');
}
