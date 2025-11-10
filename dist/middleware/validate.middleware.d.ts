import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
export declare const validate: (schema: Joi.ObjectSchema) => (req: Request, _res: Response, next: NextFunction) => void;
export declare const schemas: {
    login: Joi.ObjectSchema<any>;
    verifyOtp: Joi.ObjectSchema<any>;
    scan: Joi.ObjectSchema<any>;
};
//# sourceMappingURL=validate.middleware.d.ts.map