import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Loader } from '../components/ui/loader';
import { Alert, AlertDescription } from '../components/ui/alert';
import { PostCard } from '../components/PostCard';
import { MapPin, Link as LinkIcon, Edit2, X } from 'lucide-react';
import {
  fetchUserStart,
  fetchUserSuccess,
  fetchUserFailure,
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
} from '../store/slices/userSlice';
import {
  fetchUserPostsStart,
  fetchUserPostsSuccess,
  fetchUserPostsFailure,
  deletePostSuccess,
} from '../store/slices/postSlice';
import userService from '../services/userService';
import postService from '../services/postService';

export function Profile() {
  const { userId: rawUserId } = useParams();
  const dispatch = useDispatch();
  const { currentUser, isLoading, error } = useSelector((state) => state.users);
  const { userPosts } = useSelector((state) => state.posts);
  const { user: authUser } = useSelector((state) => state.auth);

  // Normalize route param: treat 'undefined' or empty as missing
  const userId = rawUserId && rawUserId !== 'undefined' && rawUserId !== 'null'
    ? rawUserId
    : undefined;
  
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    username: '',
    bio: '',
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);
  const [updateError, setUpdateError] = useState(null);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  const isOwner = userId
    ? (authUser?._id === userId || String(authUser?.id) === userId)
    : !!authUser;

  // Helper function to construct full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5000';
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('/uploads')) return `${baseUrl}${imagePath}`;
    return `${baseUrl}/uploads/${imagePath}`;
  };

  useEffect(() => {
    // Wait until we have either a route param userId or an authenticated user
    if (!userId && !authUser) return;

    loadUserProfile();
    loadUserPosts();
  }, [userId, authUser]);

  const loadUserProfile = async () => {
    try {
      dispatch(fetchUserStart());
      const targetUserId = userId || authUser?._id || authUser?.id;

      if (!targetUserId) {
        throw new Error('User ID is required to load profile');
      }

      const response = await userService.getUserProfile(targetUserId);
      dispatch(fetchUserSuccess(response));
      setEditData({
        username: response.username,
        bio: response.bio || '',
      });
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load profile';
      dispatch(fetchUserFailure(errorMessage));
    }
  };

  const loadUserPosts = async () => {
    try {
      dispatch(fetchUserPostsStart());
      const targetUserId = userId || authUser?._id || authUser?.id;

      if (!targetUserId) {
        throw new Error('User ID is required to load posts');
      }

      const response = await postService.getUserPosts(targetUserId);
      dispatch(fetchUserPostsSuccess(response.data || response));
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load posts';
      dispatch(fetchUserPostsFailure(errorMessage));
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicturePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdateError(null);
    setUpdateSuccess(false);

    try {
      dispatch(updateUserStart());
      const updatePayload = {
        username: editData.username,
        bio: editData.bio,
      };
      if (profilePicture) {
        updatePayload.profilePicture = profilePicture;
      }

      // Use the authenticated user's ID for updating their own profile
      const targetUserId = authUser?._id || authUser?.id;
      const response = await userService.updateProfile(targetUserId, updatePayload);
      dispatch(updateUserSuccess(response));
      setUpdateSuccess(true);
      setIsEditing(false);
      setProfilePicture(null);
      setProfilePicturePreview(null);
      
      // Reload profile to get the updated profile picture URL
      loadUserProfile();
      
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update profile';
      setUpdateError(errorMessage);
      dispatch(updateUserFailure(errorMessage));
    }
  };

  const handleDeletePost = (postId) => {
    dispatch(deletePostSuccess(postId));
  };

  if (isLoading && !currentUser) {
    return (
      <div className="flex justify-center py-12">
        <Loader size="lg" />
      </div>
    );
  }

  if (error && !currentUser) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Profile Header Card */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6 md:items-start">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {isEditing && isOwner ? (
                <div className="relative">
                  {profilePicturePreview ? (
                    <img
                      src={profilePicturePreview}
                      alt="Profile preview"
                      className="h-32 w-32 rounded-full object-cover"
                    />
                  ) : (
                    <Avatar className="h-32 w-32">
                      <AvatarImage src={getImageUrl(currentUser?.profilePicture)} />
                      <AvatarFallback className="text-3xl">
                        {currentUser?.username?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <label className="absolute bottom-0 right-0 bg-slate-900 dark:bg-slate-50 text-white dark:text-slate-900 p-2 rounded-full cursor-pointer hover:opacity-90">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                    <Edit2 className="h-4 w-4" />
                  </label>
                </div>
              ) : (
                <Avatar className="h-32 w-32">
                  <AvatarImage src={getImageUrl(currentUser?.profilePicture)} />
                  <AvatarFallback className="text-3xl">
                    {currentUser?.username?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  {isEditing && isOwner ? (
                    <div className="space-y-2 mb-4">
                      <Input
                        value={editData.username}
                        onChange={(e) =>
                          setEditData({ ...editData, username: e.target.value })
                        }
                        placeholder="Username"
                        className="text-lg font-bold"
                      />
                    </div>
                  ) : (
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">
                      {currentUser?.username}
                    </h1>
                  )}
                  <div className="flex gap-4 text-slate-600 dark:text-slate-400 text-sm">
                    <div className="flex items-center gap-1">
                      {currentUser?.followers?.length || 0} followers
                    </div>
                    <div className="flex items-center gap-1">
                      {currentUser?.following?.length || 0} following
                    </div>
                  </div>
                </div>
                {isOwner && (
                  <Button
                    variant={isEditing ? 'outline' : 'default'}
                    size="sm"
                    onClick={() => {
                      if (isEditing) {
                        setEditData({
                          username: currentUser?.username,
                          bio: currentUser?.bio || '',
                        });
                        setProfilePicture(null);
                        setProfilePicturePreview(null);
                      }
                      setIsEditing(!isEditing);
                    }}
                  >
                    {isEditing ? (
                      <>
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </>
                    ) : (
                      <>
                        <Edit2 className="mr-2 h-4 w-4" />
                        Edit Profile
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Bio */}
              {isEditing && isOwner ? (
                <Textarea
                  value={editData.bio}
                  onChange={(e) =>
                    setEditData({ ...editData, bio: e.target.value })
                  }
                  placeholder="Tell us about yourself..."
                  rows={2}
                  className="mb-4"
                />
              ) : (
                <p className="text-slate-700 dark:text-slate-300 mb-4">
                  {currentUser?.bio || 'No bio added yet.'}
                </p>
              )}

              {/* Error/Success Alerts */}
              {updateError && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{updateError}</AlertDescription>
                </Alert>
              )}
              {updateSuccess && (
                <Alert variant="success" className="mb-4">
                  <AlertDescription>Profile updated successfully!</AlertDescription>
                </Alert>
              )}

              {/* Edit Form Actions */}
              {isEditing && isOwner && (
                <div className="flex gap-2">
                  <Button onClick={handleUpdateProfile} disabled={isLoading}>
                    {isLoading && <Loader size="sm" className="mr-2" />}
                    Save Changes
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User's Posts */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 mb-4">
          Posts
        </h2>
        {userPosts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-slate-600 dark:text-slate-400">
              <p>No posts yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div>
            {userPosts.map((post) => (
              <PostCard
                key={post._id || post.id}
                post={post}
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
