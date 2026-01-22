# Currency Converter - Währungsrechner

Eine produktionsreife Währungsumrechner-Webanwendung für die Bewerbung bei be-terna (Solution Engineer Position).

## 🎯 Projektübersicht

Dieses Projekt demonstriert moderne Full-Stack-Entwicklung mit .NET 8 Backend, React 18 Frontend, Azure Cloud-Integration und DevOps Best Practices. Die Anwendung nutzt die Fixer.io API für Echtzeit-Wechselkurse und historische Daten.

## 🏗️ Architektur

- **Backend**: .NET 8 Web API (Minimal APIs, Clean Architecture)
- **Frontend**: React 18 + TypeScript + Vite + Material-UI
- **Infrastructure**: Azure (App Service, Static Web Apps, Key Vault, Application Insights)
- **CI/CD**: GitHub Actions
- **IaC**: Azure Bicep Templates

## ✨ Hauptfunktionen

### Backend
✅ Echtzeit-Währungsumrechnung mit Fixer.io API  
✅ Historische Wechselkurse mit Datumsbereich  
✅ Azure Key Vault Integration für Secrets  
✅ In-Memory Caching (Redis-ready)  
✅ Rate Limiting Middleware  
✅ Health Checks Endpoint  
✅ Application Insights Monitoring  
✅ Swagger/OpenAPI Dokumentation  
✅ Umfassende Unit Tests (xUnit + Moq)  
✅ Docker Support  

### Frontend
✅ Währungsumrechner mit Autocomplete-Dropdowns  
✅ Historische Chart-Visualisierung (Recharts)  
✅ Favoritensystem (LocalStorage)  
✅ Dark Mode Toggle  
✅ be-terna Corporate Branding  
✅ Responsive Design (Mobile-First)  
✅ Loading States & Error Handling  
✅ Accessibility (ARIA Labels, Keyboard Navigation)  
✅ Component Tests (Vitest + React Testing Library)  

## 🚀 Schnellstart

### Voraussetzungen

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Azure CLI](https://docs.microsoft.com/cli/azure/install-azure-cli) (für Deployment)
- Fixer.io API Key ([Kostenlos registrieren](https://fixer.io/))

### Lokale Entwicklung mit Docker Compose

1. **Repository klonen**
```bash
git clone https://github.com/MartinHasner/currency-converter.git
cd currency-converter
```

2. **Umgebungsvariablen konfigurieren**
```bash
cp .env.example .env
# Bearbeiten Sie .env und fügen Sie Ihren FIXER_API_KEY hinzu
```

3. **Anwendung starten**
```bash
docker-compose up --build
```

4. **Anwendung öffnen**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- Swagger UI: http://localhost:5000/swagger

### Manuelle Entwicklung

#### Backend

```bash
cd src/backend
dotnet restore
dotnet build
dotnet run --project CurrencyApi/CurrencyApi.csproj
```

#### Frontend

```bash
cd src/frontend
npm install
npm run dev
```

## 🧪 Tests ausführen

### Backend Tests
```bash
cd src/backend
dotnet test
```

### Frontend Tests
```bash
cd src/frontend
npm run test
```

## 📦 Deployment nach Azure

### 1. Azure Ressourcen erstellen

```bash
# Login zu Azure
az login

# Ressourcengruppe erstellen
az group create --name currency-converter-rg --location westeurope

# Infrastruktur deployen
az deployment group create \
  --resource-group currency-converter-rg \
  --template-file infrastructure/main.bicep \
  --parameters infrastructure/parameters.prod.json
```

### 2. GitHub Secrets konfigurieren

Fügen Sie folgende Secrets zu Ihrem GitHub Repository hinzu:

- `AZURE_CREDENTIALS` - Azure Service Principal Credentials
- `AZURE_STATIC_WEB_APPS_API_TOKEN` - Static Web Apps Deployment Token
- `API_BASE_URL` - Backend API URL
- `FIXER_API_KEY` - Ihr Fixer.io API Key

### 3. Automatisches Deployment

Bei Push auf `main` Branch werden automatisch deployed:
- Backend API → Azure App Service
- Frontend → Azure Static Web Apps

## 📚 Dokumentation

- [Architektur](docs/architecture.md) - Systemarchitektur und Technologie-Stack
- [Deployment Guide](docs/deployment-guide.md) - Detaillierte Deployment-Anleitung
- [API Dokumentation](docs/api-documentation.md) - REST API Endpoints
- [Swagger UI](http://localhost:5000/swagger) - Interaktive API Dokumentation (lokal)

## 🎨 be-terna Corporate Branding

Die Anwendung nutzt das offizielle be-terna Farbschema:

- **Primary**: #003B5C (Petrol/Dunkelblau)
- **Accent**: #FF6B35 (Orange/Rot)
- **Typography**: Inter (Body), Montserrat (Headlines)

## 🔒 Sicherheit

- ✅ HTTPS Enforcement
- ✅ Azure Key Vault für Secrets
- ✅ Rate Limiting
- ✅ Input Validation
- ✅ CORS Configuration
- ✅ No Secrets in Code
- ✅ Security Headers

## 📊 Monitoring

- Application Insights für Performance Monitoring
- Health Checks Endpoint: `/health`
- Strukturierte Logs
- Error Tracking

## 🛠️ Technologie-Stack

### Backend
- .NET 8 (C# 12)
- Minimal APIs
- Swashbuckle.AspNetCore
- Azure SDK (Identity, Key Vault)
- Application Insights
- AspNetCoreRateLimit
- xUnit + Moq + FluentAssertions

### Frontend
- React 18
- TypeScript 5
- Vite 5
- Material-UI v5
- Recharts
- Axios
- Vitest + React Testing Library

### DevOps
- GitHub Actions
- Azure Bicep
- Docker & Docker Compose
- Azure App Service
- Azure Static Web Apps
- Azure Key Vault
- Application Insights

## 📝 Lizenz

Dieses Projekt wurde für die Bewerbung bei be-terna erstellt.

## 👤 Autor

Martin Hasner  
Solution Engineer Kandidat  
[GitHub](https://github.com/MartinHasner)

## 🙏 Danksagungen

- [Fixer.io](https://fixer.io/) für die Wechselkurs-API
- [be-terna](https://www.be-terna.com/de) für die Design-Inspiration
- Microsoft Azure für die Cloud-Infrastruktur