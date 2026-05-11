import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartOff, ShoppingBag, HeartCrack } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  const loadWishlist = async () => {
    try {
      const res = await fetcher('/wishlist');
      const items = res.data || res;
      setWishlist(Array.isArray(items) ? items : []);
    } catch (err) {
      toast.error("Failed to load wishlist", { description: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (productId) => {
    if (!productId) return;
    setDeletingId(productId);
    try {
      await fetcher(`/wishlist/${productId}`, { method: 'DELETE' });
      await loadWishlist();
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error("Failed to remove item", { description: err.message });
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">My Wishlist</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
             <div key={i} className="flex flex-col gap-3">
               <Skeleton className="h-[280px] w-full rounded-xl" />
               <Skeleton className="h-4 w-3/4 mt-2" />
               <Skeleton className="h-8 w-full mt-4" />
             </div>
          ))}
        </div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-2xl animate-in fade-in zoom-in-95 duration-500">
        <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-muted mb-6 shadow-inner">
          <HeartOff className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-3">Your Wishlist is Empty</h2>
        <p className="text-muted-foreground mb-8">Start exploring our collection and save items you love!</p>
        <Link to="/products">
          <Button size="lg" className="h-12 px-8 font-semibold">
            Browse Products
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold tracking-tight mb-8">My Wishlist</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlist.map((item) => {
          const productId = item.product_id;
          if (!productId) return null;

          const image = item.image_url || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop';
          const price = item.price != null ? `$${Number(item.price).toFixed(2)}` : 'N/A';
          const isDeleting = deletingId === productId;

          return (
            <div key={item.wishlist_item_id || productId} className={`border rounded-xl bg-card shadow-sm overflow-hidden flex flex-col group transition-all duration-300 ${isDeleting ? 'opacity-50 scale-95' : 'opacity-100 hover:shadow-md'}`}>
              <div className="relative aspect-square overflow-hidden bg-muted">
                <img src={image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={item.name || 'Product'} />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-3 right-3 rounded-full h-9 w-9 opacity-0 group-hover:opacity-100 transition-all hover:scale-110 shadow-sm"
                  onClick={() => handleRemove(productId)}
                  disabled={isDeleting}
                  title="Remove from wishlist"
                >
                  <HeartCrack className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">{item.brand}</p>
                  <Link to={`/products/${productId}`}>
                    <h3 className="font-bold leading-tight mt-1 hover:underline line-clamp-2">{item.name || 'Product'}</h3>
                  </Link>
                  <p className="font-black tracking-tight text-lg mt-2">{price}</p>
                </div>
                
                <div className="pt-3 border-t border-border/60">
                  <Button 
                    className="w-full text-sm font-semibold h-11" 
                    onClick={() => navigate(`/products/${productId}`)}
                  >
                    <ShoppingBag className="h-4 w-4 mr-2" /> View & Add to Cart
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
