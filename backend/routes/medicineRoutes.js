const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/medicineController');

router.get('/', ctrl.getAllMedicines);
router.get('/:id', ctrl.getMedicineById);
router.post('/', ctrl.createMedicine);
router.put('/:id', ctrl.updateMedicine);
router.delete('/:id', ctrl.deleteMedicine);

module.exports = router;
