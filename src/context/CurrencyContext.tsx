import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'NGN' | 'JPY' | 'CAD' | 'AUD' | 'CHF' | 'CNY' | 'INR';

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
  rateFromUSD: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US', rateFromUSD: 1 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE', rateFromUSD: 0.92 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB', rateFromUSD: 0.79 },
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', locale: 'en-NG', rateFromUSD: 1580 },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen', locale: 'ja-JP', rateFromUSD: 157 },
  CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA', rateFromUSD: 1.37 },
  AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU', rateFromUSD: 1.52 },
  CHF: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'de-CH', rateFromUSD: 0.88 },
  CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', locale: 'zh-CN', rateFromUSD: 7.24 },
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN', rateFromUSD: 83.5 },
};

export const CURRENCY_LIST = Object.values(CURRENCIES);

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  info: CurrencyInfo;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    if (typeof window === 'undefined') return 'USD';
    const saved = localStorage.getItem('beacon-currency') as CurrencyCode | null;
    if (saved && saved in CURRENCIES) return saved;
    return 'USD';
  });

  useEffect(() => {
    localStorage.setItem('beacon-currency', currency);
  }, [currency]);

  const setCurrency = (c: CurrencyCode) => setCurrencyState(c);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, info: CURRENCIES[currency] }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}

export function getActiveCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'USD';
  const saved = localStorage.getItem('beacon-currency') as CurrencyCode | null;
  if (saved && saved in CURRENCIES) return saved;
  return 'USD';
}
