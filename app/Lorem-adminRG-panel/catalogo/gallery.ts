import type { Paint } from './equipment';

function transaction<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const request = indexedDB.open('rocha.catalogo', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('colors');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      try {
        const tx = db.transaction('colors', mode);
        const result = operation(tx.objectStore('colors'));
        tx.oncomplete = () => resolve(result.result);
        tx.onabort = () => reject(tx.error);
      } catch (error) { reject(error); }
      finally { db.close(); }
    };
  });
}

export function coverFile(colors: Paint[], cover?: { color: number; photo: number }) {
  return (cover && colors[cover.color]?.photos[cover.photo]) ?? colors.find(c => c.photos.length)?.photos[0];
}

export async function loadGallery(key: string): Promise<Paint[]> {
  const colors = await transaction('readonly', store => store.get(key));
  if (!colors?.length) throw new Error('Galería no encontrada');
  return colors;
}

// POST /media devolvería un ID por archivo. Conservar el orden y la portada de cada galería.
export async function saveGallery(colors: Paint[]) {
  const key = crypto.getRandomValues(new Uint32Array(4)).join('-');
  await transaction('readwrite', store => store.add(colors, key));
  return key;
}

export function removeGallery(key: string) {
  return transaction('readwrite', store => store.delete(key));
}

export async function validatePhoto(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const jpg = /\.jpg$/i.test(file.name) && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const png = /\.png$/i.test(file.name) && bytes.join() === '137,80,78,71,13,10,26,10';
  if (!jpg && !png) throw new Error('Formato inválido');
  const bitmap = await createImageBitmap(file);
  bitmap.close();
}
