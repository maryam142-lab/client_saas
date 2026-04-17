const File = require('../models/File');
const Project = require('../models/Project');
const Client = require('../models/Client');

exports.uploadFile = async (req, res) => {
  const { projectId } = req.body;

  if (!projectId) {
    return res.status(400).json({ message: 'projectId is required' });
  }
  if (!req.file) {
    return res.status(400).json({ message: 'file is required' });
  }

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can upload files' });
    }
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const key = req.file.filename || req.file.public_id || req.file.path;
    const url = req.file.path;

    const fileDoc = await File.create({
      project: projectId,
      user: req.user._id,
      originalName: req.file.originalname,
      key,
      url,
      size: req.file.size || req.file.bytes || 0,
      mimeType: req.file.mimetype,
    });

    res.status(201).json(fileDoc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFiles = async (req, res) => {
  const { projectId } = req.query;

  if (!projectId) {
    return res.status(400).json({ message: 'projectId is required' });
  }

  try {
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

    const files = await File.find({ project: projectId }).sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
