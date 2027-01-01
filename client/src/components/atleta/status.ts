import type { Athlete } from '@/lib/data';

export const STATUS_ATLETA: Record<Athlete['status'], { nome: string; cor: string; fundo: string }> = {
  active: { nome: 'Ativo', cor: '#E8E8E8', fundo: 'rgba(232,232,232,0.1)' },
  inactive: { nome: 'Inativo', cor: '#EF4444', fundo: 'rgba(239,68,68,0.1)' },
  locked: { nome: 'Trancado', cor: '#F59E0B', fundo: 'rgba(245,158,11,0.1)' },
  at_club: { nome: 'Em clube', cor: '#C93434', fundo: 'rgba(201,52,52,0.12)' },
};
