"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const validate_middleware_1 = require("../middleware/validate.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const router = (0, express_1.Router)();
// POST /api/v1/auth/login - Login or register
router.post('/login', rateLimiter_middleware_1.authLimiter, (0, validate_middleware_1.validate)(validate_middleware_1.schemas.login), auth_controller_1.AuthController.login);
// POST /api/v1/auth/refresh - Refresh access token
router.post('/refresh', auth_controller_1.AuthController.refreshToken);
// GET /api/v1/auth/verify - Verify token
router.get('/verify', auth_controller_1.AuthController.verifyToken);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map