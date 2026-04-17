const express = require('express');
const { uploadFile, getFiles } = require('../controllers/fileController');
const { protect } = require('../middleware/auth');
const upload = require('../config/multer');

const router = express.Router();

const uploadMiddleware = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Upload failed.' });
    }
    return next();
  });
};

router.route('/')
  .get(protect, getFiles)
  .post(protect, uploadMiddleware, uploadFile);

module.exports = router;
