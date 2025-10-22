
'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function BetFilters({ sports }: { sports: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      return params.toString();
    },
    [searchParams]
  );
  
  const handleFilterChange = (name: string, value: string) => {
    router.push(pathname + '?' + createQueryString(name, value));
  };
  
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select onValueChange={(value) => handleFilterChange('sport', value === 'all' ? '' : value)} defaultValue={searchParams.get('sport') || 'all'}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Filtrar por deporte" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los deportes</SelectItem>
          {sports.map(sport => <SelectItem key={sport} value={sport}>{sport}</SelectItem>)}
        </SelectContent>
      </Select>
      
      <Select onValueChange={(value) => handleFilterChange('outcome', value === 'all' ? '' : value)} defaultValue={searchParams.get('outcome') || 'all'}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Filtrar por resultado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los resultados</SelectItem>
          <SelectItem value="pending">Pendiente</SelectItem>
          <SelectItem value="won">Ganada</SelectItem>
          <SelectItem value="lost">Perdida</SelectItem>
        </SelectContent>
      </Select>
      {/* Date range picker can be added here */}
      <Button variant="ghost" onClick={() => router.push(pathname)} className={searchParams.size > 0 ? 'visible' : 'invisible'}>
        Limpiar Filtros
      </Button>
    </div>
  );
}
