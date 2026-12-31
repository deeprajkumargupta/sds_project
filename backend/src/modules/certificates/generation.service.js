const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const QRCode = require('qrcode');
const Certificate = require('./certificate.model');
const CertificateTemplate = require('./template.model');
const Event = require('../events/event.model');
const Registration = require('../registrations/registration.model');
const { savePdfBuffer } = require('./storage.service');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');

const hexToRgb = (hex = '#1e293b') => {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return rgb(0.12, 0.16, 0.23);
  return rgb(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
};

const generateCertificateId = () => {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CERT-${year}-${suffix}`;
};

const generateVerificationToken = () => crypto.randomBytes(18).toString('base64url');

const loadTemplateBytes = async (template) => {
  if (template.templateLocalPath && fs.existsSync(template.templateLocalPath)) {
    return fs.readFileSync(template.templateLocalPath);
  }
  if (template.templateFileUrl && template.templateFileUrl.startsWith('http')) {
    const response = await fetch(template.templateFileUrl);
    if (!response.ok) throw new ApiError(500, 'Failed to download template file from storage.');
    return Buffer.from(await response.arrayBuffer());
  }
  const fallbackPath = path.resolve(__dirname, '../../../', template.templateFileUrl.replace(/^\/+/, ''));
  if (fs.existsSync(fallbackPath)) {
    return fs.readFileSync(fallbackPath);
  }
  throw new ApiError(404, 'Certificate template file could not be found on disk or storage.');
};

const resolveFieldText = (key, data) => {
  switch (key) {
    case 'studentName':
      return data.studentName;
    case 'eventName':
      return data.eventName;
    case 'eventDate':
      return data.eventDate;
    case 'certificateId':
      return `Certificate ID: ${data.certificateId}`;
    case 'issueDate':
      return `Issued: ${data.issueDate}`;
    case 'collegeName':
      return data.collegeName;
    default:
      return '';
  }
};

const renderCertificatePdf = async (template, data) => {
  let pdfDoc;
  let page;

  const templateBytes = await loadTemplateBytes(template);

  if (template.templateFileType === 'pdf') {
    pdfDoc = await PDFDocument.load(templateBytes);
    page = pdfDoc.getPages()[0];
  } else {
    pdfDoc = await PDFDocument.create();
    const embeddedImage =
      template.templateFileType === 'png'
        ? await pdfDoc.embedPng(templateBytes)
        : await pdfDoc.embedJpg(templateBytes);
    const { width, height } = embeddedImage.scale(1);
    page = pdfDoc.addPage([width, height]);
    page.drawImage(embeddedImage, { x: 0, y: 0, width, height });
  }

  const { width, height } = page.getSize();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const timesRegular = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const pickFont = (family, weight) => {
    const isSerif = family && family.toLowerCase().includes('times');
    if (isSerif) return weight === 'bold' ? timesBold : timesRegular;
    return weight === 'bold' ? fontBold : fontRegular;
  };

  for (const field of template.fieldConfigurations || []) {
    const text = resolveFieldText(field.key, data);
    if (!text) continue;

    const font = pickFont(field.fontFamily, field.fontWeight);
    const size = Math.max(8, Number(field.fontSize || 20));
    const textWidth = font.widthOfTextAtSize(text, size);

    // Normalized coordinates (origin top-left in UI -> bottom-left in PDF)
    let x = field.x * width;
    if (field.align === 'center') x -= textWidth / 2;
    else if (field.align === 'right') x -= textWidth;
    const y = height - field.y * height - size / 2;

    page.drawText(text, {
      x: Math.max(8, x),
      y: Math.max(8, y),
      size,
      font,
      color: hexToRgb(field.color),
    });
  }

  if (template.qrConfiguration && template.qrConfiguration.enabled !== false) {
    const verifyUrl = `${env.clientUrl}/verify/${data.certificateId}`;
    const qrBuffer = await QRCode.toBuffer(verifyUrl, {
      width: 300,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
    const qrImage = await pdfDoc.embedPng(qrBuffer);
    const qrSize = (template.qrConfiguration.size || 0.12) * width;
    const qrX = (template.qrConfiguration.x || 0.85) * width - qrSize / 2;
    const qrY = height - (template.qrConfiguration.y || 0.78) * height - qrSize / 2;

    page.drawImage(qrImage, {
      x: Math.max(8, qrX),
      y: Math.max(8, qrY),
      width: qrSize,
      height: qrSize,
    });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
};

const generateBatchCertificates = async (eventId, templateId, selectedStudentIds = null) => {
  const [event, template] = await Promise.all([
    Event.findById(eventId).populate('collegeId', 'name'),
    CertificateTemplate.findById(templateId),
  ]);

  if (!event) throw new ApiError(404, 'Event not found.');
  if (!template) throw new ApiError(404, 'Certificate template not found.');

  const regQuery = { eventId, status: 'attended' };
  if (Array.isArray(selectedStudentIds) && selectedStudentIds.length > 0) {
    regQuery.studentId = { $in: selectedStudentIds };
  }

  const eligibleRegistrations = await Registration.find(regQuery).populate('studentId', 'name email');
  if (eligibleRegistrations.length === 0) {
    throw new ApiError(400, 'No eligible attended participants found for certificate generation.');
  }

  const existingActive = await Certificate.find({
    eventId,
    status: { $in: ['generated', 'pending_approval', 'published'] },
  }).select('studentId');
  const existingSet = new Set(existingActive.map((c) => String(c.studentId)));

  const generated = [];
  const skipped = [];

  const formattedEventDate = new Date(event.startTime).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedIssueDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  for (const reg of eligibleRegistrations) {
    if (!reg.studentId) continue;
    const studentIdStr = String(reg.studentId._id);
    if (existingSet.has(studentIdStr)) {
      skipped.push({ studentId: studentIdStr, name: reg.studentId.name, reason: 'Active certificate already exists' });
      continue;
    }

    const certificateId = generateCertificateId();
    const verificationToken = generateVerificationToken();

    const pdfBuffer = await renderCertificatePdf(template, {
      studentName: reg.studentId.name,
      eventName: event.title,
      eventDate: formattedEventDate,
      certificateId,
      issueDate: formattedIssueDate,
      collegeName: event.collegeId?.name || 'College Event Hub',
    });

    const stored = await savePdfBuffer(pdfBuffer, `${certificateId}.pdf`);

    const cert = await Certificate.create({
      certificateId,
      eventId: event._id,
      studentId: reg.studentId._id,
      templateId: template._id,
      recipientName: reg.studentId.name,
      generatedFileUrl: stored.url,
      localFilePath: stored.localPath,
      verificationToken,
      status: 'pending_approval',
      generatedAt: new Date(),
    });

    generated.push(cert);
    existingSet.add(studentIdStr);
  }

  return { generated, skipped, totalEligible: eligibleRegistrations.length };
};

module.exports = { generateBatchCertificates, renderCertificatePdf };
