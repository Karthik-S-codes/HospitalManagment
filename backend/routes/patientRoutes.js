const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/patientController');

router.get('/', ctrl.getAllPatients);
router.get('/:id', ctrl.getPatientById);
router.get('/:id/procedure-details', ctrl.getPatientDetailsByProcedure);
router.post('/', ctrl.createPatient);
router.put('/:id', ctrl.updatePatient);
router.delete('/:id', ctrl.deletePatient);

module.exports = router;
