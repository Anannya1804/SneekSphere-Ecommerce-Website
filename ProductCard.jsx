import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter } from './ui/card';

export default function ProductCard({ product }) {
  const image = product.image_url || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop';
  const price = typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : product.price;

  return (
    <Card className="overflow-hidden flex flex-col group relative border-border/60 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={image}
          alt={product.name}
          className="object-cover w-full h-full transition-transform group-hover:scale-105 duration-300"
          loading="lazy"
        />
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute top-2 right-2 bg-background/50 backdrop-blur-sm hover:bg-background/90 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity rounded-full h-8 w-8"
          aria-label="Add to Wishlist"
        >
          <Heart className="h-4 w-4" />
        </Button>
      </div>
      
      <CardContent className="p-4 flex-1">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
            {product.brand}
          </p>
          <Link to={`/products/${product.id}`}>
            <h3 className="font-medium text-lg leading-tight hover:underline line-clamp-2">
              {product.name}
            </h3>
          </Link>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
        <span className="font-bold text-lg">{price}</span>
      </CardFooter>
    </Card>
  );
}
