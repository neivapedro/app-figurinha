import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as PE, type ReactNode } from 'react';
import { avisar } from '../componentes/Avisos';
import { Folha } from '../componentes/Folha';
import {
  IcoApagar,
  IcoCheck,
  IcoCompartilhar,
  IcoContorno,
  IcoCopiar,
  IcoDesfazer,
  IcoEditar,
  IcoEmoji,
  IcoEnquadrar,
  IcoFechar,
  IcoIA,
  IcoLixeira,
  IcoMover,
  IcoRestaurar,
  IcoTexto,
  IcoVarinha,
} from '../componentes/Icones';
import type { Item } from '../lib/armazem';
import { guardar } from '../lib/armazem';
import { compartilhar, renderizarArquivo, type Formato } from '../lib/exportar';
import { caixaDaFoto, caixaDoTexto, desenharFigurinha, estadoInicial, FONTES, LADO, type Estado, type Texto } from '../lib/figurinha';
import { aplicarPinca, dentro, escalaParaCaber, limitar, paraLocal, type Ponto, type Transformacao } from '../lib/geometria';
import { removerFundoIA } from '../lib/ia';
import { limitesVisiveis, removerPorCor } from '../lib/recorte';
import { vibrar } from '../lib/vibrar';

type Ferramenta = 'mover' | 'varinha' | 'apagar' | 'restaurar' | 'contorno';
type Selecao = 'foto' | string;

const MAX_LADO_FOTO = 1024;
const MAX_DESFAZER = 10;
const CORES_TEXTO = ['#ffffff', '#111111', '#ffe14d', '#ff4d8d', '#7c5cff', '#34d6ff', '#3de0a5', '#ff8a3d'];
const CORES_CONTORNO = ['#ffffff', '#111111', '#ffe14d', '#ff4d8d', '#34d6ff'];
const EMOJIS = (
  '😀😂🤣😍🥰😘😎🤩🥳😭😡🤔🙄😴🤯😱🥺😅🙃😇🤗🫡🫠😏🤪🤤 👍👎👏🙏💪🤝✌️🤞👌🫶👀🧠❤️🧡💛💚💙💜🖤🤍💔🔥✨⭐🌈☀️🌙⚡💥🎉🎂🍕🍔🍟🌮🍺🍷☕🍫🍓🍉🥑🌹🌸🌴🐶🐱🐭🐻🦁🐸🐵🦄🐷🐔🦋 ⚽🏀🎮🎧🎵🚗✈️🏖️💰💸🏆👑💎📌✅❌❓❗💯🆗🔝'
).replace(/ /g, '');
const EMOJI_LISTA = [...new Intl.Segmenter('pt', { granularity: 'grapheme' }).segment(EMOJIS)].map((s) => s.segment);

let proximoId = 1;
const novoId = () => `t${Date.now().toString(36)}${proximoId++}`;

interface Props {
  /** Foto de partida; null começa em branco (só texto e emoji). */
  origem: Blob | null;
  /** Reabrindo uma figurinha pronta: não repete o contorno. */
  reedicao: boolean;
  formato: Formato;
  contornoPadrao: boolean;
  onFechar: () => void;
  onSalvo: (item: Item) => void;
}

async function carregarFoto(blob: Blob): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  const k = Math.min(1, MAX_LADO_FOTO / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(bmp.width * k));
  cv.height = Math.max(1, Math.round(bmp.height * k));
  const c = cv.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  c.drawImage(bmp, 0, 0, cv.width, cv.height);
  bmp.close();
  return cv;
}

function copiar(cv: HTMLCanvasElement): HTMLCanvasElement {
  const o = document.createElement('canvas');
  o.width = cv.width;
  o.height = cv.height;
  o.getContext('2d')!.drawImage(cv, 0, 0);
  return o;
}

export function Editor({ origem, reedicao, formato, contornoPadrao, onFechar, onSalvo }: Props) {
  const fotoRef = useRef<HTMLCanvasElement | null>(null);
  const originalRef = useRef<HTMLCanvasElement | null>(null);
  const palcoRef = useRef<HTMLDivElement>(null);
  const telaRef = useRef<HTMLCanvasElement>(null);
  const [pronto, setPronto] = useState(false);
  const [versao, setVersao] = useState(0); // muda a cada alteração nos pixels da foto
  const [estado, setEstado] = useState<Estado>(() => ({ ...estadoInicial(1, 1), contorno: { ativo: false, largura: 14, cor: '#ffffff' } }));
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const [sel, setSel] = useState<Selecao>('foto');
  const [ferr, setFerr] = useState<Ferramenta>('mover');
  const [tolerancia, setTolerancia] = useState(42);
  const [pincel, setPincel] = useState(34);
  const [ocupado, setOcupado] = useState<{ texto: string; pct?: number } | null>(null);
  const [folhaTexto, setFolhaTexto] = useState<{ id: string | null } | null>(null);
  const [folhaEmoji, setFolhaEmoji] = useState(false);
  const [confirmarSair, setConfirmarSair] = useState(false);
  const [desfazerQtd, setDesfazerQtd] = useState(0);
  const historico = useRef<ImageData[]>([]);
  const salvoRef = useRef<Item | null>(null);
  const mexeu = useRef(false);

  // ----- carregar a foto -----
  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        if (origem) {
          const cv = await carregarFoto(origem);
          if (!vivo) return;
          fotoRef.current = cv;
          originalRef.current = copiar(cv);
          const base = estadoInicial(cv.width, cv.height);
          setEstado({ ...base, contorno: { ...base.contorno, ativo: reedicao ? false : contornoPadrao } });
        } else {
          setEstado({ ...estadoInicial(1, 1), foto: { x: LADO / 2, y: LADO / 2, escala: 1, rot: 0 }, contorno: { ativo: contornoPadrao, largura: 14, cor: '#ffffff' } });
        }
        setPronto(true);
      } catch {
        avisar('Não consegui abrir essa foto', 'erro');
        onFechar();
      }
    })();
    return () => {
      vivo = false;
    };
  }, []);

  // ----- desenhar -----
  useLayoutEffect(() => {
    if (!pronto || !telaRef.current) return;
    const f = fotoRef.current;
    desenharFigurinha(telaRef.current, f, f?.width ?? 0, f?.height ?? 0, estado, 2);
  }, [pronto, estado, versao]);

  const redesenhar = useCallback(() => setVersao((v) => v + 1), []);

  // ----- desfazer (só alterações nos pixels da foto) -----
  const guardarHistorico = () => {
    const f = fotoRef.current;
    if (!f) return;
    historico.current.push(f.getContext('2d')!.getImageData(0, 0, f.width, f.height));
    if (historico.current.length > MAX_DESFAZER) historico.current.shift();
    setDesfazerQtd(historico.current.length);
    mexeu.current = true;
  };
  const desfazer = () => {
    const f = fotoRef.current;
    const h = historico.current.pop();
    if (!f || !h) return;
    f.getContext('2d')!.putImageData(h, 0, 0);
    setDesfazerQtd(historico.current.length);
    redesenhar();
    vibrar();
  };

  // ----- transformação do item selecionado -----
  const lerT = (id: Selecao, e: Estado): Transformacao | null => {
    if (id === 'foto') return e.foto;
    const t = e.textos.find((x) => x.id === id);
    return t ? { x: t.x, y: t.y, escala: t.escala, rot: t.rot } : null;
  };
  const gravarT = (id: Selecao, nt: Transformacao) =>
    setEstado((e) => {
      const t = { x: nt.x, y: nt.y, escala: limitar(nt.escala, 0.05, 40), rot: nt.rot };
      return id === 'foto' ? { ...e, foto: t } : { ...e, textos: e.textos.map((x) => (x.id === id ? { ...x, ...t } : x)) };
    });

  // ----- gestos no palco -----
  const ponteiros = useRef(new Map<number, Ponto>());
  const gesto = useRef<
    | { tipo: 'arrastar'; id: number; p0: Ponto; t0: Transformacao }
    | { tipo: 'pinca'; a: number; b: number; a0: Ponto; b0: Ponto; t0: Transformacao }
    | { tipo: 'pincel'; ultimo: Ponto }
    | null
  >(null);
  const selRef = useRef(sel);
  selRef.current = sel;

  const paraPalco = (e: { clientX: number; clientY: number }): Ponto => {
    const r = palcoRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * LADO, y: ((e.clientY - r.top) / r.height) * LADO };
  };

  const iniciarGestoMover = () => {
    const ids = [...ponteiros.current.keys()];
    const t0 = lerT(selRef.current, estadoRef.current) ?? lerT('foto', estadoRef.current);
    if (!t0) return;
    if (ids.length >= 2) {
      const [a, b] = ids;
      gesto.current = { tipo: 'pinca', a, b, a0: ponteiros.current.get(a)!, b0: ponteiros.current.get(b)!, t0 };
    } else if (ids.length === 1) {
      gesto.current = { tipo: 'arrastar', id: ids[0], p0: ponteiros.current.get(ids[0])!, t0 };
    } else gesto.current = null;
  };

  const paraFoto = (p: Ponto) => {
    const f = fotoRef.current!;
    const { foto } = estadoRef.current;
    const l = paraLocal(p.x, p.y, foto);
    return { x: l.x / foto.escala + f.width / 2, y: l.y / foto.escala + f.height / 2 };
  };

  const carimbo = (de: Ponto, para: Ponto, apagando: boolean) => {
    const f = fotoRef.current!;
    const c = f.getContext('2d')!;
    const raio = pincel / 2 / estadoRef.current.foto.escala;
    const a = paraFoto(de);
    const b = paraFoto(para);
    const passo = Math.max(1, raio / 3);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(dist / passo));
    for (let i = 1; i <= n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n;
      const y = a.y + ((b.y - a.y) * i) / n;
      c.save();
      c.beginPath();
      c.arc(x, y, raio, 0, Math.PI * 2);
      if (apagando) {
        c.globalCompositeOperation = 'destination-out';
        c.fill();
      } else {
        c.clip();
        const s = Math.max(0, Math.floor(x - raio - 1));
        const t = Math.max(0, Math.floor(y - raio - 1));
        const w = Math.min(f.width - s, Math.ceil(raio * 2 + 2));
        const h = Math.min(f.height - t, Math.ceil(raio * 2 + 2));
        if (w > 0 && h > 0) {
          c.clearRect(s, t, w, h);
          c.drawImage(originalRef.current!, s, t, w, h, s, t, w, h);
        }
      }
      c.restore();
    }
  };

  const aoApertar = (e: PE) => {
    if (!pronto || ocupado) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = paraPalco(e);
    ponteiros.current.set(e.pointerId, p);

    if (ferr === 'mover' || ferr === 'contorno') {
      if (ponteiros.current.size === 1) {
        // Seleciona o que está sob o dedo (textos por cima da foto)
        const est = estadoRef.current;
        const textos = [...est.textos].reverse();
        const achado = textos.find((t) => dentro(p.x, p.y, caixaDoTexto(t), 14));
        if (achado) setSel(achado.id);
        else if (fotoRef.current && dentro(p.x, p.y, caixaDaFoto(est.foto, fotoRef.current.width, fotoRef.current.height))) setSel('foto');
        selRef.current = achado ? achado.id : fotoRef.current && dentro(p.x, p.y, caixaDaFoto(est.foto, fotoRef.current.width, fotoRef.current.height)) ? 'foto' : selRef.current;
      }
      iniciarGestoMover();
      return;
    }

    const f = fotoRef.current;
    if (!f) return;
    if (ferr === 'varinha') {
      const q = paraFoto(p);
      guardarHistorico();
      const c = f.getContext('2d')!;
      const img = c.getImageData(0, 0, f.width, f.height);
      const n = removerPorCor(img, q.x, q.y, tolerancia);
      if (n === 0) {
        historico.current.pop();
        setDesfazerQtd(historico.current.length);
        avisar('Aí já está transparente. Toque em outra parte do fundo.', 'info');
      } else {
        c.putImageData(img, 0, 0);
        vibrar();
        redesenhar();
      }
      return;
    }
    // apagar / restaurar
    guardarHistorico();
    gesto.current = { tipo: 'pincel', ultimo: p };
    carimbo(p, p, ferr === 'apagar');
    redesenhar();
  };

  const aoMover = (e: PE) => {
    if (!ponteiros.current.has(e.pointerId)) return;
    const p = paraPalco(e);
    ponteiros.current.set(e.pointerId, p);
    const g = gesto.current;
    if (!g) return;
    if (g.tipo === 'arrastar' && e.pointerId === g.id) {
      gravarT(selRef.current, { ...g.t0, x: g.t0.x + (p.x - g.p0.x), y: g.t0.y + (p.y - g.p0.y) });
    } else if (g.tipo === 'pinca') {
      const a = ponteiros.current.get(g.a);
      const b = ponteiros.current.get(g.b);
      if (a && b) gravarT(selRef.current, aplicarPinca(g.t0, g.a0, g.b0, a, b));
    } else if (g.tipo === 'pincel') {
      carimbo(g.ultimo, p, ferr === 'apagar');
      g.ultimo = p;
      redesenhar();
    }
  };

  const aoSoltar = (e: PE) => {
    ponteiros.current.delete(e.pointerId);
    if (gesto.current?.tipo === 'pincel') {
      gesto.current = null;
      return;
    }
    if (ferr === 'mover' || ferr === 'contorno') {
      mexeu.current = true;
      iniciarGestoMover();
    }
  };

  // ----- ações -----
  const enquadrar = () => {
    const f = fotoRef.current;
    if (!f) return;
    const img = f.getContext('2d')!.getImageData(0, 0, f.width, f.height);
    const r = limitesVisiveis(img);
    if (!r) return avisar('Não sobrou nada visível na foto', 'erro');
    const escala = escalaParaCaber(r.w, r.h, LADO, 0.92);
    const bx = r.x + r.w / 2 - f.width / 2;
    const by = r.y + r.h / 2 - f.height / 2;
    setEstado((e) => ({ ...e, foto: { x: LADO / 2 - bx * escala, y: LADO / 2 - by * escala, escala, rot: 0 } }));
    setSel('foto');
    vibrar();
  };

  const recortarIA = async () => {
    const f = fotoRef.current;
    if (!f || ocupado) return;
    try {
      setOcupado({ texto: 'Preparando o recorte…', pct: 0 });
      const blob = await new Promise<Blob>((ok, no) => f.toBlob((b) => (b ? ok(b) : no(new Error('sem imagem'))), 'image/png'));
      const saida = await removerFundoIA(blob, (pct) => setOcupado({ texto: pct < 1 ? 'Baixando o recorte inteligente (só na 1ª vez)…' : 'Recortando…', pct }));
      const bmp = await createImageBitmap(saida);
      guardarHistorico();
      const c = f.getContext('2d')!;
      c.clearRect(0, 0, f.width, f.height);
      c.drawImage(bmp, 0, 0, f.width, f.height);
      bmp.close();
      redesenhar();
      enquadrar();
      vibrar();
      avisar('Fundo removido. Ajuste com a borracha, se precisar.');
    } catch {
      avisar('O recorte inteligente precisa de internet na 1ª vez. Use a varinha ou a borracha.', 'erro');
    } finally {
      setOcupado(null);
    }
  };

  const adicionarTexto = (t: Omit<Texto, 'id' | 'x' | 'y' | 'rot'>) => {
    const id = novoId();
    setEstado((e) => ({ ...e, textos: [...e.textos, { ...t, id, x: LADO / 2, y: LADO / 2, rot: 0 }] }));
    setSel(id);
    setFerr('mover');
    mexeu.current = true;
  };

  const textoSel = estado.textos.find((t) => t.id === sel) ?? null;

  const excluirSel = () => {
    if (!textoSel) return;
    setEstado((e) => ({ ...e, textos: e.textos.filter((t) => t.id !== textoSel.id) }));
    setSel('foto');
    vibrar();
  };
  const duplicarSel = () => {
    if (!textoSel) return;
    const id = novoId();
    setEstado((e) => ({ ...e, textos: [...e.textos, { ...textoSel, id, x: textoSel.x + 24, y: textoSel.y + 24 }] }));
    setSel(id);
    vibrar();
  };

  const gerar = () => {
    const f = fotoRef.current;
    return renderizarArquivo(f, f?.width ?? 0, f?.height ?? 0, estadoRef.current, formato);
  };

  const salvar = async () => {
    if (ocupado) return;
    try {
      setOcupado({ texto: 'Salvando…' });
      const item = salvoRef.current ?? (await guardar(await gerar()));
      salvoRef.current = item;
      vibrar();
      onSalvo(item);
    } catch {
      avisar('Não consegui salvar. Confira o espaço no iPhone.', 'erro');
      setOcupado(null);
    }
  };

  const enviar = async () => {
    if (ocupado) return;
    try {
      const blob = await gerar();
      const r = await compartilhar([{ blob, nome: 'figurinha' }]);
      if (r === 'cancelado') return;
      if (!salvoRef.current) {
        salvoRef.current = await guardar(blob);
        avisar(r === 'baixado' ? 'Arquivo baixado e salvo na coleção' : 'Também salva na coleção');
      } else if (r === 'baixado') avisar('Arquivo baixado');
    } catch {
      avisar('Não consegui compartilhar', 'erro');
    }
  };

  const sair = () => {
    if (mexeu.current && !salvoRef.current) setConfirmarSair(true);
    else onFechar();
  };

  // moldura de seleção
  const caixaSel = useMemo(() => {
    if (!pronto || ferr !== 'mover') return null;
    if (sel === 'foto') return fotoRef.current ? caixaDaFoto(estado.foto, fotoRef.current.width, fotoRef.current.height) : null;
    const t = estado.textos.find((x) => x.id === sel);
    return t ? caixaDoTexto(t) : null;
  }, [pronto, ferr, sel, estado, versao]);

  const temFoto = !!origem;
  const FERRAMENTAS: { id: Ferramenta | 'ia' | 'texto' | 'emoji'; nome: string; icone: ReactNode; so_foto?: boolean }[] = [
    { id: 'mover', nome: 'Mover', icone: <IcoMover /> },
    { id: 'ia', nome: 'Recortar', icone: <IcoIA />, so_foto: true },
    { id: 'varinha', nome: 'Varinha', icone: <IcoVarinha />, so_foto: true },
    { id: 'apagar', nome: 'Apagar', icone: <IcoApagar />, so_foto: true },
    { id: 'restaurar', nome: 'Restaurar', icone: <IcoRestaurar />, so_foto: true },
    { id: 'contorno', nome: 'Contorno', icone: <IcoContorno /> },
    { id: 'texto', nome: 'Texto', icone: <IcoTexto /> },
    { id: 'emoji', nome: 'Emoji', icone: <IcoEmoji /> },
  ];

  const escolher = (id: (typeof FERRAMENTAS)[number]['id']) => {
    vibrar();
    if (id === 'ia') return void recortarIA();
    if (id === 'texto') return setFolhaTexto({ id: null });
    if (id === 'emoji') return setFolhaEmoji(true);
    setFerr(id);
  };

  return (
    <div className="editor">
      <header className="editor-topo">
        <button className="btn-icone vidro" onClick={sair} aria-label="Fechar">
          <IcoFechar />
        </button>
        <button className="btn-icone vidro" onClick={desfazer} disabled={desfazerQtd === 0} aria-label="Desfazer">
          <IcoDesfazer />
        </button>
        <span className="espaco" />
        <button className="btn-icone vidro" onClick={enviar} aria-label="Compartilhar" disabled={!pronto}>
          <IcoCompartilhar />
        </button>
        <button className="btn-primario pequeno" onClick={salvar} disabled={!pronto}>
          <IcoCheck tam={20} /> Salvar
        </button>
      </header>

      <div className="palco-area">
        <div
          ref={palcoRef}
          className={`palco ferr-${ferr}`}
          onPointerDown={aoApertar}
          onPointerMove={aoMover}
          onPointerUp={aoSoltar}
          onPointerCancel={aoSoltar}
        >
          <canvas ref={telaRef} className="palco-tela" />
          {caixaSel && (
            <i
              className="moldura"
              style={{
                left: `${(caixaSel.x / LADO) * 100}%`,
                top: `${(caixaSel.y / LADO) * 100}%`,
                width: `${(caixaSel.w / LADO) * 100}%`,
                height: `${(caixaSel.h / LADO) * 100}%`,
                transform: `translate(-50%, -50%) rotate(${caixaSel.rot}rad)`,
              }}
            />
          )}
          {!pronto && <div className="palco-carregando">Abrindo…</div>}
          {pronto && !temFoto && estado.textos.length === 0 && <div className="palco-vazio">Comece com um texto ou emoji</div>}
        </div>
        {ocupado && (
          <div className="ocupado vidro" role="status">
            <div className="giro" />
            <span>{ocupado.texto}</span>
            {ocupado.pct !== undefined && (
              <div className="barra">
                <i style={{ width: `${Math.round(ocupado.pct * 100)}%` }} />
              </div>
            )}
          </div>
        )}
      </div>

      <section className="opcoes" aria-live="polite">
        {ferr === 'mover' && (
          <div className="opcoes-linha">
            {textoSel ? (
              <>
                <button className="chip" onClick={() => setFolhaTexto({ id: textoSel.id })}>
                  <IcoEditar tam={18} /> Editar
                </button>
                <button className="chip" onClick={duplicarSel}>
                  <IcoCopiar tam={18} /> Duplicar
                </button>
                <button className="chip perigo" onClick={excluirSel}>
                  <IcoLixeira tam={18} /> Excluir
                </button>
              </>
            ) : (
              <>
                <span className="dica">Arraste para mover. Com dois dedos, amplie e gire.</span>
                {temFoto && (
                  <button className="chip" onClick={enquadrar}>
                    <IcoEnquadrar tam={18} /> Enquadrar
                  </button>
                )}
              </>
            )}
          </div>
        )}
        {ferr === 'varinha' && (
          <div className="opcoes-linha coluna">
            <span className="dica">Toque no fundo para apagar a cor parecida.</span>
            <label className="deslizante">
              <span>Sensibilidade</span>
              <input type="range" min={8} max={120} value={tolerancia} onChange={(e) => setTolerancia(+e.target.value)} />
              <output>{tolerancia}</output>
            </label>
          </div>
        )}
        {(ferr === 'apagar' || ferr === 'restaurar') && (
          <div className="opcoes-linha coluna">
            <span className="dica">{ferr === 'apagar' ? 'Passe o dedo para apagar.' : 'Passe o dedo para trazer de volta o que apagou.'}</span>
            <label className="deslizante">
              <span>Tamanho</span>
              <input type="range" min={10} max={120} value={pincel} onChange={(e) => setPincel(+e.target.value)} />
              <output>{pincel}</output>
            </label>
          </div>
        )}
        {ferr === 'contorno' && (
          <div className="opcoes-linha coluna">
            <div className="linha-cores">
              <label className="chave">
                <input type="checkbox" checked={estado.contorno.ativo} onChange={(e) => setEstado((s) => ({ ...s, contorno: { ...s.contorno, ativo: e.target.checked } }))} />
                <span>Contorno</span>
              </label>
              <div className="cores">
                {CORES_CONTORNO.map((c) => (
                  <button
                    key={c}
                    className={`cor ${estado.contorno.cor === c ? 'on' : ''}`}
                    style={{ background: c }}
                    aria-label={`Cor ${c}`}
                    onClick={() => setEstado((s) => ({ ...s, contorno: { ...s.contorno, ativo: true, cor: c } }))}
                  />
                ))}
              </div>
            </div>
            <label className="deslizante">
              <span>Espessura</span>
              <input
                type="range"
                min={2}
                max={34}
                value={estado.contorno.largura}
                onChange={(e) => setEstado((s) => ({ ...s, contorno: { ...s.contorno, ativo: true, largura: +e.target.value } }))}
              />
              <output>{estado.contorno.largura}</output>
            </label>
          </div>
        )}
      </section>

      <nav className="ferramentas" aria-label="Ferramentas">
        {FERRAMENTAS.filter((f) => temFoto || !f.so_foto).map((f) => (
          <button key={f.id} className={`ferr ${f.id === ferr ? 'ativo' : ''}`} onClick={() => escolher(f.id)} aria-pressed={f.id === ferr}>
            {f.icone}
            <span>{f.nome}</span>
          </button>
        ))}
      </nav>

      {folhaTexto && (
        <FolhaTexto
          inicial={folhaTexto.id ? estado.textos.find((t) => t.id === folhaTexto.id) ?? null : null}
          onFechar={() => setFolhaTexto(null)}
          onOk={(dados) => {
            if (folhaTexto.id) {
              const id = folhaTexto.id;
              setEstado((e) => ({ ...e, textos: e.textos.map((t) => (t.id === id ? { ...t, ...dados } : t)) }));
              mexeu.current = true;
            } else {
              const medida = caixaDoTexto({ ...dados, id: '', x: 0, y: 0, rot: 0, escala: 1 });
              adicionarTexto({ ...dados, escala: Math.min(1, 440 / Math.max(medida.w, 1)) });
            }
          }}
        />
      )}
      {folhaEmoji && (
        <Folha titulo="Emoji" onFechar={() => setFolhaEmoji(false)}>
          {(fechar) => (
            <div className="emojis">
              {EMOJI_LISTA.map((em) => (
                <button
                  key={em}
                  onClick={() => {
                    vibrar();
                    adicionarTexto({ texto: em, fonte: 'emoji', cor: '#000', traco: null, escala: 2.4 });
                    fechar();
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          )}
        </Folha>
      )}
      {confirmarSair && (
        <Folha titulo="Descartar esta figurinha?" onFechar={() => setConfirmarSair(false)}>
          {(fechar) => (
            <div className="folha-acoes">
              <p className="folha-texto">Você ainda não salvou. Se sair agora, as alterações se perdem.</p>
              <button className="btn-primario" onClick={fechar}>
                Continuar editando
              </button>
              <button className="btn-vidro perigo" onClick={onFechar}>
                Descartar
              </button>
            </div>
          )}
        </Folha>
      )}
    </div>
  );
}

// ---------- Folha de texto ----------

interface DadosTexto {
  texto: string;
  fonte: string;
  cor: string;
  traco: string | null;
}

function FolhaTexto({ inicial, onOk, onFechar }: { inicial: Texto | null; onOk: (d: DadosTexto) => void; onFechar: () => void }) {
  const [texto, setTexto] = useState(inicial?.texto ?? '');
  const [fonte, setFonte] = useState(inicial?.fonte && inicial.fonte !== 'emoji' ? inicial.fonte : 'forte');
  const [cor, setCor] = useState(inicial?.cor ?? '#ffffff');
  const [traco, setTraco] = useState<string | null>(inicial ? inicial.traco : '#111111');
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 280);
    return () => clearTimeout(t);
  }, []);
  const f = FONTES[fonte];
  return (
    <Folha titulo={inicial ? 'Editar texto' : 'Novo texto'} onFechar={onFechar}>
      {(fechar) => (
        <div className="folha-form">
          <textarea
            ref={ref}
            rows={2}
            value={texto}
            maxLength={80}
            placeholder="Digite aqui"
            onChange={(e) => setTexto(e.target.value)}
            style={{ fontFamily: f.css, fontWeight: f.peso, color: cor, WebkitTextStroke: traco ? `2px ${traco}` : undefined, paintOrder: 'stroke fill' }}
          />
          <div className="rotulo">Fonte</div>
          <div className="chips">
            {Object.entries(FONTES)
              .filter(([k]) => k !== 'emoji')
              .map(([k, v]) => (
                <button key={k} className={`chip ${k === fonte ? 'on' : ''}`} style={{ fontFamily: v.css, fontWeight: v.peso }} onClick={() => setFonte(k)}>
                  {v.nome}
                </button>
              ))}
          </div>
          <div className="rotulo">Cor das letras</div>
          <div className="cores">
            {CORES_TEXTO.map((c) => (
              <button key={c} className={`cor ${cor === c ? 'on' : ''}`} style={{ background: c }} aria-label={`Cor ${c}`} onClick={() => setCor(c)} />
            ))}
          </div>
          <div className="rotulo">Borda das letras</div>
          <div className="cores">
            <button className={`cor nenhuma ${traco === null ? 'on' : ''}`} aria-label="Sem borda" onClick={() => setTraco(null)} />
            {CORES_TEXTO.map((c) => (
              <button key={c} className={`cor ${traco === c ? 'on' : ''}`} style={{ background: c }} aria-label={`Borda ${c}`} onClick={() => setTraco(c)} />
            ))}
          </div>
          <button
            className="btn-primario grande"
            disabled={!texto.trim()}
            onClick={() => {
              onOk({ texto: texto.replace(/\s+$/g, ''), fonte, cor, traco });
              fechar();
            }}
          >
            {inicial ? 'Aplicar' : 'Adicionar'}
          </button>
        </div>
      )}
    </Folha>
  );
}

