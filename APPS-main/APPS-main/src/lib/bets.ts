
'use client';

import { z } from 'zod';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  Firestore,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Bet, BetOutcome } from './definitions';

const betSchema = z.object({
  sport: z.string().min(1, 'El deporte es obligatorio'),
  betType: z.string().min(1, 'El tipo de apuesta es obligatorio'),
  event: z.union([z.string().min(1, 'El evento es obligatorio'), z.array(z.string()).min(1, 'Debe haber al menos un evento')]),
  betAmount: z.coerce.number().positive('La cantidad debe ser positiva'),
  odds: z.coerce.number().positive('La cuota debe ser positiva'),
});

export async function addBet(
  firestore: Firestore,
  userId: string,
  betData: Omit<Bet, 'id' | 'userId' | 'outcome' | 'createdAt'>
) {
  const validatedFields = betSchema.safeParse(betData);

  if (!validatedFields.success) {
    const errorMessages = validatedFields.error.errors.map(e => e.message).join(', ');
    throw new Error(`Datos de formulario inválidos: ${errorMessages}`);
  }

  const betsCollection = collection(firestore, 'users', userId, 'bets');

  const newBetData = {
    ...validatedFields.data,
    userId,
    outcome: 'pending' as const,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(betsCollection, newBetData);
    // Non-blocking update for the ID
    updateDoc(docRef, { id: docRef.id }).catch(serverError => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: { id: docRef.id },
        })
      );
    });
  } catch (e: any) {
    const permissionError = new FirestorePermissionError({
      path: betsCollection.path,
      operation: 'create',
      requestResourceData: newBetData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e; // Re-throw the original error to be caught by the UI
  }
}

export async function updateBet(
    firestore: Firestore,
    userId: string,
    betId: string,
    outcome: BetOutcome
) {
    if (!userId || !betId) {
        throw new Error("Se requieren el ID de usuario y el ID de la apuesta.");
    }

    const betDocRef = doc(firestore, 'users', userId, 'bets', betId);
    const updateData = { outcome };

    try {
        await updateDoc(betDocRef, updateData);
    } catch (e: any) {
        const permissionError = new FirestorePermissionError({
            path: betDocRef.path,
            operation: 'update',
            requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw e;
    }
}

export async function deleteBet(
    firestore: Firestore,
    userId: string,
    betId: string
) {
    if (!userId || !betId) {
        throw new Error("Se requieren el ID de usuario y el ID de la apuesta.");
    }

    const betDocRef = doc(firestore, 'users', userId, 'bets', betId);

    try {
        await deleteDoc(betDocRef);
    } catch (e: any) {
        const permissionError = new FirestorePermissionError({
            path: betDocRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw e;
    }
}
