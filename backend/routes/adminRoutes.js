const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const {
    getSystemStats,
    getAllUsers, deleteUser, toggleUserBlock, toggleUserActive, getUserApplications,
    getAllCompanies, toggleCompanyBlock, deleteCompany, updateCompanyApprovalStatus,
    getAllJobsAdmin, deleteJobAdmin, toggleJobStatus, toggleJobVisibilityAdmin,
    getAllApplicationsAdmin, updateApplicationStatusAdmin,
    getAllResumes,
    getSettings, updateSettings,
    getAllRoles, createRole, updateRole, deleteRole
} = require('../controllers/adminController');

// All admin routes require auth + admin middleware
router.use(auth, admin);

// Stats
router.get('/stats', getSystemStats);

// User Management
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.patch('/users/:id/block', toggleUserBlock);
router.patch('/users/:id/active', toggleUserActive);
router.get('/users/:id/applications', getUserApplications);

// Company Management
router.get('/companies', getAllCompanies);
router.patch('/companies/:id/block', toggleCompanyBlock);
router.delete('/companies/:id', deleteCompany);
router.patch('/companies/:id/approval', updateCompanyApprovalStatus);

// Job Management
router.get('/jobs', getAllJobsAdmin);
router.delete('/jobs/:id', deleteJobAdmin);
router.patch('/jobs/:id/status', toggleJobStatus);
router.patch('/jobs/:id/toggle-visibility', toggleJobVisibilityAdmin);

// Application Management
router.get('/applications', getAllApplicationsAdmin);
router.patch('/applications/:id/status', updateApplicationStatusAdmin);

// Resume Management
router.get('/resumes', getAllResumes);

// System Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// Role Management
router.get('/roles', getAllRoles);
router.post('/roles', createRole);
router.put('/roles/:id', updateRole);
router.delete('/roles/:id', deleteRole);

module.exports = router;
