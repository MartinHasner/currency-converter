namespace CurrencyApi.Models;

/// <summary>
/// Fixer.io API historical rates response
/// </summary>
public class FixerHistoricalResponse
{
    public bool Success { get; set; }
    public bool Historical { get; set; }
    public string Date { get; set; } = string.Empty;
    public long Timestamp { get; set; }
    public string Base { get; set; } = string.Empty;
    public Dictionary<string, decimal> Rates { get; set; } = new();
}
