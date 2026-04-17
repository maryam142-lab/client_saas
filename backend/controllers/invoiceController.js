const Invoice = require('../models/Invoice');
const Project = require('../models/Project');
const Client = require('../models/Client');

exports.getInvoices = async (req, res) => {
  try {
    if (req.user.role === 'client') {
      const client = await Client.findOne({ clientUserId: req.user._id }).select('_id');
      if (!client) {
        return res.json([]);
      }
      const projects = await Project.find({ clientId: client._id }).select('_id');
      const projectIds = projects.map(project => project._id);
      const invoices = await Invoice.find({ projectId: { $in: projectIds } }).populate('projectId');
      return res.json(invoices);
    }

    // Get all invoices for user's projects
    const clients = await Client.find({ userId: req.user._id }).select('_id');
    const clientIds = clients.map(client => client._id);
    const projects = await Project.find({ clientId: { $in: clientIds } }).select('_id');
    const projectIds = projects.map(project => project._id);

    const invoices = await Invoice.find({ projectId: { $in: projectIds } }).populate('projectId');
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createInvoice = async (req, res) => {
  const { projectId, amount, dueDate, status } = req.body;

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can create invoices' });
    }
    if (!projectId || amount === undefined) {
      return res.status(400).json({ message: 'projectId and amount are required' });
    }
    if (status && !['Paid', 'Unpaid'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Paid or Unpaid' });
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

    const invoice = await Invoice.create({
      projectId,
      amount,
      dueDate,
      status,
    });
    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateInvoiceStatus = async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Status is required' });
  }
  if (!['Paid', 'Unpaid'].includes(status)) {
    return res.status(400).json({ message: 'Status must be Paid or Unpaid' });
  }

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update invoices' });
    }
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    // Check if invoice's project belongs to user
    const project = await Project.findById(invoice.projectId);
    const client = await Client.findOne({ _id: project.clientId, userId: req.user._id });
    if (!client) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    const updatedInvoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(updatedInvoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
