import * as UserModel from '../models/user.model.js';

export const getProfile = async (req, res, next) => {
  try {
    const user = await UserModel.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }
    
    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Valid email is required' });
    }

    const updatedUser = await UserModel.updateUserProfile(req.user.id, name, email);
    res.status(200).json({ success: true, data: updatedUser });
  } catch (error) {
    // 23505 is PostgreSQL unique violation code
    if (error.code === '23505') {
      return res.status(409).json({ success: false, message: 'Email address already in use' });
    }
    next(error);
  }
};
