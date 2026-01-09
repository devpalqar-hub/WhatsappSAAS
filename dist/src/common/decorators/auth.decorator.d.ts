import { UserRole } from '../enums';
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: UserRole[]) => import("@nestjs/common").CustomDecorator<string>;
export declare const IS_PUBLIC_KEY = "isPublic";
export declare const Public: () => import("@nestjs/common").CustomDecorator<string>;
export declare const CLIENT_KEY = "client";
export declare const GetClient: () => import("@nestjs/common").CustomDecorator<string>;
