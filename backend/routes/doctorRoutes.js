const express = require('express');
const { getAllDoctors, updateDoctor } = require('../controllers/doctorController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', getAllDoctors);
router.patch('/:id', authGuard, authorize('doctor', 'admin'), updateDoctor);

module.exports = router;
