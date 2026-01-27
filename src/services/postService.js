import api from './api';

export const postService = {
  getAllPosts: async (page = 1, limit = 10) => {
    const response = await api.get('/posts', {
      params: { page, limit },
    });
    return response.data;
  },

  createPost: async (content, image = null) => {
    const formData = new FormData();
    formData.append('content', content);
    if (image) {
      formData.append('image', image);
    }
    const response = await api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  searchPosts: async (query) => {
    const response = await api.get('/posts/search', {
      params: { q: query },
    });
    return response.data;
  },

  getUserPosts: async (userId) => {
    const response = await api.get(`/posts/user/${userId}`);
    return response.data;
  },

  getPostById: async (postId) => {
    // Backend doesn't support GET /posts/{postId}
    // Return null - will use Redux cache as fallback
    return null;
  },

  updatePost: async (postId, content, image = null, title = null) => {
    const formData = new FormData();
    formData.append('content', content);
    if (title) {
      formData.append('title', title);
    }
    if (image) {
      formData.append('image', image);
    }
    const response = await api.put(`/posts/${postId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  deletePost: async (postId) => {
    if (!postId) {
      throw new Error('Post ID is required for deletion');
    }
    const response = await api.delete(`/posts/${postId}`);
    return response.data;
  },

  likePost: async (postId) => {
    const response = await api.post(`/posts/like`, { postId });
    return response.data;
  },

  unlikePost: async (postId) => {
    const response = await api.post(`/posts/unlike`, { postId });
    return response.data;
  },

  addComment: async (postId, text) => {
    try {
      const response = await api.post(`/posts/${postId}/comments`, { postId, text });
      console.log('Add comment response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Add comment error:', error.response?.data || error.message);
      throw error;
    }
  },

  deleteComment: async (postId, commentId) => {
    try {
      console.log('Deleting comment with:', { postId, commentId });
      const response = await api.delete(`/posts/${postId}/comments/${commentId}`);
      console.log('Delete comment API response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Delete comment API error:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      throw error;
    }
  },
};

export default postService;
