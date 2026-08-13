/**
 * config.js
 *
 * The one piece of setup this app needs: the URL of a Firebase
 * Realtime Database. Every device reads and writes student records
 * through this same URL, which is what makes data show up on every
 * device instead of being stuck on whichever one created it.
 *
 * HOW TO GET THIS VALUE (free, a few minutes):
 *   1. Go to https://console.firebase.google.com and create a project
 *      (or use an existing one).
 *   2. In the left menu open "Build > Realtime Database" and click
 *      "Create Database". Any region is fine. Start in test mode.
 *   3. Open the "Rules" tab for that database and set:
 *        {
 *          "rules": {
 *            ".read": true,
 *            ".write": true
 *          }
 *        }
 *      Click "Publish". This app has no login screen by design (that
 *      was an explicit requirement), so the database is intentionally
 *      open: anyone who has this URL can read or write to it. Don't
 *      put sensitive data in it, and don't publish this file/URL
 *      somewhere untrusted if that matters for your use case.
 *   4. Copy the database URL shown at the top of that page -- it
 *      looks like:
 *        https://YOUR-PROJECT-default-rtdb.firebaseio.com
 *      or
 *        https://YOUR-PROJECT-default-rtdb.REGION.firebasedatabase.app
 *      and paste it below, replacing the placeholder.
 */

const DATABASE_URL = 'https://YOUR-PROJECT-default-rtdb.firebaseio.com';
