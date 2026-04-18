// Validation client
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

function validateFile(file) {
  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!ALLOWED_TYPES.includes(file.type)) return 'Type MIME non autorisé.';
  if (!ALLOWED_EXTS.includes(ext)) return 'Extension non autorisée.';
  if (file.size > MAX_SIZE) return `Fichier ${file.name} > 5 Mo.`;
  return null;
}

function showError(form, msg) {
  let errDiv = form.querySelector('.client-error');
  if (!errDiv) {
    errDiv = document.createElement('div');
    errDiv.className = 'error-message client-error';
    form.appendChild(errDiv);
  }
  errDiv.textContent = msg;
}

function uploadWithProgress(form, url, formData) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const progressDiv = document.createElement('div');
    progressDiv.className = 'progress-container';
    const progressBar = document.createElement('div');
    progressBar.className = 'progress-bar';
    const progressText = document.createElement('div');
    progressText.className = 'progress-text';
    progressDiv.appendChild(progressBar);
    progressDiv.appendChild(progressText);
    form.appendChild(progressDiv);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percent = (e.loaded / e.total) * 100;
        progressBar.style.width = percent + '%';
        progressText.textContent = Math.round(percent) + '%';
      }
    };
    xhr.onload = () => {
      progressDiv.remove();
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.responseText);
      else reject(new Error(`Erreur serveur (${xhr.status})`));
    };
    xhr.onerror = () => {
      progressDiv.remove();
      reject(new Error('Erreur réseau'));
    };
    xhr.open('POST', url);
    xhr.send(formData);
  });
}

// Gestion des formulaires
document.querySelectorAll('form').forEach(form => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const existingErr = form.querySelector('.client-error');
    if (existingErr) existingErr.remove();

    const action = form.getAttribute('action');
    const formData = new FormData(form);

    // Validation spécifique selon le type d'upload
    if (action === '/upload') {
      const file = form.querySelector('input[type="file"]').files[0];
      if (!file) return showError(form, 'Sélectionnez un fichier.');
      const err = validateFile(file);
      if (err) return showError(form, err);
    } else if (action === '/upload-multiple') {
      const files = form.querySelector('input[type="file"]').files;
      if (files.length === 0) return showError(form, 'Sélectionnez au moins un fichier.');
      if (files.length > 3) return showError(form, 'Maximum 3 fichiers.');
      for (let f of files) {
        const err = validateFile(f);
        if (err) return showError(form, err);
      }
    } else if (action === '/upload-with-data') {
      const mainFile = form.querySelector('input[name="image"]').files[0];
      if (!mainFile) return showError(form, 'Image principale requise.');
      let err = validateFile(mainFile);
      if (err) return showError(form, err);
      const galleryFiles = form.querySelector('input[name="galerie"]').files;
      if (galleryFiles.length > 2) return showError(form, 'Maximum 2 images en galerie.');
      for (let f of galleryFiles) {
        err = validateFile(f);
        if (err) return showError(form, err);
      }
    }

    try {
      const responseHtml = await uploadWithProgress(form, action, formData);
      form.insertAdjacentHTML('afterend', `<div class="server-response">${responseHtml}</div>`);
      form.remove();
    } catch (err) {
      showError(form, err.message);
    }
  });
});