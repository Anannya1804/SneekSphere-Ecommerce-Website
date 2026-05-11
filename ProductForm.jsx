import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Save, ChevronLeft, Plus, X, Layers } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { toast } from 'sonner';

export default function ProductForm() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: '',
    price: '',
    description: '',
    image_url: '', 
  });

  const [sizes, setSizes] = useState([
    { size: '', stock_qty: 0 }
  ]);

  useEffect(() => {
    if (isEditMode) {
      let active = true;
      const fetchProduct = async () => {
        try {
          const res = await fetcher(`/products/${id}`);
          const product = res.data || res;
          if (active && product) {
            setFormData({
              name: product.name || '',
              brand: product.brand || '',
              category: product.category || '',
              price: product.price?.toString() || '',
              description: product.description || '',
              image_url: product.image_url || '',
            });
            setSizes(product.sizes?.length 
              ? product.sizes.map(s => ({ size: s.size || '', stock_qty: s.stock_qty || 0 })) 
              : [{ size: '', stock_qty: 0 }]
            );
          }
        } catch (err) {
          if (active) {
            toast.error("Failed to load product", { description: err.message });
            navigate('/admin/products');
          }
        } finally {
          if (active) setIsLoading(false);
        }
      };
      fetchProduct();
      return () => { active = false; };
    }
  }, [id, navigate, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSizeChange = (index, field, value) => {
    const newSizes = [...sizes];
    newSizes[index][field] = value;
    setSizes(newSizes);
  };

  const addSize = () => {
    setSizes([...sizes, { size: '', stock_qty: 0 }]);
  };

  const removeSize = (index) => {
    if (sizes.length <= 1) return;
    setSizes(sizes.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    const payload = {
      name: formData.name,
      brand: formData.brand,
      category: formData.category,
      description: formData.description,
      price: Number(formData.price),
      image_url: formData.image_url,
      sizes: sizes.filter(s => s.size !== '').map(s => ({
        size: String(s.size),
        stock_qty: Number(s.stock_qty)
      }))
    };

    try {
      const endpoint = isEditMode ? `/products/${id}` : '/products';
      const method = isEditMode ? 'PUT' : 'POST';
      
      await fetcher(endpoint, {
        method,
        body: JSON.stringify(payload)
      });
      
      toast.success(isEditMode ? "Product updated successfully" : "Product created successfully");
      navigate('/admin/products');
    } catch (err) {
      toast.error("Failed to save product", { description: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
       <div className="container mx-auto px-4 py-24 max-w-4xl text-center">
         <div className="inline-flex items-center justify-center animate-spin mb-4">
           <Layers className="h-8 w-8 text-primary" />
         </div>
         <p className="font-bold tracking-tight text-lg animate-pulse text-muted-foreground">Loading product...</p>
       </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl animate-in fade-in duration-300">
      <Link to="/admin/products" className="inline-flex items-center font-bold text-sm text-primary hover:text-primary/80 mb-6 bg-primary/10 px-3 py-1.5 rounded-full transition-colors">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Products
      </Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight">
            {isEditMode ? 'Edit Product' : 'New Product'}
          </h1>
          <p className="text-muted-foreground mt-2 font-medium text-lg">
            {isEditMode ? 'Update the product details below.' : 'Fill in the details to add a new product.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            <Card className="shadow-md border-border/60 rounded-2xl overflow-hidden">
              <CardHeader className="bg-muted/30 border-b pb-5">
                <CardTitle className="text-xl">Product Details</CardTitle>
                <CardDescription>Basic product information.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="font-bold">Product Name</Label>
                  <Input id="name" name="name" required value={formData.name} onChange={handleChange} placeholder="e.g. Air Jordan 1 Retro High" className="h-12 bg-muted/20" />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="brand" className="font-bold">Brand</Label>
                    <Input id="brand" name="brand" required value={formData.brand} onChange={handleChange} placeholder="e.g. Nike" className="h-12 bg-muted/20" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category" className="font-bold">Category</Label>
                    <Input id="category" name="category" required value={formData.category} onChange={handleChange} placeholder="e.g. Basketball" className="h-12 bg-muted/20" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="font-bold">Description</Label>
                  <Textarea 
                    id="description" name="description" required 
                    value={formData.description} onChange={handleChange} 
                    placeholder="Describe the product..." 
                    className="min-h-[140px] resize-none bg-muted/20 p-4" 
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-md border-border/60 rounded-2xl overflow-hidden">
              <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between pb-5">
                <div>
                  <CardTitle className="text-xl">Sizes & Stock</CardTitle>
                  <CardDescription className="mt-1">Define available sizes and their stock quantities.</CardDescription>
                </div>
                <Button type="button" variant="default" size="sm" onClick={addSize} className="h-10 px-4 font-bold rounded-lg shadow-sm">
                  <Plus className="h-4 w-4 mr-2" /> Add Size
                </Button>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {sizes.map((sizeObj, idx) => (
                  <div key={idx} className="flex gap-4 items-end bg-muted/10 p-4 rounded-xl border border-border/80 shadow-sm transition-all hover:border-primary/30 hover:bg-muted/20">
                    <div className="flex-[2] space-y-2">
                      <Label className="text-xs text-muted-foreground font-black uppercase tracking-wider">Size</Label>
                      <Input 
                        placeholder="e.g. 10" 
                        value={sizeObj.size} 
                        onChange={(e) => handleSizeChange(idx, 'size', e.target.value)} 
                        required
                        className="bg-background h-12"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label className="text-xs text-muted-foreground font-black uppercase tracking-wider">Stock</Label>
                      <Input 
                        type="number" min="0"
                        value={sizeObj.stock_qty} 
                        onChange={(e) => handleSizeChange(idx, 'stock_qty', e.target.value)} 
                        required
                        className="bg-background h-12 text-center font-semibold"
                      />
                    </div>
                    <Button 
                      type="button" variant="destructive" size="icon" 
                      className={`h-12 w-12 shrink-0 rounded-lg ${sizes.length <= 1 ? 'opacity-50 cursor-not-allowed' : 'shadow-sm'}`}
                      onClick={() => removeSize(idx)}
                      disabled={sizes.length <= 1}
                    >
                      <X className="h-6 w-6" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1 space-y-8">
            <Card className="shadow-md border-border/60 rounded-2xl overflow-hidden">
              <CardHeader className="bg-muted/30 border-b pb-5">
                <CardTitle className="text-xl">Pricing</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-3 relative">
                  <Label htmlFor="price" className="font-bold">Price (USD)</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-black text-lg">$</span>
                    <Input 
                      id="price" name="price" type="number" step="0.01" min="0"
                      required value={formData.price} onChange={handleChange} 
                      className="pl-10 h-16 font-black text-2xl bg-muted/10 border-2 focus-visible:ring-primary/20" 
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-md border-border/60 rounded-2xl overflow-hidden">
              <CardHeader className="bg-muted/30 border-b pb-5">
                <CardTitle className="text-xl">Product Image</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="image_url" className="font-bold">Image URL</Label>
                  <Input 
                    id="image_url" name="image_url" 
                    value={formData.image_url} onChange={handleChange} 
                    placeholder="https://example.com/image.jpg" 
                    className="h-12 bg-muted/20"
                  />
                </div>
                {formData.image_url && (
                  <div className="aspect-square bg-muted rounded-xl border-2 shadow-inner overflow-hidden relative group">
                    <img src={formData.image_url} alt="Product preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </CardContent>
            </Card>

            <Button type="submit" disabled={isSaving} className="w-full h-16 text-lg font-black shadow-xl tracking-tight bg-primary hover:bg-primary/95 transition-all hover:scale-[1.02]">
              {isSaving ? "Saving..." : (isEditMode ? "Update Product" : "Create Product")}
            </Button>
          </div>
          
        </div>
      </form>
    </div>
  );
}
