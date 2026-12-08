const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/departmentController');

router.get('/', ctrl.getAllDepartments);
router.get('/:id', ctrl.getDepartmentById);
router.post('/', ctrl.createDepartment);
router.put('/:id', ctrl.updateDepartment);
router.delete('/:id', ctrl.deleteDepartment);

module.exports = router;
