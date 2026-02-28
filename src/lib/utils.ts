import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: 'MAD',
  }).format(price);
}

export function getWhatsAppUrl(phoneNumber: string, message: string) {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phoneNumber.replace('+', '')}?text=${encodedMessage}`;
}
