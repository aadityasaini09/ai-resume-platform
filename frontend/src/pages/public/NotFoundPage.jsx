import { Link } from 'react-router-dom';
import { Brain } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-8xl font-black text-primary-600/20 mb-4">404</div>
        <Brain size={48} className="text-primary-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Page Not Found</h1>
        <p className="text-gray-400 mb-8">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary inline-block">Go Home</Link>
      </div>
    </div>
  );
}
