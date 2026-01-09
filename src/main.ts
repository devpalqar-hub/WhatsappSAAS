import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);

  // Global Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS
  const corsOrigin = configService.get<string>('CORS_ORIGIN', '*');
  app.enableCors({
    origin: corsOrigin.split(','),
    credentials: true,
  });

  // Global Prefix
  app.setGlobalPrefix('api/v1');

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('WhatsApp Bulk SaaS API')
    .setDescription(
      'Production-ready multi-tenant SaaS platform for WhatsApp bulk messaging with NestJS, TypeScript, Prisma, MySQL, Redis, and WebSocket.',
    )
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

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}`);
  logger.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
  logger.log(`🔌 WebSocket endpoint: ws://localhost:${port}/messages`);
}

bootstrap();
