namespace CurrencyApi.Models;

/// <summary>
/// Currency conversion response model
/// </summary>
public class ConversionResponse
{
    /// <summary>
    /// Original amount
    /// </summary>
    public decimal Amount { get; set; }
    
    /// <summary>
    /// Source currency code
    /// </summary>
    public string FromCurrency { get; set; } = string.Empty;
    
    /// <summary>
    /// Target currency code
    /// </summary>
    public string ToCurrency { get; set; } = string.Empty;
    
    /// <summary>
    /// Exchange rate used for conversion
    /// </summary>
    public decimal ExchangeRate { get; set; }
    
    /// <summary>
    /// Converted amount
    /// </summary>
    public decimal ConvertedAmount { get; set; }
    
    /// <summary>
    /// Timestamp of the conversion
    /// </summary>
    public DateTime Timestamp { get; set; }
}
