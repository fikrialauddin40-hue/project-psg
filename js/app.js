/* ==========================================
   FORM LAPORAN HARIAN PSG - Main Application
   ========================================== */

const App = {
  // ----- Constants -----
  VERSION: '1.0.0',
  STORAGE_KEYS: {
    USER: 'psg_user',
    SESSION: 'psg_session',
    REPORTS: 'psg_reports',
    PROFILE: 'psg_profile',
    SETTINGS: 'psg_settings',
    DOCUMENTATION: 'psg_documentation',
    DRAFT: 'psg_draft',
  },

  // ----- Safe LocalStorage -----
  ls: {
    get(key, def = null) {
      try { const d = localStorage.getItem(key); return d ? JSON.parse(d) : def; }
      catch { return def; }
    },
    set(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); return true; }
      catch { return false; }
    },
    remove(key) {
      try { localStorage.removeItem(key); return true; }
      catch { return false; }
    },
  },

  // ----- Initialize -----
  init() {
    this.initTheme();
    this.initLoading();
    this.initNavigation();
    this.initAutoSaveIndicator();
    this.checkSession();
  },

  // ----- Loading Screen -----
  initLoading() {
    const loading = document.getElementById('loadingScreen');
    if (!loading) return;
    const hide = () => loading.classList.add('hidden');
    setTimeout(hide, 800);
    setTimeout(hide, 5000); // safety: max 5s
  },

  // ----- Theme -----
  initTheme() {
    const settings = this.getSettings();
    const theme = settings.darkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  },

  toggleTheme() {
    const settings = this.getSettings();
    settings.darkMode = !settings.darkMode;
    this.saveSettings(settings);
    const theme = settings.darkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  },

  // ----- Settings -----
  getSettings() {
    return this.ls.get(this.STORAGE_KEYS.SETTINGS, { darkMode: false, autoSave: true, notifications: true });
  },

  saveSettings(settings) {
    this.ls.set(this.STORAGE_KEYS.SETTINGS, settings);
  },

  // ----- Session / Auth -----
  checkSession() {
    const session = this.getSession();
    const currentPage = this.getCurrentPage();
    const publicPages = ['index', 'login'];
    const current = currentPage.replace('.html', '');

    if (session && session.loggedIn) {
      if (current === 'login' || current === 'index') {
        this.redirect('dashboard.html');
      }
    } else {
      if (!publicPages.includes(current)) {
        this.redirect('login.html');
      }
    }
  },

  login(userData) {
    this.ls.set(this.STORAGE_KEYS.SESSION, { ...userData, loggedIn: true, loginTime: new Date().toISOString() });
    this.ls.set(this.STORAGE_KEYS.USER, userData);
    window.location.href = 'dashboard.html';
  },

  logout() {
    this.ls.remove(this.STORAGE_KEYS.SESSION);
    window.location.href = 'index.html';
  },

  getSession() {
    return this.ls.get(this.STORAGE_KEYS.SESSION);
  },

  getUser() {
    return this.ls.get(this.STORAGE_KEYS.USER);
  },

  // ----- Auto Login (1-click for students) -----
  quickLogin() {
    this.login({
      name: 'Ahmad Fauzi',
      nisn: '1234567890',
      class: 'XII RPL 1',
      major: 'Rekayasa Perangkat Lunak',
      school: 'SMK Negeri 1 Malang',
      psgPlace: 'PT. Teknologi Maju Indonesia',
      mentor: 'Budi Santoso, S.Kom',
      role: 'siswa',
      photo: null,
    });
  },

  // ----- Profile -----
  getProfile() {
    return this.ls.get(this.STORAGE_KEYS.PROFILE) || this.getUser();
  },

  saveProfile(profile) {
    this.ls.set(this.STORAGE_KEYS.PROFILE, profile);
    this.ls.set(this.STORAGE_KEYS.USER, profile);
  },

  // ----- Reports -----
  getReports() {
    return this.ls.get(this.STORAGE_KEYS.REPORTS, []);
  },

  saveReports(reports) {
    this.ls.set(this.STORAGE_KEYS.REPORTS, reports);
  },

  addReport(report) {
    const reports = this.getReports();
    report.id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    report.createdAt = new Date().toISOString();
    report.updatedAt = new Date().toISOString();
    report.status = 'pending';
    reports.unshift(report);
    this.saveReports(reports);
    return report;
  },

  updateReport(id, updates) {
    const reports = this.getReports();
    const index = reports.findIndex(r => r.id === id);
    if (index !== -1) {
      reports[index] = { ...reports[index], ...updates, updatedAt: new Date().toISOString() };
      this.saveReports(reports);
      return reports[index];
    }
    return null;
  },

  deleteReport(id) {
    const reports = this.getReports();
    const filtered = reports.filter(r => r.id !== id);
    this.saveReports(filtered);
    return filtered;
  },

  getReport(id) {
    const reports = this.getReports();
    return reports.find(r => r.id === id);
  },

  // ----- Draft / Auto Save -----
  getDraft() {
    return this.ls.get(this.STORAGE_KEYS.DRAFT);
  },

  saveDraft(data) {
    this.ls.set(this.STORAGE_KEYS.DRAFT, { ...data, savedAt: new Date().toISOString() });
    this.updateAutoSaveIndicator(true);
  },

  clearDraft() {
    this.ls.remove(this.STORAGE_KEYS.DRAFT);
  },

  // ----- Auto Save Indicator -----
  initAutoSaveIndicator() {
    const indicator = document.getElementById('autoSaveIndicator');
    if (!indicator) return;
    setInterval(() => {
      const draft = this.getDraft();
      if (draft && draft.savedAt) {
        const diff = Date.now() - new Date(draft.savedAt).getTime();
        if (diff < 10000) this.updateAutoSaveIndicator(true);
      }
    }, 5000);
  },

  updateAutoSaveIndicator(saved) {
    const indicator = document.getElementById('autoSaveIndicator');
    if (!indicator) return;
    if (saved) {
      indicator.innerHTML = '<span class="save-dot"></span> Tersimpan Otomatis';
      indicator.className = 'auto-save-indicator';
    } else {
      indicator.innerHTML = '<span class="save-dot" style="background:var(--warning)"></span> Menyimpan...';
      indicator.className = 'auto-save-indicator saving';
    }
  },

  // ----- Documentation -----
  getDocumentation() {
    return this.ls.get(this.STORAGE_KEYS.DOCUMENTATION, []);
  },

  saveDocumentation(docs) {
    this.ls.set(this.STORAGE_KEYS.DOCUMENTATION, docs);
  },

  addDocumentation(doc) {
    const docs = this.getDocumentation();
    doc.id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    doc.createdAt = new Date().toISOString();
    docs.unshift(doc);
    this.saveDocumentation(docs);
    return doc;
  },

  deleteDocumentation(id) {
    const docs = this.getDocumentation();
    this.saveDocumentation(docs.filter(d => d.id !== id));
  },

  getDocumentationItem(id) {
    return this.getDocumentation().find(d => d.id === id);
  },

  // ----- Navigation -----
  initNavigation() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.querySelector('.sidebar');
    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        document.querySelector('.main-content')?.classList.toggle('expanded');
      });
    }

    const currentPage = this.getCurrentPage();
    document.querySelectorAll('.nav-item').forEach(item => {
      if (item.getAttribute('href') === currentPage) item.classList.add('active');
    });

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => { e.preventDefault(); this.logout(); });
    }

    const overlay = document.querySelector('.sidebar-overlay');
    if (overlay && sidebar) {
      overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
      });
    }

    const mobileToggle = document.getElementById('mobileSidebarToggle');
    if (mobileToggle && sidebar && overlay) {
      mobileToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('active');
      });
    }
  },

  getCurrentPage() {
    return window.location.pathname.split('/').pop() || 'index.html';
  },

  redirect(page) {
    window.location.href = page;
  },

  // ----- Utility: Formatting -----
  formatDate(dateStr, format = 'long') {
    try {
      const d = new Date(dateStr);
      const opts = format === 'long'
        ? { year: 'numeric', month: 'long', day: 'numeric' }
        : { year: 'numeric', month: 'short', day: 'numeric' };
      return d.toLocaleDateString('id-ID', opts);
    } catch { return dateStr || '-'; }
  },

  formatTime(dateStr) {
    try { return new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); }
    catch { return '-'; }
  },

  formatDateTime(dateStr) {
    return `${this.formatDate(dateStr)} ${this.formatTime(dateStr)}`;
  },

  getWeekday(dateStr) {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    try { return days[new Date(dateStr).getDay()]; }
    catch { return '-'; }
  },

  getGreeting() {
    const h = new Date().getHours();
    if (h < 10) return 'Selamat Pagi';
    if (h < 15) return 'Selamat Siang';
    if (h < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  },

  // ----- Utility: Date helpers -----
  getStartOfWeek() {
    const now = new Date();
    const day = now.getDay();
    now.setDate(now.getDate() - day + (day === 0 ? -6 : 1));
    now.setHours(0, 0, 0, 0);
    return now;
  },

  getMonthName(month) {
    return ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][month];
  },

  // ----- Export Functions -----
  async exportToPDF(title = 'Laporan PSG', report = null) {
    if (!window.jspdf) { window.print(); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageW = 190;
    let y = 20;

    // Header
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('FORM LAPORAN HARIAN PSG', 105, 18, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text('Praktik Sistem Ganda / PKL', 105, 28, { align: 'center' });
    y = 50;

    doc.setTextColor(30, 41, 59);

    if (report) {
      const sections = [
        { title: 'DATA SISWA', items: [
          ['Nama', report.name], ['NISN', report.nisn],
          ['Kelas', report.class], ['Jurusan', report.major]
        ]},
        { title: 'DATA PSG', items: [
          ['Sekolah', report.school], ['Tempat PSG', report.psgPlace],
          ['Pembimbing', report.mentor]
        ]},
        { title: 'WAKTU KEGIATAN', items: [
          ['Tanggal', this.formatDate(report.date || report.createdAt)],
          ['Jam Masuk', report.timeIn], ['Jam Pulang', report.timeOut]
        ]},
      ];

      sections.forEach(section => {
        if (y > 250) { doc.addPage(); y = 20; }
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(37, 99, 235);
        doc.text(section.title, 20, y); y += 7;
        doc.setFont(undefined, 'normal');
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(10);
        section.items.forEach(([label, value]) => {
          if (y > 270) { doc.addPage(); y = 20; }
          doc.text(`${label}: ${value || '-'}`, 25, y); y += 6;
        });
        y += 4;
      });

      // Aktivitas
      if (y > 250) { doc.addPage(); y = 20; }
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(37, 99, 235);
      doc.text('KEGIATAN', 20, y); y += 7;
      doc.setFont(undefined, 'normal');
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(10);
      doc.text(`Aktivitas: ${report.activity || '-'}`, 25, y); y += 6;
      if (report.result) { doc.text(`Hasil: ${report.result}`, 25, y); y += 6; }
      y += 4;

      // Kendala
      if (report.obstacle || report.solution) {
        if (y > 250) { doc.addPage(); y = 20; }
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(37, 99, 235);
        doc.text('KENDALA & SOLUSI', 20, y); y += 7;
        doc.setFont(undefined, 'normal');
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(10);
        if (report.obstacle) doc.text(`Kendala: ${report.obstacle}`, 25, y); y += 6;
        if (report.solution) doc.text(`Solusi: ${report.solution}`, 25, y); y += 6;
        y += 4;
      }

      // Catatan
      if (report.notes) {
        if (y > 260) { doc.addPage(); y = 20; }
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(37, 99, 235);
        doc.text('CATATAN', 20, y); y += 7;
        doc.setFont(undefined, 'normal');
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(10);
        doc.text(report.notes, 25, y); y += 6;
        y += 4;
      }
    } else {
      // Generic report (dashboard export)
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('RINGKASAN LAPORAN', 20, y); y += 8;
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      const user = this.getUser();
      if (user) {
        doc.text(`Nama: ${user.name || '-'}`, 25, y); y += 6;
        doc.text(`Sekolah: ${user.school || '-'}`, 25, y); y += 6;
        doc.text(`Tempat PSG: ${user.psgPlace || '-'}`, 25, y); y += 6;
      }
      y += 6;
      const stats = this.getStats();
      doc.text(`Total Laporan: ${stats.total}`, 25, y); y += 6;
      doc.text(`Terverifikasi: ${stats.verified}`, 25, y); y += 6;
      doc.text(`Total Hari PKL: ${stats.totalDays}`, 25, y);
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(`Dicetak: ${this.formatDateTime(new Date())}`, 20, 285);
      doc.text(`Halaman ${i} dari ${pageCount}`, 170, 285, { align: 'right' });
    }

    doc.save(`${title.replace(/\s+/g, '_')}.pdf`);
  },

  exportToExcel(reports, filename = 'Laporan_PSG') {
    const headers = ['Tanggal', 'Nama', 'NISN', 'Kelas', 'Jurusan', 'Sekolah', 'Tempat PSG',
                     'Pembimbing', 'Jam Masuk', 'Jam Pulang', 'Aktivitas', 'Hasil', 'Kendala',
                     'Solusi', 'Catatan', 'Status'];
    const rows = reports.map(r => [
      r.date, r.name, r.nisn, r.class, r.major, r.school, r.psgPlace,
      r.mentor, r.timeIn, r.timeOut, r.activity, r.result, r.obstacle, r.solution, r.notes, r.status
    ]);
    let csv = '\uFEFF' + headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(',') + '\n';
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  },

  // ----- Image handling -----
  readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  // ----- Pagination -----
  paginate(items, page = 1, perPage = 10) {
    const total = items.length;
    const totalPages = Math.ceil(total / perPage) || 1;
    const start = (page - 1) * perPage;
    return {
      data: items.slice(start, start + perPage),
      page, perPage, total, totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  },

  // ----- Stats -----
  getStats() {
    const reports = this.getReports();
    const total = reports.length;
    const verified = reports.filter(r => r.status === 'verified').length;
    const pending = reports.filter(r => r.status === 'pending').length;
    const rejected = reports.filter(r => r.status === 'rejected').length;
    const days = new Set(reports.map(r => r.date));
    const totalDays = days.size;
    const pklTarget = 180;
    const progress = Math.min(Math.round((totalDays / pklTarget) * 100), 100);
    return { total, verified, pending, rejected, totalDays, pklTarget, progress };
  },

  getMonthlyStats(year) {
    const months = Array(12).fill(0);
    this.getReports().forEach(r => {
      if (r.date) {
        const d = new Date(r.date);
        if (!year || d.getFullYear() === year) months[d.getMonth()]++;
      }
    });
    return months;
  },

  getWeeklyStats() {
    const days = Array(7).fill(0);
    const startOfWeek = this.getStartOfWeek();
    this.getReports().forEach(r => {
      if (r.date) {
        const d = new Date(r.date);
        if (d >= startOfWeek) {
          const idx = d.getDay() === 0 ? 6 : d.getDay() - 1;
          days[idx]++;
        }
      }
    });
    return days;
  },

  // ----- Search & Filter -----
  filterReports(reports, { search, month, year, status } = {}) {
    let filtered = [...reports];
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(r =>
        (r.activity && r.activity.toLowerCase().includes(q)) ||
        (r.psgPlace && r.psgPlace.toLowerCase().includes(q)) ||
        (r.notes && r.notes.toLowerCase().includes(q))
      );
    }
    if (month) {
      filtered = filtered.filter(r => {
        const d = new Date(r.date);
        return d.getMonth() + 1 === parseInt(month);
      });
    }
    if (year) {
      filtered = filtered.filter(r => new Date(r.date).getFullYear() === parseInt(year));
    }
    if (status) {
      filtered = filtered.filter(r => r.status === status);
    }
    return filtered;
  },

  // ----- Backup & Reset -----
  backupData() {
    const data = {
      version: this.VERSION,
      exportedAt: new Date().toISOString(),
      reports: this.getReports(),
      profile: this.getProfile(),
      documentation: this.getDocumentation(),
      settings: this.getSettings(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `psg_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  },

  restoreData(jsonData) {
    try {
      const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
      if (data.reports) this.saveReports(data.reports);
      if (data.profile) this.saveProfile(data.profile);
      if (data.documentation) this.saveDocumentation(data.documentation);
      if (data.settings) this.saveSettings(data.settings);
      return true;
    } catch { return false; }
  },

  resetAllData() {
    Object.values(this.STORAGE_KEYS).forEach(k => this.ls.remove(k));
  },

  // ----- Notification -----
  showNotification(type, message) {
    if (window.Swal) {
      Swal.fire({
        icon: type || 'success',
        title: message || 'Berhasil!',
        toast: true, position: 'top-end',
        showConfirmButton: false, timer: 3000, timerProgressBar: true,
      });
    } else {
      alert(message || 'Berhasil!');
    }
  },

  confirmAction(title, text) {
    if (window.Swal) {
      return Swal.fire({
        title, text, icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Ya, Hapus!',
        cancelButtonText: 'Batal',
      });
    }
    return Promise.resolve({ isConfirmed: confirm(`${title}\n${text}`) });
  },
};

// ----- Global error handler -----
window.addEventListener('error', () => {
  document.querySelectorAll('.loading-screen').forEach(el => el?.classList.add('hidden'));
});

// ----- Initialize on DOM Ready -----
document.addEventListener('DOMContentLoaded', () => App.init());
