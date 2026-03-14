import { NavLink, useNavigate } from 'react-router-dom';
import {
  Plane, Receipt, BarChart2, Settings, LogOut, ChevronLeft, ChevronRight, Shield,
  UserCircle, Users, Palette, MessageSquare, Zap, FileJson,
} from 'lucide-react';
import { useUIStore } from '../../store/tripStore';
import { useAuthStore } from '../../store/authStore';
import { useAuth } from '../../hooks/useAuth';

/**
 * Function 2.1: Sidebar with React Router NavLink for active-state styling
 * Function 2.5: RBAC — admin-only System Monitor link
 */
const navItems = [
  { to: '/trips',           icon: Plane,          label: 'My Trips' },
  { to: '/profile',         icon: UserCircle,     label: 'Traveler Profile' },
  { to: '/directory',       icon: Users,          label: 'User Directory' },
  { to: '/theme-settings',  icon: Palette,        label: 'Theme Settings' },
  { to: '/discussion',      icon: MessageSquare,  label: 'Discussion' },
  { to: '/batch-processor', icon: Zap,            label: 'Batch Processor' },
  { to: '/dynamic-form',   icon: FileJson,       label: 'Dynamic Form' },
  { to: '/system',          icon: Shield,         label: 'System Monitor', adminOnly: true },
];

const Sidebar = () => {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const user = useAuthStore((s) => s.user);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const { logout } = useAuth();

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300
        glass-card-dark border-r border-white/5
        ${sidebarOpen ? 'w-64' : 'w-16'}`}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
            <Plane className="w-5 h-5 text-white" />
          </div>
          {sidebarOpen && (
            <span className="text-lg font-bold text-gradient whitespace-nowrap">FairShare</span>
          )}
        </div>
        <button
          onClick={toggleSidebar}
          className="ml-auto text-white/40 hover:text-white transition-colors"
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          if (item.adminOnly && !isAdmin()) return null;
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group
                ${isActive
                  ? 'bg-primary-500/15 text-primary-400 border border-primary-500/20'
                  : 'text-white/50 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* User profile */}
      <div className="p-3 border-t border-white/5">
        {sidebarOpen ? (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500/40 to-accent-500/40 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-semibold text-white">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-white/40 truncate">{user?.role}</p>
            </div>
            <button
              onClick={logout}
              className="text-white/30 hover:text-danger transition-colors"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full flex items-center justify-center text-white/30 hover:text-danger transition-colors py-2"
            title="Log out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
