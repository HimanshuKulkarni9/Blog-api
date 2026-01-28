const { Project, Category, SubCategory } = require('../../model');
const { handleResponse, getPaginationParams } = require('../../utils/helper');
const { deleteFiles } = require('../../middlewares/upload');

// Get all projects
exports.getAllProjects = async (req, res) => {
    try {
        // const { limit, skip } = getPaginationParams(req);

        const projects = await Project.find();
        // const total = await Project.countDocuments();

        const categories = await Category.find();
        const subcategories = await SubCategory.find();

        const categoryMap = Object.fromEntries(categories.map(cat => [cat._id.toString(), cat.category]));
        const subcategoryMap = Object.fromEntries(subcategories.map(sub => [sub._id.toString(), sub.name]));

        const projectsWithCategoryAndSubcategory = projects.map(project => ({
            _id: project._id,
            name: project.name,
            description: project.description,
            images: project.images,
            type: project.type,
            categoryId: project.category,
            categoryName: categoryMap[project.category?.toString()] || null,
            subcategoryId: project.subcategory,
            subcategoryName: subcategoryMap[project.subcategory?.toString()] || null,
        }));

        return handleResponse(res, 200, "Projects retrieved successfully.", projectsWithCategoryAndSubcategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching projects.", err.message);
    }
};


// Get all current projects
exports.getCurrentProjects = async (req, res) => {
    try {
        // const { limit, skip } = getPaginationParams(req);

        const projects = await Project.find({ type: "current" }).sort({ createdAt: -1 });

        // const total = await Project.countDocuments({ type: "current" });

        const categories = await Category.find();
        const subcategories = await SubCategory.find();

        const categoryMap = Object.fromEntries(categories.map(cat => [cat._id.toString(), cat.category]));
        const subcategoryMap = Object.fromEntries(subcategories.map(sub => [sub._id.toString(), sub.name]));

        const projectsWithCategoryAndSubcategory = projects.map(project => ({
            _id: project._id,
            name: project.name,
            description: project.description,
            images: project.images,
            type: project.type,
            categoryId: project.category,
            categoryName: categoryMap[project.category?.toString()] || null,
            subcategoryId: project.subcategory,
            subcategoryName: subcategoryMap[project.subcategory?.toString()] || null,
        }));

        return handleResponse(res, 200, "Current projects retrieved successfully.", { data: projectsWithCategoryAndSubcategory, });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching current projects.", err.message);
    }
};


// Get all past projects
exports.getPastProjects = async (req, res) => {
    try {
        // const { limit, skip } = getPaginationParams(req);

        const projects = await Project.find({ type: "past" }).sort({ createdAt: -1 });

        // const total = await Project.countDocuments({ type: "past" });

        const categories = await Category.find();
        const subcategories = await SubCategory.find();

        const categoryMap = Object.fromEntries(categories.map(cat => [cat._id.toString(), cat.category]));
        const subcategoryMap = Object.fromEntries(subcategories.map(sub => [sub._id.toString(), sub.name]));

        const projectsWithCategoryAndSubcategory = projects.map(project => ({
            _id: project._id,
            name: project.name,
            description: project.description,
            images: Array.isArray(project.images) && project.images.length > 0 ? [project.images[0]] : [],
            type: project.type,
            categoryId: project.category,
            categoryName: categoryMap[project.category?.toString()] || null,
            subcategoryId: project.subcategory,
            subcategoryName: subcategoryMap[project.subcategory?.toString()] || null,
        }));

        return handleResponse(res, 200, "Past projects retrieved successfully.", { data: projectsWithCategoryAndSubcategory, });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching past projects.", err.message);
    }
};


// Get project by ID
exports.getProjectById = async (req, res) => {
    try {
        // Fetch project by ID
        const project = await Project.findById(req.params.id);
        if (!project) {
            return handleResponse(res, 404, "Project not found.");
        }

        // Fetch all categories and subcategories to map their names
        const categories = await Category.find();
        const subcategories = await SubCategory.find();

        // Create maps for categories and subcategories
        const categoryMap = {};
        categories.forEach(cat => { categoryMap[cat._id.toString()] = cat.category; });

        const subcategoryMap = {};
        subcategories.forEach(sub => { subcategoryMap[sub._id.toString()] = sub.name; });

        // Merge category and subcategory data into the project
        const projectWithCategoryAndSubcategory = {
            _id: project._id,
            name: project.name,
            description: project.description,
            images: project.images,
            type: project.type,
            categoryId: project.category,
            categoryName: categoryMap[project.category.toString()] || null,
            subcategoryId: project.subcategory,
            subcategoryName: subcategoryMap[project.subcategory.toString()] || null,
        };

        return handleResponse(res, 200, "Project retrieved successfully.", projectWithCategoryAndSubcategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching project.", err.message);
    }
};


// Create a new project
exports.createProject = async (req, res) => {
    const { name, description, type, category, subcategory } = req.body;

    // Ensure category and subcategory are valid
    try {
        // Validate if category exists in Category collection
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
            return res.status(400).json({ status: 400, message: 'Category not found with the provided ID.' });
        }

        // Validate if subcategory exists in SubCategory collection and is associated with the provided category
        const subcategoryExists = await SubCategory.findOne({ _id: subcategory, category: category });
        if (!subcategoryExists) {
            return res.status(400).json({ status: 400, message: 'Subcategory not found or does not belong to the specified category.' });
        }

        // Ensure images are processed correctly
        const images = req.convertedFiles?.images || [];

        // Create the project
        const newProject = new Project({ name, description, images, type, category, subcategory });

        const savedProject = await newProject.save();
        return res.status(201).json({ status: 201, message: 'Project created successfully.', data: savedProject });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: 500, message: 'Error creating project.', error: err.message });
    }
};

// Update a project with only changed fields
exports.updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return handleResponse(res, 404, "Project not found.");
        }

        const { name, description, type, category, subcategory } = req.body;
        const newImageUrls = req.convertedFiles?.images;

        if (newImageUrls && newImageUrls.length > 0) {
            if (project.images?.length > 0) {
                await deleteFiles(project.images);
            }
            project.images = newImageUrls;
        }

        project.name = name || project.name;
        project.description = description || project.description;
        project.type = type || project.type;
        project.category = category || project.category;
        project.subcategory = subcategory || project.subcategory;

        const updated = await project.save();
        return handleResponse(res, 200, "Project updated successfully.", updated);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error updating project.", err.message);
    }
};

// Delete a project
exports.deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return handleResponse(res, 404, "Project not found.");

        if (project.images?.length > 0) {
            await deleteFiles(project.images);
        }

        await project.deleteOne();
        return handleResponse(res, 200, "Project deleted successfully.", project);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error deleting project.", err.message);
    }
};

// Get projects filtered by category and subcategory
exports.getProjectsByCategoryAndSubcategory = async (req, res) => {
    const { categoryId, subcategoryId } = req.query;

    if (!categoryId && !subcategoryId) {
        return handleResponse(res, 400, "Please provide at least categoryId or subcategoryId to filter.");
    }

    try {
        // const { limit, skip } = getPaginationParams(req);

        const filter = {};
        if (categoryId) filter.category = categoryId;
        if (subcategoryId) filter.subcategory = subcategoryId;

        const projects = await Project.find(filter).sort({ createdAt: -1 });

        // const total = await Project.countDocuments(filter);

        const categories = await Category.find();
        const subcategories = await SubCategory.find();

        const categoryMap = Object.fromEntries(categories.map(cat => [cat._id.toString(), cat.category]));
        const subcategoryMap = Object.fromEntries(subcategories.map(sub => [sub._id.toString(), sub.name]));

        const projectsWithCategoryAndSubcategory = projects.map(project => ({
            _id: project._id,
            name: project.name,
            description: project.description,
            images: project.images,
            type: project.type,
            categoryId: project.category,
            categoryName: categoryMap[project.category?.toString()] || null,
            subcategoryId: project.subcategory,
            subcategoryName: subcategoryMap[project.subcategory?.toString()] || null,
        }));

        return handleResponse(res, 200, "Projects retrieved successfully.", projectsWithCategoryAndSubcategory);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching projects.", err.message);
    }
};


exports.getProjectsByCategoryAndType = async (req, res) => {
    const { categoryId, type } = req.query;

    if (!categoryId || !type) {
        return handleResponse(res, 400, "Both categoryId and type are required.");
    }

    const allowedTypes = ['current', 'past'];
    if (!allowedTypes.includes(type)) {
        return handleResponse(res, 400, "Type must be either 'current' or 'past'.");
    }

    try {
        // const { limit, skip } = getPaginationParams(req);

        const projects = await Project.find({ category: categoryId, type }).sort({ createdAt: -1 });

        // const total = await Project.countDocuments({ category: categoryId, type });

        const categories = await Category.find();
        const subcategories = await SubCategory.find();

        const categoryMap = Object.fromEntries(categories.map(cat => [cat._id.toString(), cat.category]));
        const subcategoryMap = Object.fromEntries(subcategories.map(sub => [sub._id.toString(), sub.name]));

        const projectsWithCategoryAndSubcategory = projects.map(project => ({
            _id: project._id,
            name: project.name,
            description: project.description,
            images: project.images,
            type: project.type,
            categoryId: project.category,
            categoryName: categoryMap[project.category?.toString()] || null,
            subcategoryId: project.subcategory,
            subcategoryName: subcategoryMap[project.subcategory?.toString()] || null,

        }));

        return handleResponse(res, 200, "Projects retrieved successfully.", projectsWithCategoryAndSubcategory,);
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching projects.", err.message);
    }
};
