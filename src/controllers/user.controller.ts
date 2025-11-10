import { Response } from 'express';
import { UserModel } from '../models/User.model';
import { ResponseUtil } from '../utils/response';
import { asyncHandler } from '../middleware/error.middleware';
import { AuthRequest } from '../middleware/auth.middleware';

export class UserController {
  /**
   * Get current user profile
   */
  static getProfile = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const userPhone = req.user!.phoneNumber;
      const user = await UserModel.findByPhoneNumber(userPhone);

      if (!user) {
        ResponseUtil.notFound(res, 'User not found');
        return;
      }

      ResponseUtil.success(
        res,
        {
          id: user.id,
          phoneNumber: user.phone_number,
          createdAt: user.created_at,
          updatedAt: user.updated_at,
        },
        'Profile retrieved successfully'
      );
    }
  );

  /**
   * Update user profile (currently only phone number updates are supported)
   */
  static updateProfile = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const userPhone = req.user!.phoneNumber;
      const { phoneNumber } = req.body;

      // For now, we don't allow phone number changes
      // This could be extended in the future
      if (phoneNumber && phoneNumber !== userPhone) {
        ResponseUtil.error(
          res,
          'Phone number cannot be changed',
          400
        );
        return;
      }

      // Get updated user info
      const user = await UserModel.findByPhoneNumber(userPhone);

      if (!user) {
        ResponseUtil.notFound(res, 'User not found');
        return;
      }

      ResponseUtil.success(
        res,
        {
          id: user.id,
          phoneNumber: user.phone_number,
          createdAt: user.created_at,
          updatedAt: user.updated_at,
        },
        'Profile updated successfully'
      );
    }
  );

  /**
   * Delete user account
   */
  static deleteAccount = asyncHandler(
    async (req: AuthRequest, res: Response) => {
      const userId = req.user!.id;
      const deleted = await UserModel.delete(userId);

      if (!deleted) {
        ResponseUtil.error(res, 'Failed to delete account', 500);
        return;
      }

      ResponseUtil.success(res, null, 'Account deleted successfully');
    }
  );
}

