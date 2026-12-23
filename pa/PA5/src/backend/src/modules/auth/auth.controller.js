import { authService } from './auth.service.js';

export const authController = {
  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      res.status(200).json({
        token: result.token,
        user: result.user,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  },

  async logout(req, res, next) {
    try {
      const authHeader = req.headers.authorization || '';
      const rawToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const result = await authService.logout(req.user?.id, rawToken);
      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  },

  async getMe(req, res, next) {
    try {
      const result = await authService.getMe(req.user?.id);
      res.status(200).json({
        user: result,
        data: result,
        ...result,
      });
    } catch (err) {
      next(err);
    }
  },
};

export default authController;
