import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { X } from 'lucide-react';
import postService from '../services/postService';
import { updatePostSuccess } from '../store/slices/postSlice';

const validationSchema = Yup.object().shape({
  content: Yup.string()
    .required('Content is required')
    .min(1, 'Post cannot be empty')
    .max(5000, 'Post must be less than 5000 characters'),
  title: Yup.string().max(200, 'Title must be less than 200 characters'),
});

export function EditPostModal({ post, onClose, onSuccess }) {
  const dispatch = useDispatch();
  const [imagePreview, setImagePreview] = useState(post?.image || null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleImageChange = (event) => {
    const file = event.currentTarget.files?.[0];
    if (file) {
      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size must be less than 10MB');
        return;
      }

      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const postId = post._id || post.id;
      const response = await postService.updatePost(
        postId,
        values.content,
        selectedImage,
        values.title || null
      );

      console.log('Update response:', response);

      // Update Redux store with the updated post
      const updatedPost = response.post || response.data;
      dispatch(updatePostSuccess({
        id: postId,
        _id: postId,
        ...updatedPost,
      }));

      onSuccess?.();
      onClose();
    } catch (err) {
      const errorMessage = err.response?.data?.data || err.response?.data?.message || 'Failed to update post';
      console.error('Error updating post:', err);
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5000';
  const currentImageUrl = imagePreview?.startsWith('blob:') || imagePreview?.startsWith('data:')
    ? imagePreview
    : imagePreview?.startsWith('http')
    ? imagePreview
    : imagePreview?.startsWith('/uploads')
    ? `${baseUrl}${imagePreview}`
    : imagePreview
    ? `${baseUrl}/uploads/${imagePreview}`
    : null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
          <h2 className="text-2xl font-bold">Edit Post</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            <X className="h-6 w-6" />
          </button>
        </CardHeader>

        <CardContent className="pt-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-800 dark:text-red-200 text-sm">
              {error}
            </div>
          )}

          <Formik
            initialValues={{
              title: post?.title || '',
              content: post?.content || '',
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, touched, isSubmitting: formSubmitting }) => (
              <Form className="space-y-4">
                {post?.title && (
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                      Title (optional)
                    </label>
                    <Field
                      as={Input}
                      name="title"
                      placeholder="Post title"
                      type="text"
                    />
                    {touched.title && errors.title && (
                      <ErrorMessage name="title">
                        {(msg) => (
                          <span className="text-red-500 text-sm mt-1">{msg}</span>
                        )}
                      </ErrorMessage>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                    Post Content
                  </label>
                  <Field
                    as={Textarea}
                    name="content"
                    placeholder="What's on your mind?"
                    className="w-full h-32 resize-none"
                    maxLength="5000"
                  />
                  <div className="flex justify-between items-start gap-2">
                    {touched.content && errors.content && (
                      <ErrorMessage name="content">
                        {(msg) => (
                          <span className="text-red-500 text-sm mt-1">{msg}</span>
                        )}
                      </ErrorMessage>
                    )}
                    <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 ml-auto">
                      {values.content.length}/5000
                    </span>
                  </div>
                </div>

                {/* Image Section */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                    Image
                  </label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="mb-3"
                  />
                  
                  {currentImageUrl && (
                    <div className="relative inline-block mb-3">
                      <img
                        src={currentImageUrl}
                        alt="Post preview"
                        className="max-h-64 rounded border border-slate-200 dark:border-slate-700"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex gap-2 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={isSubmitting || formSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting || formSubmitting}
                  >
                    {isSubmitting || formSubmitting ? 'Updating...' : 'Update Post'}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    </div>
  );
}
