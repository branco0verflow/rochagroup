export function whatsappUrl(message: string, phone = process.env.NEXT_PUBLIC_WHATSAPP ?? ''): string | null {
  const number = phone.replace(/\D/g, '');
  return number.length >= 8 && number.length <= 15 ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}
export const formatPrice = (value: number) => `US$ ${new Intl.NumberFormat('es-UY', { maximumFractionDigits: 0 }).format(value)}`;
