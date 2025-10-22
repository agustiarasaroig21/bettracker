
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Bet } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { updateBet, deleteBet } from '@/lib/bets';
import { Button } from '../ui/button';
import { ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { useFirestore, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"

export function BetCard({ bet }: { bet: Bet }) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const betAmount = (parseFloat(String(bet?.betAmount)) || 0);
  const odds = (parseFloat(String(bet?.odds)) || 0);

  const potentialReturn = betAmount * odds;
  const profit = potentialReturn;

  const outcomeTranslations: {[key: string]: string} = {
    won: 'Ganada',
    lost: 'Perdida',
    pending: 'Pendiente',
  }

  const outcomeBadgeVariant = {
    won: 'bg-green-100 text-green-800 border-green-200',
    lost: 'bg-red-100 text-red-800 border-red-200',
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  };
  
  const createdAtDate = bet.createdAt?.toDate ? bet.createdAt.toDate() : new Date();

  const handleUpdateOutcome = async (outcome: 'won' | 'lost') => {
    if (!firestore || !user) {
        toast({
            title: 'Error',
            description: 'Debes iniciar sesión para actualizar una apuesta.',
            variant: 'destructive',
        });
        return;
    }
    try {
        await updateBet(firestore, user.uid, bet.id, outcome);
        toast({
            title: 'Éxito',
            description: `Apuesta marcada como ${outcomeTranslations[outcome]}.`,
        });
    } catch (error: any) {
        toast({
            title: 'Error',
            description: error.message || 'No se pudo actualizar la apuesta.',
            variant: 'destructive',
        });
    }
  }

  const handleDeleteBet = async () => {
    if (!firestore || !user) {
        toast({
            title: 'Error',
            description: 'Debes iniciar sesión para eliminar una apuesta.',
            variant: 'destructive',
        });
        return;
    }
    try {
        await deleteBet(firestore, user.uid, bet.id);
        toast({
            title: 'Éxito',
            description: 'Apuesta eliminada correctamente.',
        });
    } catch (error: any) {
        toast({
            title: 'Error',
            description: error.message || 'No se pudo eliminar la apuesta.',
            variant: 'destructive',
        });
    }
  }

  const renderEvent = () => {
    if (Array.isArray(bet.event)) {
      return (
        <ul className="list-disc list-inside text-sm text-muted-foreground pl-1">
          {bet.event.map((e, i) => <li key={i}>{e}</li>)}
        </ul>
      );
    }
    return <CardTitle>{bet.event}</CardTitle>;
  }


  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                {renderEvent()}
                <CardDescription>{bet.sport} - {bet.betType}</CardDescription>
            </div>
            <div className='flex items-center gap-2'>
                <Badge className={cn("text-xs", outcomeBadgeVariant[bet.outcome])}>
                    {outcomeTranslations[bet.outcome]}
                </Badge>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Eliminar apuesta</span>
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>¿Estás absolutely seguro?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción no se puede deshacer. Esto eliminará permanentemente tu
                            apuesta de nuestros servidores.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteBet} className='bg-destructive hover:bg-destructive/90'>Eliminar</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <p className="text-muted-foreground">Cantidad</p>
          <p className="font-semibold">
            €{(parseFloat(String(bet?.betAmount)) || 0).toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Cuota</p>
          <p className="font-semibold">
            @{(parseFloat(String(bet?.odds)) || 0).toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Retorno Potencial</p>
          <p className="font-semibold">
            €{(potentialReturn || 0).toFixed(2)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Fecha</p>
          <p className="font-semibold">{format(createdAtDate, "d MMM, yyyy")}</p>
        </div>
      </CardContent>
      {bet.outcome === 'pending' && (
        <CardFooter className="flex justify-end gap-2">
            <Button onClick={() => handleUpdateOutcome('won')} size="sm" variant='ghost' className="h-8 gap-1 text-green-600 hover:bg-green-100 hover:text-green-700">
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>Marcar como Ganada</span>
            </Button>
            <Button onClick={() => handleUpdateOutcome('lost')} size="sm" variant='ghost' className="h-8 gap-1 text-red-600 hover:bg-red-100 hover:text-red-700">
                <ThumbsDown className="h-3.5 w-3.5" />
                <span>Marcar como Perdida</span>
            </Button>
        </CardFooter>
      )}
      {bet.outcome !== 'pending' && (
        <CardFooter className="flex justify-end gap-2 text-sm">
            {bet.outcome === 'won' && <p className="text-green-600 font-semibold">Ganancia: +€{((betAmount * odds) - betAmount).toFixed(2)}</p>}
            {bet.outcome === 'lost' && <p className="text-red-600 font-semibold">Pérdida: -€{(betAmount || 0).toFixed(2)}</p>}
        </CardFooter>
      )}
    </Card>
  );
}
