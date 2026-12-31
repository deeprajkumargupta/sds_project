const path = require('path');
const fs = require('fs');
const { cloudinary, isConfigured } = require('../../config/cloudinary');
const { certificatesDir } = require('../../config/multer');

/**
 * Stores generated PDFs and uploaded templates.
 * Uses Cloudinary when credentials are configured, otherwise stores cleanly on local disk.
 */
const storeFile = async (localPath, folder = 'college-event-hub/certificates', resourceType = 'auto') => {
  if (isConfigured) {
    const result = await cloudinary.uploader.upload(localPath, {
      folder,
      resource_type: resourceType,
    });
    return { url: result.secure_url, localPath };
  }

  const relativeFromUploads = localPath.split(`${path.sep}uploads${path.sep}`)[1];
  const url = relativeFromUploads
    ? `/uploads/${relativeFromUploads.replace(/\\/g, '/')}`
    : `/uploads/certificates/${path.basename(localPath)}`;

  return { url, localPath };
};

const savePdfBuffer = async (buffer, filename) => {
  const localPath = path.join(certificatesDir, filename);
  fs.writeFileSync(localPath, buffer);
  return storeFile(localPath, 'college-event-hub/certificates', 'raw');
};

module.exports = { storeFile, savePdfBuffer };
