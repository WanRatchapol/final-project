/**
 * Transform raw response from exchangerate-api.com into a clean format.
 * Demonstrates Data Transformation from External API. (Function 3.5)
 *
 * @param {Object} rawData - Raw response from exchange rate API
 * @param {string} baseCurrency - Base currency code (e.g. 'USD')
 * @returns {Object} Normalized currency rates payload
 */
export const transformCurrencyRates = (rawData, baseCurrency) => {
  if (!rawData || rawData.result !== 'success') {
    throw new Error('Invalid exchange rate API response');
  }

  const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'THB', 'SGD', 'AUD', 'CNY', 'HKD', 'KRW'];

  const filteredRates = popularCurrencies.reduce((acc, code) => {
    if (rawData.conversion_rates[code] !== undefined) {
      acc[code] = rawData.conversion_rates[code];
    }
    return acc;
  }, {});

  return {
    base: baseCurrency,
    lastUpdated: rawData.time_last_update_utc || new Date().toISOString(),
    nextUpdate: rawData.time_next_update_utc || null,
    rates: filteredRates,
  };
};

/**
 * Convert an amount from one currency to another.
 * @param {number} amount
 * @param {string} from - Source currency code
 * @param {string} to   - Target currency code
 * @param {Object} rates - Rate table keyed by currency code (base = USD)
 * @returns {number} Converted amount rounded to 2 decimal places
 */
export const convertCurrency = (amount, from, to, rates) => {
  if (from === to) return amount;
  if (!rates[from] || !rates[to]) {
    throw new Error(`Unsupported currency: ${from} or ${to}`);
  }
  const amountInBase = amount / rates[from];
  return Math.round(amountInBase * rates[to] * 100) / 100;
};
