import { useState } from 'react';
import { Folha } from '../componentes/Folha';
import type { Formato } from '../lib/exportar';
import type { Preferencias } from '../lib/preferencias';
import { vibrar } from '../lib/vibrar';

interface Props {
  p: Preferencias;
  setP: (fn: (a: Preferencias) => Preferencias) => void;
  total: number;
  onApagarTudo: () => void;
  onFechar: () => void;
}

const FORMATOS: { id: Formato; nome: string; texto: string }[] = [
  { id: 'auto', nome: 'Automático', texto: 'WebP quando o iPhone sabe gerar, senão PNG' },
  { id: 'png', nome: 'PNG', texto: 'Sempre PNG com fundo transparente' },
  { id: 'webp', nome: 'WebP', texto: 'Arquivo menor, formato usado nas figurinhas' },
];

export function Ajustes({ p, setP, total, onApagarTudo, onFechar }: Props) {
  const [confirmar, setConfirmar] = useState(false);
  return (
    <Folha titulo="Ajustes" onFechar={onFechar}>
      {(fechar) => (
        <div className="folha-form">
          <div className="rotulo">Formato do arquivo</div>
          <div className="lista vidro">
            {FORMATOS.map((f) => (
              <button
                key={f.id}
                className={`lista-item ${p.formato === f.id ? 'on' : ''}`}
                onClick={() => {
                  vibrar();
                  setP((a) => ({ ...a, formato: f.id }));
                }}
              >
                <span>
                  <b>{f.nome}</b>
                  <small>{f.texto}</small>
                </span>
                <i className="radio" />
              </button>
            ))}
          </div>

          <div className="rotulo">Ao criar</div>
          <div className="lista vidro">
            <label className="lista-item">
              <span>
                <b>Contorno de adesivo</b>
                <small>Já começa ligado em toda figurinha nova</small>
              </span>
              <input type="checkbox" role="switch" checked={p.contornoPadrao} onChange={(e) => setP((a) => ({ ...a, contornoPadrao: e.target.checked }))} />
            </label>
            <label className="lista-item">
              <span>
                <b>Vibração leve</b>
                <small>Toque suave ao usar os botões</small>
              </span>
              <input type="checkbox" role="switch" checked={p.vibracao} onChange={(e) => setP((a) => ({ ...a, vibracao: e.target.checked }))} />
            </label>
          </div>

          <div className="rotulo">Privacidade</div>
          <p className="folha-texto pequeno">
            Sem conta, sem anúncios e sem rastreio. As fotos e as figurinhas ficam só neste iPhone. O recorte inteligente roda no próprio aparelho; só o modelo de IA é baixado
            uma vez.
          </p>
          {confirmar ? (
            <div className="detalhe-linha">
              <button className="btn-vidro" onClick={() => setConfirmar(false)}>
                Cancelar
              </button>
              <button
                className="btn-vidro perigo"
                onClick={() => {
                  onApagarTudo();
                  fechar();
                }}
              >
                Apagar {total}
              </button>
            </div>
          ) : (
            <button className="btn-vidro perigo" disabled={total === 0} onClick={() => setConfirmar(true)}>
              Apagar toda a coleção
            </button>
          )}
          <p className="versao">Versão {__VERSAO_APP__}</p>
        </div>
      )}
    </Folha>
  );
}
