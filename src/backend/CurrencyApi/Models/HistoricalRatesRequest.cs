namespace CurrencyApi.Models;

/// <summary>
/// Historical exchange rates request model
/// </summary>
public class HistoricalRatesRequest
{
    /// <summary>
    /// Base currency code (ISO 4217)
    /// </summary>
    public string BaseCurrency { get; set; } = string.Empty;
    
    /// <summary>
    /// Target currency code (ISO 4217)
    /// </summary>
    public string TargetCurrency { get; set; } = string.Empty;
    
    /// <summary>
    /// Start date for historical data (format: yyyy-MM-dd)
    /// </summary>
    public DateTime StartDate { get; set; }
    
    /// <summary>
    /// End date for historical data (format: yyyy-MM-dd)
    /// </summary>
    public DateTime EndDate { get; set; }
}
