using CurrencyApi.Models;
using CurrencyApi.Services;
using FluentAssertions;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Moq;
using Moq.Protected;
using System.Net;
using System.Text.Json;

namespace CurrencyApi.Tests.Services;

public class CurrencyServiceTests
{
    private readonly Mock<IMemoryCache> _mockCache;
    private readonly Mock<IConfiguration> _mockConfiguration;
    private readonly Mock<ILogger<CurrencyService>> _mockLogger;
    private readonly Mock<HttpMessageHandler> _mockHttpMessageHandler;
    private readonly HttpClient _httpClient;

    public CurrencyServiceTests()
    {
        _mockCache = new Mock<IMemoryCache>();
        _mockConfiguration = new Mock<IConfiguration>();
        _mockLogger = new Mock<ILogger<CurrencyService>>();
        _mockHttpMessageHandler = new Mock<HttpMessageHandler>();
        _httpClient = new HttpClient(_mockHttpMessageHandler.Object);
        
        _mockConfiguration.Setup(c => c["FixerApiKey"]).Returns("test_api_key");
    }

    [Fact]
    public async Task ConvertCurrencyAsync_ValidRequest_ReturnsConversionResponse()
    {
        // Arrange
        var request = new ConversionRequest
        {
            Amount = 100,
            FromCurrency = "USD",
            ToCurrency = "EUR"
        };

        var fixerResponse = new FixerLatestResponse
        {
            Success = true,
            Base = "USD",
            Rates = new Dictionary<string, decimal> { { "EUR", 0.85m } }
        };

        SetupHttpResponse(HttpStatusCode.OK, JsonSerializer.Serialize(fixerResponse));
        SetupCache(false);

        var service = new CurrencyService(_httpClient, _mockCache.Object, _mockConfiguration.Object, _mockLogger.Object);

        // Act
        var result = await service.ConvertCurrencyAsync(request);

        // Assert
        result.Should().NotBeNull();
        result.Amount.Should().Be(100);
        result.FromCurrency.Should().Be("USD");
        result.ToCurrency.Should().Be("EUR");
        result.ExchangeRate.Should().Be(0.85m);
        result.ConvertedAmount.Should().Be(85);
    }

    [Fact]
    public async Task ConvertCurrencyAsync_InvalidAmount_ThrowsArgumentException()
    {
        // Arrange
        var request = new ConversionRequest
        {
            Amount = -10,
            FromCurrency = "USD",
            ToCurrency = "EUR"
        };

        var service = new CurrencyService(_httpClient, _mockCache.Object, _mockConfiguration.Object, _mockLogger.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() => service.ConvertCurrencyAsync(request));
    }

    [Fact]
    public async Task ConvertCurrencyAsync_EmptyCurrency_ThrowsArgumentException()
    {
        // Arrange
        var request = new ConversionRequest
        {
            Amount = 100,
            FromCurrency = "",
            ToCurrency = "EUR"
        };

        var service = new CurrencyService(_httpClient, _mockCache.Object, _mockConfiguration.Object, _mockLogger.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() => service.ConvertCurrencyAsync(request));
    }

    [Fact]
    public async Task ConvertCurrencyAsync_UsesCachedRate_WhenAvailable()
    {
        // Arrange
        var request = new ConversionRequest
        {
            Amount = 100,
            FromCurrency = "USD",
            ToCurrency = "EUR"
        };

        SetupCache(true, 0.85m);

        var service = new CurrencyService(_httpClient, _mockCache.Object, _mockConfiguration.Object, _mockLogger.Object);

        // Act
        var result = await service.ConvertCurrencyAsync(request);

        // Assert
        result.ExchangeRate.Should().Be(0.85m);
        result.ConvertedAmount.Should().Be(85);
    }

    [Fact]
    public async Task GetAvailableCurrenciesAsync_ReturnsSymbols()
    {
        // Arrange
        var fixerResponse = new FixerSymbolsResponse
        {
            Success = true,
            Symbols = new Dictionary<string, string>
            {
                { "USD", "United States Dollar" },
                { "EUR", "Euro" }
            }
        };

        SetupHttpResponse(HttpStatusCode.OK, JsonSerializer.Serialize(fixerResponse));
        SetupCache(false);

        var service = new CurrencyService(_httpClient, _mockCache.Object, _mockConfiguration.Object, _mockLogger.Object);

        // Act
        var result = await service.GetAvailableCurrenciesAsync();

        // Assert
        result.Should().NotBeNull();
        result.Should().ContainKey("USD");
        result.Should().ContainKey("EUR");
        result["USD"].Should().Be("United States Dollar");
    }

    [Fact]
    public async Task GetHistoricalRatesAsync_InvalidDateRange_ThrowsArgumentException()
    {
        // Arrange
        var request = new HistoricalRatesRequest
        {
            BaseCurrency = "USD",
            TargetCurrency = "EUR",
            StartDate = DateTime.UtcNow.Date,
            EndDate = DateTime.UtcNow.Date.AddDays(-7)
        };

        var service = new CurrencyService(_httpClient, _mockCache.Object, _mockConfiguration.Object, _mockLogger.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() => service.GetHistoricalRatesAsync(request));
    }

    [Fact]
    public async Task GetHistoricalRatesAsync_FutureEndDate_ThrowsArgumentException()
    {
        // Arrange
        var request = new HistoricalRatesRequest
        {
            BaseCurrency = "USD",
            TargetCurrency = "EUR",
            StartDate = DateTime.UtcNow.Date,
            EndDate = DateTime.UtcNow.Date.AddDays(7)
        };

        var service = new CurrencyService(_httpClient, _mockCache.Object, _mockConfiguration.Object, _mockLogger.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() => service.GetHistoricalRatesAsync(request));
    }

    private void SetupHttpResponse(HttpStatusCode statusCode, string content)
    {
        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>()
            )
            .ReturnsAsync(new HttpResponseMessage
            {
                StatusCode = statusCode,
                Content = new StringContent(content)
            });
    }

    private void SetupCache(bool hasValue, decimal value = 0)
    {
        object? outValue = hasValue ? value : null;
        _mockCache
            .Setup(c => c.TryGetValue(It.IsAny<object>(), out outValue))
            .Returns(hasValue);

        _mockCache
            .Setup(c => c.CreateEntry(It.IsAny<object>()))
            .Returns(Mock.Of<ICacheEntry>());
    }
}
