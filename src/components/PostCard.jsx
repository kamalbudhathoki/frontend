import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Heart, MessageCircle, Trash2, Edit2 } from 'lucide-react';
import { likePostStart, likePostSuccess, deletePostStart } from '../store/slices/postSlice';
import postService from '../services/postService';

export function PostCard({ post, onEdit, onDelete }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isLiking, setIsLiking] = useState(false);

  const isOwner = user?.id === post?.author?.id;
  const isLiked = post?.isLiked || false;

  const handleLike = async () => {
    setIsLiking(true);
    try {
      dispatch(likePostStart());
      const postId = post._id || post.id;
      if (isLiked) {
        const response = await postService.unlikePost(postId);
        console.log('Unlike response:', response);
        dispatch(likePostSuccess({
          id: postId,
          likes: response.likesCount,
          isLiked: false,
        }));
      } else {
        const response = await postService.likePost(postId);
        console.log('Like response:', response);
        dispatch(likePostSuccess({
          id: postId,
          likes: response.likesCount,
          isLiked: true,
        }));
      }
    } catch (error) {
      console.error('Error liking post:', error.response?.data || error.message);
    } finally {
      setIsLiking(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        dispatch(deletePostStart());
        await postService.deletePost(post._id || post.id);
        onDelete?.(post._id || post.id);
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card className="mb-4 hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <Link
            to={`/profile/${post?.author?._id || post?.author?.id}`}
            className="flex items-center gap-3 flex-1 hover:opacity-80 transition-opacity"
          >
            <Avatar>
              <AvatarImage src={post?.author?.profilePicture} />
              <AvatarFallback>
                {post?.author?.username?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-900 dark:text-slate-50">
                {post?.author?.username}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatDate(post?.createdAt)}
              </p>
            </div>
          </Link>
          
          {isOwner && (
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onEdit?.(post)}
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 hover:text-red-500"
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Post Content */}
        <Link
          to={`/post/${post?._id || post?.id}`}
          className="block text-slate-900 dark:text-slate-50 hover:opacity-80 transition-opacity"
        >
          <p className="whitespace-pre-wrap line-clamp-4">{post?.content}</p>
        </Link>

        {/* Post Image */}
        {post?.image && (
          <Link
            to={`/post/${post?._id || post?.id}`}
            className="block"
          >
            <img
              src={
                (() => {
                  const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5000';
                  const imageUrl = post.image?.startsWith('http')
                    ? post.image
                    : post.image?.startsWith('/uploads')
                    ? `${baseUrl}${post.image}`
                    : `${baseUrl}/uploads/${post.image}`;
                  console.log('Constructed image URL:', imageUrl);
                  return imageUrl;
                })()
              }
              alt="Post content"
              className="w-full rounded-md max-h-96 object-cover cursor-pointer hover:opacity-90 transition-opacity"
              onLoad={() => console.log('Image loaded successfully')}
              onError={(e) => console.error('Image failed to load:', e.target.src)}
              onError={(e) => {
                console.error('Image failed to load. URL:', e.target.src);
                // Optional: try to fetch the URL to see the response
                fetch(e.target.src).then(res => console.log('Fetch response:', res.status, res.statusText)).catch(err => console.error('Fetch error:', err));
              }}
            />
          </Link>
        )}

        {/* Post Stats */}
        <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="hover:text-slate-900 dark:hover:text-slate-50 cursor-pointer">
            {post?.likes || 0} likes
          </span>
          <Link
            to={`/post/${post?._id || post?.id}`}
            className="hover:text-slate-900 dark:hover:text-slate-50"
          >
            {post?.commentsCount || 0} comments
          </Link>
        </div>

        {/* Post Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="ghost"
            size="sm"
            className="flex-1"
            onClick={handleLike}
            disabled={isLiking}
          >
            <Heart
              className={`mr-2 h-4 w-4 ${
                isLiked ? 'fill-red-500 text-red-500' : ''
              }`}
            />
            {isLiked ? 'Unlike' : 'Like'}
          </Button>
          <Link to={`/post/${post?._id || post?.id}`} className="flex-1">
            <Button variant="ghost" size="sm" className="w-full">
              <MessageCircle className="mr-2 h-4 w-4" />
              Comment
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
