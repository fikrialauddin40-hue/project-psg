/* ==========================================
   Dokumentasi Gallery Logic
   ========================================== */

let pendingUploads = [];

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    initDocPage();
  }, 600);
});

function initDocPage() {
  const user = App.getUser();
  if (user) {
    document.getElementById('sidebarAvatar').textContent = (user.name || 'A')[0].toUpperCase();
    document.getElementById('sidebarName').textContent = user.name || 'Ahmad Fauzi';
    const roles = { siswa: 'Siswa', pembimbing: 'Pembimbing', admin: 'Admin' };
    document.getElementById('sidebarRole').textContent = roles[user.role] || 'Siswa';
  }

  // Set default date
  document.getElementById('docDate').value = new Date().toISOString().split('T')[0];

  renderDocStats();
  renderGallery();
}

function renderDocStats() {
  const docs = App.getDocumentation();
  const photos = docs.filter(d => d.type === 'photo');
  const videos = docs.filter(d => d.type === 'video');
  const activities = new Set(docs.map(d => d.activityName)).size;

  const container = document.getElementById('docStats');
  container.innerHTML = `
    <div class="stat-card blue animate-fadeInUp">
      <div class="stat-icon">📸</div>
      <div class="stat-value">${photos.length}</div>
      <div class="stat-label">Total Foto</div>
    </div>
    <div class="stat-card green animate-fadeInUp" style="animation-delay:0.1s">
      <div class="stat-icon">🎥</div>
      <div class="stat-value">${videos.length}</div>
      <div class="stat-label">Total Video</div>
    </div>
    <div class="stat-card purple animate-fadeInUp" style="animation-delay:0.2s">
      <div class="stat-icon">📋</div>
      <div class="stat-value">${activities}</div>
      <div class="stat-label">Kegiatan</div>
    </div>
    <div class="stat-card orange animate-fadeInUp" style="animation-delay:0.3s">
      <div class="stat-icon">📅</div>
      <div class="stat-value">${docs.length}</div>
      <div class="stat-label">Total Item</div>
    </div>
  `;
}

function renderGallery() {
  const docs = App.getDocumentation();
  const search = (document.getElementById('docSearch')?.value || '').toLowerCase();
  const typeFilter = document.getElementById('docTypeFilter')?.value || '';

  let filtered = [...docs];

  if (search) {
    filtered = filtered.filter(d =>
      (d.activityName && d.activityName.toLowerCase().includes(search)) ||
      (d.caption && d.caption.toLowerCase().includes(search)) ||
      (d.location && d.location.toLowerCase().includes(search))
    );
  }

  if (typeFilter) {
    filtered = filtered.filter(d => d.type === typeFilter);
  }

  const grid = document.getElementById('galleryGrid');

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px 20px;">
        <div style="font-size:64px;margin-bottom:16px;opacity:0.5;">📸</div>
        <h3 style="font-size:18px;color:var(--text-primary);margin-bottom:8px;">Belum ada dokumentasi</h3>
        <p style="color:var(--text-muted);font-size:14px;">Upload foto atau video kegiatan PKL Anda</p>
        <button class="btn btn-primary mt-16" onclick="showUploadModal()">Upload Sekarang</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(d => {
    const isVideo = d.type === 'video';
    const dateStr = App.formatDate(d.date || d.createdAt, 'short');

    return `
      <div class="gallery-item">
        ${isVideo ? `
          <div style="position:relative;width:100%;height:100%;background:#000;display:flex;align-items:center;justify-content:center;">
            <video src="${d.dataUrl}" style="width:100%;height:100%;object-fit:cover;" muted></video>
            <span style="position:absolute;font-size:32px;opacity:0.7;">▶️</span>
          </div>
          <div class="gallery-type">🎥 Video</div>
        ` : `
          <img src="${d.dataUrl}" alt="${d.caption || 'Dokumentasi'}">
          <div class="gallery-type">📸 Foto</div>
        `}
        <div class="gallery-overlay">
          <div>${d.activityName || 'Kegiatan'}</div>
          <div style="font-weight:400;font-size:11px;">${dateStr} ${d.location ? '• ' + d.location : ''}</div>
        </div>
        <div class="gallery-actions">
          <button onclick="event.stopPropagation();viewDocItem('${d.id}')">👁️</button>
          <button onclick="event.stopPropagation();deleteDocItem('${d.id}')">🗑️</button>
        </div>
      </div>
    `;
  }).join('');

  // Click handler for viewing
  document.querySelectorAll('.gallery-item').forEach((item, index) => {
    item.addEventListener('click', () => {
      const items = filtered;
      if (items[index]) {
        viewDocItem(items[index].id);
      }
    });
  });
}

function showUploadModal() {
  document.getElementById('uploadModal').classList.add('active');
  document.getElementById('docFileInput').value = '';
  pendingUploads = [];
  document.getElementById('docUploadPreview').innerHTML = '';
}

function closeUploadModal() {
  document.getElementById('uploadModal').classList.remove('active');
}

async function handleDocUpload(event) {
  const files = event.target.files;
  if (!files.length) return;

  for (const file of files) {
    const dataUrl = await App.readFileAsDataURL(file);
    pendingUploads.push({
      dataUrl,
      name: file.name,
      type: file.type.startsWith('video') ? 'video' : 'photo',
      size: file.size,
    });
  }

  renderUploadPreview();
}

async function handleDocCameraCapture(event) {
  const file = event.target.files[0];
  if (!file) return;
  const dataUrl = await App.readFileAsDataURL(file);
  pendingUploads.push({ dataUrl, name: file.name, type: 'photo', size: file.size });
  renderUploadPreview();
  event.target.value = '';
}

function renderUploadPreview() {
  const container = document.getElementById('docUploadPreview');
  container.innerHTML = pendingUploads.map((f, i) => `
    <div class="photo-preview-item">
      ${f.type === 'video' 
        ? `<div style="width:100%;height:100%;background:#000;display:flex;align-items:center;justify-content:center;font-size:32px;">🎥</div>`
        : `<img src="${f.dataUrl}" alt="">`
      }
      <button class="remove-photo" onclick="removePendingUpload(${i})">✕</button>
    </div>
  `).join('');
}

function removePendingUpload(index) {
  pendingUploads.splice(index, 1);
  renderUploadPreview();
}

function saveDocumentation() {
  const activityName = document.getElementById('docActivityName').value.trim();
  const location = document.getElementById('docLocation').value.trim();
  const date = document.getElementById('docDate').value;
  const caption = document.getElementById('docCaption').value.trim();

  if (pendingUploads.length === 0) {
    Swal.fire({
      icon: 'warning',
      title: 'Pilih file',
      text: 'Silakan pilih foto atau video terlebih dahulu',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000,
    });
    return;
  }

  pendingUploads.forEach(file => {
    App.addDocumentation({
      dataUrl: file.dataUrl,
      type: file.type,
      activityName: activityName || 'Kegiatan',
      location: location,
      date: date,
      caption: caption,
    });
  });

  Swal.fire({
    icon: 'success',
    title: `${pendingUploads.length} file berhasil disimpan!`,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 2000,
  });

  closeUploadModal();
  renderDocStats();
  renderGallery();
}

function viewDocItem(id) {
  const item = App.getDocumentationItem(id);
  if (!item) return;

  if (item.type === 'video') {
    Swal.fire({
      title: item.caption || item.activityName || 'Video',
      html: `<video controls style="max-width:100%;border-radius:12px;" src="${item.dataUrl}"></video>`,
      showConfirmButton: false,
      showCloseButton: true,
      background: getComputedStyle(document.documentElement).getPropertyValue('--bg-secondary').trim(),
    });
    return;
  }

  const lb = document.getElementById('galleryLightbox');
  const img = document.getElementById('lbImage');
  const caption = document.getElementById('lbCaption');
  const download = document.getElementById('lbDownload');

  img.src = item.dataUrl;
  caption.textContent = `${item.activityName || 'Kegiatan'}${item.location ? ' — ' + item.location : ''}${item.caption ? '\n' + item.caption : ''}`;
  download.href = item.dataUrl;
  download.download = `dokumentasi_${id}.jpg`;
  lb.classList.add('active');
}

function closeGalleryLightbox() {
  document.getElementById('galleryLightbox').classList.remove('active');
}

function deleteDocItem(id) {
  App.confirmAction('Hapus Dokumentasi?', 'Data yang dihapus tidak dapat dikembalikan.').then(result => {
    if (result.isConfirmed) {
      App.deleteDocumentation(id);
      renderDocStats();
      renderGallery();
      Swal.fire({ icon: 'success', title: 'Dokumentasi berhasil dihapus', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
    }
  });
}
