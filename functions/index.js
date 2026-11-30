/**
 * ==============================================================================
 * AcademicPulse: Firebase Cloud Functions for Supabase RLS Integration
 * ==============================================================================
 *
 * PURPOSE:
 * By default, Firebase auth tokens do not tell Supabase what database role a user
 * should have, so Supabase treats them as anonymous (anon).
 *
 * These functions inject the custom claim:
 *   { role: 'authenticated' }
 *
 * into your Firebase users' JWTs so that Supabase Row Level Security (RLS) policies
 * evaluate them as authenticated users.
 *
 * ------------------------------------------------------------------------------
 * CHOOSE OPTION 1 OR OPTION 2 ACCORDING TO YOUR FIREBASE SETUP:
 * ------------------------------------------------------------------------------
 */

const functions = require('firebase-functions');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

// Initialize Firebase Admin SDK
initializeApp();

// ==============================================================================
// OPTION 1: Firebase Auth with Identity Platform (Blocking Functions)
// ==============================================================================
// Requires Firebase Auth with Identity Platform enabled in Google Cloud / Firebase Console.
// Adds the custom claim instantly during user creation and user sign-in before
// the token is returned to the client.

try {
  const { beforeUserCreated, beforeUserSignedIn } = require('firebase-functions/v2/identity');

  /**
   * Fires synchronously right before a new Firebase user is created.
   * Injects { role: 'authenticated' } into their initial token claims.
   */
  exports.beforecreated = beforeUserCreated((event) => {
    const user = event.data;
    const isAnalyst = user?.email && (user.email.includes('admin') || user.email.includes('analyst'));

    return {
      customClaims: {
        role: 'authenticated',
        app_role: isAnalyst ? 'admin' : 'student',
      },
    };
  });

  /**
   * Fires synchronously before an existing Firebase user signs in.
   * Ensures the { role: 'authenticated' } custom claim is always present and up-to-date.
   */
  exports.beforesignedin = beforeUserSignedIn((event) => {
    const user = event.data;
    const isAnalyst = user?.email && (user.email.includes('admin') || user.email.includes('analyst'));

    return {
      customClaims: {
        role: 'authenticated',
        app_role: isAnalyst ? 'admin' : 'student',
      },
    };
  });
} catch (e) {
  // If v2 identity functions are not available, fallback to Option 2
  console.log('Firebase Identity v2 blocking functions not loaded, relying on onCreate trigger');
}

// ==============================================================================
// OPTION 2: Standard Firebase Auth (No Identity Platform Upgrade Required)
// ==============================================================================
// Runs asynchronously after a user is created in Firebase Auth.
// Sets custom user claims using the Firebase Admin Auth API.

/**
 * Triggered whenever a new user is created in standard Firebase Auth.
 */
exports.processSignUp = functions.auth.user().onCreate(async (user) => {
  const isAnalyst = user?.email && (user.email.includes('admin') || user.email.includes('analyst'));

  try {
    await getAuth().setCustomUserClaims(user.uid, {
      role: 'authenticated',
      app_role: isAnalyst ? 'admin' : 'student',
    });
    console.log(`Custom claim { role: 'authenticated' } assigned to Firebase user: ${user.uid} (${user.email})`);
  } catch (error) {
    console.error(`Failed setting custom claims for Firebase user ${user.uid}:`, error);
  }
});
