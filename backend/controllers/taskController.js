const Task = require('../models/Task');
const Project = require('../models/Project');
const Client = require('../models/Client');

exports.getTasks = async (req, res) => {
  try {
    const { projectId } = req.query;

    let query = {};

    if (projectId) {
      // Check if project belongs to user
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
      query.projectId = projectId;
    } else {
      if (req.user.role === 'client') {
        const client = await Client.findOne({ clientUserId: req.user._id }).select('_id');
        if (!client) {
          return res.json([]);
        }
        const projects = await Project.find({ clientId: client._id }).select('_id');
        const projectIds = projects.map(project => project._id);
        query.projectId = { $in: projectIds };
      } else {
        // Get all tasks for user's projects
        const clients = await Client.find({ userId: req.user._id }).select('_id');
        const clientIds = clients.map(client => client._id);
        const projects = await Project.find({ clientId: { $in: clientIds } }).select('_id');
        const projectIds = projects.map(project => project._id);
        query.projectId = { $in: projectIds };
      }
    }

    const tasks = await Task.find(query).populate('projectId');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('projectId');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    if (req.user.role === 'client') {
      const client = await Client.findOne({ _id: task.projectId.clientId, clientUserId: req.user._id });
      if (!client) {
        return res.status(404).json({ message: 'Task not found' });
      }
    } else {
      // Check if task's project belongs to user
      const client = await Client.findOne({ _id: task.projectId.clientId, userId: req.user._id });
      if (!client) {
        return res.status(404).json({ message: 'Task not found' });
      }
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTask = async (req, res) => {
  const { title, description, status, projectId } = req.body;

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can create tasks' });
    }
    if (!title || !projectId) {
      return res.status(400).json({ message: 'title and projectId are required' });
    }
    // Check if project exists and belongs to user
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const task = await Task.create({
      title,
      description,
      status,
      projectId,
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTask = async (req, res) => {
  const { title, description, status } = req.body;

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update tasks' });
    }
    if (status && !['To Do', 'In Progress', 'Done'].includes(status)) {
      return res.status(400).json({ message: 'Status must be To Do, In Progress, or Done' });
    }
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    // Check if task's project belongs to user
    const project = await Project.findById(task.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Task not found' });
    }
    const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status },
      { new: true }
    );
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete tasks' });
    }
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    // Check if task's project belongs to user
    const project = await Project.findById(task.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Task not found' });
    }
    const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
