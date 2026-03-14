import { useState, useEffect } from 'react';
import { Search, Loader2, AlertCircle, UserX, Shield, Mail, Calendar } from 'lucide-react';
import { authApi } from '../../api';

/**
 * Function 1.2: Async User Directory & Filter Logic
 *
 * Demonstrates:
 *  - Asynchronous JavaScript (Async/Await) in React
 *  - useEffect for API side-effect on mount
 *  - Data Filtering: search by Name AND Email (case-insensitive, real-time)
 *  - Loading state (Spinner), Error state (try/catch), Empty state
 *
 * Integration: Fetches REAL users from FairShare backend /api/auth/users
 *
 * Git Requirement (2 Conventional Commits):
 *  1. feat: fetch user data from API with loading state
 *  2. feat: implement search filter for name and email
 */

const UserDirectoryPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  /**
   * Function 1.2: fetchData — Async/Await fetch from FairShare backend
   * Uses try/catch for error handling and finally for cleanup.
   */
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Function 1.2: Fetch from real backend (Async/Await)
        const response = await authApi.getUsers();
        const data = response.data.data.users;
        setUsers(data);
      } catch (err) {
        // Function 1.2: Error handling with try/catch
        setError(err.response?.data?.message || err.message || 'An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  /**
   * Function 1.2: Filter by Name AND Email (case-insensitive, real-time)
   * Runs on every keystroke — uses .filter() + .toLowerCase().includes()
   */
  const filteredUsers = users.filter((user) => {
    const term = searchTerm.toLowerCase();
    return (
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term)
    );
  });

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Member Directory</h1>
        <p className="text-white/40 text-sm mt-1">
          All registered FairShare members — find people to add to your trips
        </p>
      </div>

      {/* Search Input (Function 1.2: filter by name or email) */}
      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-input pl-9"
        />
      </div>

      {/* Loading State — Spinner (Function 1.2) */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="w-8 h-8 text-primary-400 animate-spin mb-4" />
          <p className="text-white/40 text-sm">Loading...</p>
        </div>
      )}

      {/* Error State (Function 1.2: try/catch error) */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-16 h-16 rounded-2xl bg-danger/10 flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-danger" />
          </div>
          <h3 className="text-lg font-semibold text-white/60 mb-2">Error</h3>
          <p className="text-white/30 text-sm mb-4">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Try Again
          </button>
        </div>
      )}

      {/* Empty State — "No results found" (Function 1.2) */}
      {!loading && !error && filteredUsers.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
            <UserX className="w-8 h-8 text-white/20" />
          </div>
          <h3 className="text-lg font-semibold text-white/60 mb-2">No results found</h3>
          <p className="text-white/30 text-sm">
            No members match &ldquo;{searchTerm}&rdquo;. Try a different search.
          </p>
        </div>
      )}

      {/* User Cards (Function 1.2: Conditional Rendering — only when data exists) */}
      {!loading && !error && filteredUsers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-fade-in">
          {filteredUsers.map((user) => (
            <div key={user._id} className="glass-card p-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg font-bold text-primary-300">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-white text-sm truncate">{user.name}</h3>
                  <p className="text-white/40 text-xs truncate flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {user.email}
                  </p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                <span className={`badge ${user.role === 'admin' ? 'badge-warning' : 'badge-primary'} flex items-center gap-1`}>
                  <Shield className="w-3 h-3" />
                  {user.role}
                </span>
                {user.createdAt && (
                  <span className="text-white/25 text-xs flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Joined {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Result count */}
      {!loading && !error && users.length > 0 && (
        <p className="text-white/20 text-xs mt-6 text-center">
          Showing {filteredUsers.length} of {users.length} members
        </p>
      )}
    </div>
  );
};

export default UserDirectoryPage;
