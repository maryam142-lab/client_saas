const express = require('express');
const router = express.Router();
const { getMessages, createMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.route('/:projectId').get(protect, getMessages);
router.route('/').post(protect, createMessage);

module.exports = router;
