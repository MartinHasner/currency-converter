using CurrencyApi.Models;

namespace CurrencyApi.Services;

/// <summary>
/// Interface for currency exchange service
/// </summary>
public interface ICurrencyService
{
    /// <summary>
    /// Convert amount from one currency to another
    /// </summary>
    Task<ConversionResponse> ConvertCurrencyAsync(ConversionRequest request);
    
    /// <summary>
    /// Get historical exchange rates for a currency pair
    /// </summary>
    Task<HistoricalRatesResponse> GetHistoricalRatesAsync(HistoricalRatesRequest request);
    
    /// <summary>
    /// Get list of available currencies
    /// </summary>
    Task<Dictionary<string, string>> GetAvailableCurrenciesAsync();
}
