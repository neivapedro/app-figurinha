import { useCallback, useEffect, useState } from 'react';
import { AbaBar, type Aba } from './componentes/AbaBar';
import { avisar, AvisosHost } from './componentes/Avisos';
import { listar, pedirArmazenamentoFixo, remover, type Item } from './lib/armazem';
import { lerPreferencias, salvarPreferencias, type Preferencias } from './lib/preferencias';
import { definirVibracao } from './lib/vibrar';
import { Ajustes } from './paginas/Ajustes';
import { Colecao } from './paginas/Colecao';
import { Criar } from './paginas/Criar';
import { Editor } from './paginas/Editor';

interface Edicao {
  origem: Blob | null;
  reedicao: boolean;
}

export function App() {
  const [p, setP] = useState<Preferencias>(lerPreferencias);
  const [aba, setAba] = useState<Aba>('criar');
  const [itens, setItens] = useState<Item[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [editando, setEditando] = useState<Edicao | null>(null);
  const [ajustes, setAjustes] = useState(false);
  const [destaque, setDestaque] = useState<string | null>(null);

  const recarregar = useCallback(async () => {
    try {
      setItens(await listar());
    } catch {
      avisar('Não consegui abrir a coleção', 'erro');
    } finally {
      setCarregado(true);
    }
  }, []);

  useEffect(() => {
    void recarregar();
    pedirArmazenamentoFixo();
  }, [recarregar]);
  useEffect(() => salvarPreferencias(p), [p]);
  useEffect(() => definirVibracao(p.vibracao), [p.vibracao]);

  const abrirEditor = (origem: Blob | null, reedicao = false) => setEditando({ origem, reedicao });

  return (
    <div className="app">
      <div className="fundo" aria-hidden="true">
        <i className="bolha b1" />
        <i className="bolha b2" />
        <i className="bolha b3" />
      </div>

      {aba === 'criar' && <Criar recentes={itens} onFoto={(f) => abrirEditor(f, false)} onAbrirColecao={() => setAba('colecao')} onAjustes={() => setAjustes(true)} />}
      {aba === 'colecao' && (
        <Colecao itens={itens} carregado={carregado} destaque={destaque} onMudou={recarregar} onEditar={(i) => abrirEditor(i.blob, true)} onCriar={() => setAba('criar')} />
      )}
      <AbaBar aba={aba} onAba={setAba} total={itens.length} />

      {editando && (
        <Editor
          origem={editando.origem}
          reedicao={editando.reedicao}
          formato={p.formato}
          contornoPadrao={p.contornoPadrao}
          onFechar={() => setEditando(null)}
          onSalvo={async (item) => {
            await recarregar();
            setEditando(null);
            setAba('colecao');
            setDestaque(item.id);
            setTimeout(() => setDestaque(null), 2400);
            avisar('Salva na coleção');
          }}
        />
      )}

      {ajustes && (
        <Ajustes
          p={p}
          setP={setP}
          total={itens.length}
          onApagarTudo={async () => {
            await remover(itens.map((i) => i.id));
            await recarregar();
            avisar('Coleção apagada', 'info');
          }}
          onFechar={() => setAjustes(false)}
        />
      )}
      <AvisosHost />
    </div>
  );
}
