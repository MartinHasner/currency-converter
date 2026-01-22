# Deployment Guide - Currency Converter

## Übersicht

Dieser Guide führt Sie durch das komplette Deployment des Currency Converters nach Azure. Die Anwendung besteht aus zwei Hauptkomponenten:
- Backend API (Azure App Service)
- Frontend SPA (Azure Static Web Apps)

## Voraussetzungen

### Software
- [Azure CLI](https://docs.microsoft.com/cli/azure/install-azure-cli) installiert
- [Azure Account](https://azure.microsoft.com/free/) mit aktivem Subscription
- [Git](https://git-scm.com/) installiert
- [.NET 8 SDK](https://dotnet.microsoft.com/download) installiert
- [Node.js 20+](https://nodejs.org/) installiert

### Accounts & Keys
- Fixer.io API Key ([Kostenlos registrieren](https://fixer.io/))
- GitHub Account mit Repository

## Schritt 1: Azure CLI Login

```bash
# Azure Login
az login

# Subscription auswählen (falls mehrere vorhanden)
az account list --output table
az account set --subscription "Ihre-Subscription-ID"
```

## Schritt 2: Ressourcengruppe erstellen

```bash
# Variablen definieren
RESOURCE_GROUP="currency-converter-rg"
LOCATION="westeurope"

# Ressourcengruppe erstellen
az group create \
  --name $RESOURCE_GROUP \
  --location $LOCATION
```

## Schritt 3: Service Principal für GitHub Actions erstellen

```bash
# Service Principal erstellen
az ad sp create-for-rbac \
  --name "currency-converter-github" \
  --role contributor \
  --scopes /subscriptions/{subscription-id}/resourceGroups/$RESOURCE_GROUP \
  --sdk-auth

# Output speichern für GitHub Secret AZURE_CREDENTIALS
```

## Schritt 4: Key Vault mit Fixer API Key erstellen

```bash
# Variablen
KEY_VAULT_NAME="currency-converter-kv-$(date +%s)"
FIXER_API_KEY="ihr_fixer_api_key"

# Key Vault erstellen
az keyvault create \
  --name $KEY_VAULT_NAME \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION

# Fixer API Key speichern
az keyvault secret set \
  --vault-name $KEY_VAULT_NAME \
  --name "FixerApiKey" \
  --value "$FIXER_API_KEY"
```

## Schritt 5: Infrastructure mit Bicep deployen

```bash
# Parameter-Datei anpassen
cd infrastructure

# Dev Environment deployen
az deployment group create \
  --resource-group $RESOURCE_GROUP \
  --template-file main.bicep \
  --parameters environment=dev \
  --parameters namePrefix=currency-converter \
  --parameters fixerApiKey="$FIXER_API_KEY"

# Output speichern
az deployment group show \
  --resource-group $RESOURCE_GROUP \
  --name main \
  --query properties.outputs
```

## Schritt 6: GitHub Repository Secrets konfigurieren

Gehen Sie zu GitHub Repository → Settings → Secrets → Actions

Erstellen Sie folgende Secrets:

### AZURE_CREDENTIALS
```json
{
  "clientId": "<service-principal-client-id>",
  "clientSecret": "<service-principal-secret>",
  "subscriptionId": "<subscription-id>",
  "tenantId": "<tenant-id>"
}
```

### Weitere Secrets
- `AZURE_STATIC_WEB_APPS_API_TOKEN`: Von Azure Static Web Apps Dashboard kopieren
- `API_BASE_URL`: URL der Backend API (aus Bicep Output)
- `FIXER_API_KEY`: Ihr Fixer.io API Key

## Schritt 7: Static Web Apps Deployment Token holen

```bash
# Static Web App Name aus Bicep Output
STATIC_WEB_APP_NAME="currency-converter-web-dev"

# Deployment Token holen
az staticwebapp secrets list \
  --name $STATIC_WEB_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --query "properties.apiKey" -o tsv

# Token zu GitHub Secrets hinzufügen (AZURE_STATIC_WEB_APPS_API_TOKEN)
```

## Schritt 8: Code committen und pushen

```bash
# Zum Repository Root gehen
cd ..

# Änderungen committen
git add .
git commit -m "Initial deployment setup"
git push origin main
```

Die GitHub Actions Workflows werden automatisch gestartet und deployen:
- Backend → Azure App Service
- Frontend → Azure Static Web Apps

## Schritt 9: Deployment verifizieren

### Backend Health Check
```bash
BACKEND_URL="https://currency-converter-api-dev.azurewebsites.net"
curl $BACKEND_URL/health
```

Erwartete Antwort: `Healthy`

### Swagger UI öffnen
```bash
# Browser öffnen
open $BACKEND_URL/swagger
```

### Frontend öffnen
```bash
FRONTEND_URL="https://your-static-web-app.azurestaticapps.net"
open $FRONTEND_URL
```

## Schritt 10: Monitoring konfigurieren

### Application Insights Dashboard öffnen
```bash
APP_INSIGHTS_NAME="currency-converter-insights-dev"

az monitor app-insights component show \
  --app $APP_INSIGHTS_NAME \
  --resource-group $RESOURCE_GROUP
```

### Alerts konfigurieren
```bash
# Alert für hohe Fehlerrate erstellen
az monitor metrics alert create \
  --name "high-error-rate" \
  --resource-group $RESOURCE_GROUP \
  --scopes "/subscriptions/{subscription-id}/resourceGroups/$RESOURCE_GROUP/providers/Microsoft.Web/sites/currency-converter-api-dev" \
  --condition "count exceptions/count > 10" \
  --window-size 5m \
  --evaluation-frequency 1m
```

## Manuelle Deployment-Optionen

### Backend manuell deployen

```bash
cd src/backend

# App publizieren
dotnet publish CurrencyApi/CurrencyApi.csproj -c Release -o ./publish

# Zu Azure deployen
az webapp deploy \
  --resource-group $RESOURCE_GROUP \
  --name currency-converter-api-dev \
  --src-path ./publish \
  --type zip
```

### Frontend manuell deployen

```bash
cd src/frontend

# App bauen
npm run build

# Mit Azure CLI deployen
az staticwebapp deploy \
  --name currency-converter-web-dev \
  --resource-group $RESOURCE_GROUP \
  --app-location "./dist"
```

## Umgebungsvariablen

### Backend (App Service Configuration)
```bash
az webapp config appsettings set \
  --resource-group $RESOURCE_GROUP \
  --name currency-converter-api-dev \
  --settings \
    ASPNETCORE_ENVIRONMENT=Development \
    FixerApiKey="@Microsoft.KeyVault(VaultName=$KEY_VAULT_NAME;SecretName=FixerApiKey)" \
    KeyVault__Enabled=true \
    KeyVault__VaultUri="https://$KEY_VAULT_NAME.vault.azure.net/" \
    CORS_ORIGINS="https://your-static-web-app.azurestaticapps.net"
```

### Frontend (Static Web Apps Configuration)
Environment Variables im Azure Portal unter Configuration hinzufügen:
- `VITE_API_BASE_URL`: URL der Backend API

## Produktions-Deployment

### Unterschiede zu Dev-Environment
1. Höhere SKU für App Service (S1 statt B1)
2. Custom Domain konfigurieren
3. SSL Zertifikat einrichten
4. Strengere Rate Limits
5. Production Monitoring Alerts

### Production deployen
```bash
az deployment group create \
  --resource-group currency-converter-prod-rg \
  --template-file infrastructure/main.bicep \
  --parameters infrastructure/parameters.prod.json \
  --parameters environment=prod \
  --parameters fixerApiKey="$FIXER_API_KEY"
```

## Custom Domain konfigurieren

### Backend (App Service)
```bash
CUSTOM_DOMAIN="api.currency-converter.com"

# Domain hinzufügen
az webapp config hostname add \
  --webapp-name currency-converter-api-prod \
  --resource-group currency-converter-prod-rg \
  --hostname $CUSTOM_DOMAIN

# SSL Zertifikat binden
az webapp config ssl bind \
  --name currency-converter-api-prod \
  --resource-group currency-converter-prod-rg \
  --certificate-thumbprint <thumbprint> \
  --ssl-type SNI
```

### Frontend (Static Web Apps)
Im Azure Portal unter Custom Domains:
1. Domain hinzufügen: `www.currency-converter.com`
2. DNS Einträge konfigurieren
3. SSL wird automatisch konfiguriert

## Backup & Recovery

### Datenbank Backup (wenn verwendet)
```bash
# Automatisches Backup aktivieren
az webapp config backup create \
  --resource-group $RESOURCE_GROUP \
  --webapp-name currency-converter-api-dev \
  --container-url "<storage-container-sas-url>"
```

### Key Vault Backup
```bash
# Secrets exportieren
az keyvault secret list \
  --vault-name $KEY_VAULT_NAME \
  --query "[].id" -o tsv | while read secret_id; do
    az keyvault secret backup \
      --id $secret_id \
      --file "backup-$(basename $secret_id).blob"
done
```

## Troubleshooting

### Problem: Backend API gibt 500 Fehler

**Diagnose:**
```bash
# Logs anzeigen
az webapp log tail \
  --resource-group $RESOURCE_GROUP \
  --name currency-converter-api-dev

# Application Insights Exceptions prüfen
az monitor app-insights events show \
  --app $APP_INSIGHTS_NAME \
  --resource-group $RESOURCE_GROUP \
  --type exceptions
```

**Lösungen:**
- Key Vault Zugriff prüfen (Managed Identity)
- Fixer API Key validieren
- Connection Strings prüfen

### Problem: Frontend zeigt CORS Fehler

**Diagnose:**
```bash
# CORS Settings prüfen
az webapp cors show \
  --resource-group $RESOURCE_GROUP \
  --name currency-converter-api-dev
```

**Lösung:**
```bash
# CORS hinzufügen
az webapp cors add \
  --resource-group $RESOURCE_GROUP \
  --name currency-converter-api-dev \
  --allowed-origins "https://your-static-web-app.azurestaticapps.net"
```

### Problem: GitHub Actions Workflow schlägt fehl

**Diagnose:**
- GitHub Actions Logs prüfen
- Secrets validieren
- Azure Credentials testen

**Lösung:**
```bash
# Service Principal Credentials testen
az login --service-principal \
  -u <client-id> \
  -p <client-secret> \
  --tenant <tenant-id>
```

## Kosten-Optimierung

### Dev Environment
- App Service: B1 (~10 EUR/Monat)
- Static Web Apps: Free Tier
- Key Vault: ~1 EUR/Monat
- Application Insights: ~5 EUR/Monat
**Total: ~16 EUR/Monat**

### Production Environment
- App Service: S1 (~60 EUR/Monat)
- Static Web Apps: Standard (~9 EUR/Monat)
- Key Vault: ~1 EUR/Monat
- Application Insights: ~15 EUR/Monat
**Total: ~85 EUR/Monat**

### Kosten sparen
1. Dev Environment nach Feierabend stoppen
2. Auto-Scaling nur bei Bedarf
3. Log Retention reduzieren (30 Tage statt 90)
4. Free Tier nutzen wo möglich

## Sicherheits-Checkliste

- [ ] Secrets in Key Vault, nicht in Code
- [ ] Managed Identity aktiviert
- [ ] HTTPS erzwungen
- [ ] CORS richtig konfiguriert
- [ ] Rate Limiting aktiv
- [ ] Input Validation in allen Endpoints
- [ ] Security Headers gesetzt (HSTS, CSP, etc.)
- [ ] Monitoring & Alerts konfiguriert
- [ ] Backup-Strategie definiert
- [ ] Disaster Recovery Plan vorhanden

## Support & Wartung

### Routine-Checks (wöchentlich)
- Application Insights Dashboards prüfen
- Error Rate überwachen
- Performance Metrics checken
- Kosten überwachen

### Updates (monatlich)
- NuGet Packages aktualisieren
- NPM Packages aktualisieren
- Security Patches anwenden
- Dependencies auf Vulnerabilities prüfen

### Kontakt
Bei Fragen: [GitHub Issues](https://github.com/MartinHasner/currency-converter/issues)
