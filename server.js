require('dotenv').config();
const express = require('express');
const multer = require('multer');
const multerS3 = require('multer-s3');
const AWS = require('aws-sdk');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration AWS
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});
const s3 = new AWS.S3();

// Stockage S3
const storage = multerS3({
  s3: s3,
  bucket: process.env.S3_BUCKET_NAME,
  acl: 'public-read',
  contentType: multerS3.AUTO_CONTENT_TYPE,
  key: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `uploads/${uniqueSuffix}${ext}`);
  }
});

// Filtre (identique)
const fileFilter = (req, file, cb) => {
  const allowedMime = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const allowedExt = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedMime.includes(file.mimetype) && allowedExt.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Seules les images sont autorisées'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});

app.use(express.static('public'));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Upload simple vers S3
app.post('/upload', upload.single('fichier'), (req, res) => {
  if (!req.file) return res.status(400).send('Aucun fichier.');
  res.send(`
    <h1>Fichier envoyé sur S3 !</h1>
    <p>Nom original : ${req.file.originalname}</p>
    <p>URL : <a href="${req.file.location}" target="_blank">${req.file.location}</a></p>
    <img src="${req.file.location}" style="max-width:500px">
    <p><a href="/">Retour</a></p>
  `);
}, (err, req, res, next) => {
  let msg = err.message;
  if (err.code === 'LIMIT_FILE_SIZE') msg = 'Fichier trop volumineux (max 5 Mo).';
  res.status(400).send(`<h1>Erreur</h1><p>${msg}</p><a href="/">Retour</a>`);
});

// Upload multiple (max 3)
app.post('/upload-multiple', upload.array('fichiers', 3), (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).send('Aucun fichier.');
  const filesHtml = req.files.map(file => `
    <li>
      ${file.originalname}<br>
      <img src="${file.location}" style="max-width:200px">
    </li>
  `).join('');
  res.send(`
    <h1>${req.files.length} fichier(s) envoyé(s) sur S3</h1>
    <ul>${filesHtml}</ul>
    <a href="/">Retour</a>
  `);
}, (err, req, res, next) => {
  res.status(400).send(`<h1>Erreur</h1><p>${err.message}</p><a href="/">Retour</a>`);
});

// Upload avec champs mixtes
const uploadMixed = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } })
  .fields([
    { name: 'image', maxCount: 1 },
    { name: 'galerie', maxCount: 2 }
  ]);

app.post('/upload-with-data', uploadMixed, (req, res) => {
  if (!req.files || !req.files.image) return res.status(400).send('Image principale requise.');
  const main = req.files.image[0];
  let galleryHtml = '';
  if (req.files.galerie) {
    galleryHtml = req.files.galerie.map(img => `
      <div style="display:inline-block; margin:10px">
        <img src="${img.location}" style="max-width:150px"><br>
        <small>${img.originalname}</small>
      </div>
    `).join('');
  }
  res.send(`
    <h1>${req.body.titre || 'Sans titre'}</h1>
    <p>${req.body.description || ''}</p>
    <h3>Image principale</h3>
    <img src="${main.location}" style="max-width:400px"><br>
    ${galleryHtml ? `<h3>Galerie</h3>${galleryHtml}` : ''}
    <a href="/">Retour</a>
  `);
}, (err, req, res, next) => {
  res.status(400).send(`<h1>Erreur</h1><p>${err.message}</p><a href="/">Retour</a>`);
});

app.listen(PORT, () => console.log(`Serveur S3 sur http://localhost:${PORT}`));