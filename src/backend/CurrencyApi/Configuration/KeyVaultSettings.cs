namespace CurrencyApi.Configuration;

/// <summary>
/// Azure Key Vault configuration settings
/// </summary>
public class KeyVaultSettings
{
    public const string SectionName = "KeyVault";
    
    /// <summary>
    /// Azure Key Vault URI
    /// </summary>
    public string VaultUri { get; set; } = string.Empty;
    
    /// <summary>
    /// Whether to use Key Vault (false for local development)
    /// </summary>
    public bool Enabled { get; set; }
}
