const express = require('express');
const router = express.Router();
const energyController = require('../controllers/energyController');

// Form nhập dữ liệu
router.get('/form', energyController.showForm);
router.post('/save', energyController.saveData);

// Form query
router.get('/report', energyController.reportForm);

// Lấy dữ liệu báo cáo
router.get('/report/data', energyController.getReportData);

module.exports = router;
