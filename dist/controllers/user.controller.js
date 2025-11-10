"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const User_model_1 = require("../models/User.model");
const response_1 = require("../utils/response");
const error_middleware_1 = require("../middleware/error.middleware");
class UserController {
}
exports.UserController = UserController;
_a = UserController;
/**
 * Get current user profile
 */
UserController.getProfile = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const userPhone = req.user.phoneNumber;
    const user = await User_model_1.UserModel.findByPhoneNumber(userPhone);
    if (!user) {
        response_1.ResponseUtil.notFound(res, 'User not found');
        return;
    }
    response_1.ResponseUtil.success(res, {
        id: user.id,
        phoneNumber: user.phone_number,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
    }, 'Profile retrieved successfully');
});
/**
 * Update user profile (currently only phone number updates are supported)
 */
UserController.updateProfile = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const userPhone = req.user.phoneNumber;
    const { phoneNumber } = req.body;
    // For now, we don't allow phone number changes
    // This could be extended in the future
    if (phoneNumber && phoneNumber !== userPhone) {
        response_1.ResponseUtil.error(res, 'Phone number cannot be changed', 400);
        return;
    }
    // Get updated user info
    const user = await User_model_1.UserModel.findByPhoneNumber(userPhone);
    if (!user) {
        response_1.ResponseUtil.notFound(res, 'User not found');
        return;
    }
    response_1.ResponseUtil.success(res, {
        id: user.id,
        phoneNumber: user.phone_number,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
    }, 'Profile updated successfully');
});
/**
 * Delete user account
 */
UserController.deleteAccount = (0, error_middleware_1.asyncHandler)(async (req, res) => {
    const userId = req.user.id;
    const deleted = await User_model_1.UserModel.delete(userId);
    if (!deleted) {
        response_1.ResponseUtil.error(res, 'Failed to delete account', 500);
        return;
    }
    response_1.ResponseUtil.success(res, null, 'Account deleted successfully');
});
//# sourceMappingURL=user.controller.js.map