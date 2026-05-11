import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export default function Cart() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await fetcher('/cart');
      // Backend returns flat array at res.data
      const cartData = res.data || res;
      setItems(Array.isArray(cartData) ? cartData : []);
    } catch (err) {
      toast.error("Failed to load cart", { description: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const updateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;
    setUpdatingItemId(item.id);
    try {
      await fetcher(`/cart/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity: newQuantity })
      });
      await fetchCart();
    } catch (err) {
      toast.error("Failed to update quantity", { description: err.message });
    } finally {
      setUpdatingItemId(null);
    }
  };

  const removeItem = async (item) => {
    setUpdatingItemId(item.id);
    try {
      await fetcher(`/cart/${item.id}`, { method: 'DELETE' });
      await fetchCart();
      toast.success("Item removed from cart");
    } catch (err) {
      toast.error("Failed to remove item", { description: err.message });
    } finally {
      setUpdatingItemId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Shopping Cart</h1>
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl mt-8" />
        </div>
      </div>
    );
  }

  const subtotal = items.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0);

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-2xl animate-in fade-in zoom-in-95 duration-500">
        <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-muted mb-6 shadow-inner">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-3">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">You haven't added any items to your cart yet.</p>
        <Link to="/products">
          <Button size="lg" className="h-12 px-8">
            Browse Products <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold tracking-tight mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const image = item.image_url || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=300&auto=format&fit=crop';
            const disableBtns = updatingItemId === item.id;

            return (
              <div key={item.id} className={`flex gap-4 p-4 rounded-xl border bg-card text-card-foreground shadow-sm transition-opacity ${disableBtns ? 'opacity-50' : 'opacity-100'}`}>
                <div className="h-24 w-24 sm:h-32 sm:w-32 shrink-0 bg-muted rounded-md overflow-hidden relative border border-border/50">
                  <img src={image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="font-semibold text-base sm:text-lg hover:underline cursor-pointer tracking-tight" onClick={() => navigate(`/products/${item.product_id}`)}>
                        {item.name}
                      </h3>
                      <p className="text-sm text-muted-foreground uppercase tracking-widest font-medium mt-0.5">{item.brand}</p>
                      <p className="text-sm mt-2 text-muted-foreground">Size: <span className="font-medium text-foreground">{item.size}</span></p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">${Number(item.price).toFixed(2)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1 border rounded-md p-0.5 bg-background shadow-sm">
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-sm shrink-0" 
                        onClick={() => updateQuantity(item, item.quantity - 1)}
                        disabled={disableBtns || item.quantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-sm shrink-0"
                        onClick={() => updateQuantity(item, item.quantity + 1)}
                        disabled={disableBtns}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0"
                      onClick={() => removeItem(item)}
                      disabled={disableBtns}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="sticky top-24 bg-card rounded-xl border shadow-sm p-6 space-y-6">
          <h2 className="text-lg font-bold tracking-tight">Order Summary</h2>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal ({items.length} items)</span>
              <span className="text-foreground font-medium">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            
            <div className="border-t border-border/50 pt-3 mt-4">
              <div className="flex justify-between items-center text-base font-bold">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
          
          <Button className="w-full h-12 text-base font-semibold" onClick={() => navigate('/checkout')}>
            Proceed to Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
