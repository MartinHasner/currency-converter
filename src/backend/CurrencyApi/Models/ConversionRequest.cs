namespace CurrencyApi.Models;

/// <summary>
/// Currency conversion request model
/// </summary>
public class ConversionRequest
{
    /// <summary>
    /// Amount to convert
    /// </summary>
    public decimal Amount { get; set; }
    
    /// <summary>
    /// Source currency code (ISO 4217)
    /// </summary>
    public string FromCurrency { get; set; } = string.Empty;
    
    /// <summary>
    /// Target currency code (ISO 4217)
    /// </summary>
    public string ToCurrency { get; set; } = string.Empty;
}
