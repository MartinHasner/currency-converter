# Multi-stage Dockerfile for .NET 8 API
# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj and restore dependencies
COPY ["CurrencyApi/CurrencyApi.csproj", "CurrencyApi/"]
RUN dotnet restore "CurrencyApi/CurrencyApi.csproj"

# Copy everything else and build
COPY . .
WORKDIR "/src/CurrencyApi"
RUN dotnet build "CurrencyApi.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "CurrencyApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 80
EXPOSE 443

# Copy published app
COPY --from=publish /app/publish .

# Set environment
ENV ASPNETCORE_URLS=http://+:80

ENTRYPOINT ["dotnet", "CurrencyApi.dll"]
