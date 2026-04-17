const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  attachments: [
    {
      filename: String,
      url: String,
      mimetype: String,
    },
  ],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Message', messageSchema);
