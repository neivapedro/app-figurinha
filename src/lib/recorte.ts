// Recorte de fundo sem internet: "varinha mágica" por cor e medida do que sobrou.

/**
 * Apaga (alfa 0) a região ligada ao ponto tocado cuja cor é parecida com a dele.
 * tolerancia: distância máxima de cor (0 a ~441). Devolve quantos pixels foram apagados.
 */
export function removerPorCor(img: ImageData, sx: number, sy: number, tolerancia: number): number {
  const { width: w, height: h, data } = img;
  const x0 = Math.floor(sx);
  const y0 = Math.floor(sy);
  if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return 0;
  const i0 = (y0 * w + x0) * 4;
  const sa = data[i0 + 3];
  if (sa === 0) return 0; // já é transparente
  const sr = data[i0];
  const sg = data[i0 + 1];
  const sb = data[i0 + 2];
  const lim = tolerancia * tolerancia;

  const visto = new Uint8Array(w * h);
  const pilha = new Int32Array(w * h);
  let topo = 0;
  pilha[topo++] = y0 * w + x0;
  visto[y0 * w + x0] = 1;
  let apagados = 0;

  while (topo > 0) {
    const p = pilha[--topo];
    const i = p * 4;
    if (data[i + 3] === 0) continue;
    const dr = data[i] - sr;
    const dg = data[i + 1] - sg;
    const db = data[i + 2] - sb;
    if (dr * dr + dg * dg + db * db > lim) continue;
    data[i + 3] = 0;
    apagados++;
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0 && !visto[p - 1]) {
      visto[p - 1] = 1;
      pilha[topo++] = p - 1;
    }
    if (x < w - 1 && !visto[p + 1]) {
      visto[p + 1] = 1;
      pilha[topo++] = p + 1;
    }
    if (y > 0 && !visto[p - w]) {
      visto[p - w] = 1;
      pilha[topo++] = p - w;
    }
    if (y < h - 1 && !visto[p + w]) {
      visto[p + w] = 1;
      pilha[topo++] = p + w;
    }
  }

  suavizarBorda(img, visto);
  return apagados;
}

/** Deixa semitransparente o pixel que encosta na área apagada (evita serrilhado e halo da cor do fundo). */
function suavizarBorda(img: ImageData, visto: Uint8Array): void {
  const { width: w, height: h, data } = img;
  const vizinhoApagado = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && visto[y * w + x] === 1 && data[(y * w + x) * 4 + 3] === 0;
  const alvo: number[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] === 0) continue;
      if (vizinhoApagado(x - 1, y) || vizinhoApagado(x + 1, y) || vizinhoApagado(x, y - 1) || vizinhoApagado(x, y + 1)) alvo.push(i);
    }
  }
  for (const i of alvo) data[i + 3] = Math.round(data[i + 3] * 0.55);
}

export interface Retangulo {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Menor retângulo que contém tudo o que não é (quase) transparente; null se não sobrou nada. */
export function limitesVisiveis(img: ImageData, limiar = 12): Retangulo | null {
  const { width: w, height: h, data } = img;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > limiar) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
