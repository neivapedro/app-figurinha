import type { Formato } from './exportar';

export interface Preferencias {
  formato: Formato;
  vibracao: boolean;
  contornoPadrao: boolean;
  dicaVista: boolean;
}

const CHAVE = 'figurinhas:prefs:v1';
export const PADRAO: Preferencias = { formato: 'auto', vibracao: true, contornoPadrao: true, dicaVista: false };

export function lerPreferencias(): Preferencias {
  try {
    return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE) ?? '{}') };
  } catch {
    return PADRAO;
  }
}

export function salvarPreferencias(p: Preferencias): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p));
  } catch {
    /* modo privado ou sem espaço */
  }
}
