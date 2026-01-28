const { NewsAndStories, Project, Events } = require('../../model');
const { handleResponse } = require('../../utils/helper');

// Fetch latest posts from all collections
exports.getLatestPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    // const latestNews = await NewsAndStories.find().sort({ createdAt: -1 }).skip(skip).limit(limit);
    const latestProject = await Project.find().sort({ createdAt: -1 }).skip(skip).limit(limit);
    // const latestEvent = await Events.find().sort({ createdAt: -1 }).skip(skip).limit(limit);


    const allPosts = [...latestProject];

    const sortedPosts = allPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const paginatedPosts = sortedPosts.slice(0, limit);

    handleResponse(res, 200, 'Latest posts fetched successfully.', {
      currentPage: page,
      totalPosts: allPosts.length,
      totalPages: Math.ceil(allPosts.length / limit),
      posts: paginatedPosts,
    });
  } catch (error) {
    console.error(error);
    handleResponse(res, 500, 'Error fetching latest posts.', error.message);
  }
};

// Fetch individual post by ID 
exports.getPostById = async (req, res) => {
  try {
    const { postId, collectionType } = req.params;

    if (!postId || !collectionType) {
      return handleResponse(res, 400, 'Post ID and collection type are required.');
    }

    let post = null;

    // Determine which collection to search based on collectionType
    if (collectionType === 'news') {
      post = await NewsAndStories.findById(postId);
    } else if (collectionType === 'project') {
      post = await Project.findById(postId);
    } else if (collectionType === 'event') {
      post = await Events.findById(postId);
    }

    // If post doesn't exist in the specified collection
    if (!post) {
      return handleResponse(res, 404, 'Post not found in the selected collection.');
    }

    handleResponse(res, 200, `Post from ${collectionType} fetched successfully.`, post);
  } catch (error) {
    console.error(error);
    handleResponse(res, 500, 'Error fetching the post.', error.message);
  }
};

exports.getPostDetails = async (req, res) => {
  try {
    const { postId } = req.params;

    if (!postId) {
      return handleResponse(res, 400, 'Post ID is required.');
    }

    // Fetch the post from all collections by matching the postId
    const newsPost = await NewsAndStories.findById(postId);
    if (newsPost) {
      return handleResponse(res, 200, 'Post fetched successfully.', newsPost);
    }

    const projectPost = await Project.findById(postId);
    if (projectPost) {
      return handleResponse(res, 200, 'Post fetched successfully.', projectPost);
    }

    const eventPost = await Events.findById(postId);
    if (eventPost) {
      return handleResponse(res, 200, 'Post fetched successfully.', eventPost);
    }

    // If no post is found in any collection
    return handleResponse(res, 404, 'Post not found.');
  } catch (error) {
    console.error('Error fetching post details:', error);
    return handleResponse(res, 500, 'An error occurred while fetching the post details.', error.message);
  }
};
