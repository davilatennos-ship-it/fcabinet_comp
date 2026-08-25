"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const CryptoJS = __importStar(require("crypto-js"));
const logger_service_1 = require("../logging/logger.service");
const MASTER_KEY = 'fcabinet-master-key-2026';
let AuthService = class AuthService {
    configService;
    logger;
    constructor(configService, logger) {
        this.configService = configService;
        this.logger = logger;
    }
    decryptPassword() {
        const encrypted = this.configService.get('AUTH_PASSWORD_ENC');
        if (!encrypted) {
            throw new Error('AUTH_PASSWORD_ENC no está configurado en .env');
        }
        const decrypted = CryptoJS.AES.decrypt(encrypted, MASTER_KEY).toString(CryptoJS.enc.Utf8);
        if (!decrypted) {
            throw new Error('Error al desencriptar AUTH_PASSWORD_ENC — MASTER_KEY inválida o valor corrupto');
        }
        return decrypted;
    }
    async authenticate(username, password) {
        const baseUrl = this.configService.get('API_BASE_URL');
        const authEndpoint = this.configService.get('AUTH_ENDPOINT');
        const body = new URLSearchParams();
        body.set('username', username);
        body.set('password', password);
        const response = await fetch(`${baseUrl}${authEndpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });
        if (!response.ok) {
            const text = await response.text().catch(() => '');
            this.logger.error('Authentication failed', { status: response.status, username, body: text });
            throw new Error(`Authentication failed: ${response.status}{username=${username}}`);
        }
        return response.json();
    }
    async getToken(username) {
        const baseUrl = this.configService.get('API_BASE_URL');
        const authEndpoint = this.configService.get('AUTH_ENDPOINT');
        const password = this.decryptPassword();
        const url = `${baseUrl}${authEndpoint}`;
        const body = new URLSearchParams();
        body.set('username', username);
        body.set('password', password);
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });
        if (!response.ok) {
            const errBody = await response.text().catch(() => '');
            this.logger.error('getToken failed', { status: response.status, body: errBody });
            throw new Error(`Authentication failed: ${response.status}`);
        }
        const json = await response.json();
        const raw = json.token || json.access_token || json;
        return String(raw);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        logger_service_1.LoggerService])
], AuthService);
//# sourceMappingURL=auth.service.js.map