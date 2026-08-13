/**
 * records.js
 *
 * Renders the attendance/payment table by reading every student
 * from the shared database -- the same table every device sees,
 * since it's no longer built from a single browser's localStorage.
 */

const loadingState = document.getElementById('records-loading');
const table = document.getElementById('records-table');
const tableBody = document.getElementById('records-body');
const emptyState = document.getElementById('records-empty');
const errorState = document.getElementById('records-error');
const errorMessageEl = document.getElementById('records-error-message');

loadRecords();

async function loadRecords() {
  showState('loading');

  try {
    const students = await fetchAllStudents();
    const scannedStudents = students.filter((student) => student.scanned);

    if (scannedStudents.length === 0) {
      showState('empty');
      return;
    }

    tableBody.innerHTML = '';
    scannedStudents.forEach((student) => tableBody.appendChild(buildRow(student)));
    showState('table');
  } catch (err) {
    console.error('Could not load records:', err);
    errorMessageEl.textContent = err.message || 'Could not reach the database. Check your connection and try again.';
    showState('error');
  }
}

function buildRow(student) {
  const row = document.createElement('tr');

  const nameCell = document.createElement('td');
  nameCell.textContent = student.name || 'Unnamed student';

  const paymentCell = document.createElement('td');
  paymentCell.appendChild(buildStamp(student.payment, 'Paid'));

  const attendanceCell = document.createElement('td');
  attendanceCell.appendChild(buildStamp(student.attendance, 'Attended'));

  row.append(nameCell, paymentCell, attendanceCell);
  return row;
}

function buildStamp(isDone, label) {
  const span = document.createElement('span');
  span.className = isDone ? 'stamp stamp--filled' : 'stamp stamp--empty';
  span.textContent = isDone ? label : '\u2014';
  return span;
}

function showState(state) {
  loadingState.hidden = state !== 'loading';
  table.hidden = state !== 'table';
  emptyState.hidden = state !== 'empty';
  errorState.hidden = state !== 'error';
}
