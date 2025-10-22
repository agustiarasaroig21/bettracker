
'use server';

import {
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { initializeServerSideFirebase, getSdks } from '@/lib/firebase-server';

const registerSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Dirección de email inválida'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

export async function register(prevState: any, formData: FormData) {
  const validatedFields = registerSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      message: 'Datos del formulario inválidos.',
    };
  }

  const { name, email, password } = validatedFields.data;
  const { auth, firestore } = getSdks(initializeServerSideFirebase());

  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await setDoc(doc(firestore, 'users', userCredential.user.uid), {
      uid: userCredential.user.uid,
      name,
      email,
      role: 'user',
    });
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      return { message: 'Ya existe una cuenta con este email.' };
    }
    console.error('Error de registro:', error);
    return { message: `Error al crear la cuenta: ${error.message}` };
  }

  redirect('/login?registered=true');
}

export async function logout() {
  redirect('/login');
}
