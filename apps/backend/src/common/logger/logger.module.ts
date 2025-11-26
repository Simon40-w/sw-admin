import { Module } from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';

@Module({
    imports: [
        PinoLoggerModule.forRoot({
            pinoHttp: {
                safe: true,
                transport:
                    process.env.NODE_ENV !== 'production'
                        ? {
                            target: 'pino-pretty',
                            options: {
                                singleLine: true,
                                translateTime: 'SYS:standard',
                                ignore: 'pid,hostname',
                            },
                        }
                        : undefined,
                // 生产环境使用 JSON，开发环境使用 pretty
                // 自动记录请求和响应
                autoLogging: true,
                // 敏感信息脱敏
                redact: {
                    paths: [
                        'req.headers.authorization',
                        'req.body.password',
                        'req.body.oldPassword',
                        'req.body.newPassword',
                        'req.body.token',
                        'req.body.refreshToken',
                    ],
                    remove: true,
                },
                // 自定义日志级别
                level: process.env.NODE_ENV !== 'production' ? 'debug' : 'info',
            },
        }),
    ],
    exports: [PinoLoggerModule],
})
export class LoggerModule { }
