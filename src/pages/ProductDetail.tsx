import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, Product } from '../lib/supabase';
import { formatPrice, getWhatsAppUrl, cn } from '../lib/utils';
import { useCart } from '../store/useCart';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import { 
  Loader2, 
  ShoppingCart, 
  MessageCircle, 
  Truck, 
  ShieldCheck, 
  ArrowLeft,
  Minus,
  Plus,
  Package,
  Star,
  Flame
} from 'lucide-react';
import { SEO } from '../components/SEO';

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '+212600000000';

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCart((state) => state.addItem);

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity);
      toast.success(`${product.name} added to cart!`);
    }
  };

  useEffect(() => {
    async function fetchProduct() {
      if (!id) return;
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        console.error('Error fetching product:', error);
        navigate('/');
      } else {
        setProduct(data);
      }
      setLoading(false);
    }

    fetchProduct();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  const handleWhatsAppOrder = () => {
    const message = `Hello ExoShop! I would like to order:\n\nProduct: ${product.name}\nQuantity: ${quantity}\nPrice: ${formatPrice(product.price * quantity)}\n\nPlease let me know the next steps.`;
    window.open(getWhatsAppUrl(WHATSAPP_NUMBER, message), '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SEO 
        title={product.name} 
        description={product.description}
        image={product.image_url}
        type="product"
      />
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to shop
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div className="aspect-square rounded-3xl overflow-hidden bg-zinc-900 border border-white/10">
            <img
              src={product.image_url || 'https://picsum.photos/seed/product/1000/1000'}
              alt={product.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </motion.div>

        {/* Product Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col"
        >
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded border",
                product.stock > 0 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
              )}>
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
              <span className="text-zinc-500 text-xs font-medium">SKU: {product.id.slice(0, 8)}</span>
              {product.is_best_seller && (
                <span className="bg-orange-500/10 text-orange-500 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded border border-orange-500/20">
                  Best Seller
                </span>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-4 mb-6">
              <p className="text-3xl font-bold text-emerald-500">
                {formatPrice(product.price)}
              </p>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={cn("w-4 h-4", i < 4 ? "text-amber-400 fill-amber-400" : "text-zinc-700")} />
                ))}
                <span className="text-sm text-zinc-500 font-bold ml-2">4.8 (120 reviews)</span>
              </div>
            </div>
            <div className="h-px w-full bg-white/10 mb-6" />
            <p className="text-zinc-400 leading-relaxed mb-8 text-lg">
              {product.description}
            </p>
            
            {product.stock > 0 && product.stock < 5 && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl mb-8 flex items-center gap-3">
                <Flame className="w-5 h-5 animate-pulse" />
                <p className="text-sm font-bold uppercase tracking-wider">Hurry! Only {product.stock} items left in stock.</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-6 mb-10">
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-zinc-900 border border-white/10 rounded-2xl p-1.5">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-zinc-400 hover:text-white transition-colors"
                  disabled={product.stock <= 0}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-white font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="p-2 text-zinc-400 hover:text-white transition-colors"
                  disabled={product.stock <= 0 || quantity >= product.stock}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 bg-white text-black py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:bg-emerald-500 transition-all active:scale-95 disabled:opacity-20 disabled:hover:bg-white"
              >
                <ShoppingCart className="w-5 h-5" />
                {product.stock > 0 ? 'ADD TO CART' : 'OUT OF STOCK'}
              </button>
            </div>

            <button
              onClick={handleWhatsAppOrder}
              className="w-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:bg-emerald-500 hover:text-black transition-all active:scale-95"
            >
              <MessageCircle className="w-5 h-5" />
              ORDER VIA WHATSAPP
            </button>
          </div>

          {/* Sticky Mobile Action Bar */}
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-black/80 backdrop-blur-xl border-t border-white/10 z-50 md:hidden flex items-center gap-4">
            <div className="flex-1">
              <p className="text-xs text-zinc-500 font-bold uppercase">Price</p>
              <p className="text-lg font-black text-white">{formatPrice(product.price)}</p>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="bg-emerald-500 text-black px-8 py-3 rounded-xl font-black text-sm flex items-center gap-2 active:scale-95 disabled:opacity-20"
            >
              <ShoppingCart className="w-4 h-4" />
              ADD
            </button>
          </div>

          {/* Features Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-4 bg-zinc-900/50 rounded-2xl border border-white/5">
              <Truck className="w-5 h-5 text-emerald-500" />
              <div>
                <p className="text-white text-xs font-bold">Fast Delivery</p>
                <p className="text-zinc-500 text-[10px]">All over Morocco</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-zinc-900/50 rounded-2xl border border-white/5">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <div>
                <p className="text-white text-xs font-bold">COD Available</p>
                <p className="text-zinc-500 text-[10px]">Pay on delivery</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-zinc-900/50 rounded-2xl border border-white/5">
              <Package className="w-5 h-5 text-emerald-500" />
              <div>
                <p className="text-white text-xs font-bold">Secure Pack</p>
                <p className="text-zinc-500 text-[10px]">Guaranteed safety</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
