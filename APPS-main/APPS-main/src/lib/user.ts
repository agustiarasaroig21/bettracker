
'use server';

import { cookies } from 'next/headers';
import { doc, getDoc } from 'firebase/firestore';
import type { User } from '@/lib/definitions';
import { getSdks, initializeServerSideFirebase } from './firebase-server';
import { getAuth } from 'firebase-admin/auth';
import { initializeAdminApp } from './firebase-admin';

// This function is intended for server-side use, but is currently not used
// in the main app layout to avoid dependencies on server environment variables.
export async function getAuthenticatedUser(): Promise<User | null> {
  const sessionCookie = cookies().get('session')?.value;

  if (!sessionCookie) {
    return null;
  }
  
  try {
    const adminApp = initializeAdminApp();
    const adminAuth = getAuth(adminApp);
    const decodedToken = await adminAuth.verifySessionCookie(sessionCookie, true);
    
    if (!decodedToken) {
      return null;
    }

    const { firestore } = getSdks(initializeServerSideFirebase());
    const userDoc = await getDoc(doc(firestore, 'users', decodedToken.uid));

    if (userDoc.exists()) {
      return userDoc.data() as User;
    }
    
    return null;
  } catch (error) {
    console.error('Failed to verify session cookie:', error);
    // It's common for this to fail if the service account is not set,
    // so we will not clear the cookie here to allow client-side auth to work.
    return null;
  }
}
