"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseUtil = void 0;
class ResponseUtil {
    static success(res, data, message = 'Success', statusCode = 200) {
        const response = {
            success: true,
            message,
            data,
            timestamp: new Date().toISOString(),
        };
        return res.status(statusCode).json(response);
    }
    static error(res, error, statusCode = 400, message = 'Error') {
        const response = {
            success: false,
            message,
            error,
            timestamp: new Date().toISOString(),
        };
        return res.status(statusCode).json(response);
    }
    static created(res, data, message = 'Created') {
        return this.success(res, data, message, 201);
    }
    static noContent(res) {
        return res.status(204).send();
    }
    static unauthorized(res, message = 'Unauthorized') {
        return this.error(res, 'Authentication required', 401, message);
    }
    static forbidden(res, message = 'Forbidden') {
        return this.error(res, 'Access denied', 403, message);
    }
    static notFound(res, message = 'Not found') {
        return this.error(res, 'Resource not found', 404, message);
    }
    static serverError(res, error) {
        return this.error(res, error, 500, 'Internal server error');
    }
}
exports.ResponseUtil = ResponseUtil;
//# sourceMappingURL=response.js.map