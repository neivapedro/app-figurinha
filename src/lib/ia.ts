// Recorte automático do fundo por IA, rodando no próprio aparelho (a foto não é enviada a ninguém).
// O modelo (~40 MB) é baixado na primeira vez e fica guardado pelo navegador; depois funciona mais rápido.

export async function removerFundoIA(foto: Blob, progresso: (pct: number) => void): Promise<Blob> {
  const lib = await import('@imgly/background-removal');
  return lib.removeBackground(foto, {
    model: 'isnet_quint8',
    output: { format: 'image/png' },
    progress: (_chave: string, atual: number, total: number) => progresso(total ? Math.min(1, atual / total) : 0),
  });
}
