const currencyModel = require("../models/currencyModel");
const axios = require('axios');

// Get exchange rates from external API
const getExchangeRates = async (req, res) => {
  try {
    const { baseCurrency = 'USD' } = req.body;
    
    // Check if we have recent rates in database (less than 1 hour old)
    const existingRates = await currencyModel.findOne({
      baseCurrency,
      lastUpdated: { $gte: new Date(Date.now() - 60 * 60 * 1000) } // 1 hour
    });

    if (existingRates) {
      return res.status(200).json({
        success: true,
        data: existingRates,
        cached: true
      });
    }

    // Fetch from external API (using a free API like exchangerate-api.com)
    const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
    
    if (response.data && response.data.rates) {
      // Save to database
      const currencyData = new currencyModel({
        baseCurrency,
        rates: response.data.rates,
        lastUpdated: new Date(),
        source: 'exchangerate-api'
      });

      await currencyData.save();

      res.status(200).json({
        success: true,
        data: currencyData,
        cached: false
      });
    } else {
      throw new Error('Invalid response from exchange rate API');
    }
  } catch (error) {
    console.error('Get Exchange Rates Error:', error);
    
    // Fallback to database rates even if old
    try {
      const fallbackRates = await currencyModel.findOne({ baseCurrency }).sort({ lastUpdated: -1 });
      if (fallbackRates) {
        return res.status(200).json({
          success: true,
          data: fallbackRates,
          cached: true,
          warning: 'Using cached rates - may be outdated'
        });
      }
    } catch (fallbackError) {
      console.error('Fallback rates error:', fallbackError);
    }

    res.status(500).json({
      success: false,
      error: 'Failed to fetch exchange rates',
      message: 'Please try again later'
    });
  }
};

// Convert currency
const convertCurrency = async (req, res) => {
  try {
    const { amount, fromCurrency, toCurrency } = req.body;
    
    if (!amount || !fromCurrency || !toCurrency) {
      return res.status(400).json({
        success: false,
        message: 'Amount, fromCurrency, and toCurrency are required'
      });
    }

    // Get exchange rates directly from database or API
    let rates;
    try {
      // Check if we have recent rates in database
      const existingRates = await currencyModel.findOne({
        baseCurrency: fromCurrency,
        lastUpdated: { $gte: new Date(Date.now() - 60 * 60 * 1000) } // 1 hour
      });

      if (existingRates) {
        rates = existingRates.rates;
      } else {
        // Fetch from external API
        const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`);
        
        if (response.data && response.data.rates) {
          rates = response.data.rates;
          
          // Save to database
          const currencyData = new currencyModel({
            baseCurrency: fromCurrency,
            rates: response.data.rates,
            lastUpdated: new Date(),
            source: 'exchangerate-api'
          });
          await currencyData.save();
        } else {
          // Fallback to old rates
          const fallbackRates = await currencyModel.findOne({ baseCurrency: fromCurrency }).sort({ lastUpdated: -1 });
          if (fallbackRates) {
            rates = fallbackRates.rates;
          } else {
            return res.status(500).json({
              success: false,
              message: 'Failed to get exchange rates'
            });
          }
        }
      }
    } catch (error) {
      console.error('Get Exchange Rates Error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to get exchange rates'
      });
    }
    const rate = rates[toCurrency];

    if (!rate) {
      return res.status(400).json({
        success: false,
        message: `Exchange rate not available for ${toCurrency}`
      });
    }

    const convertedAmount = amount * rate;

    res.status(200).json({
      success: true,
      data: {
        originalAmount: amount,
        fromCurrency,
        toCurrency,
        rate,
        convertedAmount: Math.round(convertedAmount * 100) / 100,
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    console.error('Convert Currency Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get supported currencies
const getSupportedCurrencies = async (req, res) => {
  try {
    const currencies = [
      { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
      { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺' },
      { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flag: '🇨🇦' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺' },
      { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', flag: '🇨🇭' },
      { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: '🇨🇳' },
      { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: '🇸🇬' }
    ];

    res.status(200).json({
      success: true,
      data: currencies
    });
  } catch (error) {
    console.error('Get Supported Currencies Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getExchangeRates,
  convertCurrency,
  getSupportedCurrencies
};
