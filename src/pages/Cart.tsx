import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Plus, Minus, Trash2, Lock, Truck, RotateCcw,
  ArrowLeft, Gift, AlertTriangle, CheckCircle,
} from 'lucide-react';
import { products, getEffectivePrice } from '../data/products';
import { useCartStore } from '../store/cartStore';

const SHIPPING_LIMIT = 40;

/** Validate every cart item against real product stock. Returns a list of conflict messages. */
function validateStock(
  cartItems: ReturnType<typeof useCartStore.getState>['items'],
): string[] {
  const errors: string[] = [];
  for (const item of cartItems) {
    const product = products.find(p => p.id === item.productId);
    if (!product) { errors.push(`Producto ${item.productId} no encontrado.`); continue; }
    const maxUnits = product.stockUnit === 'gr'
      ? Math.floor(product.stock / 250)
      : product.stock;
    if (maxUnits <= 0) {
      errors.push(`"${product.nombre}" ya no tiene stock disponible.`);
    } else if (item.quantity > maxUnits) {
      errors.push(
        `"${product.nombre}" — solo quedan ${maxUnits} ${product.stockUnit === 'gr' ? 'bolsa(s)' : 'unidad(es)'}` +
        ` pero tienes ${item.quantity} en el carrito.`,
      );
    }
  }
  return errors;
}

export default function Cart() {
  const navigate = useNavigate();
  const { items, updateQty, removeItem } = useCartStore();
  const [stockErrors, setStockErrors] = useState<string[]>([]);
  const [checkoutAttempted, setCheckoutAttempted] = useState(false);

  const cartProducts = items
    .map(item => ({
      ...item,
      product: products.find(p => p.id === item.productId),
    }))
    .filter(item => item.product != null);

  const subtotal = cartProducts.reduce((acc, { product, quantity }) => {
    const { price } = getEffectivePrice(product!);
    return acc + price * quantity;
  }, 0);

  const shippingCost = subtotal >= SHIPPING_LIMIT ? 0 : 4.9;
  const remainingForFreeShipping = Math.max(0, SHIPPING_LIMIT - subtotal);
  const shippingProgress = Math.min((subtotal / SHIPPING_LIMIT) * 100, 100);
  const total = subtotal + shippingCost;

  const savings = cartProducts.reduce((acc, { product, quantity }) => {
    const sub = product!.precio_suscripcion;
    if (sub) return acc + (product!.precio - sub) * quantity;
    return acc;
  }, 0);

  const handleCheckout = () => {
    const errors = validateStock(items);
    setStockErrors(errors);
    setCheckoutAttempted(true);
    if (errors.length === 0) {
      navigate('/checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-stone-950 pt-20 flex items-center justify-center px-4">
        <div className="text-center">
          <ShoppingBag size={64} className="text-stone-700 mx-auto mb-6" strokeWidth={1} />
          <h2 className="text-2xl font-bold text-white mb-3">Tu carrito está vacío</h2>
          <p className="text-stone-400 mb-6">Descubre nuestros cafés de especialidad</p>
          <button
            onClick={() => navigate('/shop')}
            className="px-8 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all hover:scale-105 active:scale-100"
          >
            Ir a la tienda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-black text-white mb-8">
          Tu <span className="text-amber-500">Carrito</span>
          <span className="text-stone-500 text-xl font-normal ml-3">
            ({items.length} {items.length === 1 ? 'artículo' : 'artículos'})
          </span>
        </h1>

        {/* Free shipping progress bar */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-6 p-4 rounded-2xl border ${
            shippingCost === 0
              ? 'bg-green-500/10 border-green-500/30'
              : 'bg-amber-500/10 border-amber-500/30'
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            {shippingCost === 0 ? (
              <>
                <Gift size={15} className="text-green-400" />
                <p className="text-green-400 font-semibold text-sm">
                  🎉 ¡Envío gratuito desbloqueado! Tu pedido va con gastos pagados.
                </p>
              </>
            ) : (
              <>
                <Truck size={15} className="text-amber-400" />
                <p className="text-amber-400 font-semibold text-sm">
                  ¡Solo te faltan{' '}
                  <span className="text-white font-black">€{remainingForFreeShipping.toFixed(2)}</span>{' '}
                  para el envío gratuito!
                </p>
              </>
            )}
          </div>
          <div className="w-full bg-stone-800 rounded-full h-2 overflow-hidden">
            <motion.div
              className={`h-2 rounded-full ${shippingCost === 0 ? 'bg-green-500' : 'bg-amber-500'}`}
              initial={{ width: 0 }}
              animate={{ width: `${shippingProgress}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
          <div className="flex justify-between text-xs text-stone-600 mt-1">
            <span>€0</span>
            <span>€{SHIPPING_LIMIT} — Envío gratis</span>
          </div>
        </motion.div>

        {/* ── Stock validation errors ── */}
        <AnimatePresence>
          {checkoutAttempted && stockErrors.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="bg-red-500/10 border border-red-500/40 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle size={18} className="text-red-400 flex-shrink-0" />
                  <h3 className="text-red-400 font-bold text-sm">
                    Hay problemas de stock antes de proceder:
                  </h3>
                </div>
                <ul className="space-y-1.5">
                  {stockErrors.map((err, i) => (
                    <li key={i} className="text-red-300 text-sm flex items-start gap-2">
                      <span className="text-red-500 mt-0.5 flex-shrink-0">•</span>
                      {err}
                    </li>
                  ))}
                </ul>
                <p className="text-stone-500 text-xs mt-3">
                  Ajusta las cantidades para continuar con el pago.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── All items OK badge ── */}
        <AnimatePresence>
          {checkoutAttempted && stockErrors.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mb-6 flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 text-green-400 text-sm font-semibold"
            >
              <CheckCircle size={16} />
              Stock verificado. Redirigiendo al checkout…
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Items list */}
          <div className="flex-1 space-y-4">
            <AnimatePresence>
              {cartProducts.map(({ product, quantity, cartKey, grind }) => {
                const { price, discounted } = getEffectivePrice(product!);
                // Highlight items with stock issues
                const maxUnits = product!.stockUnit === 'gr'
                  ? Math.floor(product!.stock / 250)
                  : product!.stock;
                const hasIssue = checkoutAttempted && quantity > maxUnits;

                return (
                  <motion.div
                    key={cartKey}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`bg-stone-900 rounded-2xl border p-5 flex gap-4 transition-colors ${
                      hasIssue ? 'border-red-500/50' : 'border-stone-800'
                    }`}
                  >
                    <img
                      src={product!.imagen}
                      alt={product!.nombre}
                      className="w-20 h-20 object-cover rounded-xl flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-amber-500 text-xs font-semibold">{product!.origen}</p>
                      <h3 className="text-white font-bold leading-tight">{product!.nombre}</h3>

                      {grind !== 'none' && (
                        <span className="inline-block mt-1 px-2 py-0.5 bg-stone-800 text-stone-400 text-xs rounded-md border border-stone-700">
                          ☕ {grind}
                        </span>
                      )}

                      {hasIssue && (
                        <p className="mt-1 text-red-400 text-xs flex items-center gap-1">
                          <AlertTriangle size={11} />
                          Solo {maxUnits} disponible{maxUnits !== 1 ? 's' : ''}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-3">
                        {/* Quantity controls */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQty(cartKey, -1)}
                            className="w-8 h-8 bg-stone-800 hover:bg-stone-700 text-white rounded-lg flex items-center justify-center transition-colors"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-white font-semibold w-6 text-center">{quantity}</span>
                          <button
                            onClick={() => {
                              updateQty(cartKey, 1, product!);
                              // Re-validate immediately when adjusting
                              if (checkoutAttempted) {
                                const errors = validateStock(useCartStore.getState().items);
                                setStockErrors(errors);
                              }
                            }}
                            className="w-8 h-8 bg-stone-800 hover:bg-stone-700 text-white rounded-lg flex items-center justify-center transition-colors"
                          >
                            <Plus size={14} />
                          </button>
                          <button
                            onClick={() => removeItem(cartKey)}
                            className="ml-2 w-8 h-8 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg flex items-center justify-center transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="text-amber-400 font-black text-lg">
                            €{(price * quantity).toFixed(2)}
                          </p>
                          <div className="flex items-center gap-1 justify-end">
                            <p className={`text-xs ${discounted ? 'text-orange-400' : 'text-stone-500'}`}>
                              €{price.toFixed(2)} / ud
                            </p>
                            {discounted && (
                              <span className="text-xs text-stone-600 line-through">€{product!.precio.toFixed(2)}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6 sticky top-24">
              <h3 className="text-white font-bold text-lg mb-5">Resumen del pedido</h3>

              <div className="space-y-3 text-sm mb-5">
                <div className="flex justify-between text-stone-400">
                  <span>Subtotal</span>
                  <span className="text-white">€{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-stone-400">
                  <span>Envío</span>
                  {shippingCost === 0 ? (
                    <span className="text-green-400 font-semibold">GRATIS</span>
                  ) : (
                    <span className="text-white">€{shippingCost.toFixed(2)}</span>
                  )}
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-green-400 text-xs">
                    <span>Ahorro potencial (suscripción)</span>
                    <span>−€{savings.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-stone-800 pt-3 flex justify-between">
                  <span className="text-white font-bold">Total</span>
                  <span className="text-amber-400 font-black text-xl">€{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Dynamic shipping reminder */}
              {shippingCost > 0 && (
                <div className="mb-4 p-3 bg-stone-800 rounded-xl text-xs text-stone-400 flex items-start gap-2">
                  <Truck size={12} className="text-amber-400 mt-0.5 flex-shrink-0" />
                  <span>
                    Añade <span className="text-amber-400 font-bold">€{remainingForFreeShipping.toFixed(2)}</span> más y te regalamos el envío.
                  </span>
                </div>
              )}

              <button
                onClick={handleCheckout}
                className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-100 mb-3 flex items-center justify-center gap-2"
              >
                <Lock size={15} />
                Finalizar compra →
              </button>

              {savings > 0 && (
                <button
                  onClick={() => navigate('/subscription')}
                  className="w-full py-3 border border-amber-500/40 hover:border-amber-500 text-amber-500 font-semibold text-sm rounded-xl transition-all"
                >
                  Ahorrar con suscripción
                </button>
              )}

              <button
                onClick={() => navigate('/shop')}
                className="w-full mt-3 flex items-center justify-center gap-1 text-stone-500 hover:text-stone-300 text-sm transition-colors"
              >
                <ArrowLeft size={14} /> Seguir comprando
              </button>

              <div className="mt-6 pt-4 border-t border-stone-800 space-y-2.5">
                {[
                  { icon: <Lock size={13} />, text: 'Pago seguro SSL' },
                  { icon: <Truck size={13} />, text: `Envío gratis desde €${SHIPPING_LIMIT}` },
                  { icon: <RotateCcw size={13} />, text: 'Devolución gratuita 30 días' },
                ].map(({ icon, text }) => (
                  <div key={text} className="flex items-center gap-2 text-xs text-stone-500">
                    <span className="text-stone-400">{icon}</span>
                    {text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
