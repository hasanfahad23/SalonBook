import { User } from '../models/User.js';

// @desc    Get all registered customers
// @route   GET /api/users
// @access  Private (Admin only)
export const getAllUsers = async (req, res, next) => {
  try {
    const { search, role, isBlocked } = req.query;

    const query = {};

    if (role && role !== 'all') {
      query.role = role;
    } else {
      // Show customers by default
      query.role = 'customer';
    }

    if (isBlocked !== undefined && isBlocked !== 'all') {
      query.isBlocked = isBlocked === 'true';
    }

    if (search && search.trim() !== '') {
      const q = search.trim();
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user details
// @route   GET /api/users/:id
// @access  Private (Admin only)
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Block a user
// @route   PATCH /api/users/:id/block
// @access  Private (Admin only)
export const blockUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Prevent admin from blocking themselves
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block your own administrator account.'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot block administrator accounts.'
      });
    }

    user.isBlocked = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.name} has been blocked successfully.`,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unblock a user
// @route   PATCH /api/users/:id/unblock
// @access  Private (Admin only)
export const unblockUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    user.isBlocked = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.name} has been unblocked successfully.`,
      data: user
    });
  } catch (error) {
    next(error);
  }
};
