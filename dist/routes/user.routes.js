"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_middleware_1.authMiddleware);
// GET /api/v1/users/profile - Get current user profile
router.get('/profile', user_controller_1.UserController.getProfile);
// PUT /api/v1/users/profile - Update user profile
router.put('/profile', user_controller_1.UserController.updateProfile);
// DELETE /api/v1/users/profile - Delete user account
router.delete('/profile', user_controller_1.UserController.deleteAccount);
exports.default = router;
//# sourceMappingURL=user.routes.js.map