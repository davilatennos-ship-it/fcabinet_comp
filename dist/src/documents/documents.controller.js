"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const auth_service_1 = require("../auth/auth.service");
const config_1 = require("@nestjs/config");
const documents_service_1 = require("./documents.service");
let DocumentsController = class DocumentsController {
    documentsService;
    authService;
    configService;
    constructor(documentsService, authService, configService) {
        this.documentsService = documentsService;
        this.authService = authService;
        this.configService = configService;
    }
    async qrTrigger(identificador, res) {
        try {
            const username = this.configService.get('AUTH_USERNAME') ?? '';
            const token = await this.authService.getToken(username);
            const externalRes = await this.documentsService.getValidatedDocument('11', identificador, token);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `inline; filename="11-${identificador}.pdf"`);
            const reader = externalRes.body?.getReader();
            if (!reader) {
                throw new Error('Response body is not readable');
            }
            const pump = async () => {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done)
                        break;
                    res.write(value);
                }
                res.end();
            };
            pump();
        }
        catch (error) {
            console.error(`[QR] Error:`, error.message);
            res.status(500).json({
                statusCode: 500,
                message: error.message,
            });
        }
    }
    async getValidatedDocument(applicationId, identificador, token, res) {
        const externalRes = await this.documentsService.getValidatedDocument(applicationId, identificador, token);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${applicationId}-${identificador}.pdf"`);
        const reader = externalRes.body?.getReader();
        if (!reader) {
            throw new Error('Response body is not readable');
        }
        const pump = async () => {
            while (true) {
                const { done, value } = await reader.read();
                if (done)
                    break;
                res.write(value);
            }
            res.end();
        };
        pump();
    }
};
exports.DocumentsController = DocumentsController;
__decorate([
    (0, common_1.Get)('qr/'),
    (0, throttler_1.Throttle)({ default: { limit: 5, ttl: 60000 } }),
    (0, swagger_1.ApiOperation)({ summary: 'QR trigger: authenticate and return document PDF (applicationId=11)' }),
    (0, swagger_1.ApiQuery)({ name: 'id', description: 'Document identifier from QR' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'PDF document', schema: { type: 'string', format: 'binary' } }),
    (0, swagger_1.ApiProduces)('application/pdf'),
    __param(0, (0, common_1.Query)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "qrTrigger", null);
__decorate([
    (0, common_1.Get)(':applicationId/:identificador'),
    (0, throttler_1.Throttle)({ default: { limit: 5, ttl: 60000 } }),
    (0, swagger_1.ApiOperation)({ summary: 'Get validated document PDF' }),
    (0, swagger_1.ApiParam)({ name: 'applicationId', description: 'Application ID' }),
    (0, swagger_1.ApiParam)({ name: 'identificador', description: 'Document identifier' }),
    (0, swagger_1.ApiQuery)({ name: 'token', description: 'Authentication token' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'PDF document', schema: { type: 'string', format: 'binary' } }),
    (0, swagger_1.ApiProduces)('application/pdf'),
    __param(0, (0, common_1.Param)('applicationId')),
    __param(1, (0, common_1.Param)('identificador')),
    __param(2, (0, common_1.Query)('token')),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "getValidatedDocument", null);
exports.DocumentsController = DocumentsController = __decorate([
    (0, swagger_1.ApiTags)('documents'),
    (0, common_1.Controller)('documents'),
    __metadata("design:paramtypes", [documents_service_1.DocumentsService,
        auth_service_1.AuthService,
        config_1.ConfigService])
], DocumentsController);
//# sourceMappingURL=documents.controller.js.map