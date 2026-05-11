import React, { useState, useEffect } from 'react';
import { PackageOpen, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      try {
        const res = await fetcher('/orders');
        const ordersData = res.data || res;
        if (active) setOrders(Array.isArray(ordersData) ? ordersData : []);
      } catch (err) {
        if (active) toast.error("Failed to load orders", { description: err.message });
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadOrders();
    return () => { active = false; };
  }, []);

  const toggleExpand = (id) => {
    setExpandedOrderId(prev => (prev === id ? null : id));
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Order History</h1>
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-2xl animate-in fade-in zoom-in-95 duration-500">
        <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-muted mb-6 shadow-inner">
          <PackageOpen className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-3">No Orders Yet</h2>
        <p className="text-muted-foreground">You haven't placed any orders yet. Start browsing our collection!</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl animate-in fade-in duration-300">
      <h1 className="text-3xl font-bold tracking-tight mb-8 flex items-center gap-3">
        <Clock className="h-7 w-7 text-primary" /> 
        Order History
      </h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const isExpanded = expandedOrderId === order.id;
          
          const statusLower = (order.status || 'pending').toLowerCase();
          const isDelivered = statusLower === 'delivered';
          const isCancelled = statusLower === 'cancelled';
          const badgeClass = isDelivered 
            ? 'bg-green-100 text-green-800 border-green-200' 
            : isCancelled 
            ? 'bg-red-100 text-red-800 border-red-200' 
            : 'bg-amber-100 text-amber-800 border-amber-200';

          const dateStr = order.created_at ? new Date(order.created_at).toLocaleDateString(undefined, {
            year: 'numeric', month: 'short', day: 'numeric'
          }) : 'Unknown date';
          
          const totalAmount = order.total_amount || 0;
          const items = order.items || [];

          // Parse address if stored as JSON string
          let addressObj = null;
          if (order.address) {
            try { addressObj = JSON.parse(order.address); } catch { addressObj = null; }
          }

          return (
            <div key={order.id} className="border rounded-xl bg-card shadow-sm overflow-hidden transition-all duration-200">
              <div 
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => toggleExpand(order.id)}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-bold">Order #{order.id.slice(-6).toUpperCase()}</span>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${badgeClass} uppercase tracking-wider`}>
                      {order.status || 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{dateStr}</p>
                </div>

                <div className="flex items-center gap-6 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Total</p>
                    <p className="font-bold text-lg">${Number(totalAmount).toFixed(2)}</p>
                  </div>
                  <Button variant="ghost" size="icon" className="shrink-0 h-10 w-10 text-muted-foreground rounded-full">
                    {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </Button>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t bg-muted/10 p-5 space-y-6 animate-in slide-in-from-top-2 fade-in duration-200">
                  <div className="space-y-3">
                    <h4 className="font-semibold tracking-tight text-sm uppercase text-muted-foreground">Items Ordered</h4>
                    <div className="grid gap-3">
                      {items.map((item, idx) => {
                        const image = item.image_url || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=300&auto=format&fit=crop';
                        const price = item.price_at_purchase || item.price || 0;
                        
                        return (
                          <div key={idx} className="flex items-center gap-4 bg-background p-3 rounded-lg border shadow-sm">
                            <div className="h-16 w-16 bg-muted rounded overflow-hidden shrink-0">
                               <img src={image} alt={item.name || 'Product'} className="h-full w-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{item.name || 'Product'}</p>
                              <div className="flex gap-3 mt-1 text-sm text-muted-foreground font-medium">
                                <span>Size: {item.size}</span>
                                <span>Qty: {item.quantity}</span>
                              </div>
                            </div>
                            <div className="font-bold tracking-tight pr-2 text-right">
                              ${(Number(price) * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {addressObj && (
                    <div className="grid sm:grid-cols-2 gap-6 bg-background p-5 rounded-lg border shadow-sm">
                      <div>
                        <h4 className="font-semibold tracking-tight mb-2 text-sm text-muted-foreground uppercase">Delivery Address</h4>
                        <div className="text-sm space-y-1">
                          <p className="font-bold">{addressObj.fullName}</p>
                          <p>{addressObj.addressLine}</p>
                          <p>{addressObj.city}, {addressObj.pincode}</p>
                          <p className="mt-2 text-muted-foreground">Phone: {addressObj.phone}</p>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold tracking-tight mb-2 text-sm text-muted-foreground uppercase">Payment</h4>
                        <div className="text-sm space-y-1">
                          <p className="font-bold flex items-center gap-2">Cash on Delivery <span className="text-green-600">✓</span></p>
                          <p className="text-muted-foreground leading-relaxed mt-1">Pay upon receiving your order.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
