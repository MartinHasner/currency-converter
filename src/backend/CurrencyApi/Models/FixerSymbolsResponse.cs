namespace CurrencyApi.Models;

/// <summary>
/// Fixer.io API symbols response
/// </summary>
public class FixerSymbolsResponse
{
    public bool Success { get; set; }
    public Dictionary<string, string> Symbols { get; set; } = new();
}
