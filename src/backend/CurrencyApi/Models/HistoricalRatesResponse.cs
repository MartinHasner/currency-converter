namespace CurrencyApi.Models;

/// <summary>
/// Historical exchange rates response model
/// </summary>
public class HistoricalRatesResponse
{
    /// <summary>
    /// Base currency code
    /// </summary>
    public string BaseCurrency { get; set; } = string.Empty;
    
    /// <summary>
    /// Target currency code
    /// </summary>
    public string TargetCurrency { get; set; } = string.Empty;
    
    /// <summary>
    /// Historical rates with date as key
    /// </summary>
    public Dictionary<string, decimal> Rates { get; set; } = new();
}
