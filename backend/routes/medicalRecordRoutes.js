const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/medicalRecordController');

router.get('/', ctrl.getAllMedicalRecords);
router.get('/:id', ctrl.getMedicalRecordById);
router.post('/', ctrl.createMedicalRecord);
router.put('/:id', ctrl.updateMedicalRecord);
router.delete('/:id', ctrl.deleteMedicalRecord);

module.exports = router;
