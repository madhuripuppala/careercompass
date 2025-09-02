
'use server';

import * as admin from 'firebase-admin';

let adminApp: admin.app.App | undefined;

try {
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    if (!admin.apps.length) {
      const serviceAccount = JSON.parse(serviceAccountKey);
      adminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } else {
      adminApp = admin.app();
    }
  } else {
    // This warning is helpful for local development.
    // In a production environment, the service account key should always be set.
    console.warn(
      'FIREBASE_SERVICE_ACCOUNT_KEY is not set. Firebase Admin SDK will not be initialized. Server-side Firebase features will not work.'
    );
  }
} catch (e: any) {
  console.error(
    'Failed to initialize Firebase Admin SDK. Please ensure your FIREBASE_SERVICE_ACCOUNT_KEY is a valid JSON string.',
    e.message
  );
}

export { adminApp };
