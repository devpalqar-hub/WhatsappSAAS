# Quick Start Guide

## 🚀 Getting Started

### Prerequisites Checklist
- ✅ Node.js v18+ installed
- ✅ MySQL v8+ running
- ✅ Redis v7+ running
- ✅ WhatsApp Business API account
- ✅ SMTP email service configured

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Edit .env with your credentials
   nano .env
   ```

3. **Setup Database**
   ```bash
   # Generate Prisma Client
   npx prisma generate
   
   # Run migrations
   npx prisma migrate dev --name init
   
   # (Optional) Seed data
   npx prisma db seed
   ```

4. **Start Services**
   ```bash
   # Terminal 1: Redis
   redis-server
   
   # Terminal 2: MySQL
   mysql.server start
   
   # Terminal 3: Application
   npm run start:dev
   ```

5. **Access Application**
   - API: http://localhost:3000/api/v1
   - Swagger Docs: http://localhost:3000/api/docs
   - WebSocket: ws://localhost:3000/messages

## 🧪 Testing the API

### 1. Register a Client

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "client@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe",
    "businessName": "My Business",
    "planId": "uuid-of-plan"
  }'
```

### 2. Verify Email

```bash
curl -X POST http://localhost:3000/api/v1/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "client@example.com",
    "otp": "123456"
  }'
```

### 3. Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "client@example.com",
    "password": "SecurePass123!"
  }'
```

## 📊 Project Status

### ✅ Completed Features
- Core NestJS application structure
- Multi-tenant database schema with Prisma
- JWT authentication with refresh tokens
- Email OTP verification
- Role-based access control (RBAC)
- Redis integration for caching and queues
- WhatsApp Cloud API service
- WebSocket gateway for real-time updates
- Plans management module
- Global exception filters and interceptors
- Swagger/OpenAPI documentation
- Environment configuration
- Build system configured and tested

### 🚧 Next Steps (To Be Implemented)
1. **Contacts Module**: Contact and ContactList CRUD operations
2. **Templates Module**: Template builder and verification workflow
3. **Campaigns Module**: Campaign creation and scheduling
4. **Messages Module**: Message processing and status tracking
5. **Webhooks Module**: WhatsApp webhook handlers
6. **Analytics Module**: Usage metrics and campaign analytics
7. **Audit Module**: Comprehensive audit logging
8. **Bull Queues**: Message processing workers
9. **Database Seeders**: Initial data population
10. **Unit & E2E Tests**: Comprehensive test coverage
11. **Docker Setup**: Containerization for deployment
12. **CI/CD Pipeline**: Automated testing and deployment

## 🔧 Development Workflow

### Running in Development
```bash
npm run start:dev
```

### Building for Production
```bash
npm run build
npm run start:prod
```

### Database Management
```bash
# Create migration
npx prisma migrate dev --name migration-name

# Reset database (CAUTION!)
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
```

### Code Quality
```bash
# Lint
npm run lint

# Format
npm run format

# Type check
npm run build
```

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     API Gateway (NestJS)                    │
│  ┌────────────┐ ┌──────────┐ ┌────────────┐ ┌───────────┐ │
│  │   Auth     │ │  Plans   │ │  Contacts  │ │ Templates │ │
│  │  Module    │ │  Module  │ │   Module   │ │  Module   │ │
│  └────────────┘ └──────────┘ └────────────┘ └───────────┘ │
│  ┌────────────┐ ┌──────────┐ ┌────────────┐ ┌───────────┐ │
│  │ Campaigns  │ │ Messages │ │  Webhooks  │ │ Analytics │ │
│  │  Module    │ │  Module  │ │   Module   │ │  Module   │ │
│  └────────────┘ └──────────┘ └────────────┘ └───────────┘ │
└─────────────────────────────────────────────────────────────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
     ┌────▼─────┐    ┌────▼─────┐    ┌────▼─────┐
     │  MySQL   │    │  Redis   │    │WebSocket │
     │ Database │    │  Cache   │    │ Gateway  │
     └──────────┘    └──────────┘    └──────────┘
                           │
                     ┌─────▼──────┐
                     │ WhatsApp   │
                     │ Cloud API  │
                     └────────────┘
```

## 📝 Important Notes

1. **Security**: Change all default secrets in `.env` before production
2. **Database**: Ensure MySQL is configured with proper charset (utf8mb4)
3. **Redis**: Configure persistence for production use
4. **Rate Limiting**: Adjust limits based on your infrastructure
5. **CORS**: Configure allowed origins in production
6. **Logging**: Monitor logs for errors and performance issues

## 🆘 Common Issues

### Database Connection Failed
- Check MySQL is running: `mysql -u root -p`
- Verify DATABASE_URL in `.env`
- Ensure database exists: `CREATE DATABASE whatsapp_bulk_saas;`

### Redis Connection Failed
- Check Redis is running: `redis-cli ping`
- Verify REDIS_HOST and REDIS_PORT in `.env`

### Build Errors
- Clear node_modules: `rm -rf node_modules && npm install`
- Regenerate Prisma: `npx prisma generate`
- Check TypeScript version: `npm list typescript`

## 📚 Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [WhatsApp Cloud API Docs](https://developers.facebook.com/docs/whatsapp/cloud-api)
- [Redis Documentation](https://redis.io/docs)

---

Need help? Check the main README.md or API documentation at `/api/docs`
