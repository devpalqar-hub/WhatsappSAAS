# Development Commands Reference

## 📦 Package Management

```bash
# Install dependencies
npm install

# Update dependencies
npm update

# Audit for vulnerabilities
npm audit
npm audit fix
```

## 🏃 Running the Application

```bash
# Development mode with hot-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug

# Watch mode without debug
npm run start
```

## 🗄️ Database Commands

```bash
# Generate Prisma Client
npx prisma generate

# Create a new migration
npx prisma migrate dev --name migration_name

# Apply migrations (production)
npx prisma migrate deploy

# Reset database (DANGER: deletes all data)
npx prisma migrate reset

# View database in Prisma Studio
npx prisma studio

# Pull schema from existing database
npx prisma db pull

# Push schema without migrations (dev only)
npx prisma db push

# Seed database
npx prisma db seed
```

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run E2E tests
npm run test:e2e

# Generate coverage report
npm run test:cov
```

## 🔍 Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code with Prettier
npm run format

# Type check
npm run build
```

## 🐳 Docker Commands

```bash
# Build Docker image
docker build -t whatsapp-bulk-saas .

# Run container
docker run -p 3000:3000 whatsapp-bulk-saas

# Using Docker Compose
docker-compose up
docker-compose up -d  # detached mode
docker-compose down
docker-compose logs -f
```

## 🔧 Utility Commands

```bash
# Generate NestJS resource (controller, service, module, dto)
nest generate resource module-name

# Generate controller
nest generate controller controller-name

# Generate service
nest generate service service-name

# Generate module
nest generate module module-name

# Generate guard
nest generate guard guard-name

# Generate interceptor
nest generate interceptor interceptor-name

# Generate filter
nest generate filter filter-name

# Generate pipe
nest generate pipe pipe-name

# Generate middleware
nest generate middleware middleware-name
```

## 📊 Redis Commands

```bash
# Start Redis (local)
redis-server

# Redis CLI
redis-cli

# Test Redis connection
redis-cli ping  # Should return PONG

# Monitor Redis commands
redis-cli monitor

# Clear all Redis data (DANGER)
redis-cli FLUSHALL

# View all keys
redis-cli KEYS '*'

# Get specific key
redis-cli GET key_name
```

## 🗄️ MySQL Commands

```bash
# Start MySQL (macOS)
mysql.server start

# Connect to MySQL
mysql -u root -p

# Show databases
mysql> SHOW DATABASES;

# Use database
mysql> USE whatsapp_bulk_saas;

# Show tables
mysql> SHOW TABLES;

# Describe table structure
mysql> DESCRIBE table_name;

# Create database
mysql> CREATE DATABASE whatsapp_bulk_saas;

# Drop database (DANGER)
mysql> DROP DATABASE whatsapp_bulk_saas;

# Export database
mysqldump -u root -p whatsapp_bulk_saas > backup.sql

# Import database
mysql -u root -p whatsapp_bulk_saas < backup.sql
```

## 🌐 API Testing with cURL

```bash
# Get active plans (public)
curl http://localhost:3000/api/v1/plans/active

# Register user
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!",
    "firstName": "John",
    "lastName": "Doe"
  }'

# Verify email
curl -X POST http://localhost:3000/api/v1/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "otp": "123456"
  }'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }'

# Get current user (authenticated)
curl http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Create plan (Super Admin only)
curl -X POST http://localhost:3000/api/v1/plans \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Starter",
    "type": "BASIC",
    "monthlyPrice": 29.99,
    "yearlyPrice": 299.99,
    "maxContacts": 1000,
    "maxTemplates": 10,
    "maxCampaignsPerMonth": 50,
    "maxMessagesPerMonth": 10000,
    "maxContactLists": 5
  }'
```

## 🔄 Git Commands (Common Workflow)

```bash
# Check status
git status

# Stage changes
git add .
git add file.ts

# Commit changes
git commit -m "feat: add new feature"

# Push to remote
git push origin main

# Pull latest changes
git pull origin main

# Create new branch
git checkout -b feature/new-feature

# Switch branch
git checkout main

# Merge branch
git merge feature/new-feature

# View commit history
git log --oneline

# Discard local changes
git checkout -- file.ts
git restore file.ts
```

## 📝 Logs and Debugging

```bash
# View application logs
npm run start:dev | tee logs/app.log

# Follow logs in real-time
tail -f logs/app.log

# Search logs
grep "ERROR" logs/app.log

# View last N lines
tail -n 100 logs/app.log

# Monitor system resources
htop
top

# Check port usage
lsof -i :3000
netstat -an | grep 3000
```

## 🚀 Production Deployment

```bash
# Build for production
npm run build

# Start production server
NODE_ENV=production npm run start:prod

# Run with PM2 (process manager)
pm2 start dist/main.js --name whatsapp-saas
pm2 list
pm2 logs whatsapp-saas
pm2 restart whatsapp-saas
pm2 stop whatsapp-saas
pm2 delete whatsapp-saas

# Generate production env
cp .env.example .env.production
```

## 🔐 Security Commands

```bash
# Audit dependencies for vulnerabilities
npm audit

# Fix vulnerabilities automatically
npm audit fix

# Check outdated packages
npm outdated

# Update specific package
npm update package-name

# Generate secure random string (for secrets)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 📊 Performance Monitoring

```bash
# Check Node.js process memory
node --inspect dist/main.js

# Heap snapshot
node --inspect --inspect-brk dist/main.js

# Profile CPU
node --prof dist/main.js

# Analyze profile
node --prof-process isolate-*.log
```

## 🧹 Cleanup Commands

```bash
# Remove node_modules
rm -rf node_modules

# Remove build output
rm -rf dist

# Clean everything and reinstall
rm -rf node_modules dist
npm install
npm run build

# Clear npm cache
npm cache clean --force

# Clear Prisma generated files
rm -rf node_modules/@prisma/client
npx prisma generate
```

## 💡 Quick Tips

```bash
# Run multiple commands concurrently
npm run start:dev & redis-server

# Kill process on port 3000 (macOS/Linux)
lsof -ti:3000 | xargs kill -9

# Check environment variables
printenv | grep JWT

# Export database schema diagram
npx prisma-erd-generator

# Benchmark API endpoint
ab -n 1000 -c 10 http://localhost:3000/api/v1/plans/active
```

## 📚 Documentation Commands

```bash
# Generate TypeDoc documentation
npx typedoc --out docs src

# View Swagger docs
open http://localhost:3000/api/docs

# Generate OpenAPI spec
curl http://localhost:3000/api-json > openapi.json
```

---

**Pro Tip**: Create aliases in your `.zshrc` or `.bashrc`:

```bash
alias nrs="npm run start:dev"
alias nrb="npm run build"
alias pgen="npx prisma generate"
alias pmig="npx prisma migrate dev"
alias pstudio="npx prisma studio"
```
