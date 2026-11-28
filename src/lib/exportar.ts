import { desenharFigurinha, LADO, type Estado } from './figurinha';

export type Formato = 'auto' | 'png' | 'webp';

function paraBlob(canvas: HTMLCanvasElement, tipo: string, qualidade?: number): Promise<Blob | null> {
  return new Promise((ok) => canvas.toBlob((b) => ok(b), tipo, qualidade));
}

/** Gera o arquivo 512 × 512. O Safari nem sempre sabe gravar WebP: nesse caso sai PNG (também com fundo transparente). */
export async function gerarArquivo(canvas: HTMLCanvasElement, formato: Formato): Promise<Blob> {
  if (formato !== 'png') {
    const w = await paraBlob(canvas, 'image/webp', 0.92);
    if (w && w.type === 'image/webp') return w;
  }
  const p = await paraBlob(canvas, 'image/png');
  if (!p) throw new Error('Não deu para gerar a imagem');
  return p;
}

export async function renderizarArquivo(foto: CanvasImageSource | null, fw: number, fh: number, e: Estado, formato: Formato): Promise<Blob> {
  const cv = document.createElement('canvas');
  desenharFigurinha(cv, foto, fw, fh, e, 1);
  if (cv.width !== LADO) throw new Error('Tamanho inesperado');
  return gerarArquivo(cv, formato);
}

export const extensao = (b: Blob) => (b.type === 'image/webp' ? 'webp' : 'png');

export type Resultado = 'compartilhado' | 'cancelado' | 'baixado';

/** Abre a folha de compartilhar do iPhone (WhatsApp, Fotos, Arquivos...). Sem suporte, baixa o arquivo. */
export async function compartilhar(arquivos: { blob: Blob; nome: string }[]): Promise<Resultado> {
  const files = arquivos.map((a) => new File([a.blob], `${a.nome}.${extensao(a.blob)}`, { type: a.blob.type }));
  try {
    if (navigator.canShare?.({ files })) {
      await navigator.share({ files });
      return 'compartilhado';
    }
  } catch (e) {
    if ((e as DOMException)?.name === 'AbortError') return 'cancelado';
  }
  files.forEach((f, i) => {
    const url = URL.createObjectURL(f);
    const a = document.createElement('a');
    a.href = url;
    a.download = f.name;
    setTimeout(() => {
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, i * 250);
  });
  return 'baixado';
}
