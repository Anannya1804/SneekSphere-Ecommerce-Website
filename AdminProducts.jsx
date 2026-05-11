import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Box } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { Button } from '../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  const loadProducts = async () => {
    try {
      const res = await fetcher('/products');
      const data = res.data || res;
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error("Failed to load products", { description: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
    
    setDeletingId(id);
    try {
      await fetcher(`/products/${id}`, { method: 'DELETE' });
      toast.success("Product deleted successfully");
      await loadProducts();
    } catch (err) {
      toast.error("Failed to delete product", { description: err.message });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-6 rounded-2xl border shadow-sm">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Products</h1>
          <p className="text-muted-foreground mt-1.5 font-medium">Manage your product catalog.</p>
        </div>
        <Link to="/admin/products/new">
          <Button className="h-12 px-6 font-bold shadow-md rounded-xl hover:scale-105 transition-transform duration-200">
            <Plus className="mr-2 h-5 w-5" /> New Product
          </Button>
        </Link>
      </div>

      <div className="border rounded-2xl bg-card shadow-sm overflow-hidden border-border/60">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="w-24 pl-6 uppercase text-xs font-bold tracking-wider">Image</TableHead>
              <TableHead className="uppercase text-xs font-bold tracking-wider">Name</TableHead>
              <TableHead className="uppercase text-xs font-bold tracking-wider">Brand</TableHead>
              <TableHead className="uppercase text-xs font-bold tracking-wider">Category</TableHead>
              <TableHead className="text-right uppercase text-xs font-bold tracking-wider">Price</TableHead>
              <TableHead className="text-center w-[140px] pr-6 uppercase text-xs font-bold tracking-wider">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="pl-6"><Skeleton className="h-12 w-12 rounded-lg" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[180px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[80px] rounded-full" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-4 w-[70px] ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-[100px] mx-auto rounded-md" /></TableCell>
                </TableRow>
              ))
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-64 text-center">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <Box className="h-12 w-12 mb-4 opacity-30" />
                    <p className="font-semibold text-lg tracking-tight text-foreground">No Products Yet</p>
                    <p className="max-w-sm mt-1 mb-4">Add your first product to get started.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => {
                const image = product.image_url || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=150&auto=format&fit=crop';
                const isDeleting = deletingId === product.id;
                
                return (
                  <TableRow key={product.id} className={isDeleting ? 'opacity-50 grayscale transition-all' : 'transition-colors hover:bg-muted/10'}>
                    <TableCell className="pl-6">
                      <div className="h-14 w-14 bg-muted rounded-xl overflow-hidden border shadow-sm">
                         <img src={image} className="h-full w-full object-cover" alt={product.name} />
                      </div>
                    </TableCell>
                    <TableCell className="font-bold tracking-tight">{product.name}</TableCell>
                    <TableCell className="uppercase tracking-widest text-xs font-black text-muted-foreground">
                      {product.brand}
                    </TableCell>
                    <TableCell>
                      <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                        {product.category || 'Uncategorized'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-black text-lg">
                      ${Number(product.price || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="pr-6">
                      <div className="flex items-center justify-center gap-1 bg-muted/40 p-1 rounded-lg border">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-md"
                          onClick={() => navigate(`/admin/products/${product.id}/edit`)}
                          disabled={isDeleting}
                          title="Edit Product"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100 rounded-md"
                          onClick={() => handleDelete(product.id)}
                          disabled={isDeleting}
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
