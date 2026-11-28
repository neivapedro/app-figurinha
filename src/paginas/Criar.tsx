import { useRef, useState } from 'react';
import { Folha } from '../componentes/Folha';
import { IcoAjuda, IcoAjustes, IcoCamera, IcoFoto, IcoTexto } from '../componentes/Icones';
import type { Item } from '../lib/armazem';
import { vibrar } from '../lib/vibrar';
import { Miniatura } from './Colecao';

interface Props {
  recentes: Item[];
  onFoto: (arquivo: File | null) => void;
  onAbrirColecao: () => void;
  onAjustes: () => void;
}

export function Criar({ recentes, onFoto, onAbrirColecao, onAjustes }: Props) {
  const galeria = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const [ajuda, setAjuda] = useState(false);

  const escolhido = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) onFoto(f);
  };

  return (
    <>
      <header className="topo">
        <span className="marca">
          <i className="marca-selo" />
          Figurinhas
        </span>
        <button className="btn-icone vidro" onClick={onAjustes} aria-label="Ajustes">
          <IcoAjustes />
        </button>
      </header>
      <main className="pagina">
        <h1 className="titulo">
          Crie figurinhas
          <br />
          <em>em segundos.</em>
        </h1>

        <section className="heroi vidro">
          <div className="heroi-arte" aria-hidden="true">
            <span className="adesivo a1">😎</span>
            <span className="adesivo a2">🔥</span>
            <span className="adesivo a3">✨</span>
          </div>
          <button
            className="btn-primario grande"
            onClick={() => {
              vibrar();
              galeria.current?.click();
            }}
          >
            <IcoFoto /> Escolher foto
          </button>
          <div className="heroi-linha">
            <button
              className="btn-vidro"
              onClick={() => {
                vibrar();
                camera.current?.click();
              }}
            >
              <IcoCamera tam={20} /> Câmera
            </button>
            <button
              className="btn-vidro"
              onClick={() => {
                vibrar();
                onFoto(null);
              }}
            >
              <IcoTexto tam={20} /> Só texto
            </button>
          </div>
          <input ref={galeria} type="file" accept="image/*" hidden onChange={escolhido} />
          <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={escolhido} />
        </section>

        <section className="bloco">
          <div className="bloco-topo">
            <h2>Recentes</h2>
            {recentes.length > 0 && (
              <button className="link" onClick={onAbrirColecao}>
                Ver todas
              </button>
            )}
          </div>
          {recentes.length === 0 ? (
            <p className="vazio-texto">Suas figurinhas aparecem aqui. Fique tranquilo: tudo fica só no seu iPhone, sem conta e sem anúncios.</p>
          ) : (
            <div className="faixa">
              {recentes.slice(0, 10).map((i) => (
                <button key={i.id} className="faixa-item" onClick={onAbrirColecao} aria-label="Abrir coleção">
                  <Miniatura blob={i.blob} />
                </button>
              ))}
            </div>
          )}
        </section>

        <button className="cartao-ajuda vidro" onClick={() => setAjuda(true)}>
          <IcoAjuda />
          <span>
            <b>Como mandar para o WhatsApp</b>
            <small>Passo a passo rápido</small>
          </span>
        </button>
      </main>

      {ajuda && (
        <Folha titulo="Mandar para o WhatsApp" onFechar={() => setAjuda(false)}>
          {(fechar) => (
            <div className="folha-acoes">
              <ol className="passos">
                <li>
                  Na <b>Coleção</b>, toque na figurinha e em <b>Compartilhar</b>.
                </li>
                <li>
                  Escolha o <b>WhatsApp</b> e a conversa. Para guardar nas Fotos, escolha <b>Salvar imagem</b>.
                </li>
                <li>
                  Para deixar a figurinha no teclado do WhatsApp, abra uma conversa, toque em figurinhas e use o <b>+</b> para criar a partir da imagem salva nas Fotos.
                </li>
              </ol>
              <p className="folha-texto pequeno">Os nomes dos botões do WhatsApp podem mudar conforme a versão dele.</p>
              <button className="btn-primario" onClick={fechar}>
                Entendi
              </button>
            </div>
          )}
        </Folha>
      )}
    </>
  );
}
