const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/doctorController');

router.get('/', ctrl.getAllDoctors);
router.get('/:id', ctrl.getDoctorById);
router.get('/:id/appointments', ctrl.getDoctorAppointmentsByProcedure);
router.post('/', ctrl.createDoctor);
router.put('/:id', ctrl.updateDoctor);
router.delete('/:id', ctrl.deleteDoctor);

module.exports = router;
