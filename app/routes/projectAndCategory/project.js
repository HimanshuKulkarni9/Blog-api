const express = require('express');
const router = express.Router();
const { Project } = require('../../controller');
const { imageConversionMiddlewareMultiple } = require('../../middlewares/upload');
const { verifyAdmin, verifyToken } = require('../../middlewares/jwtAuth');

// Get projects by category and subcategory
router.get('/filter', Project.getProjectsByCategoryAndSubcategory);

// Get projects by category and type
router.get('/categorybytype', Project.getProjectsByCategoryAndType);

// Get all current projects
router.get('/current', Project.getCurrentProjects);

router.get('/all', Project.getAllProjects);

// Get all past projects
router.get('/past', Project.getPastProjects);

// Get project by ID
router.get('/:id', Project.getProjectById);

// Create a new project
router.post('/createProject', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Project.createProject);

// Update a project
router.put('/:id', verifyToken, verifyAdmin, imageConversionMiddlewareMultiple, Project.updateProject);

// Delete a project
router.delete('/:id', verifyToken, verifyAdmin, Project.deleteProject);



module.exports = router;
