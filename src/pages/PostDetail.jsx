import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Loader } from '../components/ui/loader';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Textarea } from '../components/ui/textarea';
import { Heart, Trash2 } from 'lucide-react';
import postService from '../services/postService';
import { likePostStart, likePostSuccess } from '../store/slices/postSlice';

export function PostDetail() {
  const { postId } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const posts = useSelector((state) => state.posts?.posts || []);

  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const isOwner = user && post && (user._id === post.author?._id || user.id === post.author?.id);
  const isLiked = post?.isLiked || false;

  useEffect(() => {
    const loadPost = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Try to find post in Redux store (cached from Feed)
        const cachedPost = posts.find(p => (p._id === postId || p.id === postId));
        if (cachedPost) {
          console.log('Post found in cache');
          setPost(cachedPost);
          return;
        }
        
        // Backend doesn't support fetching individual posts
        // User must navigate from Feed to view post
        setError('Post not found. Please visit from the feed to view full details.');
      } catch (err) {
        console.error('Load post error:', err);
        setError('Failed to load post. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    if (postId) {
      loadPost();
    }
  }, [postId, posts]);

  const handleLike = async () => {
    if (!post) return;
    try {
      dispatch(likePostStart());
      const id = post._id || post.id;
      if (isLiked) {
        const res = await postService.unlikePost(id);
        dispatch(likePostSuccess({ id, likes: res.likesCount, isLiked: false }));
        setPost((prev) => prev ? { ...prev, likes: res.likesCount, isLiked: false } : prev);
      } else {
        const res = await postService.likePost(id);
        dispatch(likePostSuccess({ id, likes: res.likesCount, isLiked: true }));
        setPost((prev) => prev ? { ...prev, likes: res.likesCount, isLiked: true } : prev);
      }
    } catch (err) {
      console.error('Error liking post (detail):', err.response?.data || err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !post) return;
    try {
      setIsSubmittingComment(true);
      const id = post._id || post.id;
      const res = await postService.addComment(id, commentText.trim());
      
      console.log('Comment response data:', res);
      
      // Backend returns { message, comment, commentsCount }
      if (res.comment) {
        // Add the user info to the comment for display
        const newComment = {
          ...res.comment,
          author: {
            id: user._id || user.id,
            username: user.username,
            profilePicture: user.profilePicture,
          }
        };
        
        setPost((prev) => prev ? { 
          ...prev, 
          comments: [...(prev.comments || []), newComment] 
        } : prev);
        setCommentText('');
      }
    } catch (err) {
      console.error('Error adding comment:', err.response?.data || err);
      alert('Failed to add comment: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!post) return;
    if (!window.confirm('Delete this comment?')) return;
    try {
      const postId = post._id || post.id;
      console.log('Deleting comment:', { postId, commentId });
      const response = await postService.deleteComment(postId, commentId);
      console.log('Delete comment response:', response);
      
      // Remove the comment from local state
      setPost((prev) =>
        prev
          ? { 
              ...prev, 
              comments: (prev.comments || []).filter((c) => {
                const cId = c._id || c.id;
                return cId !== commentId;
              })
            }
          : prev
      );
      alert('Comment deleted successfully');
    } catch (err) {
      console.error('Error deleting comment - Full error:', err);
      console.error('Error response data:', err.response?.data);
      console.error('Error message:', err.message);
      
      const errorMessage = err.response?.data?.message || 
                          (typeof err.response?.data === 'string' ? err.response.data : null) ||
                          err.message || 
                          'Failed to delete comment';
      alert('Failed to delete comment: ' + errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader size="lg" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Alert variant="destructive">
          <AlertDescription>{error || 'Post not found'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '');
  const imageUrl = post.image
    ? (post.image.startsWith('http') ? post.image : `${baseUrl}/uploads/${post.image.replace('/uploads/', '')}`)
    : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={post.author?.profilePicture} />
              <AvatarFallback>
                {post.author?.username?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-50">{post.author?.username}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {new Date(post.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="whitespace-pre-wrap text-slate-900 dark:text-slate-50">{post.content}</p>

          {imageUrl && (
            <img
              src={imageUrl}
              alt="Post content"
              className="w-full rounded-md max-h-96 object-cover"
              onLoad={() => console.log('Image loaded successfully')}
              onError={(e) => console.error('Image failed to load. URL:', e.target.src)}
            />
          )}

          <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-50"
              onClick={handleLike}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{post.likes || 0} likes</span>
            </button>
            <span>{(post.comments || []).length} comments</span>
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      <Card>
        <CardHeader>
          <p className="font-semibold text-slate-900 dark:text-slate-50">Comments</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {user ? (
            <form onSubmit={handleAddComment} className="space-y-2">
              <Textarea
                rows={3}
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                disabled={isSubmittingComment}
              />
              <Button type="submit" disabled={isSubmittingComment || !commentText.trim()}>
                {isSubmittingComment ? 'Posting...' : 'Post Comment'}
              </Button>
            </form>
          ) : (
            <Alert>
              <AlertDescription>Please log in to post a comment</AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            {(post.comments || []).length === 0 && (
              <p className="text-sm text-slate-600 dark:text-slate-400">No comments yet.</p>
            )}
            {(post.comments || []).filter(c => c != null).map((comment) => {
              // Check if current user is the comment author
              // Comment author can be either an object or just an ID string
              const authorId = typeof comment.author === 'string' ? comment.author : (comment.author?._id || comment.author?.id);
              const currentUserId = user._id || user.id;
              const isCommentOwner = user && authorId === currentUserId;
              
              // Get author display info
              const authorUsername = typeof comment.author === 'object' 
                ? comment.author?.username 
                : 'Unknown User';
              const authorProfilePic = typeof comment.author === 'object'
                ? comment.author?.profilePicture
                : null;
              
              const commentId = comment._id || comment.id;
              if (!commentId) {
                console.warn('Comment without ID found:', comment);
                return null;
              }
              
              return (
                <div
                  key={commentId}
                  className="flex items-start gap-3 border-b border-slate-100 dark:border-slate-800 pb-2 last:border-b-0"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={authorProfilePic} />
                    <AvatarFallback>
                      {authorUsername?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                        {authorUsername}
                      </p>
                      {isCommentOwner && (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment._id || comment.id)}
                          className="text-xs text-slate-500 hover:text-red-500 flex items-center gap-1"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {comment.text}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {new Date(comment.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
