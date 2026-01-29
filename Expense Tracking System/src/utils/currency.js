/**
 * Currency formatting and conversion utilities
 */

// ISO 4217 Currency Codes with symbols
const CURRENCY_DATA = {
  USD: { symbol: '$', name: 'US Dollar', decimalDigits: 2 },
  EUR: { symbol: '€', name: 'Euro', decimalDigits: 2 },
  GBP: { symbol: '£', name: 'British Pound', decimalDigits: 2 },
  JPY: { symbol: '¥', name: 'Japanese Yen', decimalDigits: 0 },
  CAD: { symbol: 'CA$', name: 'Canadian Dollar', decimalDigits: 2 },
  AUD: { symbol: 'A$', name: 'Australian Dollar', decimalDigits: 2 },
  CHF: { symbol: 'CHF', name: 'Swiss Franc', decimalDigits: 2 },
  CNY: { symbol: '¥', name: 'Chinese Yuan', decimalDigits: 2 },
  INR: { symbol: '₹', name: 'Indian Rupee', decimalDigits: 2 },
  BRL: { symbol: 'R$', name: 'Brazilian Real', decimalDigits: 2 },
  RUB: { symbol: '₽', name: 'Russian Ruble', decimalDigits: 2 },
  MXN: { symbol: 'MX$', name: 'Mexican Peso', decimalDigits: 2 },
  SGD: { symbol: 'S$', name: 'Singapore Dollar', decimalDigits: 2 },
  HKD: { symbol: 'HK$', name: 'Hong Kong Dollar', decimalDigits: 2 },
  KRW: { symbol: '₩', name: 'South Korean Won', decimalDigits: 0 },
  TRY: { symbol: '₺', name: 'Turkish Lira', decimalDigits: 2 },
  ZAR: { symbol: 'R', name: 'South African Rand', decimalDigits: 2 }
};

class CurrencyUtils {
  /**
   * Format amount with currency symbol
   * @param {number} amount - Amount to format
   * @param {string} currencyCode - ISO currency code
   * @param {boolean} showSymbol - Whether to show currency symbol
   * @returns {string} Formatted currency string
   */
  static format(amount, currencyCode = 'USD', showSymbol = true) {
    const currency = CURRENCY_DATA[currencyCode.toUpperCase()] || CURRENCY_DATA.USD;
    
    // Format number with appropriate decimal places
    const formattedAmount = amount.toLocaleString('en-US', {
      minimumFractionDigits: currency.decimalDigits,
      maximumFractionDigits: currency.decimalDigits
    });
    
    return showSymbol ? `${currency.symbol}${formattedAmount}` : formattedAmount;
  }

  /**
   * Parse currency string to number
   * @param {string} currencyString - Currency string to parse
   * @returns {number} Parsed amount
   */
  static parse(currencyString) {
    if (!currencyString) return 0;
    
    // Remove currency symbols and thousand separators
    const cleaned = currencyString
      .replace(/[^\d.,-]/g, '') // Remove all non-numeric characters except .,-
      .replace(/,/g, '')        // Remove thousand separators
    
    return parseFloat(cleaned) || 0;
  }

  /**
   * Convert amount between currencies
   * @param {number} amount - Amount to convert
   * @param {string} fromCurrency - Source currency code
   * @param {string} toCurrency - Target currency code
   * @param {object} exchangeRates - Exchange rates object
   * @returns {number} Converted amount
   */
  static convert(amount, fromCurrency, toCurrency, exchangeRates = null) {
    if (fromCurrency === toCurrency) return amount;
    
    // Default exchange rates (for demo - in production, use real rates)
    const defaultRates = {
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
      JPY: 150.25,
      INR: 83.12,
      CAD: 1.36,
      AUD: 1.52
    };
    
    const rates = exchangeRates || defaultRates;
    
    if (!rates[fromCurrency] || !rates[toCurrency]) {
      throw new Error(`Unsupported currency: ${fromCurrency} or ${toCurrency}`);
    }
    
    // Convert to USD first, then to target currency
    const amountInUSD = amount / rates[fromCurrency];
    return amountInUSD * rates[toCurrency];
  }

  /**
   * Get all supported currencies
   * @returns {Array} List of currency objects
   */
  static getSupportedCurrencies() {
    return Object.entries(CURRENCY_DATA).map(([code, data]) => ({
      code,
      symbol: data.symbol,
      name: data.name,
      decimalDigits: data.decimalDigits
    }));
  }

  /**
   * Round amount to currency's decimal places
   * @param {number} amount - Amount to round
   * @param {string} currencyCode - Currency code
   * @returns {number} Rounded amount
   */
  static round(amount, currencyCode = 'USD') {
    const currency = CURRENCY_DATA[currencyCode.toUpperCase()] || CURRENCY_DATA.USD;
    const multiplier = Math.pow(10, currency.decimalDigits);
    return Math.round(amount * multiplier) / multiplier;
  }

  /**
   * Calculate percentage change between two amounts
   * @param {number} oldAmount - Original amount
   * @param {number} newAmount - New amount
   * @returns {number} Percentage change
   */
  static calculatePercentageChange(oldAmount, newAmount) {
    if (oldAmount === 0) return newAmount > 0 ? 100 : 0;
    return ((newAmount - oldAmount) / Math.abs(oldAmount)) * 100;
  }

  /**
   * Format percentage change
   * @param {number} percentage - Percentage value
   * @returns {string} Formatted percentage with sign
   */
  static formatPercentageChange(percentage) {
    const sign = percentage >= 0 ? '+' : '';
    return `${sign}${percentage.toFixed(1)}%`;
  }

  /**
   * Format budget status
   * @param {number} spent - Amount spent
   * @param {number} budget - Budget amount
   * @returns {object} Budget status object
   */
  static getBudgetStatus(spent, budget) {
    if (budget <= 0) return { status: 'no-budget', percentage: 0 };
    
    const percentage = (spent / budget) * 100;
    
    let status;
    if (percentage < 80) {
      status = 'good';
    } else if (percentage <= 100) {
      status = 'warning';
    } else {
      status = 'exceeded';
    }
    
    return {
      status,
      percentage: Math.min(percentage, 100),
      overspent: Math.max(0, spent - budget)
    };
  }
}

module.exports = CurrencyUtils;