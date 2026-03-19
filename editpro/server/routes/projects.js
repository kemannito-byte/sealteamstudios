const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { auth, adminOnly } = require('../middleware/auth');

// Get all projects (admin sees all, client sees own)
router.get('/', auth, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { client: req.user._id };
    const { status, type, service, page = 1, limit = 20 } = req.query;
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (service) filter.service = service;
    const projects = await Project.find(filter)
      .populate('client', 'name email business avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Project.countDocuments(filter);
    res.json({ projects, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single project
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('client', 'name email business avatar')
      .populate('messages.sender', 'name role');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (req.user.role !== 'admin' && project.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create project
router.post('/', auth, async (req, res) => {
  try {
    const { title, type, service, deadline, styleGuide, clientNotes, pricing, revisionsAllowed } = req.body;
    const project = await Project.create({
      client: req.user._id,
      title, type, service, deadline, styleGuide, clientNotes, pricing,
      revisionsAllowed: revisionsAllowed || 1
    });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update project status/progress (admin)
router.put('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    // Clients can update notes only; admins can update everything
    if (req.user.role === 'admin') {
      Object.assign(project, req.body);
    } else if (project.client.toString() === req.user._id.toString()) {
      if (req.body.clientNotes !== undefined) project.clientNotes = req.body.clientNotes;
    } else {
      return res.status(403).json({ message: 'Access denied' });
    }
    await project.save();
    res.json(project);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Add message to project
router.post('/:id/messages', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    project.messages.push({
      sender: req.user._id,
      senderName: req.user.name,
      senderRole: req.user.role,
      text: req.body.text
    });
    await project.save();
    res.json(project.messages[project.messages.length - 1]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Request revision
router.post('/:id/revisions', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    const usedRevisions = project.revisions.length;
    if (usedRevisions >= project.revisionsAllowed) {
      return res.status(400).json({ message: `Revision limit (${project.revisionsAllowed}) reached` });
    }
    project.revisions.push({ requestedBy: req.user._id, notes: req.body.notes });
    project.status = 'in-progress';
    await project.save();
    res.json({ message: 'Revision requested', revisionsUsed: project.revisions.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin stats
router.get('/admin/stats', auth, adminOnly, async (req, res) => {
  try {
    const [total, byStatus, byService] = await Promise.all([
      Project.countDocuments(),
      Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Project.aggregate([{ $group: { _id: '$service', count: { $sum: 1 } } }])
    ]);
    res.json({ total, byStatus, byService });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
