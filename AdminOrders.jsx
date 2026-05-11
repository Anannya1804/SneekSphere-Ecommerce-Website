import React, { useState, useEffect } from 'react';
import { Archive, LayoutList } from 'lucide-react';
import { fetcher } from '../../api/fetcher';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    try {
      const res = await fetcher('/admin/orders');
      const data = res.data || res;
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error("Failed to load orders", { description: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    if (!window.confirm(`Change order status to "${newStatus}"?`)) return;
    
    setUpdatingId(orderId);
    try {
      await fetcher(`/admin/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      toast.success(`Order status updated to ${newStatus}`);
      await loadOrders();
    } catch (err) {
      toast.error("Failed to update status", { description: err.message });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="bg-card p-6 rounded-2xl border shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
             <LayoutList className="h-8 w-8 text-primary" /> Orders
          </h1>
          <p className="text-muted-foreground mt-1.5 font-medium max-w-xl">View and manage all customer orders.</p>
        </div>
      </div>

      <div className="border rounded-2xl bg-card shadow-sm overflow-hidden border-border/60">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="w-[140px] pl-6 uppercase text-xs font-bold tracking-wider">Order ID</TableHead>
              <TableHead className="uppercase text-xs font-bold tracking-wider">Customer</TableHead>
              <TableHead className="uppercase text-xs font-bold tracking-wider">Date</TableHead>
              <TableHead className="text-right uppercase text-xs font-bold tracking-wider">Total</TableHead>
              <TableHead className="uppercase text-xs font-bold tracking-wider text-center w-[140px]">Status</TableHead>
              <TableHead className="text-center w-[160px] pr-6 uppercase text-xs font-bold tracking-wider">Update Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 7 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell className="pl-6"><Skeleton className="h-5 w-[90px] rounded-md" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[160px]" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-[130px]" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-5 w-[70px] ml-auto" /></TableCell>
                  <TableCell className="text-center"><Skeleton className="h-6 w-[100px] mx-auto rounded-full" /></TableCell>
                  <TableCell className="pr-6"><Skeleton className="h-10 w-[120px] mx-auto rounded-lg" /></TableCell>
                </TableRow>
              ))
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-72 text-center">
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <Archive className="h-14 w-14 mb-4 opacity-30" />
                    <p className="font-semibold text-xl tracking-tight text-foreground">No Orders Yet</p>
                    <p className="max-w-md mt-1 mb-4">Orders will appear here once customers start placing them.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => {
                const orderId = order.id?.slice(-8).toUpperCase() || 'N/A';
                const customerName = order.user_name || 'Unknown';
                const dateStr = order.created_at ? new Date(order.created_at).toLocaleDateString(undefined, {
                  month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                }) : 'Unknown';
                const totalAmount = Number(order.total_amount || 0).toFixed(2);
                
                const statusLower = (order.status || 'pending').toLowerCase();
                const isDelivered = statusLower === 'delivered';
                const isCancelled = statusLower === 'cancelled';
                const badgeClass = isDelivered 
                  ? 'bg-green-100 text-green-800 border-green-200' 
                  : isCancelled 
                  ? 'bg-red-100 text-red-800 border-red-200' 
                  : 'bg-amber-100 text-amber-800 border-amber-200';
                
                const isUpdating = updatingId === order.id;

                return (
                  <TableRow key={order.id} className={`transition-all hover:bg-muted/10 ${isUpdating ? 'opacity-40 grayscale' : ''}`}>
                    <TableCell className="pl-6 font-bold tracking-widest text-muted-foreground text-xs uppercase">
                      #{orderId}
                    </TableCell>
                    <TableCell className="font-black text-[15px]">{customerName}</TableCell>
                    <TableCell className="text-muted-foreground font-semibold text-sm">{dateStr}</TableCell>
                    <TableCell className="text-right font-black text-lg text-primary">${totalAmount}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-3 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-black border backdrop-blur-sm shadow-sm ${badgeClass}`}>
                        {order.status || 'pending'}
                      </span>
                    </TableCell>
                    <TableCell className="pr-6">
                      <div className="mx-auto w-[130px] shadow-sm rounded-lg border border-border/50">
                        <Select 
                          disabled={isUpdating} 
                          value={order.status || 'pending'}
                          onValueChange={(val) => handleStatusChange(order.id, val)}
                        >
                          <SelectTrigger className="h-10 text-xs font-black uppercase tracking-wider bg-background hover:bg-muted/30 transition-colors">
                            <SelectValue placeholder="Change..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending" className="text-xs font-black uppercase tracking-wider py-2.5">Pending</SelectItem>
                            <SelectItem value="delivered" className="text-xs font-black uppercase tracking-wider text-green-600 py-2.5">Delivered</SelectItem>
                            <SelectItem value="cancelled" className="text-xs font-black uppercase tracking-wider text-red-600 py-2.5">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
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
