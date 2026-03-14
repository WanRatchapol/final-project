import { useQuery } from '@tanstack/react-query';
import { currencyApi } from '../api';

/**
 * Function 3.5: useCurrency — wraps the currency proxy endpoint.
 * Fetches live exchange rates (backed by external API + server-side cache).
 * Provides convertAmount utility function. (Functions 1.2, 3.5)
 */
export const useCurrency = (baseCurrency = 'THB') => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['currency-rates', baseCurrency],
    queryFn: async () => {
      const res = await currencyApi.getRates(baseCurrency);
      return res.data.data.rates; // { USD: 0.028, EUR: 0.025, ... }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes — matches server-side cache TTL
    retry: 2,
  });

  /**
   * Convert an amount between currencies using fetched rates.
   * @param {number} amount
   * @param {string} from - Source currency code
   * @param {string} to   - Target currency code
   * @returns {number|null} Converted amount, or null if rates unavailable
   */
  const convertAmount = (amount, from, to) => {
    if (!data || from === to) return amount;
    // All rates are relative to baseCurrency
    const fromRate = from === baseCurrency ? 1 : data[from];
    const toRate = to === baseCurrency ? 1 : data[to];
    if (!fromRate || !toRate) return null;
    return Math.round(((amount / fromRate) * toRate) * 100) / 100;
  };

  return {
    rates: data || {},
    isLoading,
    error,
    refetch,
    convertAmount,
    supportedCurrencies: data ? Object.keys(data) : [],
  };
};
