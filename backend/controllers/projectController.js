const Project = require('../models/Project');
const Client = require('../models/Client');

exports.getProjects = async (req, res) => {
  try {
    if (req.user.role === 'client') {
      const client = await Client.findOne({ clientUserId: req.user._id }).select('_id');
      if (!client) {
        return res.json([]);
      }
      const projects = await Project.find({ clientId: client._id }).populate('clientId');
      return res.json(projects);
    }

    // Get all projects for clients that belong to the user
    const clients = await Client.find({ userId: req.user._id }).select('_id');
    const clientIds = clients.map(client => client._id);
    const projects = await Project.find({ clientId: { $in: clientIds } }).populate('clientId');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('clientId');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    if (req.user.role === 'client') {
      const client = await Client.findOne({ _id: project.clientId._id, clientUserId: req.user._id });
      if (!client) {
        return res.status(404).json({ message: 'Project not found' });
      }
    } else {
      // Check if the project's client belongs to the user
      const client = await Client.findOne({ _id: project.clientId._id, userId: req.user._id });
      if (!client) {
        return res.status(404).json({ message: 'Project not found' });
      }
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProject = async (req, res) => {
  const { title, name, description, status, clientId } = req.body;

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can create projects' });
    }
    const projectTitle = title || name;
    if (!projectTitle || !clientId) {
      return res.status(400).json({ message: 'title and clientId are required' });
    }
    if (status && !['Pending', 'In Progress', 'Completed'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending, In Progress, or Completed' });
    }
    // Check if client exists and belongs to user
    const client = await Client.findOne({ _id: clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const project = await Project.create({
      title: projectTitle,
      description,
      status,
      clientId,
    });
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProject = async (req, res) => {
  const { title, name, description, status } = req.body;

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update projects' });
    }
    const projectTitle = title || name;
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    if (status && !['Pending', 'In Progress', 'Completed'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending, In Progress, or Completed' });
    }
    // Check if the project's client belongs to the user
    const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const update = { description, status };
    if (projectTitle) {
      update.title = projectTitle;
    }
    const updatedProject = await Project.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete projects' });
    }
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    // Check if the project's client belongs to the user
    const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
