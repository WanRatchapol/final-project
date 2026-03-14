import { useLocation } from 'react-router-dom';
import { Bell, Menu, ShoppingCart } from 'lucide-react';
import { useUIStore, useCartStore } from '../../store/tripStore';
import { useAuthStore } from '../../store/authStore';

/**
 * Function 2.1: Navbar using React Router useLocation for page title
 */
const pageTitles = {
  '/trips': 'My Trips',
  '/trips/new': 'New Trip',
  '/system': 'System Monitor',
  '/dynamic-form': 'Dynamic Form Engine',
};

const Navbar = () => {
  const { pathname } = useLocation();
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const user = useAuthStore((s) => s.user);
  const toggleDrawer = useCartStore((s) => s.toggleDrawer);
  const itemCount = useCartStore((s) => s.getItemCount)();

  const title = pageTitles[pathname] || (pathname.includes('/settlement') ? 'Settlement'
    : pathname.includes('/expenses') ? 'Expenses'
    : pathname.includes('/trips/') ? 'Trip Details'
    : 'FairShare');

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-surface-900/80 backdrop-blur-sm sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="text-white/40 hover:text-white transition-colors lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-semibold text-white">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        {/* Function 2.3: Cart toggle button with item count badge */}
        <button
          onClick={toggleDrawer}
          className="relative text-white/40 hover:text-white transition-colors"
          title="Expense Draft Cart"
        >
          <ShoppingCart className="w-5 h-5" />
          {itemCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-primary-500 text-[10px] font-bold text-white flex items-center justify-center">
              {itemCount > 9 ? '9+' : itemCount}
            </span>
          )}
        </button>
        <button className="relative text-white/40 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500/40 to-accent-500/40 flex items-center justify-center">
          <span className="text-xs font-semibold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
