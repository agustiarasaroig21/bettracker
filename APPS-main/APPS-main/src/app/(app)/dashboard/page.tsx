
'use client';

import { useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { redirect, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import type { Bet } from '@/lib/definitions';
import { AddBetDialog } from '@/components/dashboard/add-bet-dialog';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { BetCard } from '@/components/dashboard/bet-card';
import { BetFilters } from '@/components/dashboard/bet-filters';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet } from 'lucide-react';

function DashboardSkeleton() {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-[120px] w-full" />
          <Skeleton className="h-[120px] w-full" />
          <Skeleton className="h-[120px] w-full" />
        </div>
        <div className="flex justify-between items-center">
            <Skeleton className="h-8 w-[250px]" />
            <Skeleton className="h-8 w-[100px]" />
        </div>
        <div className="space-y-4">
            <Skeleton className="h-[150px] w-full" />
            <Skeleton className="h-[150px] w-full" />
            <Skeleton className="h-[150px] w-full" />
        </div>
      </div>
    );
  }
  

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const searchParams = useSearchParams();

  // State for filters
  const sportFilter = searchParams.get('sport');
  const outcomeFilter = searchParams.get('outcome');

  const betsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;

    let q = query(collection(firestore, 'users', user.uid, 'bets'), orderBy('createdAt', 'desc'));

    if (sportFilter) {
      q = query(q, where('sport', '==', sportFilter));
    }
    if (outcomeFilter) {
      q = query(q, where('outcome', '==', outcomeFilter));
    }
    return q;
  }, [firestore, user?.uid, sportFilter, outcomeFilter]);


  const { data: bets, isLoading: betsLoading, error: betsError } = useCollection<Bet>(betsQuery);
  
  const uniqueSports = useMemo(() => {
    if (!bets) return [];
    const sports = bets.map(bet => bet.sport);
    return [...new Set(sports)];
  }, [bets]);

  const walletBalance = useMemo(() => {
    const startingBalance = 7;
    if (!bets) return startingBalance;

    const profit = bets.reduce((acc, bet) => {
      if (bet.outcome === 'won') {
        return acc + (Number(bet.betAmount) * (Number(bet.odds) -1));
      }
      if (bet.outcome === 'lost') {
        return acc - Number(bet.betAmount);
      }
      return acc;
    }, 0);

    return startingBalance + profit;
  }, [bets]);


  if (isUserLoading) {
    return <DashboardSkeleton />;
  }

  if (!user) {
    redirect('/login');
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Panel de Control</h1>
          <p className="text-muted-foreground">¡Bienvenido de nuevo, {user.displayName}!</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 border rounded-lg px-3 py-2 bg-card">
              <Wallet className="h-5 w-5 text-muted-foreground" />
              <div className='text-right'>
                <p className="text-xs text-muted-foreground">Monedero</p>
                <p className="font-semibold text-base leading-none">€{walletBalance.toFixed(2)}</p>
              </div>
          </div>
          <AddBetDialog userId={user.uid} />
        </div>
      </div>

      {betsLoading && !bets && (
         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-[120px] w-full" />
            <Skeleton className="h-[120px] w-full" />
            <Skeleton className="h-[120px] w-full" />
        </div>
      )}
      {bets && <StatsCards bets={bets} />}
      
      <div className="flex justify-between items-center">
        <BetFilters sports={uniqueSports} />
      </div>

      {betsLoading && (
        <div className="space-y-4">
            <Skeleton className="h-[150px] w-full" />
            <Skeleton className="h-[150px] w-full" />
        </div>
      )}
      
      {betsError && (
        <div className="text-red-500 bg-red-100 p-4 rounded-md">
          <p><strong>Error:</strong> {betsError.message}</p>
        </div>
      )}

      {bets && bets.length > 0 && (
        <div className="space-y-4">
          {bets.map(bet => (
            <BetCard key={bet.id} bet={bet} />
          ))}
        </div>
      )}

      {bets && bets.length === 0 && !betsLoading && (
        <div className="text-center py-10 border-2 border-dashed rounded-lg">
          <h3 className="text-lg font-semibold">Aún no hay apuestas</h3>
          <p className="text-muted-foreground">Haz clic en "Añadir Apuesta" para empezar a registrar.</p>
        </div>
      )}
    </div>
  );
}
