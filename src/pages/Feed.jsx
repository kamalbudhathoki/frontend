import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PostCard } from '../components/PostCard';
import { CreatePostForm } from '../components/CreatePostForm';
import { EditPostModal } from '../components/EditPostModal';
import { Button } from '../components/ui/button';
import { Loader } from '../components/ui/loader';
import { Alert, AlertDescription } from '../components/ui/alert';
import {
  fetchPostsStart,
  fetchPostsSuccess,
  fetchPostsFailure,
  deletePostSuccess,
} from '../store/slices/postSlice';
import postService from '../services/postService';

export function Feed() {
  const dispatch = useDispatch();
  const { posts, isLoading, error, totalPages, currentPage } = useSelector(
    (state) => state.posts
  );
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [editingPost, setEditingPost] = useState(null);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async (page = 1) => {
    try {
      dispatch(fetchPostsStart());
      const response = await postService.getAllPosts(page);
      dispatch(
        fetchPostsSuccess({
          posts: response.data || response,
          totalPages: response.totalPages || 1,
          currentPage: page,
        })
      );
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load posts';
      dispatch(fetchPostsFailure(errorMessage));
    }
  };

  const handleDelete = (postId) => {
    dispatch(deletePostSuccess(postId));
  };

  const handlePostCreated = () => {
    loadPosts(1);
  };

  const handleEditSuccess = () => {
    loadPosts(currentPage);
  };

  const handlePageChange = (newPage) => {
    loadPosts(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      {/* Create Post Section */}
      {isAuthenticated ? (
        <CreatePostForm onPostCreated={handlePostCreated} />
      ) : (
        <div className="mb-6 p-6 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            Sign in to create and interact with posts
          </p>
          <div className="flex gap-2 justify-center">
            <Link to="/login">
              <Button variant="outline">Login</Button>
            </Link>
            <Link to="/register">
              <Button>Register</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Loading State */}
      {isLoading && posts.length === 0 ? (
        <div className="flex justify-center py-12">
          <Loader size="lg" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            No posts yet. Be the first to post!
          </p>
          {isAuthenticated && (
            <Button onClick={() => document.querySelector('textarea')?.focus()}>
              Create Post
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Posts List */}
          <div className="mb-6">
            {posts.map((post, index) => (
              <PostCard
                key={post._id || post.id || `post-${index}`}
                post={post}
                onEdit={setEditingPost}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex gap-2 justify-center mb-8">
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  Page {currentPage} of {totalPages}
                </span>
              </div>
              <Button
                variant="outline"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      {/* Edit Post Modal */}
      {editingPost && (
        <EditPostModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  );
}
