import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-in-up">
      <h1 className="text-6xl font-bold text-[var(--color-text-primary)] tracking-tight mb-2">
        404
      </h1>
      <p className="text-[15px] text-[var(--color-text-secondary)] mb-1">
        Page not found
      </p>
      <p className="text-[13px] text-[var(--color-text-tertiary)] mb-6 max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-[13px] font-medium rounded-lg transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
