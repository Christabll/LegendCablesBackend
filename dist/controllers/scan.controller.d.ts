import { Response } from 'express';
export declare class ScanController {
    static recordScan: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
    static getUserScans: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
    static getScanById: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
    static generateQRCode: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
    static getUserStats: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
    static getScansWithFilters: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
    static deleteScan: (req: import("express").Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=scan.controller.d.ts.map