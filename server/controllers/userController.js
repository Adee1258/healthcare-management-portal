const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');

// @desc    Get all users (Admin)
// @route   GET /api/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
  try {
    const { role, isActive, page = 1, limit = 20, search } = req.query;
    const query = {};

    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(query),
    ]);

    return paginatedResponse(res, users, { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch users', 500);
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (Admin)
const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    let profile = null;
    if (user.role === 'doctor') {
      profile = await Doctor.findOne({ user: user._id });
    } else if (user.role === 'patient') {
      profile = await Patient.findOne({ user: user._id });
    }

    return successResponse(res, { ...user.toJSON(), profile });
  } catch (error) {
    return errorResponse(res, 'Failed to fetch user', 500);
  }
};

// @desc    Toggle user active status
// @route   PUT /api/users/:id/toggle-status
// @access  Private (Admin)
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (user.role === 'admin') {
      return errorResponse(res, 'Cannot deactivate admin accounts', 403);
    }

    user.isActive = !user.isActive;
    await user.save();

    return successResponse(res, user, `User ${user.isActive ? 'activated' : 'deactivated'} successfully`);
  } catch (error) {
    return errorResponse(res, 'Failed to toggle user status', 500);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (user.role === 'admin') {
      return errorResponse(res, 'Cannot delete admin accounts', 403);
    }

    // Delete associated profiles
    await Doctor.deleteOne({ user: user._id });
    await Patient.deleteOne({ user: user._id });
    await user.deleteOne();

    return successResponse(res, null, 'User deleted successfully');
  } catch (error) {
    return errorResponse(res, 'Failed to delete user', 500);
  }
};

// @desc    Update patient profile
// @route   PUT /api/users/patient/profile
// @access  Private (Patient)
const updatePatientProfile = async (req, res) => {
  try {
    const {
      dateOfBirth, gender, bloodGroup, height, weight,
      address, emergencyContact, insuranceInfo, allergies,
      currentMedications, chronicConditions,
    } = req.body;

    const updateData = {};
    if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth;
    if (gender !== undefined) updateData.gender = gender;
    if (bloodGroup !== undefined) updateData.bloodGroup = bloodGroup;
    if (height !== undefined) updateData.height = height;
    if (weight !== undefined) updateData.weight = weight;
    if (address !== undefined) updateData.address = address;
    if (emergencyContact !== undefined) updateData.emergencyContact = emergencyContact;
    if (insuranceInfo !== undefined) updateData.insuranceInfo = insuranceInfo;
    if (allergies !== undefined) updateData.allergies = allergies;
    if (currentMedications !== undefined) updateData.currentMedications = currentMedications;
    if (chronicConditions !== undefined) updateData.chronicConditions = chronicConditions;

    const patient = await Patient.findOneAndUpdate(
      { user: req.user._id },
      updateData,
      { new: true, runValidators: true, upsert: true }
    );

    return successResponse(res, patient, 'Patient profile updated');
  } catch (error) {
    console.error('Update patient profile error:', error);
    return errorResponse(res, 'Failed to update patient profile', 500);
  }
};

// @desc    Get patient profile
// @route   GET /api/users/patient/profile
// @access  Private (Patient)
const getPatientProfile = async (req, res) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return errorResponse(res, 'Patient profile not found', 404);
    }
    return successResponse(res, patient);
  } catch (error) {
    return errorResponse(res, 'Failed to fetch patient profile', 500);
  }
};

module.exports = {
  getAllUsers,
  getUser,
  toggleUserStatus,
  deleteUser,
  updatePatientProfile,
  getPatientProfile,
};
