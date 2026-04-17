const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinary');

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'clientflow',
    resource_type: 'auto',
    allowed_formats: ['jpg', 'jpeg', 'png', 'pdf', 'rar', 'zip', 'doc', 'docx', 'xlsx', 'pptx', 'csv'],
  },
});

const upload = multer({ storage });

module.exports = upload;
