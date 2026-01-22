using System.Text.Json;
using CurrencyApi.Models;
using Microsoft.Extensions.Caching.Memory;

namespace CurrencyApi.Services;

/// <summary>
/// Currency service implementation using Fixer.io API
/// Implementierung des Währungsdienstes mit Fixer.io API
/// </summary>
public class CurrencyService : ICurrencyService
{
    private readonly HttpClient _httpClient;
    private readonly IMemoryCache _cache;
    private readonly IConfiguration _configuration;
    private readonly ILogger<CurrencyService> _logger;
    private readonly string _apiKey;
    private const string BaseUrl = "http://data.fixer.io/api";
    
    // Cache configuration - could be extended to use Redis for distributed caching
    // Cache-Konfiguration - könnte auf Redis erweitert werden für verteiltes Caching
    private static readonly TimeSpan LatestRatesCacheDuration = TimeSpan.FromMinutes(30);
    private static readonly TimeSpan HistoricalRatesCacheDuration = TimeSpan.FromHours(24);
    private static readonly TimeSpan SymbolsCacheDuration = TimeSpan.FromDays(7);

    public CurrencyService(
        HttpClient httpClient,
        IMemoryCache cache,
        IConfiguration configuration,
        ILogger<CurrencyService> logger)
    {
        _httpClient = httpClient;
        _cache = cache;
        _configuration = configuration;
        _logger = logger;
        _apiKey = configuration["FixerApiKey"] ?? throw new InvalidOperationException("Fixer API key not configured");
    }

    public async Task<ConversionResponse> ConvertCurrencyAsync(ConversionRequest request)
    {
        // Validate input
        if (request.Amount <= 0)
            throw new ArgumentException("Amount must be greater than zero");
        
        if (string.IsNullOrWhiteSpace(request.FromCurrency) || string.IsNullOrWhiteSpace(request.ToCurrency))
            throw new ArgumentException("Currency codes are required");

        var cacheKey = $"rate_{request.FromCurrency}_{request.ToCurrency}";
        
        if (!_cache.TryGetValue(cacheKey, out decimal exchangeRate))
        {
            var rates = await GetLatestRatesAsync(request.FromCurrency);
            
            if (!rates.ContainsKey(request.ToCurrency))
                throw new ArgumentException($"Invalid target currency: {request.ToCurrency}");
            
            exchangeRate = rates[request.ToCurrency];
            
            // Cache with expiration
            // TODO: For production, consider using Redis for distributed caching across multiple instances
            _cache.Set(cacheKey, exchangeRate, LatestRatesCacheDuration);
            
            _logger.LogInformation("Exchange rate cached: {From} -> {To} = {Rate}", 
                request.FromCurrency, request.ToCurrency, exchangeRate);
        }
        else
        {
            _logger.LogDebug("Using cached exchange rate for {From} -> {To}", 
                request.FromCurrency, request.ToCurrency);
        }

        var convertedAmount = request.Amount * exchangeRate;

        return new ConversionResponse
        {
            Amount = request.Amount,
            FromCurrency = request.FromCurrency,
            ToCurrency = request.ToCurrency,
            ExchangeRate = exchangeRate,
            ConvertedAmount = Math.Round(convertedAmount, 2),
            Timestamp = DateTime.UtcNow
        };
    }

    public async Task<HistoricalRatesResponse> GetHistoricalRatesAsync(HistoricalRatesRequest request)
    {
        // Validate input
        if (string.IsNullOrWhiteSpace(request.BaseCurrency) || string.IsNullOrWhiteSpace(request.TargetCurrency))
            throw new ArgumentException("Currency codes are required");
        
        if (request.StartDate > request.EndDate)
            throw new ArgumentException("Start date must be before end date");
        
        if (request.EndDate > DateTime.UtcNow.Date)
            throw new ArgumentException("End date cannot be in the future");

        var cacheKey = $"historical_{request.BaseCurrency}_{request.TargetCurrency}_{request.StartDate:yyyy-MM-dd}_{request.EndDate:yyyy-MM-dd}";
        
        if (_cache.TryGetValue(cacheKey, out HistoricalRatesResponse? cachedResponse) && cachedResponse != null)
        {
            _logger.LogDebug("Using cached historical rates");
            return cachedResponse;
        }

        var rates = new Dictionary<string, decimal>();
        var currentDate = request.StartDate;

        // Fetch historical rates day by day
        // Note: Fixer.io free plan may have limitations on historical data access
        while (currentDate <= request.EndDate)
        {
            try
            {
                var dateString = currentDate.ToString("yyyy-MM-dd");
                var dayRates = await GetHistoricalRateForDateAsync(request.BaseCurrency, currentDate);
                
                if (dayRates.ContainsKey(request.TargetCurrency))
                {
                    rates[dateString] = dayRates[request.TargetCurrency];
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to get rates for date {Date}", currentDate);
            }
            
            currentDate = currentDate.AddDays(1);
        }

        var response = new HistoricalRatesResponse
        {
            BaseCurrency = request.BaseCurrency,
            TargetCurrency = request.TargetCurrency,
            Rates = rates
        };

        // Cache historical data for longer duration
        _cache.Set(cacheKey, response, HistoricalRatesCacheDuration);
        
        _logger.LogInformation("Historical rates fetched and cached: {Count} days", rates.Count);

        return response;
    }

    public async Task<Dictionary<string, string>> GetAvailableCurrenciesAsync()
    {
        const string cacheKey = "available_currencies";
        
        if (_cache.TryGetValue(cacheKey, out Dictionary<string, string>? currencies) && currencies != null)
        {
            return currencies;
        }

        var url = $"{BaseUrl}/symbols?access_key={_apiKey}";
        
        var response = await _httpClient.GetAsync(url);
        response.EnsureSuccessStatusCode();
        
        var content = await response.Content.ReadAsStringAsync();
        var symbolsResponse = JsonSerializer.Deserialize<FixerSymbolsResponse>(content, new JsonSerializerOptions 
        { 
            PropertyNameCaseInsensitive = true 
        });
        
        if (symbolsResponse?.Success != true || symbolsResponse.Symbols == null)
            throw new InvalidOperationException("Failed to fetch currency symbols");

        _cache.Set(cacheKey, symbolsResponse.Symbols, SymbolsCacheDuration);
        
        return symbolsResponse.Symbols;
    }

    private async Task<Dictionary<string, decimal>> GetLatestRatesAsync(string baseCurrency)
    {
        var url = $"{BaseUrl}/latest?access_key={_apiKey}&base={baseCurrency}";
        
        var response = await _httpClient.GetAsync(url);
        response.EnsureSuccessStatusCode();
        
        var content = await response.Content.ReadAsStringAsync();
        var latestResponse = JsonSerializer.Deserialize<FixerLatestResponse>(content, new JsonSerializerOptions 
        { 
            PropertyNameCaseInsensitive = true 
        });
        
        if (latestResponse?.Success != true || latestResponse.Rates == null)
            throw new InvalidOperationException("Failed to fetch latest exchange rates");
        
        return latestResponse.Rates;
    }

    private async Task<Dictionary<string, decimal>> GetHistoricalRateForDateAsync(string baseCurrency, DateTime date)
    {
        var dateString = date.ToString("yyyy-MM-dd");
        var url = $"{BaseUrl}/{dateString}?access_key={_apiKey}&base={baseCurrency}";
        
        var response = await _httpClient.GetAsync(url);
        response.EnsureSuccessStatusCode();
        
        var content = await response.Content.ReadAsStringAsync();
        var historicalResponse = JsonSerializer.Deserialize<FixerHistoricalResponse>(content, new JsonSerializerOptions 
        { 
            PropertyNameCaseInsensitive = true 
        });
        
        if (historicalResponse?.Success != true || historicalResponse.Rates == null)
            throw new InvalidOperationException($"Failed to fetch historical rates for {dateString}");
        
        return historicalResponse.Rates;
    }
}
