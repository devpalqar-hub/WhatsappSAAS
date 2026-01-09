"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const bull_1 = require("@nestjs/bull");
const schedule_1 = require("@nestjs/schedule");
const database_module_1 = require("./database/database.module");
const redis_module_1 = require("./modules/redis/redis.module");
const email_module_1 = require("./modules/email/email.module");
const auth_module_1 = require("./modules/auth/auth.module");
const plans_module_1 = require("./modules/plans/plans.module");
const whatsapp_module_1 = require("./modules/whatsapp/whatsapp.module");
const websocket_module_1 = require("./modules/websocket/websocket.module");
const contacts_module_1 = require("./modules/contacts/contacts.module");
const templates_module_1 = require("./modules/templates/templates.module");
const campaigns_module_1 = require("./modules/campaigns/campaigns.module");
const messages_module_1 = require("./modules/messages/messages.module");
const webhooks_module_1 = require("./modules/webhooks/webhooks.module");
const analytics_module_1 = require("./modules/analytics/analytics.module");
const audit_module_1 = require("./modules/audit/audit.module");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const roles_guard_1 = require("./common/guards/roles.guard");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
const transform_interceptor_1 = require("./common/interceptors/transform.interceptor");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            throttler_1.ThrottlerModule.forRoot([{
                    ttl: 60000,
                    limit: 100,
                }]),
            schedule_1.ScheduleModule.forRoot(),
            bull_1.BullModule.forRootAsync({
                useFactory: () => ({
                    redis: {
                        host: process.env.BULL_QUEUE_REDIS_HOST || 'localhost',
                        port: parseInt(process.env.BULL_QUEUE_REDIS_PORT || '6379'),
                    },
                }),
            }),
            database_module_1.DatabaseModule,
            redis_module_1.RedisModule,
            email_module_1.EmailModule,
            auth_module_1.AuthModule,
            plans_module_1.PlansModule,
            whatsapp_module_1.WhatsappModule,
            websocket_module_1.WebsocketModule,
            contacts_module_1.ContactsModule,
            templates_module_1.TemplatesModule,
            campaigns_module_1.CampaignsModule,
            messages_module_1.MessagesModule,
            webhooks_module_1.WebhooksModule,
            analytics_module_1.AnalyticsModule,
            audit_module_1.AuditModule,
        ],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: roles_guard_1.RolesGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
            {
                provide: core_1.APP_FILTER,
                useClass: http_exception_filter_1.AllExceptionsFilter,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: logging_interceptor_1.LoggingInterceptor,
            },
            {
                provide: core_1.APP_INTERCEPTOR,
                useClass: transform_interceptor_1.TransformInterceptor,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map