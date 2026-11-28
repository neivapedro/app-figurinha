import { describe, expect, it } from 'vitest';
import { limitesVisiveis, removerPorCor } from './recorte';

function imagem(w: number, h: number, pinta: (x: number, y: number) => [number, number, number, number]): ImageData {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, g, b, a] = pinta(x, y);
      data.set([r, g, b, a], (y * w + x) * 4);
    }
  return { width: w, height: h, data, colorSpace: 'srgb' } as ImageData;
}

const alfa = (img: ImageData, x: number, y: number) => img.data[(y * img.width + x) * 4 + 3];

describe('removerPorCor', () => {
  // Fundo branco com um quadrado vermelho no meio
  const cena = () => imagem(20, 20, (x, y) => (x >= 7 && x < 13 && y >= 7 && y < 13 ? [255, 0, 0, 255] : [255, 255, 255, 255]));

  it('apaga o fundo ligado ao ponto e preserva o objeto', () => {
    const img = cena();
    const n = removerPorCor(img, 0, 0, 30);
    expect(n).toBe(20 * 20 - 36);
    expect(alfa(img, 0, 0)).toBe(0);
    expect(alfa(img, 19, 19)).toBe(0);
    expect(alfa(img, 10, 10)).toBe(255);
  });

  it('suaviza só o pixel do objeto que encosta no fundo apagado', () => {
    const img = cena();
    removerPorCor(img, 0, 0, 30);
    expect(alfa(img, 7, 7)).toBeLessThan(255); // borda
    expect(alfa(img, 9, 9)).toBe(255); // miolo
  });

  it('não atravessa o objeto: ilha de mesma cor cercada fica', () => {
    // anel vermelho com miolo branco
    const img = imagem(21, 21, (x, y) => {
      const d = Math.max(Math.abs(x - 10), Math.abs(y - 10));
      return d === 5 ? [255, 0, 0, 255] : [255, 255, 255, 255];
    });
    removerPorCor(img, 0, 0, 30);
    expect(alfa(img, 0, 0)).toBe(0);
    expect(alfa(img, 10, 10)).toBe(255); // miolo não foi alcançado
  });

  it('tolerância maior pega tons parecidos', () => {
    const img = imagem(10, 1, (x) => [200 + x * 3, 200, 200, 255]);
    expect(removerPorCor(img, 0, 0, 5)).toBe(2);
    const img2 = imagem(10, 1, (x) => [200 + x * 3, 200, 200, 255]);
    expect(removerPorCor(img2, 0, 0, 40)).toBe(10);
  });

  it('ignora toque fora da imagem ou em área já transparente', () => {
    const img = cena();
    expect(removerPorCor(img, -1, 5, 30)).toBe(0);
    expect(removerPorCor(img, 99, 5, 30)).toBe(0);
    removerPorCor(img, 0, 0, 30);
    expect(removerPorCor(img, 0, 0, 30)).toBe(0);
  });
});

describe('limitesVisiveis', () => {
  it('mede o retângulo do que sobrou', () => {
    const img = imagem(30, 20, (x, y) => (x >= 5 && x <= 14 && y >= 3 && y <= 8 ? [0, 0, 0, 255] : [0, 0, 0, 0]));
    expect(limitesVisiveis(img)).toEqual({ x: 5, y: 3, w: 10, h: 6 });
  });
  it('devolve null se tudo é transparente', () => {
    expect(limitesVisiveis(imagem(4, 4, () => [0, 0, 0, 0]))).toBeNull();
  });
});
