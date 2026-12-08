const Doctor = require('../models/Doctor');
const { cache, CACHE_KEYS } = require('../config/cache');

/**
 * GET /api/v1/doctors
 * Returns all doctors, utilizing node-cache (TTL 60s) with X-Cache header.
 */
const getAllDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(CACHE_KEYS.DOCTORS_ALL);

    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedDoctors.length,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(CACHE_KEYS.DOCTORS_ALL, doctors, 60);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Updates a doctor's availability or profile and invalidates the doctors:all cache key.
 */
const updateDoctor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowedFields = ['isAvailable', 'consultationFee', 'specialization', 'name'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one valid field to update (e.g., isAvailable).',
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    // Invalidate cached doctors list so next GET returns fresh data with X-Cache: MISS
    cache.del(CACHE_KEYS.DOCTORS_ALL);

    return res.status(200).json({
      success: true,
      message: 'Doctor updated successfully.',
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllDoctors, updateDoctor };
