# E-Commerce Application

A full-stack e-commerce application built with ASP.NET Core Web API, React.js, and Azure services integration.

---

## 🆕 What’s New / Recent Changes

- **API Methods:** All backend and frontend API calls now use only GET and POST methods. PUT and DELETE are not supported in production. Update and delete actions are performed via POST endpoints.
- **Admin Panel Enhancements:**
  - Improved UI/UX for product and category management (card layouts, stats row, responsive forms, clear headings).
  - Category panel now supports search/filter, toggle active/inactive, product count, inline edit, add form at top, delete confirmation modal, sorting, and pagination.
  - User status (active/inactive) can be toggled from the admin panel. Inactive users are now visible to admins.
- **i18n:** Internationalization (i18n) code was added and then removed from the admin panel. The language switcher is hidden in admin views.
- **Postman Collection:** Updated collection for all endpoints (GET/POST only), with correct request bodies and admin/user flows. Supports global variables for easy environment switching.
- **Troubleshooting:** Common error solutions (401 Unauthorized, 415 Unsupported Media Type, 404 Not Found) are documented below.

---

## 🚀 Features

### Backend (.NET API)
- **Authentication & Authorization:** JWT-based authentication with role-based access control
- **Product Management:** CRUD operations for products with categories (all update/delete via POST)
- **Shopping Cart:** Session-based cart management
- **Order Management:** Complete order processing workflow
- **Azure AI Integration:** Product recommendations, sentiment analysis, and personalized search
- **Database:** Entity Framework Core with SQL Server
- **API Documentation:** Swagger/OpenAPI integration

### Frontend (React.js)
- **Modern UI:** Built with Tailwind CSS and responsive design
- **State Management:** React Context API for authentication and cart
- **Routing:** React Router for navigation
- **Form Handling:** React Hook Form with validation
- **API Integration:** Axios with interceptors for authentication
- **Real-time Updates:** React Query for data fetching and caching
- **Admin Panel:**
  - Product/category management with advanced features (see above)
  - User management (toggle active/inactive)
  - Consistent, responsive UI/UX
  - Language switcher hidden in admin views

### Azure Services Integration
- **Azure AI Services:** 
  - Text Analytics for sentiment analysis
  - Cognitive Search for personalized search
  - OpenAI Service for content generation
  - Personalizer for product recommendations
- **Azure Storage:** Blob storage for product images
- **Azure SQL Database:** Cloud database hosting

---

## 🏗️ Architecture

```
ecommerce-app/
├── backend/                      # ASP.NET Core Web API
│   ├── Controllers/             # API endpoints
│   ├── Models/                  # Entity models and DTOs
│   ├── Services/                # Business logic
│   ├── Repository/              # Data access layer
│   ├── Data/                    # DbContext and migrations
│   └── Helpers/                 # Utility classes
├── frontend/                    # React.js application
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service layer
│   │   ├── context/             # React Context providers
│   └── public/                  # Public assets
└── docs/                        # Documentation
```

---

## 🛠️ Technology Stack

### Backend
- **Framework:** ASP.NET Core 8.0
- **Database:** SQL Server with Entity Framework Core
- **Authentication:** JWT Bearer tokens
- **API Documentation:** Swagger/OpenAPI
- **Password Hashing:** BCrypt
- **CORS:** Cross-origin resource sharing

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router DOM
- **State Management:** React Context API
- **Data Fetching:** React Query
- **Forms:** React Hook Form
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **Notifications:** React Hot Toast

### Azure Services
- **Azure AI Services:** Cognitive Services
- **Azure Storage:** Blob Storage
- **Azure SQL Database:** Managed SQL Server

---

## 📋 Prerequisites

- .NET 8.0 SDK
- Node.js 18+ and npm
- SQL Server (LocalDB or Azure SQL)
- Azure subscription (for AI services)

---

## 🚀 Getting Started

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-app/backend
   ```
2. **Install dependencies**
   ```bash
   dotnet restore
   ```
3. **Configure database connection**
   - Update `appsettings.json` with your database connection string
   - For local development, use LocalDB:
     ```json
     "ConnectionStrings": {
       "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=ECommerceDB;Trusted_Connection=true;MultipleActiveResultSets=true"
     }
     ```
4. **Run database migrations**
   ```bash
   dotnet ef database update
   ```
5. **Configure Azure AI Services** (optional)
   - Update `appsettings.json` with your Azure AI service credentials
   - For development, the app will work with mock AI responses
6. **Run the API**
   ```bash
   dotnet run
   ```
   The API will be available at `https://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd ../frontend
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Start development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`

---

## 🔧 Configuration

### Environment Variables

#### Backend (.NET)
- `ConnectionStrings:DefaultConnection`: Database connection string
- `JwtSettings:SecretKey`: JWT signing key (change in production)
- `AzureAi:Endpoint`: Azure AI service endpoint
- `AzureAi:Key`: Azure AI service key
- `AzureStorage:ConnectionString`: Azure Storage connection string

#### Frontend (React)
- `VITE_API_URL`: Backend API URL (defaults to `/api` for proxy)

### Azure Services Setup

1. **Azure AI Services**
   - Create a Cognitive Services resource in Azure
   - Enable Text Analytics, Cognitive Search, and OpenAI services
   - Update the configuration with endpoint and key
2. **Azure Storage**
   - Create a Storage Account
   - Create a blob container for product images
   - Update the connection string
3. **Azure SQL Database** (optional)
   - Create an Azure SQL Database
   - Update the connection string to use Azure SQL instead of LocalDB

---

## 📚 API Documentation

Once the backend is running, you can access the Swagger documentation at:
`https://localhost:5000/swagger`

### Key Endpoints (GET/POST Only)

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/validate-token` - Validate JWT token

#### Products
- `GET /api/product` - Get all products
- `GET /api/product/{id}` - Get product by ID
- `GET /api/product/search?q={query}` - Search products
- `GET /api/product/featured` - Get featured products
- `POST /api/product` - Create product (Admin only)
- `POST /api/product/update` - Update product (Admin only)
- `POST /api/product/delete` - Delete product (Admin only)

#### Categories
- `GET /api/category` - Get all categories
- `POST /api/category` - Create category (Admin only)
- `POST /api/category/update` - Update category (Admin only)
- `POST /api/category/delete` - Delete category (Admin only)

#### Users
- `GET /api/user` - Get all users (admin)
- `POST /api/user/set-active` - Set user active/inactive (admin)
- `POST /api/user/delete` - Delete user (admin)

#### Orders
- `GET /api/order` - Get all orders (admin)
- `POST /api/order/delete` - Delete order (admin)

#### AI Services
- `GET /api/ai/recommendations` - Get product recommendations
- `POST /api/ai/analyze-sentiment` - Analyze text sentiment
- `GET /api/ai/personalized-search` - Get personalized search results

---

## 🧑‍💻 Admin Panel Usage

- **Product & Category Management:**
  - Add, edit, delete, and search products/categories using responsive forms and tables.
  - Use the stats row for quick insights (counts, active/inactive, etc.).
  - Inline editing, confirmation modals, and sorting/pagination are available for categories.
- **User Management:**
  - Toggle user active/inactive status directly from the admin panel.
  - Inactive users are visible and manageable by admins.
- **Language Switcher:**
  - The language switcher is hidden in admin views for a focused experience.

---

## 🧪 API Testing with Postman

- Use the provided Postman collection in `docs/ECommerceAPI.postman_collection.json`.
- Set global variables:
  - `baseUrl` (e.g., `https://localhost:5000/api` or your deployed URL)
  - `jwt` (set after login for authenticated requests)
- All endpoints use GET or POST. For update/delete, use POST with the required payload.
- The collection covers all user/admin flows and new endpoints.

---

## 🛠️ Troubleshooting & Debugging

- **401 Unauthorized:** Ensure you are sending a valid JWT token in the `Authorization` header. Login first and set the `jwt` variable in Postman.
- **415 Unsupported Media Type:** Make sure you are sending JSON payloads with the `Content-Type: application/json` header.
- **404 Not Found:** Double-check endpoint URLs and ensure the backend is running. For admin actions, use the correct POST endpoints (e.g., `/product/delete`).
- **User/Order Deletion:** Use the new POST endpoints for delete actions. Admin and user flows are separated in the collection.

---

## 🧪 Testing

### Backend Testing
```bash
cd backend
dotnet test
```

### Frontend Testing
```bash
cd frontend
npm test
```

---

## 🚀 Deployment

### Backend Deployment
1. Build the application:
   ```bash
   dotnet publish -c Release
   ```
2. Deploy to Azure App Service or your preferred hosting platform

### Frontend Deployment
1. Build the application:
   ```bash
   npm run build
   ```
2. Deploy the `dist` folder to your hosting platform

---

## 🔒 Security Considerations

- Change the JWT secret key in production
- Use HTTPS in production
- Implement proper CORS policies
- Use Azure Key Vault for sensitive configuration
- Implement rate limiting
- Add input validation and sanitization
- Use secure headers

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

## 📄 License

This project is licensed under the MIT License.

---

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API documentation at `/swagger`

---

## 🔄 Updates and Maintenance

- Keep dependencies updated
- Monitor Azure service usage and costs
- Regular security updates
- Performance monitoring and optimization 