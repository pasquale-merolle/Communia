import type { Category, Intent, Kind, MemberKind } from './types';

export const intentLabel: Record<Intent, string> = {
  offro: 'Offro',
  cerco: 'Cerco',
};

export const kindLabel: Record<Kind, string> = {
  dono: 'Dono',
  scambio: 'Scambio',
  prestito: 'Prestito',
  banca: 'Banca del tempo',
};

export const categoryLabel: Record<Category, string> = {
  cibo: 'Cibo',
  lavoro: 'Lavoro',
  competenze: 'Competenze',
  passaggi: 'Passaggi',
  attrezzi: 'Attrezzi',
  musica: 'Musica',
  compagnia: 'Compagnia',
};

export const memberKindLabel: Record<MemberKind, string> = {
  persona: 'Persona',
  associazione: 'Associazione',
  impresa: 'Impresa',
  gruppo: 'Gruppo',
};

export const memberKinds = Object.keys(memberKindLabel) as MemberKind[];
export const categories = Object.keys(categoryLabel) as Category[];
export const kinds = Object.keys(kindLabel) as Kind[];
export const intents = Object.keys(intentLabel) as Intent[];
