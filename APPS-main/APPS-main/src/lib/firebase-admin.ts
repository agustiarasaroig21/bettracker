import { getApps, initializeApp, cert, App } from 'firebase-admin/app';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : undefined;

export function initializeAdminApp(): App {
  const existingApp = getApps().find((app) => app.name === 'admin');
  if (existingApp) {
    return existingApp;
  }
  
  if (!serviceAccount) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT environment variable for Admin SDK initialization.');
  }

  return initializeApp(
    {
      credential: cert(serviceAccount),
    },
    'admin'
  );
}
