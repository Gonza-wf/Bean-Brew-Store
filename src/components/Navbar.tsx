import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X, Coffee } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '../store/cartStore';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const totalCount = useCartStore(s => s.totalCount());
  const prevCount = useRef(totalCount);
  const [cartBounce, setCartBounce] = useState(false);

  // Trigger bounce animation whenever item count increases
  useEffect(() => {
    if (totalCount > prevCount.current) {
      setCartBounce(true);
      const t = setTimeout(() => setCartBounce(false), 600);
      prevCount.current = totalCount;
      return () => clearTimeout(t);
    }
    prevCount.current = totalCount;
  }, [totalCount]);

  const links = [
    { label: 'Tienda', to: '/shop' },
    { label: 'Suscripción', to: '/subscription' },
    { label: 'Trazabilidad', to: '/traceability' },
    { label: 'Blog', to: '/blog' },
    { label: 'Admin', to: '/admin' },
  ];

  const isActive = (to: string) =>
    to === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(to);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-stone-950/95 backdrop-blur-md border-b border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-stone-950 group-hover:bg-amber-400 transition-colors">
              <Coffee size={16} strokeWidth={2.5} />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              Bean <span className="text-amber-500">&</span> Brew
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.to)
                    ? 'text-amber-400 bg-amber-400/10'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {/* Cart icon with Framer Motion bounce */}
            <Link to="/cart" className="relative p-2 text-stone-300 hover:text-white transition-colors">
              <motion.div
                animate={cartBounce ? { scale: [1, 1.4, 0.9, 1.1, 1], rotate: [0, -8, 8, -4, 0] } : {}}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
              >
                <ShoppingBag size={22} />
              </motion.div>

              <AnimatePresence>
                {totalCount > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-stone-950 text-xs font-bold rounded-full flex items-center justify-center leading-none"
                  >
                    {totalCount > 9 ? '9+' : totalCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <Link
              to="/login"
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm rounded-lg transition-colors"
            >
              Mi Cuenta
            </Link>

            <button
              className="md:hidden p-2 text-stone-300 hover:text-white"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Abrir menú"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-stone-900 border-t border-stone-800 px-4 py-3 flex flex-col gap-1 overflow-hidden"
          >
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={`text-left px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.to)
                    ? 'text-amber-400 bg-amber-400/10'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="mt-2 px-4 py-3 bg-amber-500 text-stone-950 font-semibold text-sm rounded-lg text-center"
            >
              Mi Cuenta
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
