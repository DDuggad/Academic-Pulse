/**
 * ==============================================================================
 * Backfill Script: Set Firebase Custom Claim { role: 'authenticated' }
 * ==============================================================================
 *
 * For users created in Firebase before the Cloud Function was deployed,
 * this utility script iterates through all existing Firebase Auth users
 * and assigns the required { role: 'authenticated' } claim for Supabase RLS.
 *
 * Usage:
 *   1. Download your Firebase Service Account JSON from:
 *      Firebase Console > Project Settings > Service Accounts > Generate new private key
 *   2. Set GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccountKey.json
 *   3. Run: node scripts/set-firebase-custom-claims.js
 */

const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

// Initialize with environment credentials or service account file
if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  initializeApp();
} else {
  console.log('Notice: Set GOOGLE_APPLICATION_CREDENTIALS to run this against a live Firebase project.');
}

async function backfillAllUsers() {
  try {
    const auth = getAuth();
    let nextPageToken;
    let count = 0;

    console.log('Scanning Firebase Auth users for missing Supabase claims...');

    do {
      const listUsersResult = await auth.listUsers(100, nextPageToken);
      for (const userRecord of listUsersResult.users) {
        const currentClaims = userRecord.customClaims || {};
        if (currentClaims.role !== 'authenticated') {
          const isAnalyst = userRecord.email && (userRecord.email.includes('admin') || userRecord.email.includes('analyst'));
          await auth.setCustomUserClaims(userRecord.uid, {
            ...currentClaims,
            role: 'authenticated',
            app_role: isAnalyst ? 'admin' : 'student',
          });
          console.log(`Updated claims for ${userRecord.email || userRecord.uid}`);
          count++;
        }
      }
      nextPageToken = listUsersResult.pageToken;
    } while (nextPageToken);

    console.log(`Finished! Successfully updated claims for ${count} users.`);
  } catch (err) {
    console.error('Error during backfill:', err.message);
  }
}

if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  backfillAllUsers();
}
