import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetcher } from '../../api/fetcher';
import ProductCard from '../../components/ProductCard';
import { Skeleton } from '../../components/ui/skeleton';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Filter } from 'lucide-react';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Parse state seamlessly from Router
  const [brand, setBrand] = useState(searchParams.get('brand') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [size, setSize] = useState(searchParams.get('size') || '');

  const sizes = ['US 7', 'US 7.5', 'US 8', 'US 8.5', 'US 9', 'US 9.5', 'US 10', 'US 10.5', 'US 11', 'US 11.5', 'US 12'];

  const applyFilters = (e) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (brand) params.set('brand', brand);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (size && size !== 'any') params.set('size', size);
    
    setSearchParams(params);
  };

  const clearFilters = () => {
    setBrand('');
    setMinPrice('');
    setMaxPrice('');
    setSize('any');
    setSearchParams({});
  };

  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const query = searchParams.toString();
        const url = query ? `/products?${query}` : '/products';
        const res = await fetcher(url);
        if (active) {
          const payload = res.data || res;
          setProducts(Array.isArray(payload) ? payload : []);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to securely fetch products');
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [searchParams]);

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 shrink-0">
        <div className="sticky top-24 bg-card rounded-xl border shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-2 font-semibold pb-4 border-b">
            <Filter className="h-5 w-5" />
            Product Filters
          </div>

          <form onSubmit={applyFilters} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="brand" className="text-sm">Brand</Label>
              <Input
                id="brand"
                placeholder="e.g. Nike, Jordan"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <Label className="text-sm">Price Limit</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full text-center"
                />
                <span className="text-muted-foreground font-bold">-</span>
                <Input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full text-center"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm">Shoe Size</Label>
              <Select value={size || 'any'} onValueChange={setSize}>
                <SelectTrigger>
                  <SelectValue placeholder="Sizes available..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Size</SelectItem>
                  {sizes.map((s) => (
                     <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="pt-4 flex flex-col gap-3">
              <Button type="submit" className="w-full">Apply Filters</Button>
              <Button type="button" variant="outline" className="w-full" onClick={clearFilters}>Clear Search</Button>
            </div>
          </form>
        </div>
      </aside>

      {/* Grid Elements */}
      <div className="flex-1">
        <div className="mb-6 flex justify-between items-end border-b pb-4">
          <h1 className="text-3xl font-bold tracking-tight">Sneaker Collection</h1>
          <span className="text-muted-foreground text-sm font-medium">
             {!isLoading && products ? products.length : 0} models ready
          </span>
        </div>

        {error && (
          <div className="p-4 mb-6 rounded-lg bg-destructive/10 text-destructive border border-destructive/20 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="h-[280px] w-full rounded-xl" />
                <div className="space-y-2 mt-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <Skeleton className="h-5 w-1/4 mt-1" />
              </div>
            ))
          ) : products && products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product._id || product.id || Math.random()} product={product} />
            ))
          ) : (
            <div className="col-span-full py-16 text-center">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-muted mb-4">
                <Filter className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-medium mb-1">No matches found</h3>
              <p className="text-muted-foreground">Adjust your filters and try re-searching across variants.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
