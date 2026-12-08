const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/prescriptionController');

router.get('/', ctrl.getAllPrescriptions);
router.get('/:id', ctrl.getPrescriptionById);
router.post('/', ctrl.createPrescription);
router.post('/:id/items', ctrl.addItemToPrescription);
router.delete('/:id', ctrl.deletePrescription);

module.exports = router;
