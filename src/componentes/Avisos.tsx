import { useEffect, useState } from 'react';

// Avisos rápidos no topo ("Salva na coleção"). Qualquer parte do app chama avisar().

type Aviso = { id: number; texto: string; tipo: 'ok' | 'erro' | 'info' };
let ouvinte: ((a: Aviso) => void) | null = null;
let contador = 0;

export function avisar(texto: string, tipo: Aviso['tipo'] = 'ok'): void {
  ouvinte?.({ id: ++contador, texto, tipo });
}

export function AvisosHost() {
  const [lista, setLista] = useState<Aviso[]>([]);
  useEffect(() => {
    ouvinte = (a) => {
      setLista((l) => [...l.slice(-2), a]);
      setTimeout(() => setLista((l) => l.filter((x) => x.id !== a.id)), a.tipo === 'erro' ? 5200 : 2600);
    };
    return () => {
      ouvinte = null;
    };
  }, []);
  return (
    <div className="avisos" role="status" aria-live="polite">
      {lista.map((a) => (
        <div key={a.id} className={`aviso aviso-${a.tipo} vidro`}>
          {a.texto}
        </div>
      ))}
    </div>
  );
}
