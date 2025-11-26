import { applyDecorators, SetMetadata } from '@nestjs/common';

export enum AuthTypeEnum {
    PUBLIC = 'public',
    STATIC = 'static',
    POPO = 'popo',
}

export const AUTH_TYPE_KEY = 'AUTH_TYPE';
export const STATIC_TOKEN_ENUM_KEY = 'static_token_enum';

export const AuthType = (auth_type: AuthTypeEnum) => {
    return applyDecorators(SetMetadata(AUTH_TYPE_KEY, auth_type));
};