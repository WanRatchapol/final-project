import axios from 'axios';
import NodeCache from 'node-cache';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/appError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { transformCurrencyRates, convertCurrency } from '../utils/currencyTransformer.js';

/**
 * Function 3.5: External API Integration + Async + Data Transformation
 *
 * Cache currency rates for 1 hour to avoid hitting API limits.
 * Demonstrates async orchestration and data transformation.
 */
const ratesCache = new NodeCache({ stdTTL: 3600, checkperiod: 600 });

/**
 * GET /api/currency/rates?base=USD
 * Fetch and return transformed currency rates.
 */
export const getRates = catchAsync(async (req, res, next) => {
  const base = (req.query.base || 'USD').toUpperCase();
  const cacheKey = `rates_${base}`;

  // 1) Try cache first (Function 3.4 — avoid unnecessary async I/O)
  const cached = ratesCache.get(cacheKey);
  if (cached) {
    return sendSuccess(res, 200, { ...cached, fromCache: true });
  }

  // 2) Fetch from external API
  const apiKey = process.env.EXCHANGE_RATE_API_KEY;
  if (!apiKey || apiKey === 'your_exchange_rate_api_key') {
    // Fallback mock data when API key is not configured
    const mockRates = {
      base,
      lastUpdated: new Date().toISOString(),
      nextUpdate: null,
      fromCache: false,
      isMock: true,
      rates: { USD: 1, EUR: 0.93, GBP: 0.79, JPY: 149.5, THB: 35.2, SGD: 1.35, AUD: 1.55, CNY: 7.24, HKD: 7.83, KRW: 1330 },
    };
    return sendSuccess(res, 200, mockRates);
  }

  const url = `${process.env.EXCHANGE_RATE_API_URL}/${apiKey}/latest/${base}`;
  const response = await axios.get(url, { timeout: 8000 });

  // 3) Transform raw data (Function 3.5)
  const transformed = transformCurrencyRates(response.data, base);

  // 4) Cache for next requests
  ratesCache.set(cacheKey, transformed);

  return sendSuccess(res, 200, { ...transformed, fromCache: false });
});

/**
 * POST /api/currency/convert
 * Body: { amount, from, to }
 * Converts an amount using cached rates.
 */
export const convertAmount = catchAsync(async (req, res, next) => {
  const { amount, from, to } = req.body;

  if (!amount || !from || !to) {
    return next(new AppError('Please provide amount, from, and to currency codes.', 400));
  }

  // Get rates (try cache first)
  const cacheKey = `rates_USD`;
  let rateData = ratesCache.get(cacheKey);

  if (!rateData) {
    const apiKey = process.env.EXCHANGE_RATE_API_KEY;
    if (!apiKey || apiKey === 'your_exchange_rate_api_key') {
      rateData = { rates: { USD: 1, EUR: 0.93, GBP: 0.79, JPY: 149.5, THB: 35.2, SGD: 1.35, AUD: 1.55, CNY: 7.24, HKD: 7.83, KRW: 1330 } };
    } else {
      const url = `${process.env.EXCHANGE_RATE_API_URL}/${apiKey}/latest/USD`;
      const response = await axios.get(url, { timeout: 8000 });
      rateData = transformCurrencyRates(response.data, 'USD');
      ratesCache.set(cacheKey, rateData);
    }
  }

  const converted = convertCurrency(parseFloat(amount), from.toUpperCase(), to.toUpperCase(), rateData.rates);

  return sendSuccess(res, 200, {
    from: from.toUpperCase(),
    to: to.toUpperCase(),
    amount: parseFloat(amount),
    converted,
    rate: rateData.rates[to.toUpperCase()] / rateData.rates[from.toUpperCase()],
  });
});
