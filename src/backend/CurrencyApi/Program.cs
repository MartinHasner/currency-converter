using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using CurrencyApi.Configuration;
using CurrencyApi.Middleware;
using CurrencyApi.Models;
using CurrencyApi.Services;
using AspNetCoreRateLimit;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

// Configure Azure Key Vault (if enabled)
// Azure Key Vault konfigurieren (falls aktiviert)
var keyVaultSettings = builder.Configuration.GetSection(KeyVaultSettings.SectionName).Get<KeyVaultSettings>();
if (keyVaultSettings?.Enabled == true && !string.IsNullOrEmpty(keyVaultSettings.VaultUri))
{
    var secretClient = new SecretClient(new Uri(keyVaultSettings.VaultUri), new DefaultAzureCredential());
    
    // Load Fixer API key from Key Vault
    try
    {
        var apiKeySecret = await secretClient.GetSecretAsync("FixerApiKey");
        builder.Configuration["FixerApiKey"] = apiKeySecret.Value.Value;
    }
    catch (Exception ex)
    {
        builder.Services.AddSingleton<ILogger>(sp => sp.GetRequiredService<ILoggerFactory>().CreateLogger("Startup"))
            .BuildServiceProvider()
            .GetRequiredService<ILogger>()
            .LogWarning(ex, "Failed to load API key from Key Vault, using configuration value");
    }
}

// Add services to the container
builder.Services.AddMemoryCache();
builder.Services.AddHttpClient<ICurrencyService, CurrencyService>();
builder.Services.AddScoped<ICurrencyService, CurrencyService>();

// Configure rate limiting
// Rate Limiting konfigurieren
builder.Services.AddMemoryCache();
builder.Services.Configure<IpRateLimitOptions>(options =>
{
    options.EnableEndpointRateLimiting = true;
    options.StackBlockedRequests = false;
    options.HttpStatusCode = 429;
    options.RealIpHeader = "X-Real-IP";
    options.GeneralRules = new List<RateLimitRule>
    {
        new RateLimitRule
        {
            Endpoint = "*",
            Period = "1m",
            Limit = 60
        },
        new RateLimitRule
        {
            Endpoint = "*",
            Period = "1h",
            Limit = 1000
        }
    };
});
builder.Services.AddSingleton<IIpPolicyStore, MemoryCacheIpPolicyStore>();
builder.Services.AddSingleton<IRateLimitCounterStore, MemoryCacheRateLimitCounterStore>();
builder.Services.AddSingleton<IRateLimitConfiguration, RateLimitConfiguration>();
builder.Services.AddSingleton<IProcessingStrategy, AsyncKeyLockProcessingStrategy>();

// Add Application Insights
if (!string.IsNullOrEmpty(builder.Configuration["APPLICATIONINSIGHTS_CONNECTION_STRING"]))
{
    builder.Services.AddApplicationInsightsTelemetry();
}

// Add CORS
var allowedOrigins = builder.Configuration["CORS_ORIGINS"]?.Split(',') ?? new[] { "http://localhost:5173" };
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

// Add health checks
builder.Services.AddHealthChecks();

// Add Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Currency Converter API",
        Version = "v1",
        Description = "Production-ready currency conversion API with Fixer.io integration",
        Contact = new OpenApiContact
        {
            Name = "Martin Hasner",
            Email = "your.email@example.com"
        }
    });
});

var app = builder.Build();

// Configure middleware pipeline
app.UseMiddleware<ErrorHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "Currency Converter API v1");
        options.RoutePrefix = "swagger";
    });
}

app.UseCors("AllowFrontend");
app.UseIpRateLimiting();

// Map health check endpoint
app.MapHealthChecks("/health");

// Currency conversion endpoint
app.MapPost("/api/convert", async (ConversionRequest request, ICurrencyService service) =>
{
    try
    {
        var result = await service.ConvertCurrencyAsync(request);
        return Results.Ok(result);
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(new ErrorResponse 
        { 
            Message = ex.Message, 
            StatusCode = 400 
        });
    }
})
.WithName("ConvertCurrency")
.WithSummary("Convert currency")
.WithDescription("Converts an amount from one currency to another using latest exchange rates");

// Historical rates endpoint
app.MapPost("/api/historical", async (HistoricalRatesRequest request, ICurrencyService service) =>
{
    try
    {
        var result = await service.GetHistoricalRatesAsync(request);
        return Results.Ok(result);
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(new ErrorResponse 
        { 
            Message = ex.Message, 
            StatusCode = 400 
        });
    }
})
.WithName("GetHistoricalRates")
.WithSummary("Get historical exchange rates")
.WithDescription("Retrieves historical exchange rates for a currency pair over a date range");

// Available currencies endpoint
app.MapGet("/api/currencies", async (ICurrencyService service) =>
{
    var currencies = await service.GetAvailableCurrenciesAsync();
    return Results.Ok(currencies);
})
.WithName("GetCurrencies")
.WithSummary("Get available currencies")
.WithDescription("Returns a list of all available currency codes and names");

app.Run();
