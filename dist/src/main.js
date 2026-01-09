"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const logger = new common_1.Logger('Bootstrap');
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    });
    const configService = app.get(config_1.ConfigService);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    const corsOrigin = configService.get('CORS_ORIGIN', '*');
    app.enableCors({
        origin: corsOrigin.split(','),
        credentials: true,
    });
    app.setGlobalPrefix('api/v1');
    const config = new swagger_1.DocumentBuilder()
        .setTitle('WhatsApp Bulk SaaS API')
        .setDescription('Production-ready multi-tenant SaaS platform for WhatsApp bulk messaging with NestJS, TypeScript, Prisma, MySQL, Redis, and WebSocket.')
        .setVersion('1.0')
        .addBearerAuth()
        .addTag('Authentication', 'User authentication and authorization')
        .addTag('Plans', 'Subscription plans management')
        .addTag('Clients', 'Client/Tenant management')
        .addTag('Contacts', 'Contact and contact list management')
        .addTag('Templates', 'WhatsApp message templates')
        .addTag('Campaigns', 'Bulk messaging campaigns')
        .addTag('Messages', 'Individual message management')
        .addTag('Webhooks', 'WhatsApp webhook handlers')
        .addTag('Analytics', 'Campaign and usage analytics')
        .addTag('Admin', 'Super Admin operations')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });
    const port = configService.get('PORT', 3000);
    await app.listen(port);
    logger.log(`🚀 Application is running on: http://localhost:${port}`);
    logger.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
    logger.log(`🔌 WebSocket endpoint: ws://localhost:${port}/messages`);
}
bootstrap();
//# sourceMappingURL=main.js.map