import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
        <Compass className="h-8 w-8" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
        404 Error
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to={isAuthenticated ? '/dashboard' : '/login'}
        className="btn-primary mt-6"
      >
        <ArrowLeft className="h-4 w-4" />
        {isAuthenticated ? 'Back to Dashboard' : 'Go to Login'}
      </Link>
    </div>
  );
}
