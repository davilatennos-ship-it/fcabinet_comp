import { ConfigService } from '@nestjs/config';
export declare class DocumentsService {
    private readonly configService;
    constructor(configService: ConfigService);
    getValidatedDocument(applicationId: string, identificador: string, token: string): Promise<Response>;
}
