import { ConfigService } from '@nestjs/config';
import { LoggerService } from '../logging/logger.service';
export declare class AuthService {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService, logger: LoggerService);
    private decryptPassword;
    authenticate(username: string, password: string): Promise<any>;
    getToken(username: string): Promise<string>;
}
