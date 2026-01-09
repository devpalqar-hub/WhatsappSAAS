"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlanValidityGuard = void 0;
const common_1 = require("@nestjs/common");
let PlanValidityGuard = class PlanValidityGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            throw new common_1.ForbiddenException('User not found');
        }
        if (user.role === 'SUPER_ADMIN') {
            return true;
        }
        if (!user.client) {
            throw new common_1.ForbiddenException('No client associated with user');
        }
        if (user.client.isSuspended) {
            throw new common_1.ForbiddenException('Account is suspended');
        }
        const daysRemaining = Math.ceil((new Date(user.client.planExpiryDate).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24));
        if (daysRemaining <= 0) {
            throw new common_1.ForbiddenException('Plan has expired');
        }
        request.planDaysRemaining = daysRemaining;
        return true;
    }
};
exports.PlanValidityGuard = PlanValidityGuard;
exports.PlanValidityGuard = PlanValidityGuard = __decorate([
    (0, common_1.Injectable)()
], PlanValidityGuard);
//# sourceMappingURL=plan-validity.guard.js.map