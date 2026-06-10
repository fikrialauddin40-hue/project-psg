/* ==========================================
   Laporan Form Logic
   ========================================== */

let uploadedPhotos = [];
let uploadedVideo = null;
let autoSaveTimer = null;
let isEditing = false;
let editReportId = null;

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    initForm();
  }, 600);
});

function initForm() {
  const user = App.getUser();
  if (!user) return;

  // Auto-fill student data
  document.getElementById('fieldName').value = user.name || '';
  document.getElementById('fieldNisn').value = user.nisn || '';
  document.getElementById('fieldClass').value = user.class || '';
  document.getElementById('fieldMajor').value = user.major || '';
  document.getElementById('fieldSchool').value = user.school || '';
  document.getElementById('fieldPsgPlace').value = user.psgPlace || '';
  document.getElementById('fieldMentor').value = user.mentor || '';

  // Set today's date
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('fieldDate').value = today;

  // Set default times
  document.getElementById('fieldTimeIn').value = '07:00';
  document.getElementById('fieldTimeOut').value = '15:00';

  // Check if editing from URL
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('edit');
  if (editId) {
    loadReportForEdit(editId);
  } else {
    // Load draft
    loadDraft();
  }

  // Start auto-save
  startAutoSave();

  // Update sidebar
  if (user) {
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
}

function loadDraft() {
  const draft = App.getDraft();
  if (!draft) return;

  const fields = ['Name', 'Nisn', 'Class', 'Major', 'School', 'PsgPlace', 'Mentor', 'Date', 'TimeIn', 'TimeOut', 'Activity', 'Result', 'Obstacle', 'Solution', 'Notes'];
  fields.forEach(f => {
    const el = document.getElementById(`field${f}`);
    if (el && draft[`field${f}`]) el.value = draft[`field${f}`];
  });

  if (draft.photos) uploadedPhotos = draft.photos;
  if (draft.video) uploadedVideo = draft.video;
  renderPhotoPreviews();

  if (draft.savedAt) {
    App.updateAutoSaveIndicator(true);
  }
}

function startAutoSave() {
  const form = document.getElementById('reportForm');
  const inputs = form.querySelectorAll('input, textarea, select');

  inputs.forEach(input => {
    input.addEventListener('input', () => {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(saveDraft, 2000);
    });
    input.addEventListener('change', () => {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(saveDraft, 2000);
    });
  });
}

function saveDraft() {
  const draft = {
    fieldName: document.getElementById('fieldName').value,
    fieldNisn: document.getElementById('fieldNisn').value,
    fieldClass: document.getElementById('fieldClass').value,
    fieldMajor: document.getElementById('fieldMajor').value,
    fieldSchool: document.getElementById('fieldSchool').value,
    fieldPsgPlace: document.getElementById('fieldPsgPlace').value,
    fieldMentor: document.getElementById('fieldMentor').value,
    fieldDate: document.getElementById('fieldDate').value,
    fieldTimeIn: document.getElementById('fieldTimeIn').value,
    fieldTimeOut: document.getElementById('fieldTimeOut').value,
    fieldActivity: document.getElementById('fieldActivity').value,
    fieldResult: document.getElementById('fieldResult').value,
    fieldObstacle: document.getElementById('fieldObstacle').value,
    fieldSolution: document.getElementById('fieldSolution').value,
    fieldNotes: document.getElementById('fieldNotes').value,
    photos: uploadedPhotos,
    video: uploadedVideo,
  };
  App.saveDraft(draft);
}

async function handlePhotoUpload(event) {
  const files = event.target.files;
  if (!files.length) return;

  if (uploadedPhotos.length + files.length > 5) {
    Swal.fire({
      icon: 'warning',
      title: 'Maksimal 5 Foto',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
    });
    return;
  }

  for (const file of files) {
    const dataUrl = await App.readFileAsDataURL(file);
    uploadedPhotos.push({ dataUrl, name: file.name, size: file.size });
  }

  renderPhotoPreviews();
  saveDraft();
  event.target.value = '';
}

function renderPhotoPreviews() {
  const grid = document.getElementById('photoPreviewGrid');
  if (!grid) return;

  if (uploadedPhotos.length === 0) {
    grid.innerHTML = '';
    return;
  }

  grid.innerHTML = uploadedPhotos.map((photo, index) => `
    <div class="photo-preview-item">
      <img src="${photo.dataUrl}" alt="Foto ${index + 1}">
      <button class="remove-photo" onclick="removePhoto(${index})">✕</button>
    </div>
  `).join('');
}

function removePhoto(index) {
  uploadedPhotos.splice(index, 1);
  renderPhotoPreviews();
  saveDraft();
}

function handleVideoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  App.readFileAsDataURL(file).then(dataUrl => {
    uploadedVideo = { dataUrl, name: file.name, size: file.size };
    saveDraft();
    Swal.fire({
      icon: 'success',
      title: 'Video berhasil diupload',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000,
    });
  });
}

function loadReportForEdit(id) {
  const report = App.getReport(id);
  if (!report) return;

  isEditing = true;
  editReportId = id;

  document.getElementById('fieldName').value = report.name || '';
  document.getElementById('fieldNisn').value = report.nisn || '';
  document.getElementById('fieldClass').value = report.class || '';
  document.getElementById('fieldMajor').value = report.major || '';
  document.getElementById('fieldSchool').value = report.school || '';
  document.getElementById('fieldPsgPlace').value = report.psgPlace || '';
  document.getElementById('fieldMentor').value = report.mentor || '';
  document.getElementById('fieldDate').value = report.date || '';
  document.getElementById('fieldTimeIn').value = report.timeIn || '';
  document.getElementById('fieldTimeOut').value = report.timeOut || '';
  document.getElementById('fieldActivity').value = report.activity || '';
  document.getElementById('fieldResult').value = report.result || '';
  document.getElementById('fieldObstacle').value = report.obstacle || '';
  document.getElementById('fieldSolution').value = report.solution || '';
  document.getElementById('fieldNotes').value = report.notes || '';

  if (report.photos) uploadedPhotos = report.photos;
  if (report.video) uploadedVideo = report.video;
  renderPhotoPreviews();

  document.querySelector('.btn-submit').innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.66V20a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2h5.34"/><polygon points="18 2 22 6 12 16 8 16 8 12 18 2"/></svg>
    Perbarui Laporan
  `;
}

async function handleSubmitReport(e) {
  e.preventDefault();

  const name = document.getElementById('fieldName').value.trim();
  const nisn = document.getElementById('fieldNisn').value.trim();
  const cls = document.getElementById('fieldClass').value.trim();
  const major = document.getElementById('fieldMajor').value.trim();
  const school = document.getElementById('fieldSchool').value.trim();
  const psgPlace = document.getElementById('fieldPsgPlace').value.trim();
  const mentor = document.getElementById('fieldMentor').value.trim();
  const date = document.getElementById('fieldDate').value;
  const timeIn = document.getElementById('fieldTimeIn').value;
  const timeOut = document.getElementById('fieldTimeOut').value;
  const activity = document.getElementById('fieldActivity').value.trim();
  const result = document.getElementById('fieldResult').value.trim();
  const obstacle = document.getElementById('fieldObstacle').value.trim();
  const solution = document.getElementById('fieldSolution').value.trim();
  const notes = document.getElementById('fieldNotes').value.trim();

  if (!name || !nisn || !cls || !major || !school || !psgPlace || !mentor || !date || !timeIn || !timeOut || !activity) {
    Swal.fire({
      icon: 'error',
      title: 'Validasi Gagal',
      text: 'Silakan isi semua field yang wajib diisi',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
    });
    return;
  }

  const reportData = {
    name, nisn, class: cls, major, school, psgPlace, mentor,
    date, timeIn, timeOut, activity, result, obstacle, solution, notes,
    photos: uploadedPhotos,
    video: uploadedVideo,
    status: 'pending',
  };

  if (isEditing && editReportId) {
    App.updateReport(editReportId, reportData);
    Swal.fire({
      icon: 'success',
      title: 'Laporan Berhasil Diperbarui!',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000,
    });
  } else {
    App.addReport(reportData);
    Swal.fire({
      icon: 'success',
      title: 'Laporan Berhasil Disimpan!',
      text: 'Terima kasih, laporan harian Anda telah tercatat.',
      confirmButtonColor: '#2563eb',
    });

    // Save user data for future
    const user = App.getUser() || {};
    App.saveProfile({
      ...user,
      name, nisn, class: cls, major, school, psgPlace, mentor,
    });
  }

  App.clearDraft();
  uploadedPhotos = [];
  uploadedVideo = null;
  renderPhotoPreviews();

  if (!isEditing) {
    e.target.reset();
    document.getElementById('fieldDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('fieldTimeIn').value = '07:00';
    document.getElementById('fieldTimeOut').value = '15:00';
    // Re-fill student data
    document.getElementById('fieldName').value = name;
    document.getElementById('fieldNisn').value = nisn;
    document.getElementById('fieldClass').value = cls;
    document.getElementById('fieldMajor').value = major;
    document.getElementById('fieldSchool').value = school;
    document.getElementById('fieldPsgPlace').value = psgPlace;
    document.getElementById('fieldMentor').value = mentor;
  } else {
    setTimeout(() => window.location.href = 'riwayat.html', 1500);
  }
}

async function handleCameraCapture(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (uploadedPhotos.length >= 5) {
    Swal.fire({ icon: 'warning', title: 'Maksimal 5 Foto', toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
    event.target.value = '';
    return;
  }

  const dataUrl = await App.readFileAsDataURL(file);
  uploadedPhotos.push({ dataUrl, name: file.name, size: file.size });
  renderPhotoPreviews();
  saveDraft();
  event.target.value = '';
}

function handleReset() {
  Swal.fire({
    title: 'Reset Form?',
    text: 'Data yang sudah diisi akan dihapus',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Ya, Reset',
    cancelButtonText: 'Batal',
    background: getComputedStyle(document.documentElement).getPropertyValue('--bg-secondary').trim(),
    color: getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim(),
  }).then(result => {
    if (result.isConfirmed) {
      document.getElementById('reportForm').reset();
      App.clearDraft();
      uploadedPhotos = [];
      uploadedVideo = null;
      renderPhotoPreviews();
    }
  });
}
