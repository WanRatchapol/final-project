import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ExpenseCartDrawer from '../common/ExpenseCartDrawer';
import { useUIStore } from '../../store/tripStore';
import { applyColorPalette } from '../../utils/themeColors';

/**
 * Function 2.4: AppLayout — shared layout with <Outlet> for nested routes
 * Function 1.3: Applies global theme color via CSS variables
 */
const AppLayout = () => {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const primaryColor = useUIStore((s) => s.primaryColor);
  const theme = useUIStore((s) => s.theme);

  // Function 1.3: Apply selected color palette to :root CSS variables
  useEffect(() => {
    applyColorPalette(primaryColor);
  }, [primaryColor]);

  // Function 1.3: Toggle light/dark mode class on <html> for site-wide mode switch
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  return (
    <div className="flex h-screen overflow-hidden bg-surface-900 bg-mesh">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div
        className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-16'
        }`}
      >
        <Navbar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Function 2.3: Expense Cart Drawer */}
      <ExpenseCartDrawer />
    </div>
  );
};

export default AppLayout;
