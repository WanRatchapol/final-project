import { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { authApi } from '../../api';

/**
 * Function 1.2: User Directory — Async/Await API Fetch
 * - useEffect triggers fetchData on mount
 * - try/catch/finally for error handling and cleanup
 * - Loading and error states
 */
const UserDirectoryPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await authApi.getUsers();
        const data = response.data.data.users;
        setUsers(data);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Member Directory</h1>
        <p className="text-white/40 text-sm mt-1">
          All registered FairShare members
        </p>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin mb-4" />
          <p className="text-white/40 text-sm">Loading...</p>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-center justify-center py-24">
          <AlertCircle className="w-8 h-8 text-danger mb-4" />
          <h3 className="text-lg font-semibold text-white/60 mb-2">Error</h3>
          <p className="text-white/30 text-sm">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {users.map((user) => (
            <div key={user._id} className="glass-card p-5">
              <h3 className="font-semibold text-white text-sm">{user.name}</h3>
              <p className="text-white/40 text-xs">{user.email}</p>
              <span className={`badge mt-2 ${user.role === 'admin' ? 'badge-warning' : 'badge-primary'}`}>
                {user.role}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDirectoryPage;
