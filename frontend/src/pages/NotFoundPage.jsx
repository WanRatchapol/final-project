import { Link } from 'react-router-dom';
import { Plane, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <div className="min-h-screen bg-surface-900 bg-mesh flex items-center justify-center px-4">
    <div className="text-center">
      <div className="text-8xl font-bold text-gradient mb-4">404</div>
      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-6">
        <Plane className="w-8 h-8 text-white/20" />
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">Page not found</h1>
      <p className="text-white/40 mb-8">Looks like this page took a wrong turn on its trip.</p>
      <Link to="/trips" className="btn-primary inline-flex items-center gap-2">
        <ArrowLeft className="w-4 h-4" /> Back to Trips
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
