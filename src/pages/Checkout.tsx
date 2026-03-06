import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock, Truck, CreditCard, Check, ChevronRight,
  ArrowLeft, Package, RefreshCw, ShieldCheck,
  MapPin, User, Mail, Phone, AlertCircle,
} from 'lucide-react';
import { products, getEffectivePrice } from '../data/products';
import { useCartStore } from '../store/cartStore';
import { useAdminStore } from '../store/adminStore';

type Step = 'shipping' | 'payment' | 'review' | 'confirmed';

interface ShippingForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  notes: string;
}

interface PaymentForm {
  cardNumber: string;
  cardName: string;
  expiry: string;
  cvv: string;
  method: 'card' | 'paypal' | 'bizum';
}

const STEPS: { id: Step; label: string; icon: React.ReactNode }[] = [
  { id: 'shipping', label: 'Envío', icon: <Truck size={16} /> },
  { id: 'payment', label: 'Pago', icon: <CreditCard size={16} /> },
  { id: 'review', label: 'Revisar', icon: <Package size={16} /> },
  { id: 'confirmed', label: 'Confirmado', icon: <Check size={16} /> },
];

function StepIndicator({ current }: { current: Step }) {
  const idx = STEPS.findIndex(s => s.id === current);
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {STEPS.map((step, i) => (
        <div key={step.id} className="flex items-center">
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full border-2 font-bold text-sm transition-all ${
              i < idx
                ? 'bg-amber-500 border-amber-500 text-stone-950'
                : i === idx
                ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                : 'bg-stone-900 border-stone-700 text-stone-600'
            }`}
          >
            {i < idx ? <Check size={16} /> : step.icon}
          </div>
          <span
            className={`hidden sm:block ml-2 text-sm font-medium mr-2 ${
              i === idx ? 'text-amber-400' : i < idx ? 'text-stone-400' : 'text-stone-600'
            }`}
          >
            {step.label}
          </span>
          {i < STEPS.length - 1 && (
            <div
              className={`h-0.5 w-8 sm:w-12 mx-1 transition-all ${
                i < idx ? 'bg-amber-500' : 'bg-stone-800'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function OrderSummary({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { items } = useCartStore();
  const cartProducts = items
    .map(item => ({ ...item, product: products.find(p => p.id === item.productId) }))
    .filter(i => i.product != null);

  const subtotal = cartProducts.reduce((acc, { product, quantity }) => {
    const { price } = getEffectivePrice(product!);
    return acc + price * quantity;
  }, 0);

  const totalItems = items.reduce((a, i) => a + i.quantity, 0);

  return (
    <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6">
      <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
        <Package size={18} className="text-amber-500" />
        Resumen del pedido
        <span className="text-stone-500 font-normal text-sm ml-auto">({totalItems} {totalItems === 1 ? 'artículo' : 'artículos'})</span>
      </h3>

      {!compact && (
        <div className="space-y-3 mb-5 max-h-64 overflow-y-auto">
          {cartProducts.map(({ product, quantity, grind, cartKey }) => {
            const { price } = getEffectivePrice(product!);
            return (
              <div key={cartKey} className="flex gap-3 items-center">
                <img
                  src={product!.imagen}
                  alt={product!.nombre}
                  className="w-14 h-14 object-cover rounded-xl flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-semibold leading-tight line-clamp-1">{product!.nombre}</p>
                  {grind !== 'none' && (
                    <p className="text-stone-500 text-xs">{grind}</p>
                  )}
                  <p className="text-stone-400 text-xs">×{quantity}</p>
                </div>
                <p className="text-amber-400 font-bold text-sm flex-shrink-0">
                  €{(price * quantity).toFixed(2)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div className="space-y-2 text-sm border-t border-stone-800 pt-4">
        <div className="flex justify-between text-stone-400">
          <span>Subtotal</span>
          <span className="text-white">€{subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-stone-400">
          <span>Envío</span>
          <span className="text-green-400 font-semibold">GRATIS</span>
        </div>
        <div className="flex justify-between text-stone-400">
          <span>IVA (21%)</span>
          <span className="text-white">Incluido</span>
        </div>
        <div className="border-t border-stone-800 pt-2 flex justify-between">
          <span className="text-white font-bold text-base">Total</span>
          <span className="text-amber-400 font-black text-xl">€{subtotal.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {[
          { icon: <Lock size={12} />, text: 'Pago 100% seguro con cifrado SSL' },
          { icon: <Truck size={12} />, text: 'Envío gratis — llega en 24-48h' },
          { icon: <RefreshCw size={12} />, text: 'Devolución gratuita en 30 días' },
        ].map(({ icon, text }) => (
          <div key={text} className="flex items-center gap-2 text-xs text-stone-500">
            <span className="text-stone-400">{icon}</span>
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Shipping Step ─────────────────────────────────────────────────────────────
function ShippingStep({
  form,
  setForm,
  onNext,
}: {
  form: ShippingForm;
  setForm: (f: ShippingForm) => void;
  onNext: () => void;
}) {
  const [errors, setErrors] = useState<Partial<ShippingForm>>({});

  const validate = () => {
    const e: Partial<ShippingForm> = {};
    if (!form.firstName.trim()) e.firstName = 'Requerido';
    if (!form.lastName.trim()) e.lastName = 'Requerido';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Email inválido';
    if (!form.address.trim()) e.address = 'Requerido';
    if (!form.city.trim()) e.city = 'Requerido';
    if (!form.postalCode.trim() || !/^\d{5}$/.test(form.postalCode))
      e.postalCode = 'Código postal inválido (5 dígitos)';
    return e;
  };

  const handleNext = () => {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    onNext();
  };

  const Field = ({
    label,
    field,
    type = 'text',
    placeholder,
    icon,
  }: {
    label: string;
    field: keyof ShippingForm;
    type?: string;
    placeholder: string;
    icon: React.ReactNode;
  }) => (
    <div>
      <label className="block text-stone-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500">{icon}</span>
        <input
          type={type}
          placeholder={placeholder}
          value={form[field]}
          onChange={e => {
            setForm({ ...form, [field]: e.target.value });
            if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
          }}
          className={`w-full bg-stone-800 border rounded-xl pl-10 pr-4 py-3 text-white text-sm placeholder-stone-600 focus:outline-none transition-colors ${
            errors[field]
              ? 'border-red-500 focus:border-red-400'
              : 'border-stone-700 focus:border-amber-500'
          }`}
        />
      </div>
      {errors[field] && (
        <p className="mt-1 text-red-400 text-xs flex items-center gap-1">
          <AlertCircle size={11} /> {errors[field]}
        </p>
      )}
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
        <Truck size={22} className="text-amber-500" />
        Dirección de envío
      </h2>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Nombre" field="firstName" placeholder="María" icon={<User size={14} />} />
          <Field label="Apellidos" field="lastName" placeholder="García López" icon={<User size={14} />} />
        </div>
        <Field label="Email" field="email" type="email" placeholder="maria@ejemplo.com" icon={<Mail size={14} />} />
        <Field label="Teléfono (opcional)" field="phone" type="tel" placeholder="+34 600 000 000" icon={<Phone size={14} />} />
        <Field label="Dirección" field="address" placeholder="Calle Mayor, 12, 2ºA" icon={<MapPin size={14} />} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Ciudad" field="city" placeholder="Madrid" icon={<MapPin size={14} />} />
          <Field label="Código Postal" field="postalCode" placeholder="28001" icon={<MapPin size={14} />} />
        </div>
        <div>
          <label className="block text-stone-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
            País
          </label>
          <select
            value={form.country}
            onChange={e => setForm({ ...form, country: e.target.value })}
            className="w-full bg-stone-800 border border-stone-700 focus:border-amber-500 rounded-xl px-4 py-3 text-white text-sm focus:outline-none transition-colors"
          >
            <option value="España">🇪🇸 España</option>
            <option value="Portugal">🇵🇹 Portugal</option>
            <option value="Francia">🇫🇷 Francia</option>
            <option value="Alemania">🇩🇪 Alemania</option>
          </select>
        </div>
        <div>
          <label className="block text-stone-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
            Instrucciones de entrega (opcional)
          </label>
          <textarea
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="Dejar en portería, timbre 2B..."
            rows={2}
            className="w-full bg-stone-800 border border-stone-700 focus:border-amber-500 rounded-xl px-4 py-3 text-white text-sm placeholder-stone-600 focus:outline-none transition-colors resize-none"
          />
        </div>

        {/* Delivery info */}
        <div className="flex items-start gap-3 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
          <Truck size={16} className="text-amber-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-amber-400 font-semibold text-sm">Logística de frescura activa</p>
            <p className="text-stone-400 text-xs mt-0.5">
              Tu pedido se tostará el próximo <strong className="text-white">lunes</strong> y se enviará
              el <strong className="text-white">martes</strong>. Llegada estimada: <strong className="text-white">miércoles–jueves</strong>.
              Así garantizamos que el café llega en su punto óptimo de consumo (3-7 días post-tostado).
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={handleNext}
        className="mt-8 w-full py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all hover:scale-[1.01] active:scale-100 flex items-center justify-center gap-2"
      >
        Continuar al pago <ChevronRight size={18} />
      </button>
    </motion.div>
  );
}

// ── Payment Step ──────────────────────────────────────────────────────────────
function PaymentStep({
  form,
  setForm,
  onNext,
  onBack,
}: {
  form: PaymentForm;
  setForm: (f: PaymentForm) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const [errors, setErrors] = useState<Partial<PaymentForm>>({});

  const formatCardNumber = (val: string) =>
    val
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1 ')
      .trim();

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    return digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  const validate = () => {
    const e: Partial<PaymentForm> = {};
    if (form.method === 'card') {
      if (form.cardNumber.replace(/\s/g, '').length !== 16) e.cardNumber = 'Número de tarjeta inválido';
      if (!form.cardName.trim()) e.cardName = 'Requerido';
      if (!/^\d{2}\/\d{2}$/.test(form.expiry)) e.expiry = 'Formato MM/AA';
      if (!/^\d{3,4}$/.test(form.cvv)) e.cvv = 'CVV inválido';
    }
    return e;
  };

  const handleNext = () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    onNext();
  };

  const methodBtn = (id: PaymentForm['method'], label: string, icon: string, sub: string) => (
    <button
      onClick={() => setForm({ ...form, method: id })}
      className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
        form.method === id
          ? 'border-amber-500 bg-amber-500/10'
          : 'border-stone-700 hover:border-stone-600 bg-stone-800/50'
      }`}
    >
      <span className="text-2xl">{icon}</span>
      <div>
        <p className={`font-bold text-sm ${form.method === id ? 'text-amber-400' : 'text-white'}`}>{label}</p>
        <p className="text-stone-500 text-xs">{sub}</p>
      </div>
      {form.method === id && (
        <div className="ml-auto w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0">
          <Check size={12} className="text-stone-950" />
        </div>
      )}
    </button>
  );

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
        <CreditCard size={22} className="text-amber-500" />
        Método de pago
      </h2>

      <div className="space-y-3 mb-6">
        {methodBtn('card', 'Tarjeta bancaria', '💳', 'Visa, Mastercard, American Express')}
        {methodBtn('paypal', 'PayPal', '🔵', 'Paga de forma segura con tu cuenta PayPal')}
        {methodBtn('bizum', 'Bizum', '📱', 'Pago instantáneo desde tu móvil')}
      </div>

      <AnimatePresence>
        {form.method === 'card' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {/* Card Preview */}
            <div className="relative mb-6 h-44 rounded-2xl overflow-hidden bg-gradient-to-br from-stone-700 to-stone-900 border border-stone-700 p-6 shadow-xl">
              <div className="absolute top-0 left-0 w-48 h-48 bg-amber-500/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full translate-x-1/2 translate-y-1/2" />
              <div className="relative">
                <div className="flex justify-between items-start mb-8">
                  <div className="w-10 h-7 bg-amber-400/80 rounded-md" />
                  <span className="text-stone-400 text-sm font-semibold">Bean & Brew</span>
                </div>
                <p className="text-white font-mono text-xl tracking-widest mb-3">
                  {form.cardNumber || '•••• •••• •••• ••••'}
                </p>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-stone-500 text-xs uppercase">Titular</p>
                    <p className="text-white font-semibold text-sm">{form.cardName || 'NOMBRE APELLIDO'}</p>
                  </div>
                  <div>
                    <p className="text-stone-500 text-xs uppercase">Válida hasta</p>
                    <p className="text-white font-semibold text-sm">{form.expiry || 'MM/AA'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Card fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-stone-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Número de tarjeta
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="1234 5678 9012 3456"
                  value={form.cardNumber}
                  onChange={e => {
                    setForm({ ...form, cardNumber: formatCardNumber(e.target.value) });
                    setErrors(p => ({ ...p, cardNumber: undefined }));
                  }}
                  className={`w-full bg-stone-800 border rounded-xl px-4 py-3 text-white font-mono text-sm placeholder-stone-600 focus:outline-none transition-colors ${errors.cardNumber ? 'border-red-500' : 'border-stone-700 focus:border-amber-500'}`}
                />
                {errors.cardNumber && <p className="mt-1 text-red-400 text-xs flex items-center gap-1"><AlertCircle size={11} />{errors.cardNumber}</p>}
              </div>
              <div>
                <label className="block text-stone-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Nombre del titular
                </label>
                <input
                  type="text"
                  placeholder="MARÍA GARCÍA"
                  value={form.cardName}
                  onChange={e => {
                    setForm({ ...form, cardName: e.target.value.toUpperCase() });
                    setErrors(p => ({ ...p, cardName: undefined }));
                  }}
                  className={`w-full bg-stone-800 border rounded-xl px-4 py-3 text-white text-sm placeholder-stone-600 focus:outline-none transition-colors ${errors.cardName ? 'border-red-500' : 'border-stone-700 focus:border-amber-500'}`}
                />
                {errors.cardName && <p className="mt-1 text-red-400 text-xs flex items-center gap-1"><AlertCircle size={11} />{errors.cardName}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-stone-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                    Fecha de expiración
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="MM/AA"
                    value={form.expiry}
                    onChange={e => {
                      setForm({ ...form, expiry: formatExpiry(e.target.value) });
                      setErrors(p => ({ ...p, expiry: undefined }));
                    }}
                    className={`w-full bg-stone-800 border rounded-xl px-4 py-3 text-white font-mono text-sm placeholder-stone-600 focus:outline-none transition-colors ${errors.expiry ? 'border-red-500' : 'border-stone-700 focus:border-amber-500'}`}
                  />
                  {errors.expiry && <p className="mt-1 text-red-400 text-xs flex items-center gap-1"><AlertCircle size={11} />{errors.expiry}</p>}
                </div>
                <div>
                  <label className="block text-stone-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                    CVV
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="•••"
                    maxLength={4}
                    value={form.cvv}
                    onChange={e => {
                      setForm({ ...form, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) });
                      setErrors(p => ({ ...p, cvv: undefined }));
                    }}
                    className={`w-full bg-stone-800 border rounded-xl px-4 py-3 text-white font-mono text-sm placeholder-stone-600 focus:outline-none transition-colors ${errors.cvv ? 'border-red-500' : 'border-stone-700 focus:border-amber-500'}`}
                  />
                  {errors.cvv && <p className="mt-1 text-red-400 text-xs flex items-center gap-1"><AlertCircle size={11} />{errors.cvv}</p>}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-stone-500">
              <ShieldCheck size={13} className="text-green-400" />
              Tus datos de pago están cifrados con TLS 1.3 y nunca se almacenan en nuestros servidores.
            </div>
          </motion.div>
        )}

        {form.method === 'paypal' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 bg-blue-900/20 border border-blue-700/30 rounded-xl text-center"
          >
            <div className="text-4xl mb-3">🔵</div>
            <p className="text-blue-300 font-semibold mb-1">Serás redirigido a PayPal</p>
            <p className="text-stone-500 text-sm">Al hacer clic en "Revisar pedido" abriremos la ventana segura de PayPal para completar el pago.</p>
          </motion.div>
        )}

        {form.method === 'bizum' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 bg-green-900/20 border border-green-700/30 rounded-xl text-center"
          >
            <div className="text-4xl mb-3">📱</div>
            <p className="text-green-300 font-semibold mb-1">Pago con Bizum</p>
            <p className="text-stone-500 text-sm">Recibirás una notificación en tu app bancaria para autorizar el pago al número 600 000 000 (Bean & Brew).</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-3 mt-8">
        <button
          onClick={onBack}
          className="px-6 py-4 border border-stone-700 hover:border-stone-600 text-stone-400 hover:text-white font-semibold rounded-xl transition-all flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Volver
        </button>
        <button
          onClick={handleNext}
          className="flex-1 py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all hover:scale-[1.01] active:scale-100 flex items-center justify-center gap-2"
        >
          Revisar pedido <ChevronRight size={18} />
        </button>
      </div>
    </motion.div>
  );
}

// ── Review Step ───────────────────────────────────────────────────────────────
function ReviewStep({
  shipping,
  payment,
  onConfirm,
  onBack,
  processing,
}: {
  shipping: ShippingForm;
  payment: PaymentForm;
  onConfirm: () => void;
  onBack: () => void;
  processing: boolean;
}) {
  const { items } = useCartStore();
  const cartProducts = items
    .map(item => ({ ...item, product: products.find(p => p.id === item.productId) }))
    .filter(i => i.product != null);
  const total = cartProducts.reduce((acc, { product, quantity }) => {
    const { price } = getEffectivePrice(product!);
    return acc + price * quantity;
  }, 0);

  const methodLabel: Record<PaymentForm['method'], string> = {
    card: `Tarjeta •••• ${payment.cardNumber.replace(/\s/g, '').slice(-4) || '••••'}`,
    paypal: 'PayPal',
    bizum: 'Bizum',
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
        <Package size={22} className="text-amber-500" />
        Revisar tu pedido
      </h2>

      <div className="space-y-4 mb-8">
        {/* Shipping summary */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-white font-bold flex items-center gap-2">
              <Truck size={15} className="text-amber-500" /> Envío a
            </h4>
          </div>
          <p className="text-stone-300 text-sm font-semibold">{shipping.firstName} {shipping.lastName}</p>
          <p className="text-stone-400 text-sm">{shipping.address}</p>
          <p className="text-stone-400 text-sm">{shipping.postalCode} {shipping.city}, {shipping.country}</p>
          <p className="text-stone-400 text-sm">{shipping.email}</p>
          {shipping.notes && <p className="text-stone-500 text-xs mt-2 italic">"{shipping.notes}"</p>}
        </div>

        {/* Payment summary */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
          <h4 className="text-white font-bold flex items-center gap-2 mb-2">
            <CreditCard size={15} className="text-amber-500" /> Método de pago
          </h4>
          <p className="text-stone-300 text-sm">{methodLabel[payment.method]}</p>
        </div>

        {/* Products */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
          <h4 className="text-white font-bold mb-4 flex items-center gap-2">
            <Package size={15} className="text-amber-500" /> Productos
          </h4>
          <div className="space-y-3">
            {cartProducts.map(({ product, quantity, grind, cartKey }) => {
              const { price } = getEffectivePrice(product!);
              return (
                <div key={cartKey} className="flex items-center gap-3">
                  <img src={product!.imagen} alt={product!.nombre} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-white text-sm font-semibold">{product!.nombre}</p>
                    {grind !== 'none' && <p className="text-stone-500 text-xs">{grind}</p>}
                  </div>
                  <p className="text-stone-400 text-sm">×{quantity}</p>
                  <p className="text-amber-400 font-bold text-sm">€{(price * quantity).toFixed(2)}</p>
                </div>
              );
            })}
          </div>
          <div className="border-t border-stone-800 mt-4 pt-4 flex justify-between">
            <span className="text-white font-bold">Total a pagar</span>
            <span className="text-amber-400 font-black text-xl">€{total.toFixed(2)}</span>
          </div>
        </div>

        {/* Freshness logistics */}
        <div className="flex items-start gap-3 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
          <Truck size={15} className="text-amber-400 mt-0.5 flex-shrink-0" />
          <p className="text-stone-400 text-xs leading-relaxed">
            <span className="text-amber-400 font-semibold">Logística de frescura: </span>
            Tostado el próximo lunes → enviado el martes → entregado miércoles/jueves.
            Recibirás un email con el número de tracking en cuanto salga tu pedido.
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={processing}
          className="px-6 py-4 border border-stone-700 hover:border-stone-600 text-stone-400 hover:text-white font-semibold rounded-xl transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <ArrowLeft size={16} /> Volver
        </button>
        <button
          onClick={onConfirm}
          disabled={processing}
          className="flex-1 py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl transition-all hover:scale-[1.01] active:scale-100 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {processing ? (
            <>
              <span className="w-5 h-5 border-2 border-stone-950/30 border-t-stone-950 rounded-full animate-spin" />
              Procesando...
            </>
          ) : (
            <>
              <Lock size={16} /> Confirmar y pagar €{total.toFixed(2)}
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

// ── Confirmed Step ────────────────────────────────────────────────────────────
function ConfirmedStep({ orderNumber, total }: { orderNumber: string; total: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="text-center py-8"
    >
      {/* Animated checkmark */}
      <div className="relative inline-flex items-center justify-center mb-8">
        <div className="w-28 h-28 bg-green-500/20 rounded-full flex items-center justify-center border-4 border-green-500 animate-pulse">
          <Check size={52} className="text-green-400" strokeWidth={3} />
        </div>
      </div>

      <h2 className="text-3xl font-black text-white mb-3">¡Pedido confirmado! ☕</h2>
      <p className="text-stone-400 text-lg mb-2">
        Gracias por tu confianza en Bean & Brew.
      </p>
      <div className="inline-block px-6 py-2 bg-stone-800 border border-stone-700 rounded-xl mb-6">
        <span className="text-stone-400 text-sm">Pedido nº </span>
        <span className="text-amber-400 font-black text-lg">{orderNumber}</span>
      </div>

      {/* Timeline */}
      <div className="max-w-md mx-auto bg-stone-900 border border-stone-800 rounded-2xl p-6 mb-8 text-left">
        <h3 className="text-white font-bold mb-4 text-center">📦 Tu café está en camino</h3>
        <div className="space-y-3">
          {[
            { icon: '✅', label: 'Pedido recibido', desc: 'Ahora mismo', active: true },
            { icon: '🔥', label: 'Tostado artesanal', desc: 'El próximo lunes', active: false },
            { icon: '📦', label: 'Empaquetado y sellado', desc: 'El martes por la mañana', active: false },
            { icon: '🚚', label: 'Enviado a tu domicilio', desc: 'El martes por la tarde', active: false },
            { icon: '☕', label: '¡En tu taza!', desc: 'Miércoles / jueves', active: false },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-xl w-8 text-center">{step.icon}</span>
              <div className="flex-1">
                <p className={`text-sm font-semibold ${step.active ? 'text-white' : 'text-stone-400'}`}>{step.label}</p>
                <p className="text-stone-500 text-xs">{step.desc}</p>
              </div>
              {step.active && <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />}
            </div>
          ))}
        </div>
      </div>

      <p className="text-stone-500 text-sm mb-6">
        Recibirás un email de confirmación con el tracking en cuanto tu pedido salga de nuestras instalaciones.
      </p>

      <p className="text-amber-400 font-black text-2xl mb-8">
        Total pagado: €{total.toFixed(2)}
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/shop"
          className="px-8 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all hover:scale-105"
        >
          Seguir comprando
        </Link>
        <Link
          to="/subscription"
          className="px-8 py-3 border-2 border-amber-500/40 hover:border-amber-500 text-amber-500 font-semibold rounded-xl transition-all"
        >
          Configurar suscripción
        </Link>
      </div>
    </motion.div>
  );
}

// ── Main Checkout ─────────────────────────────────────────────────────────────
export default function Checkout() {
  const navigate = useNavigate();
  const { items, clearCart } = useCartStore();
  const { addPedido } = useAdminStore();

  const [step, setStep] = useState<Step>('shipping');
  const [processing, setProcessing] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);

  const [shipping, setShipping] = useState<ShippingForm>({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', postalCode: '', country: 'España', notes: '',
  });

  const [payment, setPayment] = useState<PaymentForm>({
    cardNumber: '', cardName: '', expiry: '', cvv: '', method: 'card',
  });

  const cartProducts = items
    .map(item => ({ ...item, product: products.find(p => p.id === item.productId) }))
    .filter(i => i.product != null);

  const total = cartProducts.reduce((acc, { product, quantity }) => {
    const { price } = getEffectivePrice(product!);
    return acc + price * quantity;
  }, 0);

  // Redirect if cart is empty and not yet confirmed
  useEffect(() => {
    if (items.length === 0 && step !== 'confirmed') {
      navigate('/cart');
    }
  }, [items, step, navigate]);

  const handleConfirm = async () => {
    setProcessing(true);
    await new Promise(res => setTimeout(res, 2200));
    const num = `BB-${Date.now().toString().slice(-6)}`;

    // Register order in Admin store so it appears in the Admin panel
    const itemSummary = cartProducts
      .map(({ product, quantity }) => `${product!.nombre.split(' ').slice(0, 2).join(' ')} ×${quantity}`)
      .join(', ');
    addPedido({
      usuario: `${shipping.firstName} ${shipping.lastName}`.trim() || 'Cliente',
      email: shipping.email || 'cliente@email.com',
      total,
      estado_pago: 'Pagado',
      tracking: '—',
      es_recurrente: false,
      items: itemSummary,
    });

    setOrderNumber(num);
    setOrderTotal(total);
    clearCart();
    setStep('confirmed');
    setProcessing(false);
  };

  const stepIndex = STEPS.findIndex(s => s.id === step);

  return (
    <>
      <Helmet>
        <title>Checkout — Bean & Brew</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="min-h-screen bg-stone-950 pt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

          {/* Back to cart */}
          {step !== 'confirmed' && (
            <button
              onClick={() => navigate('/cart')}
              className="flex items-center gap-2 text-stone-500 hover:text-amber-400 text-sm mb-8 transition-colors group"
            >
              <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
              Volver al carrito
            </button>
          )}

          <h1 className="text-3xl font-black text-white mb-2">
            {step === 'confirmed' ? '¡Gracias por tu pedido!' : 'Finalizar '}
            {step !== 'confirmed' && <span className="text-amber-500">Compra</span>}
          </h1>
          <p className="text-stone-500 mb-8 text-sm">
            {step !== 'confirmed' && 'Todos los datos viajan cifrados. Pago 100% seguro.'}
          </p>

          {step !== 'confirmed' && <StepIndicator current={step} />}

          <div className={`grid gap-8 ${step === 'confirmed' ? '' : 'grid-cols-1 lg:grid-cols-3'}`}>
            {/* Main form column */}
            <div className={step === 'confirmed' ? 'max-w-2xl mx-auto w-full' : 'lg:col-span-2'}>
              <AnimatePresence mode="wait">
                {step === 'shipping' && (
                  <ShippingStep
                    key="shipping"
                    form={shipping}
                    setForm={setShipping}
                    onNext={() => setStep('payment')}
                  />
                )}
                {step === 'payment' && (
                  <PaymentStep
                    key="payment"
                    form={payment}
                    setForm={setPayment}
                    onNext={() => setStep('review')}
                    onBack={() => setStep('shipping')}
                  />
                )}
                {step === 'review' && (
                  <ReviewStep
                    key="review"
                    shipping={shipping}
                    payment={payment}
                    onConfirm={handleConfirm}
                    onBack={() => setStep('payment')}
                    processing={processing}
                  />
                )}
                {step === 'confirmed' && (
                  <ConfirmedStep key="confirmed" orderNumber={orderNumber} total={orderTotal} />
                )}
              </AnimatePresence>
            </div>

            {/* Order summary sidebar */}
            {step !== 'confirmed' && (
              <div className="hidden lg:block">
                <div className="sticky top-24">
                  <OrderSummary />
                  {stepIndex > 0 && (
                    <div className="mt-4 p-4 bg-stone-900 border border-stone-800 rounded-xl">
                      <p className="text-stone-400 text-xs font-semibold uppercase tracking-wider mb-2">Enviando a</p>
                      <p className="text-white text-sm font-semibold">{shipping.firstName} {shipping.lastName}</p>
                      <p className="text-stone-400 text-xs">{shipping.address || '—'}</p>
                      <p className="text-stone-400 text-xs">{shipping.postalCode} {shipping.city}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
