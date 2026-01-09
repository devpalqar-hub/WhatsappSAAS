# WhatsApp Bulk SaaS - Multi-Tenant Backend

## Project Overview
Production-ready multi-tenant SaaS platform for WhatsApp bulk messaging with NestJS, TypeScript, Prisma, MySQL, Redis, and WebSocket.

## Architecture Principles
- Clean Architecture with modular design
- Multi-tenant data isolation
- Role-based access control (Super Admin, Client Admin, Operator)
- Queue-based message processing
- Real-time WebSocket updates

## Tech Stack
- **Framework**: NestJS (TypeScript)
- **Database**: MySQL with Prisma ORM
- **Cache/Queue**: Redis
- **Authentication**: JWT
- **Real-time**: WebSocket
- **Documentation**: Swagger/OpenAPI
- **External API**: WhatsApp Cloud API

## Core Features
1. Super Admin: Manage plans, pricing, global settings
2. Client Tenants: Email verification (OTP), WhatsApp API config
3. Contact Management: Multiple lists per client
4. Template Builder: Marketing/Utility/Auth templates with media, buttons, variables
5. Template Verification: Pending/Approved/Rejected workflow
6. Campaign Management: Scheduled bulk campaigns
7. Message Delivery: Queue-based with WhatsApp Cloud API
8. Real-time Updates: WebSocket for message status tracking
9. Analytics: Campaign metrics and usage tracking
10. Compliance: Opt-in/opt-out handling
11. Webhooks: WhatsApp callback processing
12. Audit Logs: Detailed activity tracking

## Development Guidelines
- Follow NestJS best practices
- Use DTOs for validation
- Implement proper error handling
- Add comprehensive logging
- Secure sensitive data
- Optimize database queries
- Implement caching strategies
- Handle rate limiting
