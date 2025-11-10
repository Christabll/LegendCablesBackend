import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AppError } from './error.middleware';

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const message = error.details.map((detail) => detail.message).join(', ');
      return next(new AppError(message, 400));
    }

    next();
  };
};

// Common validation schemas
export const schemas = {
  login: Joi.object({
    phoneNumber: Joi.string()
      .pattern(/^\+?[\d]{10,15}$/)
      .required()
      .messages({
        'string.pattern.base': 'Phone number must be 10-15 digits',
        'any.required': 'Phone number is required',
      }),
  }),

  verifyOtp: Joi.object({
    phoneNumber: Joi.string()
      .pattern(/^\+?[\d]{10,15}$/)
      .required(),
    otp: Joi.string()
      .length(6)
      .pattern(/^\d+$/)
      .required()
      .messages({
        'string.length': 'OTP must be 6 digits',
        'string.pattern.base': 'OTP must contain only numbers',
      }),
  }),

  scan: Joi.object({
    scannedPhone: Joi.string()
      .pattern(/^\+?[\d]{10,15}$/)
      .required()
      .messages({
        'string.pattern.base': 'Scanned phone number must be valid',
      }),
  }),
};