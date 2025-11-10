import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { ResponseUtil } from '../utils/response';
import { asyncHandler } from '../middleware/error.middleware';

export class AuthController {
  static login = asyncHandler(
    async (req: Request, res: Response) => {
      const { phoneNumber } = req.body;

      const result = await AuthService.loginOrCreate(phoneNumber);

      ResponseUtil.success(
        res,
        {
          user: {
            id: result.user.id,
            phoneNumber: result.user.phone_number,
          },
          token: result.token,
          refreshToken: result.refreshToken,
        },
        'Login successful'
      );
    }
  );

  static refreshToken = asyncHandler(
    async (req: Request, res: Response) => {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        ResponseUtil.error(res, 'Refresh token required', 400);
        return;
      }

      const newToken = await AuthService.refreshAccessToken(refreshToken);

      ResponseUtil.success(
        res,
        { token: newToken },
        'Token refreshed successfully'
      );
    }
  );

  static verifyToken = asyncHandler(
    async (req: Request, res: Response) => {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        ResponseUtil.unauthorized(res);
        return;
      }

      const token = authHeader.split(' ')[1];

      try {
        const decoded = AuthService.verifyToken(token);
        ResponseUtil.success(res, { valid: true, user: decoded }, 'Token is valid');
      } catch (error) {
        ResponseUtil.unauthorized(res, 'Invalid token');
      }
    }
  );
}
