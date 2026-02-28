import React, { useState } from 'react';
import { useCart } from '../store/useCart';
import { formatPrice } from '../lib/utils';
import { Trash2, ShoppingBag, ArrowRight, Loader2, CheckCircle2, ShieldCheck, Plus, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

const checkoutSchema = z.object({
  fullName: z.string().min(3, 'Full name is required'),
  phoneNumber: z.string().min(10, 'Valid Moroccan phone number is required'),
  city: z.string().min(2, 'City is required'),
  address: z.string().min(5, 'Detailed address is required'),
  notes: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export const Cart = () => {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
  });

  const subtotal = total();
  const discountAmount = appliedCoupon ? (subtotal * appliedCoupon.discount) / 100 : 0;
  const finalTotal = subtotal - discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsValidatingCoupon(true);
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.toUpperCase())
        .single();

      if (error || !data) {
        toast.error('Invalid coupon code');
        return;
      }

      const expiryDate = new Date(data.expiry_date);
      if (expiryDate < new Date()) {
        toast.error('This coupon has expired');
        return;
      }

      setAppliedCoupon({ code: data.code, discount: data.discount_percent });
      toast.success(`Coupon applied! ${data.discount_percent}% discount`);
    } catch (err) {
      toast.error('Error validating coupon');
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const onSubmit = async (data: CheckoutForm) => {
    setIsSubmitting(true);
    try {
      const orderData = {
        full_name: data.fullName,
        phone_number: data.phoneNumber,
        city: data.city,
        address: data.address,
        notes: data.notes,
        total_amount: finalTotal,
        status: 'pending',
        coupon_code: appliedCoupon?.code || null,
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderData,
          items: items.map(item => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price
          }))
        }),
      });

      if (!response.ok) throw new Error('Failed to place order');

      setOrderSuccess(true);
      clearCart();
    } catch (error) {
      console.error('Order error:', error);
      alert('Something went wrong. Please try again or contact us via WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-zinc-900 border border-white/10 p-12 rounded-3xl"
        >
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">ORDER PLACED!</h2>
          <p className="text-zinc-400 mb-8">
            Thank you for your order. We will call you soon to confirm your details and arrange delivery.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-white text-black px-8 py-4 rounded-2xl font-black hover:bg-emerald-500 transition-colors"
          >
            CONTINUE SHOPPING
          </Link>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10 text-zinc-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">Your cart is empty</h2>
        <p className="text-zinc-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-emerald-500 text-black px-8 py-4 rounded-2xl font-bold hover:bg-emerald-400 transition-colors"
        >
          START SHOPPING
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-black text-white mb-10 tracking-tight">YOUR SHOPPING CART</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex gap-6 p-4 bg-zinc-900/50 border border-white/5 rounded-2xl group"
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-zinc-900 shrink-0">
                  <img
                    src={item.image_url || 'https://picsum.photos/seed/product/200/200'}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-white font-bold group-hover:text-emerald-400 transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-emerald-500 font-bold text-sm">{formatPrice(item.price)}</p>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-zinc-500 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-zinc-900 border border-white/10 rounded-lg p-1">
                      <button
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        className="p-1 text-zinc-400 hover:text-white"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-white text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1 text-zinc-400 hover:text-white"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-zinc-400 text-sm">
                      Subtotal: {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary / Checkout */}
        <div className="lg:col-span-1">
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8 sticky top-24">
            <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>
            
            {/* Coupon Input */}
            {!appliedCoupon ? (
              <div className="mb-8">
                <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">Have a coupon?</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="CODE"
                      className="w-full bg-zinc-800 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    disabled={isValidatingCoupon || !couponCode}
                    className="bg-zinc-800 border border-white/10 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-zinc-700 transition-colors disabled:opacity-50"
                  >
                    {isValidatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : 'APPLY'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mb-8 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-emerald-500" />
                  <span className="text-emerald-500 text-sm font-bold">{appliedCoupon.code} (-{appliedCoupon.discount}%)</span>
                </div>
                <button
                  onClick={() => setAppliedCoupon(null)}
                  className="text-zinc-500 hover:text-white text-xs font-bold"
                >
                  REMOVE
                </button>
              </div>
            )}

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-500">
                  <span>Discount</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Delivery</span>
                <span className="text-emerald-500 font-bold uppercase text-xs">Free</span>
              </div>
              <div className="h-px bg-white/10" />
              <div className="flex justify-between text-white text-xl font-black">
                <span>Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
            </div>

            {!isCheckingOut ? (
              <button
                onClick={() => setIsCheckingOut(true)}
                className="w-full bg-white text-black py-4 rounded-2xl font-black hover:bg-emerald-500 transition-all active:scale-95"
              >
                PROCEED TO CHECKOUT
              </button>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <input
                    {...register('fullName')}
                    placeholder="Full Name"
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                </div>
                <div>
                  <input
                    {...register('phoneNumber')}
                    placeholder="Phone Number (e.g. 0612345678)"
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber.message}</p>}
                </div>
                <div>
                  <input
                    {...register('city')}
                    placeholder="City"
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                </div>
                <div>
                  <textarea
                    {...register('address')}
                    placeholder="Detailed Delivery Address"
                    rows={3}
                    className="w-full bg-zinc-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                  />
                  {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-emerald-500 text-black py-4 rounded-2xl font-black hover:bg-emerald-400 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'CONFIRM ORDER (COD)'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsCheckingOut(false)}
                  className="w-full text-zinc-500 text-sm font-medium hover:text-white transition-colors"
                >
                  Back to summary
                </button>
              </form>
            )}

            <div className="mt-8 flex items-center justify-center gap-2 text-zinc-500 text-xs">
              <ShieldCheck className="w-4 h-4" />
              Secure Checkout • Cash on Delivery
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Minus = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
  </svg>
);
