import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth.js';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      await registerUser(formData);
      toast.success('Account created!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ink-50">Create your account</h1>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">Start building surveys and collecting responses in minutes.</p>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          id="name"
          label="Full name"
          placeholder="Jane Doe"
          error={errors.name?.message}
          {...register('name', { required: 'Name is required' })}
        />
        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', { required: 'Email is required' })}
        />
        <Input
          id="password"
          label="Password"
          type="password"
          placeholder="At least 6 characters"
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 6, message: 'Use at least 6 characters' },
          })}
        />
        <Input
          id="confirmPassword"
          label="Confirm password"
          type="password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your password',
            validate: (value) => value === watch('password') || 'Passwords do not match',
          })}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-ink-600 dark:text-ink-100">Account type</label>
          <select
            className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:border-ink-500 dark:bg-ink-800 dark:text-ink-50"
            {...register('role')}
            defaultValue="user"
          >
            <option value="user">User — fill out surveys</option>
            <option value="admin">Admin — create and manage surveys</option>
          </select>
        </div>

        <Button type="submit" variant="signal" isLoading={submitting} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500 dark:text-ink-300">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-signal-600 hover:underline dark:text-signal-300">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default Register;
