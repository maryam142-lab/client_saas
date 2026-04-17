const Message = require('../models/Message');
const Project = require('../models/Project');
const Client = require('../models/Client');

exports.getMessages = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'client') {
      const client = await Client.findOne({ _id: project.clientId, clientUserId: req.user._id });
      if (!client) {
        return res.status(404).json({ message: 'Project not found' });
      }
    } else {
      const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
      if (!client) {
        return res.status(404).json({ message: 'Project not found' });
      }
    }

    const messages = await Message.find({ projectId })
      .populate('senderId', 'name')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createMessage = async (req, res) => {
  const { projectId, message, attachments } = req.body;

  try {
    if (!projectId || !message) {
      return res.status(400).json({ message: 'projectId and message are required' });
    }
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'client') {
      const client = await Client.findOne({ _id: project.clientId, clientUserId: req.user._id });
      if (!client) {
        return res.status(404).json({ message: 'Project not found' });
      }
    } else {
      const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
      if (!client) {
        return res.status(404).json({ message: 'Project not found' });
      }
    }

    const newMessage = await Message.create({
      senderId: req.user._id,
      projectId,
      message,
      attachments: attachments || [],
    });

    await newMessage.populate('senderId', 'name');
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
