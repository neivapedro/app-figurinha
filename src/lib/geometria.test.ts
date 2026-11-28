import { describe, expect, it } from 'vitest';
import { aplicarPinca, dentro, escalaParaCaber, paraLocal } from './geometria';

describe('geometria', () => {
  it('detecta toque dentro de uma caixa girada', () => {
    const caixa = { x: 100, y: 100, w: 100, h: 20, rot: Math.PI / 2 }; // vira uma caixa em pé
    expect(dentro(100, 140, caixa)).toBe(true); // em cima/baixo agora é o lado comprido
    expect(dentro(140, 100, caixa)).toBe(false);
  });

  it('converte para o espaço local', () => {
    const p = paraLocal(110, 100, { x: 100, y: 100, rot: Math.PI / 2 });
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(-10);
  });

  it('escala para caber com margem', () => {
    expect(escalaParaCaber(1000, 500, 512, 1)).toBeCloseTo(0.512);
    expect(escalaParaCaber(100, 400, 512, 0.5)).toBeCloseTo(0.64);
  });

  it('pinça: afastar os dedos amplia, com o item no meio dos dedos', () => {
    const t = { x: 256, y: 256, escala: 1, rot: 0 };
    const r = aplicarPinca(t, { x: 200, y: 256 }, { x: 312, y: 256 }, { x: 144, y: 256 }, { x: 368, y: 256 });
    expect(r.escala).toBeCloseTo(2);
    expect(r.x).toBeCloseTo(256);
    expect(r.rot).toBeCloseTo(0);
  });

  it('pinça: girar os dedos gira o item', () => {
    const t = { x: 256, y: 256, escala: 1, rot: 0 };
    const r = aplicarPinca(t, { x: 206, y: 256 }, { x: 306, y: 256 }, { x: 256, y: 206 }, { x: 256, y: 306 });
    expect(r.rot).toBeCloseTo(Math.PI / 2);
    expect(r.escala).toBeCloseTo(1);
  });

  it('pinça com um dedo parado e outro andando mantém o ponto parado fixo', () => {
    const t = { x: 300, y: 256, escala: 1, rot: 0 };
    const r = aplicarPinca(t, { x: 256, y: 256 }, { x: 356, y: 256 }, { x: 256, y: 256 }, { x: 456, y: 256 });
    // o item estava a 44 px do dedo parado; com escala 2 fica a 88 px
    expect(r.x).toBeCloseTo(256 + 88 - 0);
  });
});
