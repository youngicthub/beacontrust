import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="card p-10 text-center max-w-md w-full">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-danger-50 dark:bg-danger-700/20 text-danger-500 mx-auto mb-4">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Page Not Found</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The page you're looking for doesn't exist.
        </p>
        <Link to="/" className="btn-primary mt-6 inline-block">
          Go Home
        </Link>
      </div>
    </div>
  );
}
