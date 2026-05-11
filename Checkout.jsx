import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, Truck } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export default function Checkout() {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  useEffect(() => {
    let active = true;
    const loadCart = async () => {
      try {
        const res = await fetcher('/cart');
        const data = res.data || res;
        const items = Array.isArray(data) ? data : [];

        if (active) {
          if (items.length === 0) {
            toast.error("Cart is empty", { description: "Add items to your cart before checking out." });
            navigate('/products');
          } else {
            setCartItems(items);
          }
        }
      } catch (err) {
        if (active) {
          toast.error("Failed to load cart", { description: err.message });
          navigate('/cart');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadCart();
    return () => { active = false; };
  }, [navigate]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Build address string and items array matching backend contract
      const address = JSON.stringify({ fullName, phone, addressLine, city, pincode });
      const items = cartItems.map(item => ({
        product_id: item.product_id,
        size: item.size,
        quantity: item.quantity
      }));

      await fetcher('/orders', {
        method: 'POST',
        body: JSON.stringify({ address, items })
      });
      toast.success("Order placed successfully!", { description: "Your order has been confirmed. Cash on Delivery." });
      navigate('/orders');
    } catch (err) {
      toast.error("Failed to place order", { description: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Checkout</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="h-[400px] w-full rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const subtotal = cartItems.reduce((acc, item) => acc + (Number(item.price) * item.quantity), 0);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl animate-in fade-in duration-300">
      <Link to="/cart">
        <Button variant="ghost" className="mb-6 -ml-4 text-muted-foreground">
          <ChevronLeft className="h-4 w-4 mr-2" /> Back to Cart
        </Button>
      </Link>
      
      <h1 className="text-3xl font-bold tracking-tight mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-card rounded-xl border shadow-sm p-6">
            <h2 className="text-xl font-bold tracking-tight mb-6 flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              Delivery Address
            </h2>
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" required placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" required placeholder="+1 (555) 000-0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="addressLine">Address</Label>
                <Input id="addressLine" required placeholder="123 Main St, Apt 4B" value={addressLine} onChange={(e) => setAddressLine(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" required placeholder="New York" value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pincode">ZIP / Postal Code</Label>
                  <Input id="pincode" required placeholder="10001" value={pincode} onChange={(e) => setPincode(e.target.value)} />
                </div>
              </div>
            </form>
          </div>

          <div className="bg-card rounded-xl border shadow-sm p-6">
            <h2 className="text-xl font-bold tracking-tight mb-4">Payment Method</h2>
            <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/50">
              <CheckCircle2 className="h-6 w-6 text-green-600 shrink-0" />
              <div>
                <p className="font-semibold">Cash on Delivery (COD)</p>
                <p className="text-sm text-muted-foreground">Pay when your order arrives at your doorstep.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 sticky top-24">
          <div className="bg-card rounded-xl border shadow-sm p-6 overflow-hidden">
            <h2 className="text-xl font-bold tracking-tight mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2">
              {cartItems.map(item => {
                const image = item.image_url || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=300&auto=format&fit=crop';
                return (
                  <div key={item.id} className="flex gap-4 items-center p-2 rounded hover:bg-muted/30 transition-colors">
                    <div className="h-16 w-16 bg-muted rounded border shrink-0 overflow-hidden">
                      <img src={image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Size: {item.size} × {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-sm w-16 text-right">${(Number(item.price) * item.quantity).toFixed(2)}</p>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3 text-sm pt-4 border-t border-border/60">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between items-center text-lg font-bold pt-3 mt-4 text-foreground border-t border-border/40">
                <span>Total</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
            </div>

            <Button 
              type="submit" 
              form="checkout-form"
              className="w-full h-14 text-base font-bold mt-8" 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Placing Order..." : "Place Order"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
