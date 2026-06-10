# Docker Setup for E-Commerce Application

This guide explains how to run the e-commerce application using Docker.

## Prerequisites

- Docker Desktop installed and running
- Docker Compose (usually included with Docker Desktop)

## Project Structure

```
ecommerce-app/
├── backend/
│   ├── Dockerfile
│   └── ... (other backend files)
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── ... (other frontend files)
├── docker-compose.yml
├── .dockerignore
└── README-Docker.md
```

## Quick Start

1. **Clone and navigate to the project:**
   ```bash
   cd ecommerce-app
   ```

2. **Build and start all services:**
   ```bash
   docker-compose up --build
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - SQL Server: localhost:1433

## Services

### 1. SQL Server Database
- **Port:** 1433
- **Image:** mcr.microsoft.com/mssql/server:2022-latest
- **Credentials:** 
  - Username: `sa`
  - Password: `YourStrong@Passw0rd`
- **Database:** ECommerceDB (created automatically)

### 2. Backend API (.NET)
- **Port:** 5000
- **Image:** Custom .NET 8.0 application
- **Features:**
  - JWT Authentication
  - Entity Framework Core
  - Azure AI Services integration
  - Product management
  - User management

### 3. Frontend (React)
- **Port:** 3000
- **Image:** Custom React application with Nginx
- **Features:**
  - React Router
  - Tailwind CSS
  - Responsive design
  - User authentication
  - Shopping cart

## Docker Commands

### Build and Start
```bash
# Build and start all services
docker-compose up --build

# Start in detached mode
docker-compose up -d --build

# Start only specific services
docker-compose up backend frontend
```

### Stop Services
```bash
# Stop all services
docker-compose down

# Stop and remove volumes (database data)
docker-compose down -v
```

### View Logs
```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs sqlserver

# Follow logs in real-time
docker-compose logs -f
```

### Rebuild Services
```bash
# Rebuild specific service
docker-compose build backend

# Rebuild and start
docker-compose up --build backend
```

## Environment Variables

### Backend Environment Variables
- `ASPNETCORE_ENVIRONMENT`: Development/Production
- `ConnectionStrings__DefaultConnection`: Database connection string
- `JWT__Secret`: JWT signing key
- `JWT__Issuer`: JWT issuer
- `JWT__Audience`: JWT audience

### Frontend Environment Variables
- `REACT_APP_API_URL`: Backend API URL

## Database Setup

The database will be automatically created when the backend starts. The application includes:
- User authentication tables
- Product catalog
- Shopping cart
- Order management
- Category management

## Troubleshooting

### Common Issues

1. **Port conflicts:**
   - Ensure ports 3000, 5000, and 1433 are not in use
   - Change ports in docker-compose.yml if needed

2. **Database connection issues:**
   - Wait for SQL Server to fully start (may take 30-60 seconds)
   - Check if the connection string is correct

3. **Frontend not loading:**
   - Check if the backend is running
   - Verify the API URL in frontend environment

4. **Build failures:**
   - Clear Docker cache: `docker system prune -a`
   - Rebuild without cache: `docker-compose build --no-cache`

### Useful Commands

```bash
# Check running containers
docker ps

# Check container logs
docker logs <container_name>

# Access container shell
docker exec -it <container_name> /bin/bash

# Check Docker network
docker network ls

# Clean up unused resources
docker system prune
```

## Production Deployment

For production deployment:

1. **Update environment variables:**
   - Use strong JWT secrets
   - Configure production database
   - Set proper CORS origins

2. **Security considerations:**
   - Use secrets management
   - Configure HTTPS
   - Set up proper firewall rules

3. **Performance optimization:**
   - Use multi-stage builds
   - Configure proper resource limits
   - Set up monitoring and logging

## Development Workflow

1. **Make code changes**
2. **Rebuild affected services:**
   ```bash
   docker-compose build backend
   docker-compose up backend
   ```
3. **Test changes**
4. **Commit and push**

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [.NET Docker Images](https://hub.docker.com/_/microsoft-dotnet)
- [Node.js Docker Images](https://hub.docker.com/_/node) 