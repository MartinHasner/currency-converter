# Systemarchitektur - Currency Converter

## Überblick

Der Currency Converter ist eine moderne, cloud-native Webanwendung mit einer klaren Trennung zwischen Frontend und Backend. Die Architektur folgt Best Practices für Skalierbarkeit, Wartbarkeit und Sicherheit.

## Architektur-Diagramm

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  React Frontend (TypeScript + Vite + Material-UI)   │  │
│  │  - Currency Converter Component                      │  │
│  │  - Historical Chart (Recharts)                       │  │
│  │  - Favorites System (LocalStorage)                   │  │
│  │  - Dark Mode Toggle                                  │  │
│  └──────────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────────┘
                            │ HTTPS/REST API
                            ▼
┌─────────────────────────────────────────────────────────────┐
│           Azure Static Web Apps (Frontend)                  │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│         Azure App Service (.NET 8 Web API)                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Minimal APIs                                        │  │
│  │  - /api/convert (POST)                               │  │
│  │  - /api/historical (POST)                            │  │
│  │  - /api/currencies (GET)                             │  │
│  │  - /health (GET)                                     │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Middleware Pipeline                                 │  │
│  │  - Error Handling Middleware                         │  │
│  │  - Rate Limiting Middleware                          │  │
│  │  - CORS Middleware                                   │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Services                                            │  │
│  │  - CurrencyService (Business Logic)                  │  │
│  │  - IMemoryCache (In-Memory Caching)                 │  │
│  └──────────────────────────────────────────────────────┘  │
└───────────────┬────────────────────┬────────────────────────┘
                │                    │
                ▼                    ▼
┌──────────────────────┐  ┌──────────────────────────┐
│  Azure Key Vault     │  │  Application Insights    │
│  - API Keys          │  │  - Telemetry             │
│  - Secrets           │  │  - Logs                  │
└──────────────────────┘  │  - Performance Metrics   │
                          └──────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────────┐
│                    Fixer.io API                              │
│  - Latest Exchange Rates                                     │
│  - Historical Exchange Rates                                 │
│  - Currency Symbols                                          │
└─────────────────────────────────────────────────────────────┘
```

## Komponenten-Beschreibung

### 1. Frontend (React + TypeScript)

**Technologien:**
- React 18 mit TypeScript (Strict Mode)
- Vite 5 (Build Tool)
- Material-UI v5 (UI Components)
- Recharts (Chart Library)
- Axios (HTTP Client)

**Hauptkomponenten:**
- `CurrencyConverter`: Hauptformular für Währungsumrechnung
- `HistoricalChart`: Visualisierung historischer Wechselkurse
- `Favorites`: Verwaltung bevorzugter Währungspaare
- `DarkModeToggle`: Theme-Umschalter

**Features:**
- Responsive Design (Mobile-First)
- Offline-First für Favorites (LocalStorage)
- Dark Mode mit Persistierung
- Accessibility (WCAG 2.1 AA)
- be-terna Corporate Branding

### 2. Backend (.NET 8 Web API)

**Technologien:**
- .NET 8 (LTS)
- C# 12
- Minimal APIs Pattern
- Entity Framework Core (optional für zukünftige Datenbankintegration)

**Architektur-Pattern:**
- Clean Architecture
- Dependency Injection
- Repository Pattern (vorbereitet)
- SOLID Principles

**Services:**
- `ICurrencyService`: Interface für Währungsdienste
- `CurrencyService`: Implementierung mit Fixer.io Integration
- `IMemoryCache`: Caching-Service (Redis-ready)

**Middleware:**
- `ErrorHandlingMiddleware`: Globale Fehlerbehandlung
- `IpRateLimiting`: Rate Limiting (AspNetCoreRateLimit)
- CORS: Cross-Origin Resource Sharing

### 3. Azure Cloud Services

#### Azure App Service
- Hosting der .NET 8 API
- Linux Container
- Auto-Scaling (bei Bedarf)
- Managed Identity für Key Vault Zugriff

#### Azure Static Web Apps
- Hosting des React Frontends
- CDN Integration
- Custom Domains
- HTTPS Enforced

#### Azure Key Vault
- Sichere Speicherung von API Keys
- Managed Identity Authentifizierung
- Automatische Secret Rotation (optional)

#### Application Insights
- Performance Monitoring
- Error Tracking
- Custom Events
- Dependency Tracking
- Log Analytics

## Datenfluss

### Währungsumrechnung
1. Benutzer gibt Betrag und Währungen ein
2. Frontend sendet POST Request an `/api/convert`
3. Backend prüft Cache für Wechselkurs
4. Bei Cache-Miss: API-Aufruf zu Fixer.io
5. Wechselkurs wird für 30 Minuten gecacht
6. Berechnung und Rückgabe des Ergebnisses
7. Frontend zeigt Ergebnis an

### Historische Daten
1. Benutzer wählt Zeitraum (7d, 30d, 90d, 1y)
2. Frontend sendet POST Request an `/api/historical`
3. Backend prüft Cache für historische Daten
4. Bei Cache-Miss: Mehrere API-Aufrufe zu Fixer.io (ein Aufruf pro Tag)
5. Daten werden für 24 Stunden gecacht
6. Backend aggregiert und gibt Daten zurück
7. Frontend visualisiert mit Recharts

## Sicherheitskonzepte

### Authentication & Authorization
- Aktuell: Keine Authentifizierung (öffentliche API)
- Zukünftig: Azure AD B2C oder Identity Server

### API Security
- Rate Limiting: 60 Requests/Minute, 1000 Requests/Stunde
- CORS: Nur erlaubte Origins
- HTTPS: Erzwungen in Produktion
- Input Validation: Alle Endpoints
- Error Handling: Keine sensitive Information in Fehlermeldungen

### Secrets Management
- Azure Key Vault für alle Secrets
- Managed Identity (keine Credentials im Code)
- Rotation-Strategy für API Keys

## Caching-Strategie

### In-Memory Cache (Aktuell)
- Latest Rates: 30 Minuten TTL
- Historical Rates: 24 Stunden TTL
- Currency Symbols: 7 Tage TTL

### Redis Cache (Zukünftig)
```csharp
// TODO: Für Produktions-Skalierung zu Redis migrieren
// services.AddStackExchangeRedisCache(options =>
// {
//     options.Configuration = configuration["Redis:ConnectionString"];
//     options.InstanceName = "CurrencyConverter_";
// });
```

## Monitoring & Logging

### Application Insights
- Request Tracking
- Dependency Tracking (Fixer.io API)
- Exception Tracking
- Custom Events
- Performance Metrics

### Health Checks
- `/health` Endpoint
- Dependency Health Checks (Fixer.io API)
- Readiness & Liveness Probes

### Structured Logging
```csharp
_logger.LogInformation("Exchange rate fetched: {From} -> {To} = {Rate}", 
    fromCurrency, toCurrency, rate);
```

## Skalierbarkeit

### Horizontal Scaling
- Stateless API Design
- Redis für Distributed Caching (vorbereitet)
- Azure App Service Auto-Scaling

### Performance Optimierung
- Response Caching
- CDN für Frontend
- Lazy Loading (React)
- Code Splitting (Vite)
- Gzip Compression

## Technology Decisions (ADRs)

### ADR-001: Minimal APIs statt Controller
**Entscheidung**: Nutzung von .NET Minimal APIs  
**Grund**: Weniger Boilerplate, bessere Performance, moderne Syntax  
**Alternativen**: MVC Controllers  
**Konsequenzen**: Einfacherer Code, aber weniger Struktur für sehr große APIs

### ADR-002: Material-UI statt andere UI Frameworks
**Entscheidung**: Material-UI v5  
**Grund**: Große Community, gute Dokumentation, Accessibility out-of-the-box  
**Alternativen**: Ant Design, Chakra UI  
**Konsequenzen**: Größere Bundle Size, aber bessere DX

### ADR-003: Vite statt Create React App
**Entscheidung**: Vite als Build Tool  
**Grund**: Deutlich schnellere Builds, moderne Toolchain, HMR  
**Alternativen**: Create React App, Next.js  
**Konsequenzen**: Beste Developer Experience, aber neuere Technologie

### ADR-004: Azure statt andere Cloud-Provider
**Entscheidung**: Microsoft Azure  
**Grund**: Beste .NET Integration, gute Pricing, be-terna nutzt Microsoft-Stack  
**Alternativen**: AWS, Google Cloud  
**Konsequenzen**: Vendor Lock-in, aber beste Integration

## Deployment-Strategie

### CI/CD Pipeline
1. Git Push → GitHub
2. GitHub Actions Workflow startet
3. Build & Test
4. Docker Image erstellen
5. Push zu Azure Container Registry (optional)
6. Deploy zu Azure App Service / Static Web Apps
7. Health Check
8. Monitoring aktiviert

### Environments
- **Development**: Lokale Docker-Umgebung
- **Staging**: Azure mit Test-Daten
- **Production**: Azure mit Live-Daten

## Zukünftige Erweiterungen

1. **Authentifizierung**: Azure AD B2C Integration
2. **Datenbankintegration**: PostgreSQL für Conversion History
3. **Redis Cache**: Distributed Caching für Multi-Instance Setup
4. **Websockets**: Real-Time Updates für Wechselkurse
5. **PWA**: Progressive Web App für Offline-Funktionalität
6. **Mobile App**: React Native für iOS/Android
7. **API Gateway**: Azure API Management für erweiterte Features
8. **Microservices**: Aufspaltung in mehrere Services bei Bedarf

## Leistungsmetriken

### Backend API
- Response Time: < 200ms (mit Cache)
- Throughput: 1000 RPS
- Availability: 99.9%

### Frontend
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Lighthouse Score: > 90

## Compliance & Standards

- **DSGVO**: Keine persönlichen Daten gespeichert
- **Accessibility**: WCAG 2.1 AA
- **Security**: OWASP Top 10 berücksichtigt
- **Code Quality**: Clean Code Principles, SOLID
