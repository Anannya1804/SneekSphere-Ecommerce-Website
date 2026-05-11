import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Package, ChevronLeft } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedSize, setSelectedSize] = useState(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoading(true);
      try {
        const res = await fetcher(`/products/${id}`);
        if (active) setProduct(res.data || res);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load product details');
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id]);

  const handleAddToCart = async () => {
    if (!selectedSize) {
      toast.error("Size required", { description: "Please select a size before adding to cart." });
      return;
    }
    if (!user) {
      toast.error("Login required", { description: "Please log in to add items to your cart." });
      return;
    }

    setIsAddingToCart(true);
    try {
      await fetcher('/cart', {
        method: 'POST',
        body: JSON.stringify({ product_id: id, size: selectedSize, quantity: 1 })
      });
      toast.success("Added to cart!", { description: `${product?.name} (Size ${selectedSize}) added to your cart.` });
    } catch (err) {
      toast.error("Failed to add to cart", { description: err.message });
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!user) {
      toast.error("Login required", { description: "Please log in to save items to your wishlist." });
      return;
    }

    setIsAddingToWishlist(true);
    try {
      await fetcher('/wishlist', {
        method: 'POST',
        body: JSON.stringify({ product_id: id })
      });
      toast.success("Saved to wishlist", { description: `${product?.name} has been added to your wishlist.` });
    } catch (err) {
      toast.error("Wishlist error", { description: err.message });
    } finally {
      setIsAddingToWishlist(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" disabled className="mb-6"><ChevronLeft className="h-4 w-4 mr-2" /> Back</Button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="h-[550px] w-full rounded-2xl" />
          <div className="space-y-6">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-32 w-full mt-8" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold tracking-tight mb-2">Product Not Found</h2>
        <p className="text-muted-foreground mb-6">{error || "This product is no longer available."}</p>
        <Link to="/products">
          <Button>Back to Products</Button>
        </Link>
      </div>
    );
  }

  const image = product.image_url || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop';
  const price = typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : product.price;
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];

  return (
    <div className="container mx-auto px-4 py-8 animate-in fade-in zoom-in-95 duration-300">
      <Link to="/products">
        <Button variant="ghost" className="mb-6 -ml-4 text-muted-foreground">
          <ChevronLeft className="h-4 w-4 mr-2" /> Back to Products
        </Button>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        <div className="rounded-2xl overflow-hidden bg-muted aspect-square border shadow-sm">
          <img 
            src={image} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform hover:scale-105 duration-500 ease-out"
          />
        </div>

        <div className="flex flex-col space-y-8">
          <div className="space-y-2">
            <h2 className="text-sm uppercase tracking-widest text-muted-foreground font-semibold">
              {product.brand} — {product.category || "General"}
            </h2>
            <h1 className="text-4xl font-extrabold tracking-tight">
              {product.name}
            </h1>
            <p className="text-3xl font-bold text-foreground mt-4">
              {price}
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-base text-muted-foreground leading-relaxed">
              {product.description || "No description available for this product."}
            </p>
          </div>

          {sizes.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">Select Size</h3>
                <span className="text-sm text-muted-foreground">US Sizes</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {sizes.map((s, idx) => {
                  const sizeVal = s.size || s;
                  const stock = s.stock_qty !== undefined ? s.stock_qty : 10;
                  const isAvailable = stock > 0;
                  const isSelected = selectedSize === sizeVal;

                  return (
                    <Button
                      key={idx}
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      disabled={!isAvailable}
                      className={`h-12 w-full transition-all ${!isSelected && isAvailable ? 'hover:border-primary' : ''}`}
                      onClick={() => setSelectedSize(sizeVal)}
                    >
                      {sizeVal}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-border/60">
            <Button 
              size="lg" 
              className="flex-1 h-14 text-base"
              onClick={handleAddToCart}
              disabled={isAddingToCart}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              {isAddingToCart ? "Adding..." : "Add to Cart"}
            </Button>
            <Button 
              size="lg" 
              variant="secondary"
              className="h-14 px-8"
              onClick={handleAddToWishlist}
              disabled={isAddingToWishlist}
            >
              <Heart className={`mr-2 h-5 w-5 ${isAddingToWishlist ? 'animate-pulse text-destructive' : ''}`} />
              Add to Wishlist
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
