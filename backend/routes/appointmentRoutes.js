const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/appointmentController');

router.get('/', ctrl.getAllAppointments);
router.get('/:id', ctrl.getAppointmentById);
router.post('/', ctrl.createAppointment);
router.put('/:id', ctrl.updateAppointment);
router.patch('/:id/status', ctrl.updateAppointmentStatus);
router.delete('/:id', ctrl.deleteAppointment);

module.exports = router;
