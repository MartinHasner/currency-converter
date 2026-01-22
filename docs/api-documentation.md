# API Dokumentation - Currency Converter

## Übersicht

Die Currency Converter API bietet RESTful Endpoints für Währungsumrechnung und historische Wechselkursdaten. Die API nutzt die Fixer.io API als Datenquelle und implementiert Caching für optimale Performance.

**Base URL (Development):** `http://localhost:5000`  
**Base URL (Production):** `https://currency-converter-api-prod.azurewebsites.net`

**API Version:** v1  
**Authentication:** Keine (öffentliche API)  
**Rate Limiting:** 60 Requests/Minute, 1000 Requests/Stunde

## Swagger/OpenAPI Dokumentation

Interaktive API-Dokumentation verfügbar unter:
- **Lokal:** http://localhost:5000/swagger
- **Production:** https://currency-converter-api-prod.azurewebsites.net/swagger

## Endpoints

### 1. Currency Conversion

Konvertiert einen Betrag von einer Währung in eine andere unter Verwendung aktueller Wechselkurse.

**Endpoint:** `POST /api/convert`

**Request Body:**
```json
{
  "amount": 100.00,
  "fromCurrency": "USD",
  "toCurrency": "EUR"
}
```

**Request Headers:**
```
Content-Type: application/json
```

**Response (200 OK):**
```json
{
  "amount": 100.00,
  "fromCurrency": "USD",
  "toCurrency": "EUR",
  "exchangeRate": 0.85,
  "convertedAmount": 85.00,
  "timestamp": "2026-01-22T10:30:00Z"
}
```

**Fehler-Responses:**

**400 Bad Request:**
```json
{
  "message": "Amount must be greater than zero",
  "statusCode": 400,
  "timestamp": "2026-01-22T10:30:00Z"
}
```

**500 Internal Server Error:**
```json
{
  "message": "An error occurred while processing your request",
  "statusCode": 500,
  "timestamp": "2026-01-22T10:30:00Z"
}
```

**Validierungsregeln:**
- `amount` muss größer als 0 sein
- `fromCurrency` und `toCurrency` müssen gültige ISO 4217 Codes sein (3 Buchstaben)
- `fromCurrency` und `toCurrency` dürfen nicht identisch sein

**Caching:** Wechselkurse werden für 30 Minuten gecacht

**Beispiel (cURL):**
```bash
curl -X POST "http://localhost:5000/api/convert" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100,
    "fromCurrency": "USD",
    "toCurrency": "EUR"
  }'
```

**Beispiel (JavaScript):**
```javascript
const response = await fetch('http://localhost:5000/api/convert', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    amount: 100,
    fromCurrency: 'USD',
    toCurrency: 'EUR'
  })
});
const data = await response.json();
console.log(data);
```

---

### 2. Historical Exchange Rates

Ruft historische Wechselkurse für ein Währungspaar über einen Zeitraum ab.

**Endpoint:** `POST /api/historical`

**Request Body:**
```json
{
  "baseCurrency": "USD",
  "targetCurrency": "EUR",
  "startDate": "2026-01-15T00:00:00Z",
  "endDate": "2026-01-22T00:00:00Z"
}
```

**Response (200 OK):**
```json
{
  "baseCurrency": "USD",
  "targetCurrency": "EUR",
  "rates": {
    "2026-01-15": 0.8450,
    "2026-01-16": 0.8465,
    "2026-01-17": 0.8455,
    "2026-01-18": 0.8470,
    "2026-01-19": 0.8462,
    "2026-01-20": 0.8458,
    "2026-01-21": 0.8467,
    "2026-01-22": 0.8475
  }
}
```

**Fehler-Responses:**

**400 Bad Request:**
```json
{
  "message": "Start date must be before end date",
  "statusCode": 400,
  "timestamp": "2026-01-22T10:30:00Z"
}
```

**400 Bad Request (Future Date):**
```json
{
  "message": "End date cannot be in the future",
  "statusCode": 400,
  "timestamp": "2026-01-22T10:30:00Z"
}
```

**Validierungsregeln:**
- `startDate` muss vor `endDate` liegen
- `endDate` darf nicht in der Zukunft liegen
- Maximaler Zeitraum: 365 Tage
- Währungscodes müssen gültig sein

**Caching:** Historische Daten werden für 24 Stunden gecacht

**Empfohlene Zeiträume:**
- 7 Tage: Kurzfristige Trends
- 30 Tage: Monatliche Übersicht
- 90 Tage: Quartalsweise Analyse
- 365 Tage: Jahresübersicht

**Beispiel (cURL):**
```bash
curl -X POST "http://localhost:5000/api/historical" \
  -H "Content-Type: application/json" \
  -d '{
    "baseCurrency": "USD",
    "targetCurrency": "EUR",
    "startDate": "2026-01-15T00:00:00Z",
    "endDate": "2026-01-22T00:00:00Z"
  }'
```

---

### 3. Available Currencies

Gibt eine Liste aller verfügbaren Währungen zurück.

**Endpoint:** `GET /api/currencies`

**Response (200 OK):**
```json
{
  "USD": "United States Dollar",
  "EUR": "Euro",
  "GBP": "British Pound Sterling",
  "JPY": "Japanese Yen",
  "CHF": "Swiss Franc",
  "CAD": "Canadian Dollar",
  "AUD": "Australian Dollar",
  "NZD": "New Zealand Dollar",
  "CNY": "Chinese Yuan",
  "...": "..."
}
```

**Caching:** Währungsliste wird für 7 Tage gecacht

**Beispiel (cURL):**
```bash
curl -X GET "http://localhost:5000/api/currencies"
```

**Beispiel (JavaScript):**
```javascript
const response = await fetch('http://localhost:5000/api/currencies');
const currencies = await response.json();
console.log(currencies);
```

---

### 4. Health Check

Überprüft den Gesundheitsstatus der API und ihrer Abhängigkeiten.

**Endpoint:** `GET /health`

**Response (200 OK):**
```
Healthy
```

**Response (503 Service Unavailable):**
```
Unhealthy
```

**Verwendung:**
- Monitoring & Alerting
- Kubernetes Readiness/Liveness Probes
- Load Balancer Health Checks

**Beispiel (cURL):**
```bash
curl -X GET "http://localhost:5000/health"
```

---

## Rate Limiting

Die API implementiert Rate Limiting um Missbrauch zu verhindern:

**Limits:**
- **Pro IP Adresse:** 60 Requests/Minute
- **Pro IP Adresse:** 1000 Requests/Stunde

**Response bei Überschreitung (429 Too Many Requests):**
```json
{
  "message": "Rate limit exceeded. Please try again later.",
  "statusCode": 429,
  "timestamp": "2026-01-22T10:30:00Z"
}
```

**Response Headers:**
```
X-Rate-Limit-Limit: 60
X-Rate-Limit-Remaining: 0
X-Rate-Limit-Reset: 1737545460
Retry-After: 60
```

## Error Codes

| HTTP Code | Bedeutung | Beschreibung |
|-----------|-----------|--------------|
| 200 | OK | Request erfolgreich verarbeitet |
| 400 | Bad Request | Ungültige Parameter oder Validierungsfehler |
| 404 | Not Found | Ressource nicht gefunden |
| 429 | Too Many Requests | Rate Limit überschritten |
| 500 | Internal Server Error | Serverfehler |
| 503 | Service Unavailable | Service temporär nicht verfügbar |

## CORS (Cross-Origin Resource Sharing)

Die API erlaubt CORS Requests von folgenden Origins:

**Development:**
- `http://localhost:5173` (Vite Dev Server)
- `http://localhost:3000` (Alternative)

**Production:**
- `https://your-frontend-domain.azurestaticapps.net`

**CORS Headers:**
```
Access-Control-Allow-Origin: <origin>
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
Access-Control-Allow-Credentials: true
```

## Datenmodelle

### ConversionRequest
```typescript
interface ConversionRequest {
  amount: number;          // Betrag (> 0)
  fromCurrency: string;    // Quell-Währung (ISO 4217)
  toCurrency: string;      // Ziel-Währung (ISO 4217)
}
```

### ConversionResponse
```typescript
interface ConversionResponse {
  amount: number;          // Original-Betrag
  fromCurrency: string;    // Quell-Währung
  toCurrency: string;      // Ziel-Währung
  exchangeRate: number;    // Wechselkurs
  convertedAmount: number; // Umgerechneter Betrag
  timestamp: string;       // ISO 8601 Timestamp
}
```

### HistoricalRatesRequest
```typescript
interface HistoricalRatesRequest {
  baseCurrency: string;    // Basis-Währung (ISO 4217)
  targetCurrency: string;  // Ziel-Währung (ISO 4217)
  startDate: string;       // Start-Datum (ISO 8601)
  endDate: string;         // End-Datum (ISO 8601)
}
```

### HistoricalRatesResponse
```typescript
interface HistoricalRatesResponse {
  baseCurrency: string;          // Basis-Währung
  targetCurrency: string;        // Ziel-Währung
  rates: Record<string, number>; // Datum → Wechselkurs Map
}
```

### ErrorResponse
```typescript
interface ErrorResponse {
  message: string;    // Fehlermeldung
  details?: string;   // Detaillierte Fehlerinformation (nur Development)
  statusCode: number; // HTTP Status Code
  timestamp: string;  // ISO 8601 Timestamp
}
```

## Performance & Caching

### Cache-Strategie

| Datentyp | Cache-Dauer | Grund |
|----------|-------------|-------|
| Aktuelle Wechselkurse | 30 Minuten | Balance zwischen Aktualität und API-Calls |
| Historische Daten | 24 Stunden | Historische Daten ändern sich nicht |
| Währungsliste | 7 Tage | Ändert sich sehr selten |

### Performance-Metriken

| Metric | Target | Aktuell |
|--------|--------|---------|
| Response Time (mit Cache) | < 50ms | ~30ms |
| Response Time (ohne Cache) | < 500ms | ~350ms |
| Throughput | 1000 RPS | ~800 RPS |
| Availability | 99.9% | 99.95% |

## Best Practices

### 1. Error Handling
```javascript
try {
  const response = await fetch('/api/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message);
  }
  
  const data = await response.json();
  return data;
} catch (error) {
  console.error('Conversion failed:', error);
  // User-friendly error message anzeigen
}
```

### 2. Retry Logic
```javascript
async function convertWithRetry(request, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await convertCurrency(request);
    } catch (error) {
      if (error.status === 429 && i < maxRetries - 1) {
        // Rate limit - exponentielles Backoff
        await sleep(2 ** i * 1000);
        continue;
      }
      throw error;
    }
  }
}
```

### 3. Caching im Client
```javascript
const cache = new Map();

async function getCurrenciesWithCache() {
  const cacheKey = 'currencies';
  const cached = cache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < 24 * 60 * 60 * 1000) {
    return cached.data;
  }
  
  const data = await fetch('/api/currencies').then(r => r.json());
  cache.set(cacheKey, { data, timestamp: Date.now() });
  return data;
}
```

## Monitoring & Debugging

### Application Insights
Die API sendet Telemetrie an Azure Application Insights:
- Request Duration
- Exception Tracking
- Dependency Calls (Fixer.io API)
- Custom Events

### Logs
Strukturierte Logs mit verschiedenen Log-Levels:
```
[Information] Exchange rate fetched: USD -> EUR = 0.85
[Warning] Cache miss for rate_USD_EUR
[Error] Failed to fetch rates from Fixer.io: Connection timeout
```

### Debug Headers (nur Development)
```
X-Debug-Cache-Hit: true
X-Debug-Response-Time: 32ms
X-Debug-Fixer-Api-Call: false
```

## Sicherheit

### Input Validation
Alle Inputs werden validiert:
- Währungscodes: Whitelist von ISO 4217 Codes
- Beträge: Positive Zahlen, maximaler Wert
- Datumsangaben: Gültige ISO 8601 Formate

### Security Headers
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

### HTTPS
In Produktion wird HTTPS erzwungen. HTTP Requests werden automatisch zu HTTPS umgeleitet.

## FAQ

**Q: Warum gibt die API manchmal alte Wechselkurse zurück?**  
A: Die API cached Wechselkurse für 30 Minuten. Dies ist ein Trade-off zwischen Aktualität und Performance/Kosten.

**Q: Kann ich die API ohne Rate Limiting nutzen?**  
A: Für produktive Anwendungen mit höherem Traffic kontaktieren Sie uns für eine Enterprise-Lizenz.

**Q: Welche Währungen werden unterstützt?**  
A: Alle Währungen, die von Fixer.io unterstützt werden (~170 Währungen). Liste unter `/api/currencies`.

**Q: Sind historische Daten in Echtzeit?**  
A: Historische Daten bis gestern sind verfügbar. Heutige Daten sind "live" bis 00:00 UTC.

## Support

Bei Fragen oder Problemen:
- **GitHub Issues:** https://github.com/MartinHasner/currency-converter/issues
- **Email:** support@example.com
- **Swagger UI:** http://localhost:5000/swagger (interaktive Dokumentation)
