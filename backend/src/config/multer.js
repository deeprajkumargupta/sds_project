const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ApiError = require('../utils/ApiError');

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const uploadsRoot = path.resolve(__dirname, '../../uploads');
const eventsDir = path.join(uploadsRoot, 'events');
const templatesDir = path.join(uploadsRoot, 'templates');
const certificatesDir = path.join(uploadsRoot, 'certificates');

[uploadsRoot, eventsDir, templatesDir, certificatesDir].forEach(ensureDir);

const createStorage = (destDir) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, safeName);
    },
  });

const imageFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new ApiError(400, 'Only JPG, PNG, and WEBP images are allowed'));
};

const templateFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new ApiError(400, 'Only PNG, JPG, and PDF certificate templates are allowed'));
};

const uploadEventImage = multer({
  storage: createStorage(eventsDir),
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadTemplate = multer({
  storage: createStorage(templatesDir),
  fileFilter: templateFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = {
  uploadsRoot,
  eventsDir,
  templatesDir,
  certificatesDir,
  uploadEventImage,
  uploadTemplate,
};
