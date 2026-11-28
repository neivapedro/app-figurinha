import type { ReactNode } from 'react';
import { vibrar } from '../lib/vibrar';
import { IcoColecao, IcoCriar } from './Icones';

// Barra de abas flutuante de vidro (estilo iOS 26): a "lente" desliza até a aba escolhida.
export type Aba = 'criar' | 'colecao';

const ABAS: { id: Aba; nome: string; icone: ReactNode }[] = [
  { id: 'criar', nome: 'Criar', icone: <IcoCriar /> },
  { id: 'colecao', nome: 'Coleção', icone: <IcoColecao /> },
];

export function AbaBar({ aba, onAba, total }: { aba: Aba; onAba: (a: Aba) => void; total: number }) {
  const i = ABAS.findIndex((a) => a.id === aba);
  return (
    <nav className="abas vidro" style={{ ['--i' as string]: i, ['--n' as string]: ABAS.length }} aria-label="Seções">
      <span className="abas-lente" aria-hidden="true" />
      {ABAS.map((a) => (
        <button
          key={a.id}
          className={a.id === aba ? 'ativo' : ''}
          aria-current={a.id === aba ? 'page' : undefined}
          onClick={() => {
            if (a.id === aba) return;
            vibrar();
            onAba(a.id);
          }}
        >
          {a.icone}
          <span>{a.nome}</span>
          {a.id === 'colecao' && total > 0 && <b className="abas-contagem">{total > 99 ? '99+' : total}</b>}
        </button>
      ))}
    </nav>
  );
}
