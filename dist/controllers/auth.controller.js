"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("../services/auth.service");
const response_1 = require("../utils/response");
const error_middleware_1 = require("../middleware/error.middleware");
class AuthController {
}
exports.AuthController = AuthController;
_a = AuthController;
AuthController.login = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const { phoneNumber } = req.body;
    const result = await auth_service_1.AuthService.loginOrCreate(phoneNumber);
    response_1.ResponseUtil.success(res, {
        user: {
            id: result.user.id,
            phoneNumber: result.user.phone_number,
        },
        token: result.token,
        refreshToken: result.refreshToken,
    }, 'Login successful');
});
AuthController.refreshToken = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        response_1.ResponseUtil.error(res, 'Refresh token required', 400);
        return;
    }
    const newToken = await auth_service_1.AuthService.refreshAccessToken(refreshToken);
    response_1.ResponseUtil.success(res, { token: newToken }, 'Token refreshed successfully');
});
AuthController.verifyToken = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        response_1.ResponseUtil.unauthorized(res);
        return;
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = auth_service_1.AuthService.verifyToken(token);
        response_1.ResponseUtil.success(res, { valid: true, user: decoded }, 'Token is valid');
    }
    catch (error) {
        response_1.ResponseUtil.unauthorized(res, 'Invalid token');
    }
});
//# sourceMappingURL=auth.controller.js.map