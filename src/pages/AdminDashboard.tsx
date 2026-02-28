import React, { useEffect, useState } from 'react';
import { supabase, Product, Order, Coupon } from '../lib/supabase';
import { cn, formatPrice } from '../lib/utils';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  Plus, 
  Search, 
  MoreVertical, 
  Edit, 
  Trash2, 
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  TrendingUp,
  Users,
  DollarSign,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'coupons'>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: 0,
    image_url: '',
    stock: 0,
    category: 'Smartphones',
    is_best_seller: false
  });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discount_percent: 10,
    expiry_date: format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')
  });
  const [uploading, setUploading] = useState(false);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file);

    if (uploadError) {
      alert(uploadError.message);
    } else {
      const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
      setNewProduct({ ...newProduct, image_url: data.publicUrl });
    }
    setUploading(false);
  }

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      setIsAuth(true);
      fetchData();
    } else {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert(error.message);
      setLoading(false);
    } else {
      setIsAuth(true);
      fetchData();
    }
  }

  async function fetchData() {
    setLoading(true);
    const [pRes, oRes, cRes] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('coupons').select('*').order('created_at', { ascending: false })
    ]);
    
    if (pRes.data) setProducts(pRes.data);
    if (oRes.data) setOrders(oRes.data);
    if (cRes.data) setCoupons(cRes.data);
    setLoading(false);
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert(error.message);
    } else {
      fetchData();
    }
  }

  function startEdit(product: Product) {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      description: product.description,
      price: Number(product.price),
      image_url: product.image_url,
      stock: product.stock,
      category: product.category || 'Smartphones',
      is_best_seller: product.is_best_seller || false
    });
    setShowAddForm(true);
  }

  function cancelEdit() {
    setEditingProduct(null);
    setNewProduct({ name: '', description: '', price: 0, image_url: '', stock: 0, category: 'Smartphones', is_best_seller: false });
    setShowAddForm(false);
  }

  if (loading && !isAuth) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!isAuth) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-zinc-900 border border-white/10 p-8 rounded-3xl">
          <h1 className="text-2xl font-black text-white mb-6 text-center">ADMIN LOGIN</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-500 text-black py-4 rounded-2xl font-black hover:bg-emerald-400 transition-all active:scale-95"
            >
              LOGIN
            </button>
          </form>
        </div>
      </div>
    );
  }

  const stats = {
    totalRevenue: orders.reduce((acc, o) => acc + (o.status !== 'cancelled' ? Number(o.total_amount) : 0), 0),
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    lowStockProducts: products.filter(p => p.stock < 5).length
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 space-y-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all",
              activeTab === 'overview' ? "bg-emerald-500 text-black" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            )}
          >
            <LayoutDashboard className="w-5 h-5" />
            Overview
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all",
              activeTab === 'products' ? "bg-emerald-500 text-black" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            )}
          >
            <Package className="w-5 h-5" />
            Products
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all",
              activeTab === 'orders' ? "bg-emerald-500 text-black" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            )}
          >
            <ShoppingBag className="w-5 h-5" />
            Orders
          </button>
          <button
            onClick={() => setActiveTab('coupons')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all",
              activeTab === 'coupons' ? "bg-emerald-500 text-black" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            )}
          >
            <DollarSign className="w-5 h-5" />
            Coupons
          </button>
          <div className="pt-8">
            <button
              onClick={() => supabase.auth.signOut().then(() => setIsAuth(false))}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-500 hover:bg-red-500/10 transition-all"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-black text-white tracking-tight">DASHBOARD OVERVIEW</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Revenue" value={formatPrice(stats.totalRevenue)} icon={<DollarSign className="text-emerald-500" />} />
                <StatCard title="Total Orders" value={stats.totalOrders} icon={<ShoppingBag className="text-blue-500" />} />
                <StatCard title="Pending Orders" value={stats.pendingOrders} icon={<Clock className="text-amber-500" />} />
                <StatCard title="Low Stock" value={stats.lowStockProducts} icon={<Package className="text-red-500" />} />
              </div>

              <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8">
                <h3 className="text-lg font-bold text-white mb-6">Recent Orders</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-zinc-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                        <th className="pb-4 px-4">Customer</th>
                        <th className="pb-4 px-4">Date</th>
                        <th className="pb-4 px-4">Amount</th>
                        <th className="pb-4 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="text-sm">
                          <td className="py-4 px-4">
                            <p className="text-white font-bold">{order.full_name}</p>
                            <p className="text-zinc-500 text-xs">{order.city}</p>
                          </td>
                          <td className="py-4 px-4 text-zinc-400">
                            {format(new Date(order.created_at), 'MMM dd, yyyy')}
                          </td>
                          <td className="py-4 px-4 text-emerald-400 font-bold">
                            {formatPrice(order.total_amount)}
                          </td>
                          <td className="py-4 px-4">
                            <StatusBadge status={order.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black text-white tracking-tight">MANAGE PRODUCTS</h2>
                <button 
                  onClick={() => {
                    if (showAddForm) cancelEdit();
                    else setShowAddForm(true);
                  }}
                  className="bg-emerald-500 text-black px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-emerald-400 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {showAddForm ? 'Cancel' : 'Add Product'}
                </button>
              </div>

              {showAddForm && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-zinc-900 border border-white/10 p-6 rounded-3xl space-y-4"
                >
                  <h3 className="text-white font-bold">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      placeholder="Product Name"
                      className="bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white"
                      value={newProduct.name}
                      onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                    />
                    <input
                      type="number"
                      placeholder="Price (MAD)"
                      className="bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white"
                      value={newProduct.price}
                      onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})}
                    />
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-zinc-500 uppercase">Product Image</label>
                      <div className="flex gap-4">
                        <input
                          placeholder="Image URL"
                          className="flex-1 bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white"
                          value={newProduct.image_url}
                          onChange={e => setNewProduct({...newProduct, image_url: e.target.value})}
                        />
                        <label className="cursor-pointer bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
                          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                          Upload
                          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                        </label>
                      </div>
                    </div>
                    <input
                      type="number"
                      placeholder="Stock"
                      className="bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white"
                      value={newProduct.stock}
                      onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                    />
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-zinc-500 uppercase">Category</label>
                      <select
                        className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none"
                        value={newProduct.category}
                        onChange={e => setNewProduct({...newProduct, category: e.target.value})}
                      >
                        <option value="Smartphones">Smartphones</option>
                        <option value="Laptops">Laptops</option>
                        <option value="Audio">Audio</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Gaming">Gaming</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-3 bg-zinc-800 border border-white/10 rounded-xl px-4 py-2">
                      <input
                        type="checkbox"
                        id="is_best_seller"
                        className="w-4 h-4 accent-emerald-500"
                        checked={newProduct.is_best_seller}
                        onChange={e => setNewProduct({...newProduct, is_best_seller: e.target.checked})}
                      />
                      <label htmlFor="is_best_seller" className="text-sm font-bold text-white cursor-pointer">Best Seller Badge</label>
                    </div>
                  </div>
                  <textarea
                    placeholder="Description"
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white h-24"
                    value={newProduct.description}
                    onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                  />
                  <div className="flex gap-4">
                    <button 
                      onClick={async () => {
                        if (editingProduct) {
                          const { error } = await supabase
                            .from('products')
                            .update(newProduct)
                            .eq('id', editingProduct.id);
                          if (error) alert(error.message);
                          else {
                            cancelEdit();
                            fetchData();
                          }
                        } else {
                          const { error } = await supabase.from('products').insert([newProduct]);
                          if (error) alert(error.message);
                          else {
                            cancelEdit();
                            fetchData();
                          }
                        }
                      }}
                      className="flex-1 bg-emerald-500 text-black py-3 rounded-xl font-bold"
                    >
                      {editingProduct ? 'Update Product' : 'Save Product'}
                    </button>
                    {editingProduct && (
                      <button 
                        onClick={cancelEdit}
                        className="px-6 bg-zinc-800 text-white py-3 rounded-xl font-bold"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
              <div className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center gap-4">
                  <Search className="w-5 h-5 text-zinc-500" />
                  <input
                    placeholder="Search products..."
                    className="bg-transparent border-none text-white focus:outline-none w-full"
                  />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-zinc-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                        <th className="py-4 px-6">Product</th>
                        <th className="py-4 px-6">Price</th>
                        <th className="py-4 px-6">Stock</th>
                        <th className="py-4 px-6">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {products.map((product) => (
                        <tr key={product.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-4 px-6 flex items-center gap-4">
                            <img 
                              src={product.image_url || 'https://picsum.photos/seed/product/100/100'} 
                              className="w-10 h-10 rounded-lg object-cover" 
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-white font-medium">{product.name}</span>
                          </td>
                          <td className="py-4 px-6 text-emerald-400 font-bold">{formatPrice(product.price)}</td>
                          <td className="py-4 px-6">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-[10px] font-bold",
                              product.stock > 10 ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                            )}>
                              {product.stock} in stock
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex gap-2">
                              <button 
                                onClick={() => startEdit(product)}
                                className="p-2 text-zinc-400 hover:text-white transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(product.id)}
                                className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black text-white tracking-tight">COUPON MANAGEMENT</h2>
              </div>
              
              <div className="bg-zinc-900 border border-white/10 p-6 rounded-3xl grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Code</label>
                  <input
                    placeholder="SUMMER20"
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white"
                    value={newCoupon.code}
                    onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Discount %</label>
                  <input
                    type="number"
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white"
                    value={newCoupon.discount_percent}
                    onChange={e => setNewCoupon({...newCoupon, discount_percent: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Expiry Date</label>
                  <input
                    type="date"
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-2 text-white"
                    value={newCoupon.expiry_date}
                    onChange={e => setNewCoupon({...newCoupon, expiry_date: e.target.value})}
                  />
                </div>
                <button 
                  onClick={async () => {
                    const { error } = await supabase.from('coupons').insert([newCoupon]);
                    if (error) alert(error.message);
                    else {
                      setNewCoupon({ code: '', discount_percent: 10, expiry_date: format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd') });
                      fetchData();
                    }
                  }}
                  className="bg-emerald-500 text-black py-2.5 rounded-xl font-bold"
                >
                  Create Coupon
                </button>
              </div>

              <div className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-zinc-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                      <th className="py-4 px-6">Code</th>
                      <th className="py-4 px-6">Discount</th>
                      <th className="py-4 px-6">Expiry</th>
                      <th className="py-4 px-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {coupons.map((coupon) => (
                      <tr key={coupon.id}>
                        <td className="py-4 px-6 font-black text-white">{coupon.code}</td>
                        <td className="py-4 px-6 text-emerald-400 font-bold">{coupon.discount_percent}%</td>
                        <td className="py-4 px-6 text-zinc-400">{format(new Date(coupon.expiry_date), 'MMM dd, yyyy')}</td>
                        <td className="py-4 px-6">
                          <button 
                            onClick={async () => {
                              await supabase.from('coupons').delete().eq('id', coupon.id);
                              fetchData();
                            }}
                            className="text-red-500 hover:text-red-400 font-bold text-xs"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-white tracking-tight">ORDER MANAGEMENT</h2>
              <div className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-zinc-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                        <th className="py-4 px-6">Order ID</th>
                        <th className="py-4 px-6">Customer</th>
                        <th className="py-4 px-6">Total</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-4 px-6 text-zinc-500 font-mono text-xs">#{order.id.slice(0, 8)}</td>
                          <td className="py-4 px-6">
                            <p className="text-white font-bold">{order.full_name}</p>
                            <p className="text-zinc-500 text-xs">{order.phone_number}</p>
                          </td>
                          <td className="py-4 px-6 text-emerald-400 font-bold">{formatPrice(order.total_amount)}</td>
                          <td className="py-4 px-6"><StatusBadge status={order.status} /></td>
                          <td className="py-4 px-6">
                            <select 
                              className="bg-zinc-800 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                              value={order.status}
                              onChange={async (e) => {
                                const newStatus = e.target.value as Order['status'];
                                const oldStatus = order.status;
                                
                                const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', order.id);
                                if (error) {
                                  alert(error.message);
                                  return;
                                }

                                // Stock decrease logic: only when moving to 'confirmed' for the first time
                                if (newStatus === 'confirmed' && oldStatus === 'pending') {
                                  const { data: items } = await supabase.from('order_items').select('product_id, quantity').eq('order_id', order.id);
                                  if (items) {
                                    for (const item of items) {
                                      const { data: product } = await supabase.from('products').select('stock').eq('id', item.product_id).single();
                                      if (product) {
                                        await supabase.from('products').update({ stock: Math.max(0, product.stock - item.quantity) }).eq('id', item.product_id);
                                      }
                                    }
                                  }
                                }
                                
                                fetchData();
                              }}
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) => (
  <div className="bg-zinc-900 border border-white/10 p-6 rounded-3xl">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-white/5 rounded-2xl">{icon}</div>
      <TrendingUp className="w-4 h-4 text-emerald-500" />
    </div>
    <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
    <p className="text-2xl font-black text-white">{value}</p>
  </div>
);

const StatusBadge = ({ status }: { status: Order['status'] }) => {
  const styles = {
    pending: "bg-amber-500/10 text-amber-500",
    confirmed: "bg-blue-500/10 text-blue-500",
    shipped: "bg-purple-500/10 text-purple-500",
    delivered: "bg-emerald-500/10 text-emerald-500",
    cancelled: "bg-red-500/10 text-red-500"
  };
  const icons = {
    pending: <Clock className="w-3 h-3" />,
    confirmed: <CheckCircle className="w-3 h-3" />,
    shipped: <Truck className="w-3 h-3" />,
    delivered: <CheckCircle className="w-3 h-3" />,
    cancelled: <XCircle className="w-3 h-3" />
  };

  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider", styles[status])}>
      {icons[status]}
      {status}
    </span>
  );
};


