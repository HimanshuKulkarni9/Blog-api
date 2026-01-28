const { Project } = require("../../model");
const { handleResponse } = require("../../utils/helper");

// Count all projects
exports.getProjectCount = async (req, res) => {
    try {
        const count = await Project.countDocuments({}); 
        return handleResponse(res, 200, "Project count retrieved successfully.", { totalProjects: count });
    } catch (err) {
        console.error(err);
        return handleResponse(res, 500, "Error fetching project count.", err.message);
    }
};