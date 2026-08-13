/**
 * scanner.js
 *
 * Drives the camera view on the home page. Streams the device
 * camera into a hidden canvas, decodes each frame with jsQR, and
 * on a successful read navigates to the student details page for
 * the scanned id.
 */

const video = document.getElementById('camera-feed');
const canvas = document.getElementById('scan-canvas');
const canvasContext = canvas.getContext('2d', { willReadFrequently: true });
const statusEl = document.getElementById('scan-status');

let scanning = false;
let animationFrameId = null;
let mediaStream = null;

startCamera();
window.addEventListener('beforeunload', stopCamera);

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStatus('This browser does not support camera access.', true);
    return;
  }

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false,
    });
    video.srcObject = mediaStream;
    await video.play();
    scanning = true;
    setStatus('Point the camera at a student\u2019s QR code.');
    animationFrameId = requestAnimationFrame(scanFrame);
  } catch (err) {
    console.error('Camera error:', err);
    setStatus('Camera access was denied or unavailable. Allow camera access and reload the page.', true);
  }
}

function scanFrame() {
  if (!scanning) return;

  if (video.readyState === video.HAVE_ENOUGH_DATA) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvasContext.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = canvasContext.getImageData(0, 0, canvas.width, canvas.height);
    // eslint-disable-next-line no-undef
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert',
    });

    if (code && code.data) {
      handleScan(code.data);
      return;
    }
  }

  animationFrameId = requestAnimationFrame(scanFrame);
}

function handleScan(rawValue) {
  scanning = false;
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  stopCamera();

  const id = extractStudentId(rawValue);

  if (!id) {
    setStatus('That code was not recognized as a student QR code.', true);
    setTimeout(() => {
      setStatus('Point the camera at a student\u2019s QR code.');
      startCamera();
    }, 2000);
    return;
  }

  window.location.href = 'student.html?id=' + encodeURIComponent(id);
}

/**
 * The QR payload is the student's unique id. This also accepts a
 * full "student.html?id=..." link, in case the code is ever opened
 * by a generic third-party QR scanner instead of this page.
 * @param {string} rawValue
 * @returns {string|null}
 */
function extractStudentId(rawValue) {
  const trimmed = (rawValue || '').trim();
  const queryMatch = trimmed.match(/[?&]id=([^&]+)/);
  if (queryMatch) return decodeURIComponent(queryMatch[1]);
  return trimmed || null;
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('scan-status--error', isError);
}

function stopCamera() {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
}
