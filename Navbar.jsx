import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Package, Heart, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center px-4">
        {/* Brand */}
        <div className="flex gap-6 md:gap-10">
          <Link to="/" className="flex items-center space-x-2">
            <Package className="h-6 w-6 text-primary" />
            <span className="inline-block font-bold text-xl tracking-tight">SneekSphere</span>
          </Link>
          
          {/* Main Nav (Desktop) */}
          {user && (
            <div className="hidden md:flex gap-6 items-center flex-1">
              <Link to="/products" className="text-sm font-medium transition-colors hover:text-primary text-muted-foreground">
                Products
              </Link>
            </div>
          )}
        </div>

        {/* Right side interactions */}
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-2">
            {user ? (
              <>
                <Link to="/wishlist">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <Heart className="h-5 w-5" />
                    <span className="sr-only">Wishlist</span>
                  </Button>
                </Link>
                <Link to="/orders">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <Package className="h-5 w-5" />
                    <span className="sr-only">Orders</span>
                  </Button>
                </Link>
                <Link to="/cart">
                  <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
                    <ShoppingCart className="h-5 w-5" />
                    <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center text-[10px]">
                      {cartCount}
                    </Badge>
                    <span className="sr-only">Cart</span>
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <User className="h-5 w-5" />
                    <span className="sr-only">Profile</span>
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" onClick={handleLogout} className="text-muted-foreground hover:bg-destructive hover:text-destructive-foreground">
                  <LogOut className="h-5 w-5" />
                  <span className="sr-only">Logout</span>
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="text-sm font-medium">Login</Button>
                </Link>
                <Link to="/register">
                  <Button className="text-sm font-medium">Register</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </nav>
  );
}
