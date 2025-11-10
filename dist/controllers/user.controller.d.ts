import { Response } from 'express';
export declare class UserController {
    /**
     * Get current user profile
     */
    static getProfile: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
    /**
     * Update user profile (currently only phone number updates are supported)
     */
    static updateProfile: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
    /**
     * Delete user account
     */
    static deleteAccount: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=user.controller.d.ts.map