import type { ReactNode } from 'react';

// Ícones de traço (estilo SF Symbols), todos em 24 × 24 e na cor do texto.
function Ico({ children, tam = 24 }: { children: ReactNode; tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

type P = { tam?: number };
export const IcoCriar = (p: P) => (
  <Ico {...p}>
    <path d="M12 3.5l1.9 4.9 4.9 1.9-4.9 1.9L12 17.1l-1.9-4.9L5.2 10.3l4.9-1.9z" />
    <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
  </Ico>
);
export const IcoColecao = (p: P) => (
  <Ico {...p}>
    <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.2" />
    <rect x="13" y="3.5" width="7.5" height="7.5" rx="2.2" />
    <rect x="3.5" y="13" width="7.5" height="7.5" rx="2.2" />
    <path d="M13 16.8c0-2 1.6-3.8 3.8-3.8h3.7v3.7c0 2.2-1.8 3.8-3.8 3.8H13z" />
  </Ico>
);
export const IcoAjustes = (p: P) => (
  <Ico {...p}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2.2" />
    <circle cx="9" cy="17" r="2.2" />
  </Ico>
);
export const IcoFoto = (p: P) => (
  <Ico {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
    <circle cx="9" cy="10" r="1.7" />
    <path d="M4 17l4.6-4.2a1.6 1.6 0 012.2 0L15 16.5l1.6-1.4a1.6 1.6 0 012.1 0L20.5 17" />
  </Ico>
);
export const IcoCamera = (p: P) => (
  <Ico {...p}>
    <path d="M4 8.5A2.5 2.5 0 016.5 6h1.2l1-1.6A1.5 1.5 0 0110 3.7h4a1.5 1.5 0 011.3.7l1 1.6h1.2A2.5 2.5 0 0120 8.5v8A2.5 2.5 0 0117.5 19h-11A2.5 2.5 0 014 16.5z" />
    <circle cx="12" cy="12.5" r="3.4" />
  </Ico>
);
export const IcoMover = (p: P) => (
  <Ico {...p}>
    <path d="M12 3v18M3 12h18M12 3l-2.6 2.6M12 3l2.6 2.6M12 21l-2.6-2.6M12 21l2.6-2.6M3 12l2.6-2.6M3 12l2.6 2.6M21 12l-2.6-2.6M21 12l-2.6 2.6" />
  </Ico>
);
export const IcoIA = (p: P) => (
  <Ico {...p}>
    <path d="M9.5 4.5l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2L5 9l3.2-1.3z" />
    <path d="M17 12.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" />
    <path d="M5 18.5h4" />
  </Ico>
);
export const IcoVarinha = (p: P) => (
  <Ico {...p}>
    <path d="M4 20L15.5 8.5" />
    <path d="M15.5 8.5l2.2 2.2" />
    <path d="M17 3.5v2.4M15.8 4.7h2.4M20.5 8v2M19.5 9h2M7.5 4.5v1.8M6.6 5.4h1.8" />
  </Ico>
);
export const IcoApagar = (p: P) => (
  <Ico {...p}>
    <path d="M14.8 4.6l4.6 4.6a1.6 1.6 0 010 2.3l-7 7H8l-3.5-3.5a1.6 1.6 0 010-2.3l8.2-8.1a1.6 1.6 0 012.1 0z" />
    <path d="M8 18.5h11.5M8.4 9l6.6 6.6" />
  </Ico>
);
export const IcoRestaurar = (p: P) => (
  <Ico {...p}>
    <path d="M5 12a7 7 0 107-7H8" />
    <path d="M10.5 2.5L8 5l2.5 2.5" />
    <circle cx="12" cy="12" r="1.8" />
  </Ico>
);
export const IcoContorno = (p: P) => (
  <Ico {...p}>
    <path d="M12 4.5c3.6 0 6.5 2.6 6.5 6.2 0 3.7-3 4.6-4.4 6.4-.8 1-.8 2.4-2.1 2.4s-1.4-1.4-2.2-2.4C8.5 15.3 5.5 14.4 5.5 10.7 5.5 7.1 8.4 4.5 12 4.500z" strokeDasharray="2.6 2.2" />
    <circle cx="12" cy="10.5" r="2.4" />
  </Ico>
);
export const IcoTexto = (p: P) => (
  <Ico {...p}>
    <path d="M4 18L9.2 5.5 14.4 18M6 14h6.4" />
    <path d="M16.5 18v-6.800M16.5 13.200a2.6 2.6 0 114.7 1.5" />
  </Ico>
);
export const IcoEmoji = (p: P) => (
  <Ico {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.6 14.200c.8 1.3 2 2 3.4 2s2.6-.7 3.4-2" />
    <path d="M9.2 9.800h.01M14.8 9.800h.01" strokeWidth="2.6" />
  </Ico>
);
export const IcoDesfazer = (p: P) => (
  <Ico {...p}>
    <path d="M9 7L4.5 11.5 9 16" />
    <path d="M5 11.500h8.500a5.5 5.5 0 010 11" transform="translate(0 -3)" />
  </Ico>
);
export const IcoCompartilhar = (p: P) => (
  <Ico {...p}>
    <path d="M12 15V3.800M8.2 7.400L12 3.600l3.8 3.8" />
    <path d="M7.5 10.500H7A2.5 2.5 0 004.5 13v5A2.5 2.5 0 007 20.500h10a2.5 2.5 0 002.5-2.500v-5a2.5 2.5 0 00-2.5-2.500h-.5" />
  </Ico>
);
export const IcoLixeira = (p: P) => (
  <Ico {...p}>
    <path d="M4.5 7h15M9.5 7V5a1.5 1.5 0 011.5-1.500h2A1.5 1.5 0 0114.5 5v2M6.5 7l.8 11.200A2 2 0 009.3 20h5.400a2 2 0 002-1.800L17.5 7M10 11v5M14 11v5" />
  </Ico>
);
export const IcoFechar = (p: P) => (
  <Ico {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Ico>
);
export const IcoCheck = (p: P) => (
  <Ico {...p}>
    <path d="M5 12.800l4.6 4.600L19 7.6" />
  </Ico>
);
export const IcoCoracao = ({ cheio, ...p }: P & { cheio?: boolean }) => (
  <Ico {...p}>
    <path
      d="M12 19.800s-7.5-4.5-7.5-10.300A4.2 4.2 0 0112 7a4.2 4.2 0 017.5 2.500c0 5.8-7.5 10.3-7.5 10.300z"
      fill={cheio ? 'currentColor' : 'none'}
    />
  </Ico>
);
export const IcoMais = (p: P) => (
  <Ico {...p}>
    <path d="M12 5v14M5 12h14" />
  </Ico>
);
export const IcoEditar = (p: P) => (
  <Ico {...p}>
    <path d="M4.5 19.500l.9-3.900L16.3 4.700a1.8 1.8 0 012.5 0l.5.5a1.8 1.8 0 010 2.500L8.4 18.600z" />
    <path d="M14.5 6.500l3 3" />
  </Ico>
);
export const IcoCopiar = (p: P) => (
  <Ico {...p}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
    <path d="M15.5 8.500V7A2.5 2.5 0 0013 4.500H7A2.5 2.5 0 004.5 7v6A2.5 2.5 0 007 15.500h1.5" />
  </Ico>
);
export const IcoEnquadrar = (p: P) => (
  <Ico {...p}>
    <path d="M4 9V6.500A2.5 2.5 0 016.5 4H9M15 4h2.500A2.5 2.5 0 0120 6.500V9M20 15v2.500a2.5 2.5 0 01-2.5 2.500H15M9 20H6.500A2.5 2.5 0 014 17.500V15" />
    <circle cx="12" cy="12" r="2.6" />
  </Ico>
);
export const IcoSelecionar = (p: P) => (
  <Ico {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.5 12.200l2.4 2.4 4.6-4.8" />
  </Ico>
);
export const IcoAjuda = (p: P) => (
  <Ico {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M9.7 9.700a2.4 2.4 0 114 1.800c-.9.7-1.7 1.1-1.7 2.300M12 16.800h.01" />
  </Ico>
);
