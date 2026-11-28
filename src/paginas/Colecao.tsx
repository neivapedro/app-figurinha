import { useEffect, useMemo, useState } from 'react';
import { avisar } from '../componentes/Avisos';
import { Folha } from '../componentes/Folha';
import { IcoCheck, IcoColecao, IcoCompartilhar, IcoCoracao, IcoEditar, IcoLixeira, IcoSelecionar } from '../componentes/Icones';
import { atualizar, remover, type Item } from '../lib/armazem';
import { compartilhar } from '../lib/exportar';
import { vibrar } from '../lib/vibrar';

export function Miniatura({ blob, grande }: { blob: Blob; grande?: boolean }) {
  const url = useMemo(() => URL.createObjectURL(blob), [blob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return <img src={url} alt="Figurinha" className={grande ? 'figurinha grande' : 'figurinha'} draggable={false} loading="lazy" />;
}

interface Props {
  itens: Item[];
  carregado: boolean;
  destaque: string | null;
  onMudou: () => void;
  onEditar: (item: Item) => void;
  onCriar: () => void;
}

export function Colecao({ itens, carregado, destaque, onMudou, onEditar, onCriar }: Props) {
  const [aberto, setAberto] = useState<Item | null>(null);
  const [selecionando, setSelecionando] = useState(false);
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [filtro, setFiltro] = useState<'todas' | 'favoritas'>('todas');

  const visiveis = filtro === 'favoritas' ? itens.filter((i) => i.favorita) : itens;

  const alternar = (id: string) =>
    setMarcados((m) => {
      const n = new Set(m);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const sairSelecao = () => {
    setSelecionando(false);
    setMarcados(new Set());
  };

  const enviar = async (lista: Item[]) => {
    if (lista.length === 0) return;
    const r = await compartilhar(lista.map((i, n) => ({ blob: i.blob, nome: `figurinha-${n + 1}` })));
    if (r === 'baixado') avisar('Arquivos baixados');
  };

  const excluir = async (ids: string[]) => {
    await remover(ids);
    vibrar();
    onMudou();
    sairSelecao();
    setAberto(null);
  };

  return (
    <>
      <header className="topo topo-pagina">
        <span className="marca">Coleção</span>
        {itens.length > 0 && (
          <button className="btn-vidro compacto" onClick={() => (selecionando ? sairSelecao() : setSelecionando(true))}>
            {selecionando ? 'Cancelar' : <><IcoSelecionar tam={18} /> Selecionar</>}
          </button>
        )}
      </header>
      <main className="pagina com-barra">
        <h1 className="titulo">Coleção</h1>

        {itens.length > 0 && (
          <div className="segmentos vidro" role="tablist">
            <button className={filtro === 'todas' ? 'on' : ''} onClick={() => setFiltro('todas')}>
              Todas <small>{itens.length}</small>
            </button>
            <button className={filtro === 'favoritas' ? 'on' : ''} onClick={() => setFiltro('favoritas')}>
              Favoritas <small>{itens.filter((i) => i.favorita).length}</small>
            </button>
          </div>
        )}

        {!carregado ? null : itens.length === 0 ? (
          <div className="vazio vidro">
            <IcoColecao tam={44} />
            <h2>Nada por aqui ainda</h2>
            <p>Crie a primeira figurinha e ela fica guardada neste iPhone.</p>
            <button className="btn-primario" onClick={onCriar}>
              Criar figurinha
            </button>
          </div>
        ) : visiveis.length === 0 ? (
          <p className="vazio-texto">Toque no coração de uma figurinha para ela aparecer aqui.</p>
        ) : (
          <div className="grade">
            {visiveis.map((i) => (
              <button
                key={i.id}
                className={`celula ${marcados.has(i.id) ? 'marcada' : ''} ${destaque === i.id ? 'nova' : ''}`}
                onClick={() => {
                  vibrar();
                  if (selecionando) alternar(i.id);
                  else setAberto(i);
                }}
                aria-label="Figurinha"
              >
                <Miniatura blob={i.blob} />
                {i.favorita && !selecionando && (
                  <span className="celula-fav">
                    <IcoCoracao cheio tam={14} />
                  </span>
                )}
                {selecionando && <span className="celula-marca">{marcados.has(i.id) && <IcoCheck tam={16} />}</span>}
              </button>
            ))}
          </div>
        )}
      </main>

      {selecionando && (
        <div className="acoes-lote vidro">
          <button className="btn-primario" disabled={marcados.size === 0} onClick={() => enviar(itens.filter((i) => marcados.has(i.id)))}>
            <IcoCompartilhar tam={20} /> Compartilhar {marcados.size > 0 ? `(${marcados.size})` : ''}
          </button>
          <button className="btn-icone vidro perigo" disabled={marcados.size === 0} onClick={() => excluir([...marcados])} aria-label="Excluir">
            <IcoLixeira />
          </button>
        </div>
      )}

      {aberto && (
        <Folha titulo="Figurinha" onFechar={() => setAberto(null)}>
          {(fechar) => (
            <div className="detalhe">
              <div className="detalhe-arte">
                <Miniatura blob={aberto.blob} grande />
              </div>
              <button className="btn-primario grande" onClick={() => enviar([aberto])}>
                <IcoCompartilhar /> Compartilhar
              </button>
              <div className="detalhe-linha">
                <button
                  className="btn-vidro"
                  onClick={async () => {
                    const novo = { ...aberto, favorita: !aberto.favorita };
                    await atualizar(novo);
                    setAberto(novo);
                    vibrar();
                    onMudou();
                  }}
                >
                  <IcoCoracao cheio={aberto.favorita} tam={20} /> {aberto.favorita ? 'Favorita' : 'Favoritar'}
                </button>
                <button
                  className="btn-vidro"
                  onClick={() => {
                    fechar();
                    setTimeout(() => onEditar(aberto), 240);
                  }}
                >
                  <IcoEditar tam={20} /> Editar
                </button>
                <button className="btn-vidro perigo" onClick={() => excluir([aberto.id])} aria-label="Excluir">
                  <IcoLixeira tam={20} />
                </button>
              </div>
            </div>
          )}
        </Folha>
      )}
    </>
  );
}
