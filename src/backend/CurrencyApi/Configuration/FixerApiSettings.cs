namespace CurrencyApi.Configuration;

/// <summary>
/// Fixer.io API configuration settings
/// </summary>
public class FixerApiSettings
{
    public const string SectionName = "FixerApi";
    
    /// <summary>
    /// Fixer.io API key
    /// </summary>
    public string ApiKey { get; set; } = string.Empty;
    
    /// <summary>
    /// Base URL for Fixer.io API
    /// </summary>
    public string BaseUrl { get; set; } = "http://data.fixer.io/api";
}
