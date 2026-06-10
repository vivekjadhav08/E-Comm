# Deployment Guide

This guide covers deploying the E-Commerce application to various platforms and environments.

## 🚀 Deployment Options

### 1. Local Development
### 2. Azure Cloud Deployment
### 3. Docker Containerization
### 4. Other Cloud Platforms

## 📋 Prerequisites

- .NET 8.0 SDK
- Node.js 18+ and npm
- Git
- Azure CLI (for Azure deployment)
- Docker (for containerization)

## 🏠 Local Development Deployment

### Backend Setup

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd ecommerce-app/backend
   dotnet restore
   ```

2. **Database Setup**
   ```bash
   # Install Entity Framework tools
   dotnet tool install --global dotnet-ef
   
   # Create database
   dotnet ef database update
   ```

3. **Configuration**
   - Update `appsettings.json` with your settings
   - Set up Azure services (optional for development)

4. **Run the API**
   ```bash
   dotnet run
   ```
   API will be available at `https://localhost:5000`

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

2. **Configuration**
   - Update API URL in `vite.config.js` if needed
   - Configure environment variables

3. **Run the Application**
   ```bash
   npm run dev
   ```
   App will be available at `http://localhost:3000`

## ☁️ Azure Cloud Deployment

### 1. Azure Resources Setup

Follow the [Azure Setup Guide](./AZURE_SETUP.md) to create:
- Azure App Service (for API)
- Azure Storage Account
- Azure SQL Database
- Azure AI Services

### 2. Backend Deployment

#### Option A: Azure App Service

1. **Prepare for Deployment**
   ```bash
   cd backend
   dotnet publish -c Release -o ./publish
   ```

2. **Deploy via Azure CLI**
   ```bash
   # Login to Azure
   az login
   
   # Create resource group (if not exists)
   az group create --name ecommerce-rg --location eastus
   
   # Create App Service Plan
   az appservice plan create --name ecommerce-plan --resource-group ecommerce-rg --sku B1
   
   # Create Web App
   az webapp create --name ecommerce-api --resource-group ecommerce-rg --plan ecommerce-plan --runtime "DOTNETCORE|8.0"
   
   # Deploy the application
   az webapp deployment source config-zip --resource-group ecommerce-rg --name ecommerce-api --src ./publish.zip
   ```

3. **Configure Application Settings**
   ```bash
   az webapp config appsettings set --resource-group ecommerce-rg --name ecommerce-api --settings \
     ConnectionStrings__DefaultConnection="[Your SQL Connection String]" \
     JwtSettings__SecretKey="[Your JWT Secret]" \
     AzureAi__Endpoint="[Your AI Endpoint]" \
     AzureAi__Key="[Your AI Key]" \
     AzureStorage__ConnectionString="[Your Storage Connection String]"
   ```

#### Option B: Azure Container Instances

1. **Create Dockerfile**
   ```dockerfile
   FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
   WORKDIR /app
   EXPOSE 80
   EXPOSE 443
   
   FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
   WORKDIR /src
   COPY ["ECommerceAPI.csproj", "./"]
   RUN dotnet restore "ECommerceAPI.csproj"
   COPY . .
   WORKDIR "/src/."
   RUN dotnet build "ECommerceAPI.csproj" -c Release -o /app/build
   
   FROM build AS publish
   RUN dotnet publish "ECommerceAPI.csproj" -c Release -o /app/publish
   
   FROM base AS final
   WORKDIR /app
   COPY --from=publish /app/publish .
   ENTRYPOINT ["dotnet", "ECommerceAPI.dll"]
   ```

2. **Build and Deploy**
   ```bash
   # Build image
   docker build -t ecommerce-api .
   
   # Push to Azure Container Registry
   az acr build --registry yourregistry --image ecommerce-api .
   
   # Deploy to Container Instances
   az container create --resource-group ecommerce-rg --name ecommerce-api-container \
     --image yourregistry.azurecr.io/ecommerce-api:latest --ports 80 443 \
     --environment-variables ConnectionStrings__DefaultConnection="[Connection String]"
   ```

### 3. Frontend Deployment

#### Option A: Azure Static Web Apps

1. **Create Static Web App**
   ```bash
   # Build the application
   cd frontend
   npm run build
   
   # Deploy to Azure Static Web Apps
   az staticwebapp create --name ecommerce-frontend --resource-group ecommerce-rg --source .
   ```

#### Option B: Azure Storage Static Website

1. **Enable Static Website**
   ```bash
   # Enable static website hosting
   az storage blob service-properties update --account-name yourstorageaccount \
     --static-website --index-document index.html --404-document index.html
   ```

2. **Upload Files**
   ```bash
   # Build the application
   npm run build
   
   # Upload to storage
   az storage blob upload-batch --account-name yourstorageaccount \
     --source dist --destination '$web'
   ```

## 🐳 Docker Deployment

### 1. Backend Dockerfile

```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["ECommerceAPI.csproj", "./"]
RUN dotnet restore "ECommerceAPI.csproj"
COPY . .
WORKDIR "/src/."
RUN dotnet build "ECommerceAPI.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "ECommerceAPI.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "ECommerceAPI.dll"]
```

### 2. Frontend Dockerfile

```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 3. Docker Compose

```yaml
version: '3.8'

services:
  api:
    build: ./backend
    ports:
      - "5000:80"
    environment:
      - ConnectionStrings__DefaultConnection=Server=db;Database=ECommerceDB;User=sa;Password=YourPassword123!
      - ASPNETCORE_ENVIRONMENT=Production
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - api

  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourPassword123!
    ports:
      - "1433:1433"
    volumes:
      - sqlserver_data:/var/opt/mssql

volumes:
  sqlserver_data:
```

### 4. Run with Docker Compose

```bash
docker-compose up -d
```

## 🌐 Other Cloud Platforms

### AWS Deployment

1. **Backend on AWS ECS**
   ```bash
   # Build and push to ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin your-account.dkr.ecr.us-east-1.amazonaws.com
   docker build -t ecommerce-api .
   docker tag ecommerce-api:latest your-account.dkr.ecr.us-east-1.amazonaws.com/ecommerce-api:latest
   docker push your-account.dkr.ecr.us-east-1.amazonaws.com/ecommerce-api:latest
   ```

2. **Frontend on S3 + CloudFront**
   ```bash
   # Build and upload to S3
   npm run build
   aws s3 sync dist/ s3://your-bucket-name --delete
   ```

### Google Cloud Platform

1. **Backend on Cloud Run**
   ```bash
   # Build and deploy
   gcloud builds submit --tag gcr.io/your-project/ecommerce-api
   gcloud run deploy ecommerce-api --image gcr.io/your-project/ecommerce-api --platform managed
   ```

2. **Frontend on Firebase Hosting**
   ```bash
   # Install Firebase CLI
   npm install -g firebase-tools
   
   # Initialize and deploy
   firebase init hosting
   npm run build
   firebase deploy
   ```

## 🔧 Environment Configuration

### Production Environment Variables

#### Backend (.NET)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=your-server;Database=ECommerceDB;User Id=your-user;Password=your-password;"
  },
  "JwtSettings": {
    "SecretKey": "your-super-secret-key-here",
    "Issuer": "ECommerceAPI",
    "Audience": "ECommerceClient",
    "ExpirationHours": 24
  },
  "AzureAi": {
    "Endpoint": "https://your-resource.cognitiveservices.azure.com/",
    "Key": "your-azure-ai-key",
    "Region": "eastus"
  },
  "AzureStorage": {
    "ConnectionString": "DefaultEndpointsProtocol=https;AccountName=yourstorageaccount;AccountKey=yourstoragekey;EndpointSuffix=core.windows.net",
    "ContainerName": "product-images"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

#### Frontend (React)
```env
VITE_API_URL=https://your-api-domain.com/api
VITE_APP_NAME=E-Commerce Store
```

## 🔒 Security Considerations

### 1. HTTPS Configuration
- Enable HTTPS for all endpoints
- Configure SSL certificates
- Redirect HTTP to HTTPS

### 2. Environment Variables
- Use Azure Key Vault or similar for secrets
- Never commit secrets to source control
- Use managed identities when possible

### 3. CORS Configuration
```csharp
// In Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowProductionDomain",
        policy =>
        {
            policy.WithOrigins("https://your-frontend-domain.com")
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials();
        });
});
```

### 4. Database Security
- Use connection string encryption
- Implement connection pooling
- Regular security updates

## 📊 Monitoring and Logging

### 1. Application Insights
```csharp
// Add to Program.cs
builder.Services.AddApplicationInsightsTelemetry();
```

### 2. Health Checks
```csharp
// Add health checks
builder.Services.AddHealthChecks()
    .AddSqlServer(Configuration.GetConnectionString("DefaultConnection"))
    .AddCheck("Azure AI", () => HealthCheckResult.Healthy());
```

### 3. Logging Configuration
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    },
    "ApplicationInsights": {
      "LogLevel": {
        "Default": "Information"
      }
    }
  }
}
```

## 🚀 CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy to Azure

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup .NET
      uses: actions/setup-dotnet@v1
      with:
        dotnet-version: 8.0.x
    
    - name: Build and publish API
      run: |
        cd backend
        dotnet publish -c Release -o ./publish
    
    - name: Deploy to Azure Web App
      uses: azure/webapps-deploy@v2
      with:
        app-name: 'ecommerce-api'
        publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
        package: ./backend/publish
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Build and deploy frontend
      run: |
        cd frontend
        npm install
        npm run build
        # Deploy to Azure Static Web Apps or Storage
```

## 🆘 Troubleshooting

### Common Issues

1. **Database Connection**
   - Verify connection string
   - Check firewall rules
   - Ensure database exists

2. **CORS Errors**
   - Check CORS configuration
   - Verify frontend URL in allowed origins
   - Check proxy settings

3. **Authentication Issues**
   - Verify JWT configuration
   - Check token expiration
   - Ensure proper CORS setup

4. **Azure Services**
   - Verify API keys and endpoints
   - Check service quotas
   - Review Azure service status

### Getting Help

- Check application logs
- Review Azure diagnostics
- Monitor Application Insights
- Check service health status

## 📈 Performance Optimization

### 1. Database Optimization
- Use connection pooling
- Implement caching
- Optimize queries

### 2. API Optimization
- Enable compression
- Implement caching headers
- Use async/await properly

### 3. Frontend Optimization
- Enable code splitting
- Optimize bundle size
- Implement lazy loading

## 🔄 Maintenance

### Regular Tasks
- Update dependencies
- Monitor performance
- Review security updates
- Backup database
- Monitor costs

### Backup Strategy
- Database backups
- Configuration backups
- Source code version control
- Disaster recovery plan 