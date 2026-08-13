/**
 * db.js
 *
 * Thin wrapper around the Firebase Realtime Database REST API.
 * This is the single shared data source every device reads from
 * and writes to -- it replaces the old localStorage-only storage,
 * which only ever existed on one device/browser.
 *
 * Requires DATABASE_URL to be set in config.js.
 *
 * Each student record looks like:
 * {
 *   id: string,            // unique id encoded in the QR code
 *   name: string,
 *   phone: string,
 *   guardianPhone: string,
 *   grade: string,
 *   group: string,
 *   scanned: boolean,      // true once the QR code has been scanned
 *   payment: boolean,      // true once "Paid" has been pressed
 *   attendance: boolean    // true once "Attended" has been pressed
 * }
 */

/**
 * Builds the REST URL for a given database path, and fails loudly
 * and early if config.js hasn't been filled in yet.
 * @param {string} path - e.g. 'students' or 'students/abc123'
 * @returns {string}
 */
function dbUrl(path) {
  if (!DATABASE_URL || DATABASE_URL.indexOf('YOUR-PROJECT') !== -1) {
    throw new Error('The database is not configured yet. Set DATABASE_URL in js/config.js.');
  }
  return DATABASE_URL.replace(/\/$/, '') + '/' + path + '.json';
}

/**
 * Fetches a single student record by id.
 * @param {string} id
 * @returns {Promise<Object|null>} the student, or null if no record exists for that id
 */
async function fetchStudent(id) {
  const res = await fetch(dbUrl('students/' + encodeURIComponent(id)));
  if (!res.ok) {
    throw new Error('Could not reach the database (status ' + res.status + ').');
  }
  return res.json();
}

/**
 * Fetches every student record.
 * @returns {Promise<Array<Object>>}
 */
async function fetchAllStudents() {
  const res = await fetch(dbUrl('students'));
  if (!res.ok) {
    throw new Error('Could not reach the database (status ' + res.status + ').');
  }
  const data = await res.json();
  if (!data) return [];
  return Object.keys(data).map((id) => ({ id, ...data[id] }));
}

/**
 * Creates a student record. Called once, at generation time, so
 * that any device can find this student the first time their QR
 * code is scanned -- the record already exists centrally before
 * scanning ever happens.
 * @param {Object} student - must include `id`
 * @returns {Promise<Object>} the created student
 */
async function createStudent(student) {
  const res = await fetch(dbUrl('students/' + encodeURIComponent(student.id)), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(student),
  });
  if (!res.ok) {
    throw new Error('Could not save the student (status ' + res.status + ').');
  }
  return student;
}

/**
 * Merges `updates` into an existing student record. Safe to call
 * repeatedly with the same values -- it never creates duplicate
 * rows or duplicate actions, it just re-confirms the same fields.
 * @param {string} id
 * @param {Object} updates - partial fields to merge
 * @returns {Promise<Object>} the updates that were applied
 */
async function patchStudent(id, updates) {
  const res = await fetch(dbUrl('students/' + encodeURIComponent(id)), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) {
    throw new Error('Could not update the student (status ' + res.status + ').');
  }
  return updates;
}

/**
 * Generates a unique identifier for a new student / QR code.
 * Falls back to a timestamp + random string on browsers without
 * crypto.randomUUID.
 * @returns {string}
 */
function generateStudentId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'stu-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}
