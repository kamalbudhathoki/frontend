import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Loader } from './ui/loader';
import { Image, X } from 'lucide-react';
import { createPostStart, createPostSuccess, createPostFailure } from '../store/slices/postSlice';
import postService from '../services/postService';

const createPostValidationSchema = Yup.object().shape({
  content: Yup.string()
    .required('Post content is required')
    .min(1, 'Post content cannot be empty')
    .max(5000, 'Post content must be less than 5000 characters'),
});

export function CreatePostForm({ onPostCreated }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { isLoading } = useSelector((state) => state.posts);
  
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        alert('Image size must be less than 10MB');
        return;
      }
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      dispatch(createPostStart());
      const response = await postService.createPost(values.content, image);
      dispatch(createPostSuccess(response));
      resetForm();
      setImage(null);
      setImagePreview(null);
      onPostCreated?.();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create post';
      dispatch(createPostFailure(errorMessage));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Create a Post</CardTitle>
      </CardHeader>
      <CardContent>
        <Formik
          initialValues={{
            content: '',
          }}
          validationSchema={createPostValidationSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, values, isSubmitting }) => (
            <Form className="space-y-4">
              {/* User Info */}
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={user?.profilePicture} />
                  <AvatarFallback>
                    {user?.username?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-50">
                    {user?.username}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Posting as yourself
                  </p>
                </div>
              </div>

              {/* Error Alert */}
              {errors.content && touched.content && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.content}</AlertDescription>
                </Alert>
              )}

              {/* Content Textarea */}
              <div>
                <Field
                  as={Textarea}
                  placeholder="What's on your mind?"
                  name="content"
                  className="resize-none"
                  rows={4}
                  disabled={isLoading || isSubmitting}
                />
                {errors.content && touched.content && (
                  <p className="text-xs text-red-500 mt-1">{errors.content}</p>
                )}
              </div>

              {/* Character Count */}
              <div className="text-xs text-slate-500 text-right">
                {values.content.length} / 5000
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div className="relative inline-block w-full">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full rounded-md max-h-72 object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={isLoading || isSubmitting}
                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    disabled={isLoading || isSubmitting}
                  />
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-50 transition-colors cursor-pointer">
                    <Image className="h-5 w-5" />
                    <span className="text-sm">Add image</span>
                  </div>
                </label>

                <Button
                  type="submit"
                  disabled={isLoading || isSubmitting || !values.content.trim()}
                >
                  {(isLoading || isSubmitting) && <Loader size="sm" className="mr-2" />}
                  {isLoading || isSubmitting ? 'Posting...' : 'Post'}
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </CardContent>
    </Card>
  );
}
