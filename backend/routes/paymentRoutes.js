const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/paymentController');

router.get('/', ctrl.getAllPayments);
router.post('/', ctrl.createPayment);
router.patch('/:id/status', ctrl.updatePaymentStatus);
router.delete('/:id', ctrl.deletePayment);

module.exports = router;
