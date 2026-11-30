# Firebase Auth & Supabase RLS Integration Guide

This guide explains how Firebase Auth users authenticate with Supabase, why custom claims are necessary, and how to deploy the provided Firebase Cloud Functions.

---

## 1. The Core Architecture: Why Custom Claims are Needed

By default, Firebase Auth tokens do not include Supabase-specific metadata. When a client passes a Firebase JWT to Supabase (via Third-Party Auth / Custom JWT verification), Supabase decodes the token and checks the `role` claim to evaluate Row Level Security (RLS) policies:

* **Without custom claim:** Supabase does not see a `role` field in the Firebase JWT, defaulting the user to **`role: 'anon'`**. Consequently, all RLS policies requiring `TO authenticated` or `auth.uid() = user_id` fail.
* **With custom claim:** By injecting `{ role: 'authenticated' }` into Firebase custom user claims, Supabase recognizes the caller as an authenticated user, and `auth.uid()` maps directly to the Firebase `uid`.

---

## 2. Deploying the Firebase Cloud Functions

The functions in `functions/index.js` automatically add `{ role: 'authenticated' }` to every Firebase user.

### Step 1: Install Firebase CLI
```bash
npm install -g firebase-tools
```

### Step 2: Log In to Firebase
```bash
firebase login
```

### Step 3: Link Your Project
```bash
firebase use --add
# Select your Firebase project ID
```

### Step 4: Install Dependencies & Deploy
```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

---

## 3. Function Implementations Provided

### Option 1: Blocking Functions (Identity Platform Upgraded)
If your Firebase project has Identity Platform enabled:
* `beforecreated`: Fires synchronously before user creation and adds `{ role: 'authenticated' }`.
* `beforesignedin`: Fires synchronously before sign-in to guarantee token freshness.

```javascript
const { beforeUserCreated, beforeUserSignedIn } = require('firebase-functions/v2/identity');

exports.beforecreated = beforeUserCreated(() => {
  return { customClaims: { role: 'authenticated' } };
});

exports.beforesignedin = beforeUserSignedIn(() => {
  return { customClaims: { role: 'authenticated' } };
});
```

### Option 2: Standard Firebase Auth (`onCreate` Trigger)
If using standard Firebase Auth without Identity Platform:
```javascript
const functions = require('firebase-functions');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

initializeApp();

exports.processSignUp = functions.auth.user().onCreate(async (user) => {
  await getAuth().setCustomUserClaims(user.uid, {
    role: 'authenticated',
  });
});
```

---

## 4. Backfilling Existing Firebase Users

For users created before the Cloud Function was deployed:
```bash
export GOOGLE_APPLICATION_CREDENTIALS="path/to/serviceAccountKey.json"
node scripts/set-firebase-custom-claims.js
```

---

## 5. Configuring Supabase to Accept Firebase JWTs

1. In the **Supabase Dashboard**:
   * Navigate to **Project Settings > Authentication**.
   * Under **Third-Party Auth** or **JWT Settings**, configure Firebase Auth as an identity provider:
     * **Issuer URL**: `https://securetoken.google.com/<YOUR_FIREBASE_PROJECT_ID>`
     * **JWKS URL**: `https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com`
2. In the client application:
   * When a user signs in with Firebase on the frontend, retrieve their ID token:
     ```javascript
     const token = await firebaseUser.getIdToken();
     ```
   * Pass it to Supabase via headers or `supabase.auth.setSession`:
     ```javascript
     const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
       global: {
         headers: {
           Authorization: `Bearer ${token}`,
         },
       },
     });
     ```
   * Supabase verifies the signature via Google's public keys, reads `role: 'authenticated'`, and allows full access to their private academic data under Row Level Security.
