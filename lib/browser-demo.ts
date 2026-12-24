export const browserDemo = process.env.NEXT_PUBLIC_BROWSER_DEMO === '1';
export const inquiryKey = 'rocha.demo.inquiries.v1';

export function readDemo<T>(key: string, fallback: T[]): T[] {
  const value = localStorage.getItem(key);
  if (value === null) return fallback;
  const rows = JSON.parse(value);
  if (!Array.isArray(rows)) throw new Error('Datos de demo inválidos');
  return rows;
}

export function writeDemo<T>(key: string, rows: T[]) {
  localStorage.setItem(key, JSON.stringify(rows));
  window.dispatchEvent(new Event('rocha-demo'));
}
