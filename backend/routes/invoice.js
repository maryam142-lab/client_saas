const express = require('express');
const router = express.Router();
const { getInvoices, createInvoice, updateInvoiceStatus } = require('../controllers/invoiceController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getInvoices).post(protect, createInvoice);
router.route('/:id').put(protect, updateInvoiceStatus);

module.exports = router;
