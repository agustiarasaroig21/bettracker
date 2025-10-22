
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Bet } from '@/lib/definitions';
import { DollarSign, Percent, Scale } from 'lucide-react';

export function StatsCards({ bets }: { bets: Bet[] }) {
  const totalBets = bets.length;

  const wonBets = bets.filter((bet) => bet.outcome === 'won');
  const lostBets = bets.filter((bet) => bet.outcome === 'lost');
  const settledBetsCount = wonBets.length + lostBets.length;

  const winRate = settledBetsCount > 0 ? (wonBets.length / settledBetsCount) * 100 : 0;

  const totalWinnings = wonBets.reduce((acc, bet) => acc + (Number(bet.betAmount) || 0) * ((Number(bet.odds) || 0) - 1), 0);
  const totalLosses = lostBets.reduce((acc, bet) => acc + (Number(bet.betAmount) || 0), 0);
  const totalProfit = totalWinnings - totalLosses;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Apuestas Totales</CardTitle>
          <Scale className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalBets}</div>
          <p className="text-xs text-muted-foreground">{settledBetsCount} finalizadas</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tasa de Victorias</CardTitle>
          <Percent className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{winRate.toFixed(1)}%</div>
          <p className="text-xs text-muted-foreground">Basado en {settledBetsCount} apuestas finalizadas</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Beneficio / Pérdida Total</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {totalProfit >= 0 ? '+' : ''}€{totalProfit.toFixed(2)}
          </div>
          <p className="text-xs text-muted-foreground">
            +€{totalWinnings.toFixed(2)} en ganancias
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
