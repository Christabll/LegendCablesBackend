import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  timestamp: string;
}

export class ResponseUtil {
  static success<T>(
    res: Response,
    data: T,
    message = 'Success',
    statusCode = 200
  ): Response {
    const response: ApiResponse<T> = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(response);
  }

  static error(
    res: Response,
    error: string,
    statusCode = 400,
    message = 'Error'
  ): Response {
    const response: ApiResponse = {
      success: false,
      message,
      error,
      timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(response);
  }

  static created<T>(res: Response, data: T, message = 'Created'): Response {
    return this.success(res, data, message, 201);
  }

  static noContent(res: Response): Response {
    return res.status(204).send();
  }

  static unauthorized(res: Response, message = 'Unauthorized'): Response {
    return this.error(res, 'Authentication required', 401, message);
  }

  static forbidden(res: Response, message = 'Forbidden'): Response {
    return this.error(res, 'Access denied', 403, message);
  }

  static notFound(res: Response, message = 'Not found'): Response {
    return this.error(res, 'Resource not found', 404, message);
  }

  static serverError(res: Response, error: string): Response {
    return this.error(res, error, 500, 'Internal server error');
  }
}