import admin from 'firebase-admin';

export function getFirebaseAdminApp() {
    if (admin.apps.length > 0) {
        return admin.apps[0] as admin.app.App;
    }

    const serviceAccount = JSON.parse(process.env.FIREBASE_ADMIN_SDK_CONFIG as string);

    return admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
}
