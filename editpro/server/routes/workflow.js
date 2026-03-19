const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { auth, adminOnly } = require('../middleware/auth');

// Helper to create notification
async function createNotification(recipientId, type, data) {
  try {
    await Notification.create({
      recipient: recipientId,
      type,
      project: data.project,
      application: data.application,
      relatedUser: data.relatedUser,
      title: data.title,
      message: data.message,
      actionUrl: data.actionUrl
    });
  } catch (err) {
    console.error('Error creating notification:', err.message);
  }
}

// TASKER: Get available projects to bid on
router.get('/available', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers can view available projects' });
    }
    
    const projects = await Project.find({ 
      workflowStatus: 'tasker-applications',
      assignedTasker: null 
    })
      .populate('client', 'name email business')
      .select('-rawFiles')
      .sort({ createdAt: -1 });
    
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Get projects pending admin review
router.get('/pending-review', auth, adminOnly, async (req, res) => {
  try {
    const projects = await Project.find({ 
      workflowStatus: 'pending-admin-review' 
    })
      .populate('client', 'name email business')
      .sort({ createdAt: -1 });
    
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Approve project for tasker applications (move to tasker-applications stage)
router.put('/:id/approve-for-taskers', auth, adminOnly, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { 
        workflowStatus: 'tasker-applications',
        $push: {
          workflowHistory: {
            stage: 'tasker-applications',
            changedBy: req.user._id,
            notes: 'Admin approved project for tasker bidding'
          }
        }
      },
      { new: true }
    ).populate('client');

    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Notify client
    await createNotification(project.client._id, 'project-uploaded', {
      project: project._id,
      title: 'Project Approved for Tasker Applications',
      message: `Your project "${project.title}" has been approved and is now open for tasker bids.`,
      actionUrl: `/portal/projects/${project._id}`
    });

    res.json({ message: 'Project approved for tasker applications', project });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// TASKER: Apply for a project
router.post('/:projectId/apply', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers can apply' });
    }

    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.workflowStatus !== 'tasker-applications') {
      return res.status(400).json({ message: 'Project is not open for applications' });
    }

    // Check if already applied
    const existingApp = await Application.findOne({
      project: req.params.projectId,
      tasker: req.user._id
    });
    if (existingApp) {
      return res.status(409).json({ message: 'You have already applied for this project' });
    }

    const { proposedBid, coverLetter, portfolio, estimatedDays, experience } = req.body;
    
    const application = await Application.create({
      project: req.params.projectId,
      tasker: req.user._id,
      proposedBid,
      coverLetter,
      portfolio,
      estimatedDays,
      experience
    });

    // Add application to project
    await Project.findByIdAndUpdate(
      req.params.projectId,
      { $push: { applicationIds: application._id } }
    );

    // Notify admin
    await createNotification(project.client._id, 'tasker-applied', {
      project: project._id,
      application: application._id,
      relatedUser: req.user._id,
      title: `New Tasker Application - ${project.title}`,
      message: `${req.user.name} has applied to work on your project.`,
      actionUrl: `/admin/projects/${project._id}/applications`
    });

    res.status(201).json({ message: 'Application submitted', application });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Get applications for a project
router.get('/:projectId/applications', auth, adminOnly, async (req, res) => {
  try {
    const applications = await Application.find({ 
      project: req.params.projectId 
    })
      .populate('tasker', 'name email business avatar');
    
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Approve tasker for project
router.put('/applications/:appId/approve', auth, adminOnly, async (req, res) => {
  try {
    const application = await Application.findByIdAndUpdate(
      req.params.appId,
      { 
        status: 'approved',
        approvedAt: new Date()
      },
      { new: true }
    ).populate('tasker').populate('project');

    if (!application) return res.status(404).json({ message: 'Application not found' });

    // Update project: assign tasker and change status
    await Project.findByIdAndUpdate(
      application.project._id,
      {
        assignedTasker: application.tasker._id,
        workflowStatus: 'tasker-assigned',
        $push: {
          workflowHistory: {
            stage: 'tasker-assigned',
            changedBy: req.user._id,
            notes: `Tasker ${application.tasker.name} assigned to project`
          }
        }
      }
    );

    // Notify tasker
    await createNotification(application.tasker._id, 'application-approved', {
      project: application.project._id,
      application: application._id,
      title: `Application Approved - ${application.project.title}`,
      message: 'Congratulations! Your application has been approved. You can now download the project files.',
      actionUrl: `/tasker/projects/${application.project._id}`
    });

    res.json({ message: 'Application approved', application });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: Reject tasker application
router.put('/applications/:appId/reject', auth, adminOnly, async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.appId,
      { 
        status: 'rejected',
        rejectedAt: new Date(),
        rejectionReason
      },
      { new: true }
    ).populate('tasker').populate('project');

    if (!application) return res.status(404).json({ message: 'Application not found' });

    // Notify tasker
    await createNotification(application.tasker._id, 'application-rejected', {
      project: application.project._id,
      application: application._id,
      title: `Application Rejected - ${application.project.title}`,
      message: `Unfortunately, your application was not selected. Reason: ${rejectionReason || 'N/A'}`,
      actionUrl: `/tasker/projects`
    });

    res.json({ message: 'Application rejected', application });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// TASKER: Mark project as in-progress (when starting work)
router.put('/:projectId/start-work', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.assignedTasker.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not assigned to this project' });
    }

    const updated = await Project.findByIdAndUpdate(
      req.params.projectId,
      {
        workflowStatus: 'in-progress',
        $push: {
          workflowHistory: {
            stage: 'in-progress',
            changedBy: req.user._id,
            notes: 'Tasker started work on project'
          }
        }
      },
      { new: true }
    ).populate('client');

    // Notify client
    await createNotification(updated.client._id, 'tasker-applied', {
      project: project._id,
      relatedUser: req.user._id,
      title: `Work Started - ${project.title}`,
      message: 'Your assigned tasker has started working on the project.',
      actionUrl: `/portal/projects/${project._id}`
    });

    res.json({ message: 'Work started', project: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// TASKER: Get tasker's assigned projects
router.get('/tasker/my-projects', auth, async (req, res) => {
  try {
    if (req.user.role !== 'tasker') {
      return res.status(403).json({ message: 'Only taskers can access this' });
    }

    const projects = await Project.find({ 
      assignedTasker: req.user._id 
    })
      .populate('client', 'name email business')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
