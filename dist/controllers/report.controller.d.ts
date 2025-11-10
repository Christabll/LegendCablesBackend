import { Request, Response } from 'express';
export declare class ReportController {
    /**
     * Get system-wide statistics (admin-level)
     */
    static getSystemStats: (req: Request, res: Response, next: import("express").NextFunction) => void;
    /**
     * Get date range report
     */
    static getDateRangeReport: (req: Request, res: Response, next: import("express").NextFunction) => void;
    /**
     * Get user-specific report
     */
    static getUserReport: (req: Request, res: Response, next: import("express").NextFunction) => void;
    /**
     * Export scans to CSV
     */
    static exportScansToCsv: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=report.controller.d.ts.map