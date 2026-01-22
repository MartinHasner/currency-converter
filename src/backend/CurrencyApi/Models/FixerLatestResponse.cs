namespace CurrencyApi.Models;

/// <summary>
/// Fixer.io API latest rates response
/// </summary>
public class FixerLatestResponse
{
    public bool Success { get; set; }
    public long Timestamp { get; set; }
    public string Base { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public Dictionary<string, decimal> Rates { get; set; } = new();
}
