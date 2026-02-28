import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, ArrowRight, Star, Flame } from 'lucide-react';
import { Product } from '../lib/supabase';
import { cn, formatPrice } from '../lib/utils';
import { useCart } from '../store/useCart';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const addItem = useCart((state) => state.addItem);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    addItem(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group bg-zinc-900/50 border border-white/5 rounded-3xl overflow-hidden hover:border-emerald-500/50 transition-all duration-500 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)]"
    >
      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden">
        <img
          src={product.image_url || 'https://picsum.photos/seed/product/800/800'}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        
        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.is_best_seller && (
            <div className="bg-orange-500 text-black px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center gap-1 shadow-lg">
              <Flame className="w-3 h-3 fill-current" />
              Best Seller
            </div>
          )}
          {product.stock > 0 && product.stock < 5 && (
            <div className="bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-lg animate-pulse">
              Only {product.stock} left
            </div>
          )}
        </div>

        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-zinc-800 text-zinc-400 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest border border-white/10">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="p-6">
        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              className={cn(
                "w-3 h-3", 
                i < Math.floor(product.rating || 4.5) ? "text-amber-400 fill-amber-400" : "text-zinc-700"
              )} 
            />
          ))}
          <span className="text-[10px] text-zinc-500 font-bold ml-1">{product.rating || 4.5}</span>
        </div>

        <div className="flex justify-between items-start mb-2">
          <Link to={`/product/${product.id}`}>
            <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1 tracking-tight">
              {product.name}
            </h3>
          </Link>
        </div>
        
        <p className="text-zinc-500 text-xs line-clamp-2 mb-6 h-8 leading-relaxed">
          {product.description}
        </p>

        <div className="flex items-center justify-between gap-4">
          <span className="text-xl font-black text-white">
            {formatPrice(product.price)}
          </span>
          <div className="flex gap-2">
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="w-10 h-10 bg-white text-black rounded-xl flex items-center justify-center hover:bg-emerald-500 transition-all active:scale-90 disabled:opacity-20 disabled:hover:bg-white"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
            <Link
              to={`/product/${product.id}`}
              className="w-10 h-10 bg-zinc-800 text-white rounded-xl flex items-center justify-center hover:bg-zinc-700 transition-all active:scale-90"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
