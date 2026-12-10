import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { CURRENCIES, getActiveCurrency, type CurrencyCode } from '@/context/CurrencyContext';

export function formatCurrency(amountUSD: number, currency?: CurrencyCode | string): string {
  const code = (currency as CurrencyCode) || getActiveCurrency();
  const info = CURRENCIES[code] || CURRENCIES.USD;
  const converted = (amountUSD || 0) * info.rateFromUSD;
  const minDigits = code === 'JPY' ? 0 : 2;
  return `${info.symbol}${new Intl.NumberFormat(info.locale, {
    minimumFractionDigits: minDigits,
    maximumFractionDigits: minDigits,
  }).format(converted)}`;
}

export function convertFromUSD(amountUSD: number, to: CurrencyCode): number {
  const info = CURRENCIES[to] || CURRENCIES.USD;
  return (amountUSD || 0) * info.rateFromUSD;
}

export function convertToUSD(amount: number, from: CurrencyCode): number {
  const info = CURRENCIES[from] || CURRENCIES.USD;
  return (amount || 0) / info.rateFromUSD;
}

export function getCurrencySymbol(code?: CurrencyCode | string): string {
  const info = CURRENCIES[(code as CurrencyCode)] || CURRENCIES.USD;
  return info.symbol;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-NG').format(value || 0);
}

export function formatDate(date: string | Date, withTime = false): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (withTime) {
    return d.toLocaleString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return d.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });
}

/** Convert a datetime-local value to an unambiguous UTC timestamp for the API. */
export function toApiDateTime(value?: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function timeAgo(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(d);
}

export function initials(first: string, last: string): string {
  return `${first?.charAt(0) || ''}${last?.charAt(0) || ''}`.toUpperCase();
}

export function maskAccountNumber(acc: string): string {
  if (!acc || acc.length < 4) return acc;
  return `••••${acc.slice(-4)}`;
}

export function generateReference(prefix = 'TRF'): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max)}…`;
}

// Hash a 4-digit PIN client-side using SHA-256 (matches edge function hashPin)
export async function hashPin(pin: string): Promise<string> {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(`beacon::${pin}::salt`));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getDeviceInfo(): string {
  if (typeof navigator === 'undefined') return 'unknown';
  return navigator.userAgent || 'unknown';
}

export async function getClientIP(): Promise<string> {
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    return data.ip || 'unknown';
  } catch {
    return 'unknown';
  }
}

export function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h];
          const str = val === null || val === undefined ? '' : String(val);
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function downloadHTML(filename: string, htmlContent: string) {
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function printHTML(htmlContent: string) {
  const printFrame = document.createElement('iframe');
  printFrame.style.position = 'fixed';
  printFrame.style.right = '0';
  printFrame.style.bottom = '0';
  printFrame.style.width = '0';
  printFrame.style.height = '0';
  printFrame.style.border = '0';
  document.body.appendChild(printFrame);
  printFrame.contentDocument?.open();
  printFrame.contentDocument?.write(htmlContent);
  printFrame.contentDocument?.close();
  printFrame.onload = () => {
    printFrame.contentWindow?.focus();
    printFrame.contentWindow?.print();
    setTimeout(() => document.body.removeChild(printFrame), 1000);
  };
}
