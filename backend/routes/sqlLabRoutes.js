const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/sqlLabController');

router.get('/queries', ctrl.listQueries);
router.post('/queries/:queryId/execute', ctrl.executeQuery);

router.get('/triggers', ctrl.getTriggersInfo);
router.post('/triggers/test', ctrl.testTriggers);

router.get('/procedures', ctrl.getProceduresInfo);
router.post('/procedures/patient-details', ctrl.callPatientDetailsProcedure);
router.post('/procedures/doctor-appointments', ctrl.callDoctorAppointmentsProcedure);

module.exports = router;
