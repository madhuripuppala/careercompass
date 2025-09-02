
import * as admin from 'firebase-admin';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

let adminApp: admin.app.App;

if (!admin.apps.length) {
    if (serviceAccount) {
        adminApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    } else {
        // Fallback for environments where service account key isn't set
        // (like local development without full setup)
        console.warn("Firebase Admin SDK not initialized. Service account key is missing.");
        // We initialize a default app instance here, but only if one doesn't exist.
        // This prevents crashes in dev environments.
        adminApp = admin.initializeApp();
    }
} else {
  // If apps are already initialized, get the default app.
  adminApp = admin.app();
}

export { adminApp };
