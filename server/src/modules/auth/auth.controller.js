import * as authService from './auth.service.js';

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getUserById(req.user.id);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    // Stateless JWT, so logout is primarily client-side. We could invalidate tokens in a DB but keeping it simple.
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};
