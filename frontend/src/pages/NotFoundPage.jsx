import React from 'react';
import { Link } from 'react-router-dom';
import { Btn } from '../components/UI';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] p-4">
      <div className="text-center animate-fade-in">
        <div className="font-syne text-8xl font-bold gradient-text mb-4">404</div>
        <h1 className="font-syne text-2xl font-bold mb-3">Page Not Found</h1>
        <p className="text-[var(--text2)] text-sm mb-8 max-w-sm mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/dashboard">
          <Btn>← Back to Dashboard</Btn>
        </Link>
      </div>
    </div>
  );
}
