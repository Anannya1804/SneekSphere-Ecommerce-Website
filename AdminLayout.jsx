import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard View', path: '/admin', icon: LayoutDashboard },
    { name: 'Products Catalog', path: '/admin/products', icon: Package },
    { name: 'Customer Orders', path: '/admin/orders', icon: ShoppingCart },
  ];

  return (
    <div className="min-h-screen bg-muted/10 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-card border-r shadow-sm flex flex-col z-10 relative">
        <div className="p-6 border-b flex items-center justify-center md:justify-start bg-primary/5">
          <Link to="/" className="text-2xl font-black tracking-tighter">
            SNEEK<span className="text-primary">SPHERE</span> 
            <span className="text-[10px] tracking-widest uppercase ml-1.5 opacity-60 font-bold px-2 py-0.5 border rounded-full">Admin</span>
          </Link>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            return (
              <Link key={item.name} to={item.path}>
                <Button 
                  variant={isActive ? "secondary" : "ghost"} 
                  className={`w-full justify-start h-12 rounded-lg ${isActive ? 'font-bold bg-secondary text-secondary-foreground shadow-sm' : 'font-medium text-muted-foreground'}`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-primary' : ''}`} />
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t bg-muted/20">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-11" onClick={handleLogout}>
            <LogOut className="mr-3 h-5 w-5" />
            Terminate Session
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden overflow-y-auto w-full">
        <div className="container mx-auto p-4 md:p-8 lg:p-12 max-w-7xl animate-in fade-in duration-300">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
