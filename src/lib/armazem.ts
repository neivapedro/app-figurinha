// Coleção de figurinhas guardada no próprio aparelho (IndexedDB). Nada sai do iPhone.

export interface Item {
  id: string;
  criada: number;
  blob: Blob;
  tipo: string; // "image/png" ou "image/webp"
  favorita: boolean;
}

const BANCO = 'figurinhas';
const LOJA = 'itens';

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, erro) => {
    const r = indexedDB.open(BANCO, 1);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains(LOJA)) r.result.createObjectStore(LOJA, { keyPath: 'id' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
}

async function transacao<T>(modo: IDBTransactionMode, fn: (loja: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  return new Promise<T>((ok, erro) => {
    const t = db.transaction(LOJA, modo);
    const req = fn(t.objectStore(LOJA));
    t.oncomplete = () => {
      db.close();
      ok(req.result);
    };
    t.onerror = () => {
      db.close();
      erro(t.error);
    };
    t.onabort = () => {
      db.close();
      erro(t.error);
    };
  });
}

export async function listar(): Promise<Item[]> {
  const todos = await transacao<Item[]>('readonly', (l) => l.getAll());
  return todos.sort((a, b) => b.criada - a.criada);
}

export async function guardar(blob: Blob): Promise<Item> {
  const item: Item = { id: crypto.randomUUID(), criada: Date.now(), blob, tipo: blob.type || 'image/png', favorita: false };
  await transacao('readwrite', (l) => l.put(item));
  return item;
}

export async function atualizar(item: Item): Promise<void> {
  await transacao('readwrite', (l) => l.put(item));
}

export async function remover(ids: string[]): Promise<void> {
  const db = await abrir();
  await new Promise<void>((ok, erro) => {
    const t = db.transaction(LOJA, 'readwrite');
    const l = t.objectStore(LOJA);
    ids.forEach((id) => l.delete(id));
    t.oncomplete = () => {
      db.close();
      ok();
    };
    t.onerror = () => {
      db.close();
      erro(t.error);
    };
  });
}

/** Pede ao iPhone para não apagar a coleção quando faltar espaço. */
export function pedirArmazenamentoFixo(): void {
  try {
    void navigator.storage?.persist?.();
  } catch {
    /* sem suporte */
  }
}
