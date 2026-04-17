const Client = require('../models/Client');

exports.getClients = async (req, res) => {
  try {
    if (req.user.role === 'client') {
      const client = await Client.findOne({ clientUserId: req.user._id });
      return res.json(client ? [client] : []);
    }

    const clients = await Client.find({
      $or: [{ userId: req.user._id }, { userId: { $exists: false } }, { userId: null }],
    });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getClient = async (req, res) => {
  try {
    let client = null;
    if (req.user.role === 'client') {
      client = await Client.findOne({ _id: req.params.id, clientUserId: req.user._id });
    } else {
      client = await Client.findOne({
        _id: req.params.id,
        $or: [{ userId: req.user._id }, { userId: { $exists: false } }, { userId: null }],
      });
    }
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createClient = async (req, res) => {
  const { name, email, phone, company } = req.body;

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can create clients' });
    }
    if (!name || !email) {
      return res.status(400).json({ message: 'name and email are required' });
    }
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email' });
    }
    const client = await Client.create({
      name,
      email,
      phone,
      company,
      userId: req.user._id,
    });
    res.status(201).json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateClient = async (req, res) => {
  const { name, email, phone, company, assignToMe } = req.body;

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update clients' });
    }
    if (email) {
      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Please enter a valid email' });
      }
    }
    const update = { name, email, phone, company };
    if (assignToMe) {
      update.userId = req.user._id;
    }
    const client = await Client.findOneAndUpdate(
      {
        _id: req.params.id,
        $or: [{ userId: req.user._id }, { userId: { $exists: false } }, { userId: null }],
      },
      update,
      { new: true }
    );
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteClient = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete clients' });
    }
    const client = await Client.findOneAndDelete({
      _id: req.params.id,
      $or: [{ userId: req.user._id }, { userId: { $exists: false } }, { userId: null }],
    });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }
    res.json({ message: 'Client removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
