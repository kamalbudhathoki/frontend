import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Loader } from '../components/ui/loader';
import { registerStart, registerSuccess, registerFailure } from '../store/slices/authSlice';
import authService from '../services/authService';

const registerValidationSchema = Yup.object().shape({
  username: Yup.string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must not exceed 20 characters'),
  email: Yup.string()
    .required('Email is required')
    .email('Invalid email address'),
  password: Yup.string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: Yup.string()
    .required('Please confirm your password')
    .oneOf([Yup.ref('password')], 'Passwords must match'),
});

export function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      dispatch(registerStart());
      const response = await authService.register(
        values.username,
        values.email,
        values.password
      );
      dispatch(registerSuccess({
        user: response.user,
        token: response.token,
      }));
      navigate('/feed');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed';
      dispatch(registerFailure(errorMessage));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Account</CardTitle>
          <CardDescription>Join SocialHub today</CardDescription>
        </CardHeader>
        <CardContent>
          <Formik
            initialValues={{
              username: '',
              email: '',
              password: '',
              confirmPassword: '',
            }}
            validationSchema={registerValidationSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-50">
                    Username
                  </label>
                  <Field
                    as={Input}
                    type="text"
                    name="username"
                    placeholder="Choose a username"
                    disabled={isLoading || isSubmitting}
                  />
                  {errors.username && touched.username && (
                    <p className="text-xs text-red-500">{errors.username}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-50">
                    Email
                  </label>
                  <Field
                    as={Input}
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    disabled={isLoading || isSubmitting}
                  />
                  {errors.email && touched.email && (
                    <p className="text-xs text-red-500">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-50">
                    Password
                  </label>
                  <div className="relative">
                    <Field
                      as={Input}
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="Create a password (min 6 chars)"
                      disabled={isLoading || isSubmitting}
                      className="pr-24"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline disabled:opacity-50"
                      disabled={isLoading || isSubmitting}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.password && touched.password && (
                    <p className="text-xs text-red-500">{errors.password}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-50">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Field
                      as={Input}
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      disabled={isLoading || isSubmitting}
                      className="pr-24"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline disabled:opacity-50"
                      disabled={isLoading || isSubmitting}
                    >
                      {showConfirmPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.confirmPassword && touched.confirmPassword && (
                    <p className="text-xs text-red-500">{errors.confirmPassword}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isLoading || isSubmitting}>
                  {(isLoading || isSubmitting) && <Loader size="sm" className="mr-2" />}
                  {isLoading || isSubmitting ? 'Creating Account...' : 'Create Account'}
                </Button>
              </Form>
            )}
          </Formik>

          <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-slate-900 dark:text-slate-50 font-semibold hover:underline">
              Login here
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
