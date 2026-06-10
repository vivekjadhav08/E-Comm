# Azure Services Setup Guide

This guide provides step-by-step instructions for setting up Azure services for the E-Commerce application.

## 📋 Prerequisites

- Azure subscription (free tier available)
- Azure CLI installed (optional but recommended)
- Basic understanding of Azure services

## 🚀 Azure Services Overview

The application uses the following Azure services:

1. **Azure AI Services** - For AI-powered features
2. **Azure Storage** - For file storage
3. **Azure SQL Database** - For database hosting (optional)
4. **Azure App Service** - For hosting the API (optional)

## 🔧 Azure AI Services Setup

### 1. Create Cognitive Services Resource

1. **Sign in to Azure Portal**
   - Go to [portal.azure.com](https://portal.azure.com)
   - Sign in with your Azure account

2. **Create Cognitive Services Resource**
   - Click "Create a resource"
   - Search for "Cognitive Services"
   - Select "Cognitive Services" and click "Create"

3. **Configure the Resource**
   ```
   Subscription: [Your subscription]
   Resource group: [Create new or use existing]
   Region: [Choose closest to you]
   Name: ecommerce-cognitive-services
   Pricing tier: Free F0 (for development)
   ```

4. **Review and Create**
   - Review the settings
   - Click "Create"
   - Wait for deployment to complete

### 2. Get API Keys and Endpoint

1. **Navigate to your Cognitive Services resource**
   - Go to the resource overview page
   - Note the endpoint URL

2. **Get API Keys**
   - In the left menu, click "Keys and Endpoint"
   - Copy Key 1 (you'll use this in your configuration)

3. **Update Configuration**
   ```json
   {
     "AzureAi": {
       "Endpoint": "https://your-resource.cognitiveservices.azure.com/",
       "Key": "your-api-key-here",
       "Region": "eastus"
     }
   }
   ```

### 3. Enable Required Services

#### Text Analytics (Sentiment Analysis)
- Go to your Cognitive Services resource
- In the left menu, click "Language"
- Enable "Text Analytics" if not already enabled

#### Cognitive Search (Personalized Search)
- Create a new "Azure Cognitive Search" resource
- Configure it for your data source
- Update configuration with search endpoint and key

#### OpenAI Service (Content Generation)
- Create a new "Azure OpenAI" resource
- Deploy a model (e.g., GPT-3.5-turbo)
- Get the endpoint and key

## 📦 Azure Storage Setup

### 1. Create Storage Account

1. **Create Storage Account**
   - Go to Azure Portal
   - Click "Create a resource"
   - Search for "Storage account"
   - Select "Storage account" and click "Create"

2. **Configure Storage Account**
   ```
   Subscription: [Your subscription]
   Resource group: [Same as above]
   Storage account name: ecommercestorage[unique]
   Region: [Same as above]
   Performance: Standard
   Redundancy: LRS (for development)
   ```

3. **Review and Create**
   - Review settings
   - Click "Create"
   - Wait for deployment

### 2. Create Blob Container

1. **Navigate to Storage Account**
   - Go to your storage account overview
   - Click "Containers" in the left menu

2. **Create Container**
   - Click "+ Container"
   - Name: `product-images`
   - Public access level: `Blob (anonymous read access for blobs only)`
   - Click "Create"

### 3. Get Connection String

1. **Get Access Keys**
   - In the left menu, click "Access keys"
   - Copy the connection string from Key 1

2. **Update Configuration**
   ```json
   {
     "AzureStorage": {
       "ConnectionString": "DefaultEndpointsProtocol=https;AccountName=yourstorageaccount;AccountKey=yourstoragekey;EndpointSuffix=core.windows.net",
       "ContainerName": "product-images"
     }
   }
   ```

## 🗄️ Azure SQL Database Setup (Optional)

### 1. Create SQL Database

1. **Create SQL Database**
   - Go to Azure Portal
   - Click "Create a resource"
   - Search for "SQL Database"
   - Select "SQL Database" and click "Create"

2. **Configure Database**
   ```
   Subscription: [Your subscription]
   Resource group: [Same as above]
   Database name: ECommerceDB
   Server: [Create new server]
   Server name: ecommerce-sql-server[unique]
   Location: [Same as above]
   Authentication method: Use SQL authentication
   Server admin login: [Choose username]
   Password: [Choose strong password]
   ```

3. **Configure Database**
   ```
   Compute + storage: Basic (for development)
   ```

4. **Review and Create**
   - Review settings
   - Click "Create"
   - Wait for deployment

### 2. Configure Firewall

1. **Add Client IP**
   - Go to your SQL server
   - Click "Networking" in the left menu
   - Add your current IP address to firewall rules

2. **Allow Azure Services**
   - Enable "Allow Azure services and resources to access this server"

### 3. Update Connection String

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=tcp:ecommerce-sql-server.database.windows.net,1433;Initial Catalog=ECommerceDB;Persist Security Info=False;User ID=yourusername;Password=yourpassword;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;"
  }
}
```

## 🌐 Azure App Service Setup (Optional)

### 1. Create App Service

1. **Create Web App**
   - Go to Azure Portal
   - Click "Create a resource"
   - Search for "Web App"
   - Select "Web App" and click "Create"

2. **Configure Web App**
   ```
   Subscription: [Your subscription]
   Resource group: [Same as above]
   Name: ecommerce-api[unique]
   Publish: Code
   Runtime stack: .NET 8 (LTS)
   Operating System: Windows
   Region: [Same as above]
   App Service Plan: [Create new]
   Sku and size: Free F1 (for development)
   ```

3. **Review and Create**
   - Review settings
   - Click "Create"
   - Wait for deployment

### 2. Configure Application Settings

1. **Add Configuration**
   - Go to your App Service
   - Click "Configuration" in the left menu
   - Add application settings:
     ```
     ConnectionStrings__DefaultConnection: [Your connection string]
     JwtSettings__SecretKey: [Your JWT secret]
     AzureAi__Endpoint: [Your AI endpoint]
     AzureAi__Key: [Your AI key]
     AzureStorage__ConnectionString: [Your storage connection string]
     ```

### 3. Deploy Application

1. **Deploy from GitHub**
   - Go to "Deployment Center"
   - Connect your GitHub repository
   - Configure deployment settings

2. **Manual Deployment**
   ```bash
   # Build the application
   dotnet publish -c Release
   
   # Deploy using Azure CLI
   az webapp deployment source config-zip --resource-group [ResourceGroup] --name [AppName] --src [path-to-zip]
   ```

## 🔐 Security Best Practices

### 1. Use Azure Key Vault

1. **Create Key Vault**
   - Create an Azure Key Vault resource
   - Store sensitive configuration as secrets
   - Update application to use Key Vault references

2. **Configure Access Policies**
   - Grant your application access to Key Vault
   - Use managed identities when possible

### 2. Network Security

1. **Virtual Network Integration**
   - Integrate App Service with VNet
   - Use private endpoints for database access
   - Configure NSG rules

2. **Firewall Rules**
   - Restrict access to necessary IP ranges
   - Use Azure Front Door for additional security

### 3. Monitoring and Logging

1. **Application Insights**
   - Enable Application Insights for monitoring
   - Configure alerts for critical metrics
   - Set up logging and diagnostics

## 💰 Cost Optimization

### 1. Free Tier Usage

- **Cognitive Services**: Free tier includes 5,000 transactions/month
- **Storage**: Free tier includes 5 GB storage
- **SQL Database**: Free tier includes 32 MB database
- **App Service**: Free tier includes 1 GB RAM, 1 CPU

### 2. Development vs Production

- Use free tiers for development
- Scale up only for production workloads
- Monitor usage and set up spending limits

### 3. Resource Cleanup

- Delete unused resources
- Use resource groups for organization
- Set up automatic cleanup policies

## 🚀 Next Steps

1. **Test the Setup**
   - Verify all services are working
   - Test API endpoints
   - Check Azure AI integration

2. **Production Deployment**
   - Upgrade to paid tiers as needed
   - Implement security best practices
   - Set up monitoring and alerts

3. **Continuous Integration**
   - Set up CI/CD pipelines
   - Configure automated testing
   - Implement deployment strategies

## 📚 Additional Resources

- [Azure Cognitive Services Documentation](https://docs.microsoft.com/en-us/azure/cognitive-services/)
- [Azure Storage Documentation](https://docs.microsoft.com/en-us/azure/storage/)
- [Azure SQL Database Documentation](https://docs.microsoft.com/en-us/azure/azure-sql/)
- [Azure App Service Documentation](https://docs.microsoft.com/en-us/azure/app-service/)

## 🆘 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Configure CORS in App Service
   - Check frontend proxy settings

2. **Authentication Issues**
   - Verify JWT configuration
   - Check token expiration settings

3. **Database Connection**
   - Verify connection string
   - Check firewall rules
   - Ensure database exists

4. **Azure AI Services**
   - Verify API keys and endpoints
   - Check service quotas
   - Ensure services are enabled

### Getting Help

- Check Azure service status
- Review Azure documentation
- Use Azure support (if available in your subscription)
- Check application logs and diagnostics 