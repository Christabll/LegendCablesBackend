"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.schemas = exports.validate = void 0;
const joi_1 = __importDefault(require("joi"));
const error_middleware_1 = require("./error.middleware");
const validate = (schema) => {
    return (req, _res, next) => {
        const { error } = schema.validate(req.body, { abortEarly: false });
        if (error) {
            const message = error.details.map((detail) => detail.message).join(', ');
            return next(new error_middleware_1.AppError(message, 400));
        }
        next();
    };
};
exports.validate = validate;
// Common validation schemas
exports.schemas = {
    login: joi_1.default.object({
        phoneNumber: joi_1.default.string()
            .pattern(/^\+?[\d]{10,15}$/)
            .required()
            .messages({
            'string.pattern.base': 'Phone number must be 10-15 digits',
            'any.required': 'Phone number is required',
        }),
    }),
    verifyOtp: joi_1.default.object({
        phoneNumber: joi_1.default.string()
            .pattern(/^\+?[\d]{10,15}$/)
            .required(),
        otp: joi_1.default.string()
            .length(6)
            .pattern(/^\d+$/)
            .required()
            .messages({
            'string.length': 'OTP must be 6 digits',
            'string.pattern.base': 'OTP must contain only numbers',
        }),
    }),
    scan: joi_1.default.object({
        scannedPhone: joi_1.default.string()
            .pattern(/^\+?[\d]{10,15}$/)
            .required()
            .messages({
            'string.pattern.base': 'Scanned phone number must be valid',
        }),
    }),
};
//# sourceMappingURL=validate.middleware.js.map