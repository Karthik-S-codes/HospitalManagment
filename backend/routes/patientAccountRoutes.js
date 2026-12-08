const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/patientAccountController');
const { requirePatientAuth } = require('../middleware/auth');

router.get('/', ctrl.listAccounts);
router.post('/register', ctrl.registerAccount);
router.post('/login', ctrl.loginAccount);
router.get('/me', requirePatientAuth, ctrl.getMyProfile);
router.patch('/me/password', requirePatientAuth, ctrl.updatePassword);
router.delete('/:id', ctrl.deleteAccount);

module.exports = router;
