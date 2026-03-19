const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Project = require('../models/Project');
const { auth } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads', req.params.projectId || 'general');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.UPLOAD_MAX_MB) || 500) * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|tiff|tif|cr2|cr3|arw|nef|dng|raw|mp4|mov|avi|mxf|r3d|braw|prores/i;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.test(ext));
  }
});

// Upload raw files to a project
router.post('/raw/:projectId', auth, upload.array('files', 100), async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const newFiles = req.files.map(f => ({
      originalName: f.originalname,
      filename: f.filename,
      path: f.path,
      size: f.size,
      mimetype: f.mimetype,
      type: 'raw'
    }));
    project.rawFiles.push(...newFiles);
    project.fileCount = project.rawFiles.length;
    if (project.status === 'received') project.status = 'received';
    await project.save();
    res.json({ uploaded: newFiles.length, files: newFiles });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload delivered files (admin only)
router.post('/deliver/:projectId', auth, upload.array('files', 100), async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const newFiles = req.files.map(f => ({
      originalName: f.originalname,
      filename: f.filename,
      path: f.path,
      size: f.size,
      mimetype: f.mimetype,
      type: 'delivered'
    }));
    project.deliveredFiles.push(...newFiles);
    project.status = 'review';
    project.progress = 100;
    await project.save();
    res.json({ uploaded: newFiles.length, files: newFiles });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get file download
router.get('/download/:projectId/:filename', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (req.user.role !== 'admin' && project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (project.downloadExpiry && new Date() > project.downloadExpiry) {
      return res.status(410).json({ message: 'Download link expired' });
    }
    const filePath = path.join(__dirname, '../uploads', req.params.projectId, req.params.filename);
    res.download(filePath);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
