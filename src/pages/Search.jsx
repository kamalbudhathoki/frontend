import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Loader } from '../components/ui/loader';
import { Alert, AlertDescription } from '../components/ui/alert';
import { PostCard } from '../components/PostCard';
import { Users } from 'lucide-react';
import {
  searchUsersStart,
  searchUsersSuccess,
  searchUsersFailure,
} from '../store/slices/userSlice';
import {
  fetchPostsStart,
  fetchPostsSuccess,
  fetchPostsFailure,
} from '../store/slices/postSlice';
import userService from '../services/userService';
import postService from '../services/postService';

export function Search() {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const query = searchParams.get('q') || '';
  
  const { searchResults: users, isLoading: usersLoading } = useSelector(
    (state) => state.users
  );
  const { posts, isLoading: postsLoading } = useSelector((state) => state.posts);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');

  useEffect(() => {
    if (query.trim()) {
      searchContent();
    }
  }, [query]);

  const searchContent = async () => {
    setError(null);

    try {
      // Search posts
      dispatch(fetchPostsStart());
      const postsResponse = await postService.searchPosts(query);
      dispatch(
        fetchPostsSuccess({
          posts: postsResponse.data || postsResponse,
          totalPages: 1,
          currentPage: 1,
        })
      );

      // Search users
      dispatch(searchUsersStart());
      const usersResponse = await userService.searchUsers(query);
      dispatch(searchUsersSuccess(usersResponse.data || usersResponse));
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Search failed';
      setError(errorMessage);
      dispatch(fetchPostsFailure(errorMessage));
      dispatch(searchUsersFailure(errorMessage));
    }
  };

  const isLoading = usersLoading || postsLoading;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      {/* Search Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">
          Search Results
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          {query && `Results for "${query}"`}
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!query ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-600 dark:text-slate-400">
            <p>Enter a search term to find posts and users</p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="flex justify-center py-12">
          <Loader size="lg" />
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('posts')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'posts'
                  ? 'border-slate-900 dark:border-slate-50 text-slate-900 dark:text-slate-50'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50'
              }`}
            >
              Posts ({posts.length})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'users'
                  ? 'border-slate-900 dark:border-slate-50 text-slate-900 dark:text-slate-50'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50'
              }`}
            >
              Users ({users.length})
            </button>
          </div>

          {/* Posts Tab */}
          {activeTab === 'posts' && (
            <div>
              {posts.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-slate-600 dark:text-slate-400">
                    <p>No posts found matching your search</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="grid gap-4 md:grid-cols-2">
              {users.length === 0 ? (
                <Card className="md:col-span-2">
                  <CardContent className="py-12 text-center text-slate-600 dark:text-slate-400">
                    <p>No users found matching your search</p>
                  </CardContent>
                </Card>
              ) : (
                users.map((user) => (
                  <Card key={user.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={user.profilePicture} />
                          <AvatarFallback>
                            {user.username?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-slate-50 truncate">
                            {user.username}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 line-clamp-2">
                            {user.bio || 'No bio'}
                          </p>
                          <div className="flex gap-2 text-xs text-slate-600 dark:text-slate-400 mb-3">
                            <span>{user.followers?.length || 0} followers</span>
                            <span>{user.postsCount || 0} posts</span>
                          </div>
                          <Link to={`/profile/${user.id}`}>
                            <Button variant="outline" size="sm" className="w-full">
                              View Profile
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
