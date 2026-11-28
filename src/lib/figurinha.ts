import { escalaParaCaber, type Caixa } from './geometria';

// Modelo e desenho da figurinha. O espaço de trabalho é sempre 512 × 512 (tamanho da figurinha do WhatsApp).

export const LADO = 512;

export interface FotoPos {
  x: number;
  y: number;
  escala: number;
  rot: number;
}

export interface Texto {
  id: string;
  texto: string;
  fonte: string; // chave de FONTES
  cor: string;
  traco: string | null; // cor do contorno das letras
  x: number;
  y: number;
  escala: number;
  rot: number;
}

export interface Contorno {
  ativo: boolean;
  largura: number; // px no espaço 512
  cor: string;
}

export interface Estado {
  foto: FotoPos;
  textos: Texto[];
  contorno: Contorno;
}

export const FONTES: Record<string, { nome: string; css: string; peso: number }> = {
  forte: { nome: 'Forte', css: '"Arial Rounded MT Bold", "SF Pro Rounded", ui-rounded, system-ui, sans-serif', peso: 900 },
  impacto: { nome: 'Meme', css: 'Impact, "Haettenschweiler", "Arial Narrow Bold", sans-serif', peso: 700 },
  manual: { nome: 'Manual', css: '"Marker Felt", "Chalkboard SE", "Comic Sans MS", cursive', peso: 700 },
  elegante: { nome: 'Elegante', css: 'Georgia, "Times New Roman", serif', peso: 800 },
  fino: { nome: 'Fino', css: '"Avenir Next", "Helvetica Neue", system-ui, sans-serif', peso: 600 },
  emoji: { nome: 'Emoji', css: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif', peso: 400 },
};

export const BASE_TEXTO = 72; // px da fonte com escala 1
const ESPACO_LINHA = 1.16;

export function estadoInicial(largura: number, altura: number): Estado {
  return {
    foto: { x: LADO / 2, y: LADO / 2, escala: escalaParaCaber(largura, altura, LADO, 0.94), rot: 0 },
    textos: [],
    contorno: { ativo: true, largura: 14, cor: '#ffffff' },
  };
}

function aplicarFonte(c: CanvasRenderingContext2D, t: Texto): void {
  const f = FONTES[t.fonte] ?? FONTES.forte;
  c.font = `${f.peso} ${BASE_TEXTO}px ${f.css}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
}

/** Largura e altura do texto com escala 1 (para seleção e para a moldura de edição). */
export function medirTexto(c: CanvasRenderingContext2D, t: Texto): { w: number; h: number } {
  c.save();
  aplicarFonte(c, t);
  const linhas = t.texto.split('\n');
  const w = Math.max(...linhas.map((l) => c.measureText(l || ' ').width), 10);
  c.restore();
  return { w: w + 16, h: linhas.length * BASE_TEXTO * ESPACO_LINHA };
}

let medidor: CanvasRenderingContext2D | null = null;
function ctxMedidor(): CanvasRenderingContext2D {
  if (!medidor) medidor = document.createElement('canvas').getContext('2d')!;
  return medidor;
}

export function caixaDoTexto(t: Texto): Caixa {
  const m = medirTexto(ctxMedidor(), t);
  return { x: t.x, y: t.y, w: m.w * t.escala, h: m.h * t.escala, rot: t.rot };
}

export function caixaDaFoto(f: FotoPos, largura: number, altura: number): Caixa {
  return { x: f.x, y: f.y, w: largura * f.escala, h: altura * f.escala, rot: f.rot };
}

function desenharTexto(c: CanvasRenderingContext2D, t: Texto): void {
  c.save();
  c.translate(t.x, t.y);
  c.rotate(t.rot);
  c.scale(t.escala, t.escala);
  aplicarFonte(c, t);
  const linhas = t.texto.split('\n');
  const topo = (-(linhas.length - 1) * BASE_TEXTO * ESPACO_LINHA) / 2;
  linhas.forEach((linha, i) => {
    const y = topo + i * BASE_TEXTO * ESPACO_LINHA;
    if (t.traco && t.fonte !== 'emoji') {
      c.lineJoin = 'round';
      c.miterLimit = 2;
      c.lineWidth = BASE_TEXTO * 0.2;
      c.strokeStyle = t.traco;
      c.strokeText(linha, 0, y);
    }
    c.fillStyle = t.cor;
    c.fillText(linha, 0, y);
  });
  c.restore();
}

function desenharFoto(c: CanvasRenderingContext2D, foto: CanvasImageSource | null, f: FotoPos, w: number, h: number): void {
  if (!foto) return;
  c.save();
  c.translate(f.x, f.y);
  c.rotate(f.rot);
  c.scale(f.escala, f.escala);
  c.imageSmoothingQuality = 'high';
  c.drawImage(foto, -w / 2, -h / 2, w, h);
  c.restore();
}

/** Engrossa a silhueta de `fonte` em `raio` px, pintando-a de `cor` (o "recorte de adesivo"). */
function silhuetaEngrossada(fonte: HTMLCanvasElement, raio: number, cor: string, k: number): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = fonte.width;
  out.height = fonte.height;
  const c = out.getContext('2d')!;
  const r = raio * k;
  const aneis = [r * 0.5, r];
  for (const anel of aneis) {
    const passos = Math.max(16, Math.round(anel * 1.2));
    for (let i = 0; i < passos; i++) {
      const a = (i / passos) * Math.PI * 2;
      c.drawImage(fonte, Math.cos(a) * anel, Math.sin(a) * anel);
    }
  }
  c.drawImage(fonte, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = cor;
  c.fillRect(0, 0, out.width, out.height);
  return out;
}

/**
 * Desenha a figurinha pronta no canvas. `k` é a resolução (1 = 512 px; 2 = 1024 px, para a tela).
 * O contorno acompanha a forma de tudo o que foi desenhado (foto e textos).
 */
export function desenharFigurinha(canvas: HTMLCanvasElement, foto: CanvasImageSource | null, fotoW: number, fotoH: number, e: Estado, k = 1): void {
  canvas.width = LADO * k;
  canvas.height = LADO * k;
  const c = canvas.getContext('2d')!;
  c.clearRect(0, 0, canvas.width, canvas.height);

  const camada = document.createElement('canvas');
  camada.width = canvas.width;
  camada.height = canvas.height;
  const cc = camada.getContext('2d')!;
  cc.scale(k, k);
  desenharFoto(cc, foto, e.foto, fotoW, fotoH);
  for (const t of e.textos) desenharTexto(cc, t);

  if (e.contorno.ativo && e.contorno.largura > 0) {
    c.drawImage(silhuetaEngrossada(camada, e.contorno.largura, e.contorno.cor, k), 0, 0);
  }
  c.drawImage(camada, 0, 0);
}
