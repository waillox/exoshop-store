import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';

export default function App() {
  return (
    <Router>
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: '#18181b',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            fontSize: '14px',
            fontWeight: '600',
          },
        }}
      />
      <div className="min-h-screen bg-black text-white selection:bg-emerald-500/30 selection:text-emerald-500">
        <Navbar />
        <main className="pb-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
          
          {/* Footer */}
          <footer className="bg-zinc-900/50 border-t border-white/5 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                <div>
                  <div className="flex items-center space-x-2 mb-6">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                      <span className="text-black font-black">E</span>
                    </div>
                    <span className="text-xl font-bold tracking-tighter">EXOSHOP</span>
                  </div>
                  <p className="text-zinc-500 text-sm leading-relaxed">
                    The ultimate destination for premium tech and gadgets in Morocco. 
                    Fast delivery, secure payments, and top-notch customer service.
                  </p>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-6">Quick Links</h4>
                  <ul className="space-y-4 text-zinc-500 text-sm">
                    <li><a href="/" className="hover:text-emerald-400 transition-colors">Home</a></li>
                    <li><a href="/cart" className="hover:text-emerald-400 transition-colors">My Cart</a></li>
                    <li><a href="/admin" className="hover:text-emerald-400 transition-colors">Admin Portal</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-6">Contact Us</h4>
                  <ul className="space-y-4 text-zinc-500 text-sm">
                    <li>Email: support@exoshop.ma</li>
                    <li>Phone: +212 600 000 000</li>
                    <li>Location: Casablanca, Morocco</li>
                  </ul>
                </div>
              </div>
              <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-zinc-600 text-xs">
                  © 2026 EXOSHOP. Built for the Moroccan market.
                </p>
                <div className="flex gap-6">
                  <span className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest">Cash on Delivery</span>
                  <span className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest">Fast Shipping</span>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </Router>
  );
}
