import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  posts: [],
  currentPost: null,
  userPosts: [],
  isLoading: false,
  error: null,
  totalPages: 1,
  currentPage: 1,
};

const postSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    fetchPostsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchPostsSuccess: (state, action) => {
      state.isLoading = false;
      state.posts = action.payload.posts;
      state.totalPages = action.payload.totalPages || 1;
      state.currentPage = action.payload.currentPage || 1;
    },
    fetchPostsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchPostDetailStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchPostDetailSuccess: (state, action) => {
      state.isLoading = false;
      state.currentPost = action.payload;
    },
    fetchPostDetailFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    createPostStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    createPostSuccess: (state, action) => {
      state.isLoading = false;
      state.posts.unshift(action.payload);
    },
    createPostFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updatePostStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updatePostSuccess: (state, action) => {
      state.isLoading = false;
      const index = state.posts.findIndex(p => (p.id === action.payload.id) || (p._id === action.payload.id));
      if (index !== -1) {
        state.posts[index] = action.payload;
      }
      state.currentPost = action.payload;
    },
    updatePostFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    deletePostStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deletePostSuccess: (state, action) => {
      state.isLoading = false;
      state.posts = state.posts.filter(p => (p.id !== action.payload) && (p._id !== action.payload));
    },
    deletePostFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    likePostStart: (state) => {
      state.error = null;
    },
    likePostSuccess: (state, action) => {
      const post = state.posts.find(p => (p.id === action.payload.id) || (p._id === action.payload.id));
      if (post) {
        post.likes = action.payload.likes;
        post.isLiked = action.payload.isLiked;
      }
      // Also update currentPost if it matches
      if (state.currentPost && ((state.currentPost.id === action.payload.id) || (state.currentPost._id === action.payload.id))) {
        state.currentPost.likes = action.payload.likes;
        state.currentPost.isLiked = action.payload.isLiked;
      }
    },
    likePostFailure: (state, action) => {
      state.error = action.payload;
    },
    fetchUserPostsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchUserPostsSuccess: (state, action) => {
      state.isLoading = false;
      state.userPosts = action.payload;
    },
    fetchUserPostsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchPostsStart,
  fetchPostsSuccess,
  fetchPostsFailure,
  fetchPostDetailStart,
  fetchPostDetailSuccess,
  fetchPostDetailFailure,
  createPostStart,
  createPostSuccess,
  createPostFailure,
  updatePostStart,
  updatePostSuccess,
  updatePostFailure,
  deletePostStart,
  deletePostSuccess,
  deletePostFailure,
  likePostStart,
  likePostSuccess,
  likePostFailure,
  fetchUserPostsStart,
  fetchUserPostsSuccess,
  fetchUserPostsFailure,
} = postSlice.actions;

export default postSlice.reducer;
