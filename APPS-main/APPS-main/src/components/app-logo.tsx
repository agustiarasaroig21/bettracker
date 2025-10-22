import { GanttChartSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AppLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 text-lg font-semibold", className)}>
      <GanttChartSquare className="h-6 w-6 text-accent" />
      <span>BetTracker</span>
    </div>
  );
}
