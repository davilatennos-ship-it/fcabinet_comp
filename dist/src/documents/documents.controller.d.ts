import type { Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { ConfigService } from '@nestjs/config';
import { DocumentsService } from './documents.service';
export declare class DocumentsController {
    private readonly documentsService;
    private readonly authService;
    private readonly configService;
    constructor(documentsService: DocumentsService, authService: AuthService, configService: ConfigService);
    qrTrigger(identificador: string, res: Response): Promise<void>;
    getValidatedDocument(applicationId: string, identificador: string, token: string, res: Response): Promise<void>;
}
