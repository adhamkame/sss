/**
 * generator.js
 *
 * Handles the QR generator form: creates a new student record with
 * a unique id and saves it to the shared database FIRST. Only once
 * that save is confirmed does it render a downloadable QR code for
 * that id -- this is what guarantees the code will always resolve
 * when scanned, from any device.
 */

const form = document.getElementById('generator-form');
const submitBtn = document.getElementById('generate-btn');
const formError = document.getElementById('form-error');
const qrResult = document.getElementById('qr-result');
const qrCanvasHolder = document.getElementById('qr-canvas-holder');
const downloadLink = document.getElementById('download-link');
const generatedNameEl = document.getElementById('generated-name');

form.addEventListener('submit', handleSubmit);

async function handleSubmit(event) {
  event.preventDefault();
  clearError();

  const student = {
    id: generateStudentId(),
    name: document.getElementById('student-name').value.trim(),
    phone: document.getElementById('student-phone').value.trim(),
    guardianPhone: document.getElementById('guardian-phone').value.trim(),
    grade: document.getElementById('grade-level').value.trim(),
    group: document.getElementById('group').value.trim(),
    scanned: false,
    payment: false,
    attendance: false,
  };

  setSaving(true);
  try {
    await createStudent(student);
    renderQrCode(student);
    form.reset();
  } catch (err) {
    console.error('Could not save student:', err);
    showError(err.message || 'Could not save this student to the database. Check your connection and try again.');
  } finally {
    setSaving(false);
  }
}

function setSaving(isSaving) {
  submitBtn.disabled = isSaving;
  submitBtn.textContent = isSaving ? 'Saving\u2026' : 'Generate QR code';
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

function clearError() {
  formError.hidden = true;
  formError.textContent = '';
}

function renderQrCode(student) {
  qrCanvasHolder.innerHTML = '';

  // eslint-disable-next-line no-undef, no-new
  new QRCode(qrCanvasHolder, {
    text: student.id,
    width: 240,
    height: 240,
    correctLevel: QRCode.CorrectLevel.M,
  });

  generatedNameEl.textContent = student.name;
  qrResult.hidden = false;
  qrResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // QRCode.js renders into the holder asynchronously (canvas or
  // img depending on the browser), so wait a tick before reading
  // the result back out for the download link.
  setTimeout(() => {
    const canvasEl = qrCanvasHolder.querySelector('canvas');
    const imgEl = qrCanvasHolder.querySelector('img');
    const dataUrl = canvasEl ? canvasEl.toDataURL('image/png') : imgEl && imgEl.src;

    if (dataUrl) {
      downloadLink.href = dataUrl;
      downloadLink.download = sanitizeFilename(student.name) + '-qr.png';
      downloadLink.hidden = false;
    }
  }, 50);
}

function sanitizeFilename(name) {
  const cleaned = (name || 'student')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-+|-+$)/g, '');
  return cleaned || 'student';
}
