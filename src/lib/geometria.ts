// Geometria do editor: tudo é calculado no "espaço da figurinha" (512 × 512).

export interface Caixa {
  x: number; // centro
  y: number;
  w: number;
  h: number;
  rot: number; // radianos
}

export interface Ponto {
  x: number;
  y: number;
}

/** Leva um ponto do espaço da figurinha para o espaço local da caixa (sem rotação, origem no centro). */
export function paraLocal(px: number, py: number, c: Pick<Caixa, 'x' | 'y' | 'rot'>): Ponto {
  const dx = px - c.x;
  const dy = py - c.y;
  const cos = Math.cos(-c.rot);
  const sin = Math.sin(-c.rot);
  return { x: dx * cos - dy * sin, y: dx * sin + dy * cos };
}

export function dentro(px: number, py: number, c: Caixa, folga = 0): boolean {
  const l = paraLocal(px, py, c);
  return Math.abs(l.x) <= c.w / 2 + folga && Math.abs(l.y) <= c.h / 2 + folga;
}

/** Escala para a imagem caber no quadrado, deixando uma margem. */
export function escalaParaCaber(w: number, h: number, lado: number, margem = 0.92): number {
  return (lado * margem) / Math.max(w, h, 1);
}

export interface Transformacao {
  x: number;
  y: number;
  escala: number;
  rot: number;
}

/**
 * Gesto de pinça com dois dedos: do par (a0, b0) para (a1, b1).
 * Move, amplia e gira o item de modo que o ponto sob o meio dos dedos acompanhe os dedos.
 */
export function aplicarPinca(t: Transformacao, a0: Ponto, b0: Ponto, a1: Ponto, b1: Ponto): Transformacao {
  const d0 = Math.hypot(b0.x - a0.x, b0.y - a0.y) || 1;
  const d1 = Math.hypot(b1.x - a1.x, b1.y - a1.y) || 1;
  const k = d1 / d0;
  const dr = Math.atan2(b1.y - a1.y, b1.x - a1.x) - Math.atan2(b0.y - a0.y, b0.x - a0.x);
  const m0 = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 };
  const m1 = { x: (a1.x + b1.x) / 2, y: (a1.y + b1.y) / 2 };
  const cos = Math.cos(dr);
  const sin = Math.sin(dr);
  const rx = t.x - m0.x;
  const ry = t.y - m0.y;
  return {
    x: m1.x + k * (rx * cos - ry * sin),
    y: m1.y + k * (rx * sin + ry * cos),
    escala: t.escala * k,
    rot: t.rot + dr,
  };
}

export function limitar(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
