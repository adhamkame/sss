/**
 * student.js
 *
 * Reads the scanned student's id from the URL and looks them up in
 * the shared database -- the same database every device (including
 * the one that generated the QR code) reads and writes to. The
 * first time a student is found, they're marked "scanned" so they
 * appear in the shared records table. The Paid and Attended buttons
 * update that same central record -- pressing either one is safe to
 * repeat and never creates a duplicate row or a duplicate action.
 */

const params = new URLSearchParams(window.location.search);
const studentId = params.get('id');

const loadingCard = document.getElementById('loading-card');
const detailsCard = document.getElementById('student-card');
const notFoundCard = document.getElementById('not-found-card');
const errorCard = document.getElementById('error-card');
const errorMessageEl = document.getElementById('error-message');
const actionError = document.getElementById('action-error');

const nameEl = document.getElementById('detail-name');
const phoneEl = document.getElementById('detail-phone');
const guardianEl = document.getElementById('detail-guardian');
const gradeEl = document.getElementById('detail-grade');
const groupEl = document.getElementById('detail-group');
const paidBtn = document.getElementById('paid-btn');
const attendedBtn = document.getElementById('attended-btn');

let currentStudent = null;

init();

async function init() {
  if (!studentId) {
    showState('not-found');
    return;
  }

  try {
    let student = await fetchStudent(studentId);

    if (!student) {
      showState('not-found');
      return;
    }

    // First time this student has been scanned, on any device:
    // mark them as scanned so they appear in the shared records
    // table. If they were already scanned, this just displays them.
    if (!student.scanned) {
      await patchStudent(studentId, { scanned: true });
      student = { ...student, scanned: true };
    }

    currentStudent = student;
    renderStudent(student);
    wireButtons();
    showState('details');
  } catch (err) {
    console.error('Could not load student:', err);
    errorMessageEl.textContent = err.message || 'Could not reach the database. Check your connection and try again.';
    showState('error');
  }
}

function renderStudent(student) {
  nameEl.textContent = student.name || 'Unnamed student';
  phoneEl.textContent = student.phone || '\u2014';
  guardianEl.textContent = student.guardianPhone || '\u2014';
  gradeEl.textContent = student.grade || '\u2014';
  groupEl.textContent = student.group || '\u2014';
  updateButtonState(student);
}

function updateButtonState(student) {
  paidBtn.classList.toggle('is-stamped', !!student.payment);
  paidBtn.querySelector('.stamp-label').textContent = student.payment ? 'Paid \u2713' : 'Mark as Paid';

  attendedBtn.classList.toggle('is-stamped', !!student.attendance);
  attendedBtn.querySelector('.stamp-label').textContent = student.attendance ? 'Attended \u2713' : 'Mark as Attended';
}

function wireButtons() {
  paidBtn.addEventListener('click', () => handleAction('payment', paidBtn));
  attendedBtn.addEventListener('click', () => handleAction('attendance', attendedBtn));
}

async function handleAction(field, button) {
  if (!currentStudent || currentStudent[field]) return; // already recorded centrally, nothing to do
  actionError.hidden = true;
  button.disabled = true;

  try {
    await patchStudent(studentId, { [field]: true });
    currentStudent = { ...currentStudent, [field]: true };
    updateButtonState(currentStudent);
  } catch (err) {
    console.error('Could not update student:', err);
    actionError.textContent = err.message || 'Could not save that action. Check your connection and try again.';
    actionError.hidden = false;
  } finally {
    button.disabled = false;
  }
}

function showState(state) {
  loadingCard.hidden = state !== 'loading';
  detailsCard.hidden = state !== 'details';
  notFoundCard.hidden = state !== 'not-found';
  errorCard.hidden = state !== 'error';
}
