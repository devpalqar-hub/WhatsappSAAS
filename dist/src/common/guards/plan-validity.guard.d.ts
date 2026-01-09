import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class PlanValidityGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
