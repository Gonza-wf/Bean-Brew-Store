import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RefreshCw, Check, ChevronRight, ArrowLeft,
  Coffee, Calendar, Layers, ShoppingBag,
  Gift, Star, Clock, Zap, Shield,
} from 'lucide-react';
import { products, flavorNotes } from '../data/products';
import { useAdminStore, type Frecuencia } from '../store/adminStore';

/* ── Types ──────────────────────────────────────────────────────────── */
interface Config {
  frecuencia: Frecuencia;
  molienda: string;
  cafe: string;
  gramos: string;
}

/* ── Constants ──────────────────────────────────────────────────────── */
const coffees = products.filter(p => p.tipo === 'Grano');

const FRECUENCIAS: {
  value: Frecuencia;
  label: string;
  desc: string;
  icon: string;
  descuento: string;
  ahorro: string;
  popular?: boolean;
}[] = [
  { value: 'Semanal',    label: 'Semanal',    desc: 'Cada 7 días',  icon: '⚡', descuento: '20%', ahorro: '~€3.78/envío' },
  { value: 'Quincenal',  label: 'Quincenal',  desc: 'Cada 15 días', icon: '⭐', descuento: '15%', ahorro: '~€2.84/envío', popular: true },
  { value: 'Mensual',    label: 'Mensual',    desc: 'Cada 30 días', icon: '🗓️', descuento: '10%', ahorro: '~€1.89/envío' },
];

const MOLIENDAS: { value: string; icon: string; desc: string; note: string }[] = [
  { value: 'Grano Entero',    icon: '🫘', desc: 'Para molinillo propio',         note: 'Máxima frescura' },
  { value: 'Espresso',        icon: '☕', desc: 'Cafetera espresso / moka',       note: 'Molienda muy fina' },
  { value: 'Filtro',          icon: '🍵', desc: 'V60 · Chemex · Aeropress',      note: 'Molienda media' },
  { value: 'Prensa Francesa', icon: '🫙', desc: 'French press · Cold brew',      note: 'Molienda gruesa' },
];

const GRAMOS: { value: string; bags: string }[] = [
  { value: '125', bags: '½ bolsa' },
  { value: '250', bags: '1 bolsa' },
  { value: '500', bags: '2 bolsas' },
  { value: '1000', bags: '4 bolsas' },
];

const STEP_LABELS = ['Frecuencia', 'Molienda', 'Café', 'Confirmar'];

/* ── Helpers ────────────────────────────────────────────────────────── */
function calcNextDelivery(frecuencia: Frecuencia): string {
  const days = frecuencia === 'Semanal' ? 7 : frecuencia === 'Quincenal' ? 15 : 30;
  const next = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return next.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}

function calcNextRoastDate(): { tostado: string; envio: string } {
  const today = new Date();
  const dow = today.getDay(); // 0=Sun
  const daysToMonday = dow === 0 ? 1 : dow === 1 ? 7 : 8 - dow;
  const monday = new Date(today.getTime() + daysToMonday * 86400000);
  const tuesday = new Date(monday.getTime() + 86400000);
  const fmt = (d: Date) => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  return { tostado: fmt(monday), envio: fmt(tuesday) };
}

function calcPrice(config: Config): number {
  const cafe = coffees.find(c => c.id === config.cafe);
  if (!cafe?.precio_suscripcion) return 0;
  return parseFloat((cafe.precio_suscripcion * (parseInt(config.gramos) / 250)).toFixed(2));
}

function calcSaving(config: Config): number {
  const cafe = coffees.find(c => c.id === config.cafe);
  if (!cafe?.precio_suscripcion) return 0;
  const ratio = parseInt(config.gramos) / 250;
  return parseFloat(((cafe.precio - cafe.precio_suscripcion) * ratio).toFixed(2));
}

/* ── Step Progress Bar ──────────────────────────────────────────────── */
function StepBar({ step }: { step: number }) {
  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-3">
        {STEP_LABELS.map((label, i) => (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <motion.div
                animate={{
                  backgroundColor:
                    step > i + 1 ? '#22c55e' : step === i + 1 ? '#f59e0b' : '#292524',
                  borderColor:
                    step > i + 1 ? '#22c55e' : step === i + 1 ? '#f59e0b' : '#44403c',
                }}
                transition={{ duration: 0.3 }}
                className="w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-sm"
              >
                {step > i + 1 ? (
                  <Check size={16} className="text-white" />
                ) : (
                  <span className={step === i + 1 ? 'text-stone-950' : 'text-stone-500'}>
                    {i + 1}
                  </span>
                )}
              </motion.div>
              <span
                className={`text-xs mt-1.5 font-medium hidden sm:block ${
                  step === i + 1
                    ? 'text-amber-400'
                    : step > i + 1
                    ? 'text-green-400'
                    : 'text-stone-600'
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div className="flex-1 h-0.5 mx-2 mb-5 overflow-hidden bg-stone-800 rounded-full">
                <motion.div
                  className="h-full bg-amber-500 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: step > i + 1 ? '100%' : '0%' }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Step 1: Frequency ──────────────────────────────────────────────── */
function Step1({ config, setConfig, onNext }: {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
  onNext: () => void;
}) {
  return (
    <motion.div
      key="step1"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-black text-white mb-1">¿Con qué frecuencia quieres tu café?</h2>
      <p className="text-stone-400 mb-8">Puedes pausar, cambiar o cancelar en cualquier momento. Sin permanencia.</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {FRECUENCIAS.map(f => (
          <button
            key={f.value}
            onClick={() => setConfig(c => ({ ...c, frecuencia: f.value }))}
            className={`relative p-6 rounded-2xl border-2 text-left transition-all hover:scale-[1.02] ${
              config.frecuencia === f.value
                ? 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                : 'border-stone-700 bg-stone-900 hover:border-amber-500/40'
            }`}
          >
            {f.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-amber-500 text-stone-950 text-xs font-black rounded-full whitespace-nowrap">
                ★ Más popular
              </span>
            )}
            <div className="text-3xl mb-3">{f.icon}</div>
            <div className="text-white font-black text-lg">{f.label}</div>
            <div className="text-stone-400 text-sm mb-3">{f.desc}</div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded-full text-xs font-bold">
                −{f.descuento}
              </span>
              <span className="text-stone-500 text-xs">{f.ahorro}</span>
            </div>
            {config.frecuencia === f.value && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-3 right-3 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center"
              >
                <Check size={14} className="text-stone-950" />
              </motion.div>
            )}
          </button>
        ))}
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { icon: <Shield size={16} />, text: '30 días gratis' },
          { icon: <Zap size={16} />, text: 'Sin permanencia' },
          { icon: <RefreshCw size={16} />, text: 'Pausa cuando quieras' },
        ].map(b => (
          <div key={b.text} className="flex flex-col items-center gap-1.5 p-3 bg-stone-900/60 rounded-xl border border-stone-800">
            <span className="text-amber-500">{b.icon}</span>
            <span className="text-stone-400 text-xs text-center font-medium">{b.text}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl transition-all hover:scale-[1.01] active:scale-100 flex items-center justify-center gap-2 text-lg"
      >
        Continuar <ChevronRight size={20} />
      </button>
    </motion.div>
  );
}

/* ── Step 2: Grind + Grams ──────────────────────────────────────────── */
function Step2({ config, setConfig, onNext, onBack }: {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <motion.div
      key="step2"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-black text-white mb-1">¿Qué tipo de molienda necesitas?</h2>
      <p className="text-stone-400 mb-8">Molemos frescos en el mismo lote de tostado, cada semana.</p>

      <div className="grid grid-cols-2 gap-3 mb-8">
        {MOLIENDAS.map(m => (
          <button
            key={m.value}
            onClick={() => setConfig(c => ({ ...c, molienda: m.value }))}
            className={`p-5 rounded-2xl border-2 text-left transition-all hover:scale-[1.02] ${
              config.molienda === m.value
                ? 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                : 'border-stone-700 bg-stone-900 hover:border-amber-500/40'
            }`}
          >
            <div className="text-3xl mb-2">{m.icon}</div>
            <div className="text-white font-bold">{m.value}</div>
            <div className="text-stone-400 text-xs mt-0.5">{m.desc}</div>
            <div className="text-amber-500/70 text-xs mt-1">{m.note}</div>
            {config.molienda === m.value && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-3 right-3"
              />
            )}
          </button>
        ))}
      </div>

      <div className="mb-8">
        <p className="text-stone-300 font-bold mb-3 flex items-center gap-2">
          <Layers size={15} className="text-amber-500" />
          Cantidad por envío
        </p>
        <div className="grid grid-cols-4 gap-3">
          {GRAMOS.map(g => (
            <button
              key={g.value}
              onClick={() => setConfig(c => ({ ...c, gramos: g.value }))}
              className={`py-3 rounded-xl border-2 flex flex-col items-center justify-center transition-all hover:scale-[1.03] ${
                config.gramos === g.value
                  ? 'border-amber-500 bg-amber-500/10 text-amber-400'
                  : 'border-stone-700 text-stone-400 hover:border-amber-500/40 hover:text-white'
              }`}
            >
              <span className="font-black text-lg">{g.value}g</span>
              <span className="text-xs opacity-70 mt-0.5">{g.bags}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="px-5 py-4 border border-stone-700 hover:border-stone-600 text-stone-400 hover:text-white rounded-xl transition-colors flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Volver
        </button>
        <button
          onClick={onNext}
          className="flex-1 py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl transition-all hover:scale-[1.01] active:scale-100 flex items-center justify-center gap-2"
        >
          Continuar <ChevronRight size={18} />
        </button>
      </div>
    </motion.div>
  );
}

/* ── Step 3: Coffee picker ──────────────────────────────────────────── */
function Step3({ config, setConfig, onNext, onBack }: {
  config: Config;
  setConfig: React.Dispatch<React.SetStateAction<Config>>;
  onNext: () => void;
  onBack: () => void;
}) {
  const compatible = coffees.filter(
    c => !c.moliendas || c.moliendas.includes(config.molienda as any)
  );
  const allCompatible = coffees.filter(
    c => c.moliendas && !c.moliendas.includes(config.molienda as any)
  );

  return (
    <motion.div
      key="step3"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-black text-white mb-1">Elige tu café</h2>
      <p className="text-stone-400 mb-2">
        Mostrando cafés compatibles con molienda{' '}
        <span className="text-amber-400 font-semibold">{config.molienda}</span>
      </p>
      <p className="text-stone-600 text-xs mb-6">
        {compatible.length} de {coffees.length} cafés disponibles con tu molienda seleccionada
      </p>

      {/* Compatible coffees */}
      <div className="space-y-3 mb-5">
        {compatible.map(cafe => (
          <button
            key={cafe.id}
            onClick={() => setConfig(c => ({ ...c, cafe: cafe.id }))}
            className={`w-full p-4 rounded-2xl border-2 flex gap-4 text-left transition-all hover:scale-[1.005] ${
              config.cafe === cafe.id
                ? 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                : 'border-stone-700 bg-stone-900 hover:border-amber-500/40'
            }`}
          >
            <img src={cafe.imagen} alt={cafe.nombre} className="w-20 h-20 object-cover rounded-xl flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div>
                  <p className="text-amber-500 text-xs font-bold uppercase tracking-wide">{cafe.origen}</p>
                  <h4 className="text-white font-black leading-tight">{cafe.nombre}</h4>
                  <p className="text-stone-500 text-xs mt-0.5">⛰️ {cafe.altura} · 🌿 {cafe.proceso}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-amber-400 font-black text-lg">€{cafe.precio_suscripcion?.toFixed(2)}</p>
                  <p className="text-stone-600 text-xs line-through">€{cafe.precio.toFixed(2)}</p>
                  <div className="flex items-center gap-1 justify-end mt-0.5">
                    <Star size={10} className="text-amber-400 fill-amber-400" />
                    <span className="text-stone-400 text-xs">{cafe.rating}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1.5 flex-wrap mt-2">
                {cafe.notas_cata.map(nota => {
                  const nd = flavorNotes.find(n => n.value === nota);
                  return (
                    <span key={nota} className={`px-2 py-0.5 rounded-full text-xs border ${nd?.color}`}>
                      {nd?.emoji} {nota}
                    </span>
                  );
                })}
              </div>
            </div>
            {config.cafe === cafe.id && (
              <div className="flex-shrink-0 self-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center"
                >
                  <Check size={16} className="text-stone-950" />
                </motion.div>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Incompatible coffees (grayed out) */}
      {allCompatible.length > 0 && (
        <div className="mb-6">
          <p className="text-stone-600 text-xs uppercase tracking-wider font-semibold mb-2">
            No disponibles con {config.molienda}
          </p>
          <div className="space-y-2 opacity-40">
            {allCompatible.map(cafe => (
              <div key={cafe.id} className="p-3 rounded-xl border border-stone-800 flex gap-3 items-center">
                <img src={cafe.imagen} alt={cafe.nombre} className="w-10 h-10 object-cover rounded-lg flex-shrink-0 grayscale" />
                <div>
                  <p className="text-stone-400 text-sm font-semibold">{cafe.nombre}</p>
                  <p className="text-stone-600 text-xs">Moliendas: {cafe.moliendas?.join(', ')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="px-5 py-4 border border-stone-700 hover:border-stone-600 text-stone-400 hover:text-white rounded-xl transition-colors flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Volver
        </button>
        <button
          onClick={() => { if (config.cafe) onNext(); }}
          disabled={!config.cafe}
          className={`flex-1 py-4 font-black rounded-xl transition-all flex items-center justify-center gap-2 ${
            config.cafe
              ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 hover:scale-[1.01] active:scale-100'
              : 'bg-stone-800 text-stone-600 cursor-not-allowed'
          }`}
        >
          {config.cafe ? (
            <>Continuar <ChevronRight size={18} /></>
          ) : (
            'Selecciona un café'
          )}
        </button>
      </div>
    </motion.div>
  );
}

/* ── Step 4: Confirm ────────────────────────────────────────────────── */
function Step4({ config, onBack, onSubmit, submitting }: {
  config: Config;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
}) {
  const selectedCafe = coffees.find(c => c.id === config.cafe);
  const selectedFrecuencia = FRECUENCIAS.find(f => f.value === config.frecuencia);
  const price = calcPrice(config);
  const saving = calcSaving(config);
  const { tostado, envio } = calcNextRoastDate();

  const rows = [
    { label: 'Café', value: selectedCafe?.nombre ?? '—', icon: <Coffee size={14} /> },
    { label: 'Molienda', value: config.molienda, icon: <Layers size={14} /> },
    { label: 'Cantidad', value: `${config.gramos}g por envío`, icon: <ShoppingBag size={14} /> },
    { label: 'Frecuencia', value: selectedFrecuencia?.label ?? '—', icon: <Calendar size={14} /> },
    { label: 'Descuento', value: selectedFrecuencia?.descuento ?? '—', icon: <Gift size={14} /> },
    { label: 'Próxima entrega', value: calcNextDelivery(config.frecuencia), icon: <Clock size={14} /> },
  ];

  return (
    <motion.div
      key="step4"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-2xl font-black text-white mb-1">Confirma tu suscripción</h2>
      <p className="text-stone-400 mb-6">Revisa los detalles antes de activar tu plan recurrente.</p>

      {/* Product card */}
      {selectedCafe && (
        <div className="bg-stone-900 rounded-2xl border border-stone-800 overflow-hidden mb-5">
          <div className="flex gap-4 p-5 border-b border-stone-800">
            <img src={selectedCafe.imagen} alt={selectedCafe.nombre} className="w-24 h-24 object-cover rounded-xl flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-amber-500 text-xs font-bold uppercase tracking-wide">{selectedCafe.origen}</p>
              <h3 className="text-white font-black text-lg leading-tight">{selectedCafe.nombre}</h3>
              <p className="text-stone-500 text-sm mt-0.5">{selectedCafe.finca}</p>
              <div className="flex items-center gap-1 mt-1">
                <Star size={12} className="text-amber-400 fill-amber-400" />
                <span className="text-stone-400 text-xs">{selectedCafe.rating} ({selectedCafe.reviews} reseñas)</span>
              </div>
            </div>
          </div>

          {/* Details grid */}
          <div className="p-5 grid grid-cols-2 gap-3">
            {rows.map(row => (
              <div key={row.label} className="flex items-start gap-2">
                <span className="text-amber-500 mt-0.5 flex-shrink-0">{row.icon}</span>
                <div>
                  <p className="text-stone-500 text-xs uppercase tracking-wide">{row.label}</p>
                  <p className="text-white font-semibold text-sm">{row.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Price summary */}
          <div className="bg-amber-500/10 border-t border-amber-500/30 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-400 font-black text-3xl">€{price.toFixed(2)}</p>
                <p className="text-stone-400 text-sm">
                  por envío · descuento de <span className="text-green-400 font-semibold">{selectedFrecuencia?.descuento}</span> aplicado
                </p>
              </div>
              {saving > 0 && (
                <div className="text-right">
                  <p className="text-green-400 font-black text-xl">−€{saving.toFixed(2)}</p>
                  <p className="text-stone-500 text-xs">ahorro por envío</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Logistics box */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 mb-5 flex items-start gap-3">
        <div className="text-2xl">🔥</div>
        <div>
          <p className="text-white font-bold text-sm">Logística de frescura automatizada</p>
          <p className="text-stone-400 text-xs leading-relaxed mt-1">
            Tu café se tuesta el <span className="text-amber-400 font-semibold">{tostado}</span> y
            sale de nuestras instalaciones el <span className="text-amber-400 font-semibold">{envio}</span>.
            Llega a tu puerta en 24-48h en su punto óptimo de consumo (3–7 días post-tostado).
          </p>
        </div>
      </div>

      {/* Guarantee */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
        {[
          { icon: '🛡️', text: '30 días gratis' },
          { icon: '⏸️', text: 'Pausa fácil' },
          { icon: '❌', text: 'Cancela siempre' },
          { icon: '🔄', text: 'Cambia molienda' },
        ].map(g => (
          <div key={g.text} className="flex items-center gap-2 p-2.5 bg-green-500/10 border border-green-500/20 rounded-xl">
            <span className="text-base">{g.icon}</span>
            <span className="text-green-400 text-xs font-semibold">{g.text}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={submitting}
          className="px-5 py-4 border border-stone-700 hover:border-stone-600 text-stone-400 hover:text-white rounded-xl transition-colors flex items-center gap-2 disabled:opacity-40"
        >
          <ArrowLeft size={16} /> Volver
        </button>
        <button
          onClick={onSubmit}
          disabled={submitting}
          className="flex-1 py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black rounded-xl transition-all hover:scale-[1.02] active:scale-100 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed text-lg"
        >
          {submitting ? (
            <>
              <span className="w-5 h-5 border-2 border-stone-950/30 border-t-stone-950 rounded-full animate-spin" />
              Activando...
            </>
          ) : (
            <>
              <RefreshCw size={18} />
              Activar suscripción
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

/* ── Success screen ─────────────────────────────────────────────────── */
function SuccessScreen({ config, subId, onReset }: {
  config: Config;
  subId: string;
  onReset: () => void;
}) {
  const cafe = coffees.find(c => c.id === config.cafe);
  const price = calcPrice(config);
  const { tostado, envio } = calcNextRoastDate();
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="text-center py-8 max-w-lg mx-auto"
    >
      <motion.div
        animate={{ rotate: [0, -10, 10, -5, 5, 0] }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="text-7xl mb-6"
      >
        ☕
      </motion.div>
      <h2 className="text-4xl font-black text-white mb-3">¡Suscripción activada!</h2>
      <p className="text-stone-400 mb-1">ID de suscripción:</p>
      <div className="inline-block px-5 py-2 bg-stone-800 border border-stone-700 rounded-xl mb-6">
        <span className="text-amber-400 font-black text-xl">{subId}</span>
      </div>

      <div className="bg-stone-900 rounded-2xl border border-amber-500/30 p-6 mb-6 text-left">
        <h3 className="text-amber-400 font-black text-lg mb-4 text-center">Tu suscripción en detalle</h3>
        <div className="space-y-2.5 text-sm">
          {[
            { label: 'Café', value: cafe?.nombre ?? '—' },
            { label: 'Molienda', value: config.molienda },
            { label: 'Frecuencia', value: config.frecuencia },
            { label: 'Cantidad', value: `${config.gramos}g` },
            { label: 'Próximo tostado', value: tostado },
            { label: 'Próximo envío', value: envio },
            { label: 'Próxima entrega aprox.', value: calcNextDelivery(config.frecuencia) },
          ].map(r => (
            <div key={r.label} className="flex justify-between">
              <span className="text-stone-500">{r.label}</span>
              <span className="text-white font-medium text-right max-w-48 truncate">{r.value}</span>
            </div>
          ))}
          <div className="border-t border-stone-700 pt-2.5 flex justify-between">
            <span className="text-white font-bold">Precio por envío</span>
            <span className="text-amber-400 font-black text-lg">€{price.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <p className="text-stone-500 text-sm mb-8">
        Recibirás un email de confirmación con todos los detalles de tu suscripción y el tracking de tu primer pedido.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={() => navigate('/shop')}
          className="px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all hover:scale-105"
        >
          Ir a la tienda
        </button>
        <button
          onClick={onReset}
          className="px-8 py-3.5 border-2 border-stone-700 hover:border-stone-600 text-stone-400 hover:text-white font-semibold rounded-xl transition-all"
        >
          Nueva suscripción
        </button>
      </div>
    </motion.div>
  );
}

/* ── Main Component ─────────────────────────────────────────────────── */
export default function Subscription() {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [subId, setSubId] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const [config, setConfig] = useState<Config>({
    frecuencia: 'Quincenal',
    molienda: 'Grano Entero',
    cafe: '',
    gramos: '250',
  });

  const { addSubscription } = useAdminStore();

  const handleSubmit = async () => {
    setSubmitting(true);
    await new Promise(res => setTimeout(res, 1800)); // Simulate API call

    const cafe = coffees.find(c => c.id === config.cafe);
    const price = calcPrice(config);
    const nextDelivery = new Date(
      Date.now() +
        (config.frecuencia === 'Semanal' ? 7 : config.frecuencia === 'Quincenal' ? 15 : 30) *
          86400000
    ).toISOString().slice(0, 10);

    const id = addSubscription({
      usuario: 'Usuario Demo',
      email: 'usuario@demo.com',
      cafe: cafe?.nombre ?? '—',
      cafeId: config.cafe,
      frecuencia: config.frecuencia,
      molienda: config.molienda,
      gramos: config.gramos,
      estado: 'Activa',
      proxima_entrega: nextDelivery,
      precio_por_envio: price,
      es_recurrente: true,
    });

    setSubId(id);
    setSubmitting(false);
    setConfirmed(true);
  };

  const handleReset = () => {
    setStep(1);
    setConfirmed(false);
    setSubId('');
    setConfig({ frecuencia: 'Quincenal', molienda: 'Grano Entero', cafe: '', gramos: '250' });
  };

  const frecuenciaLabel = FRECUENCIAS.find(f => f.value === config.frecuencia)?.label ?? '';

  return (
    <>
      <Helmet>
        <title>Suscripción de Café | Bean & Brew — Café fresco cada semana</title>
        <meta
          name="description"
          content="Configura tu suscripción de café de especialidad. Elige frecuencia, molienda y origen. Tostamos el lunes, enviamos el martes. Sin permanencia, cancela cuando quieras."
        />
        <meta property="og:title" content="Suscripción Personalizada — Bean & Brew" />
        <meta
          property="og:description"
          content="Café fresco de especialidad en tu puerta cada semana, quincena o mes. Desde €13.99 con hasta 20% de descuento."
        />
        <link rel="canonical" href="https://beanandbrew.es/subscription" />
      </Helmet>

      <div className="min-h-screen bg-stone-950 pt-20">
        {/* Header */}
        {!confirmed && (
          <div className="bg-gradient-to-r from-amber-900/30 via-stone-900 to-amber-900/30 border-b border-amber-800/30 py-14">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-500/20 border border-amber-500/30 rounded-full text-amber-400 text-sm font-semibold mb-4">
                  <RefreshCw size={14} />
                  30 días gratis · Sin permanencia · Cancela cuando quieras
                </span>
                <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
                  Tu Suscripción{' '}
                  <span className="text-amber-500">Personalizada</span>
                </h1>
                <p className="text-stone-400 text-lg max-w-2xl mx-auto">
                  Tostamos el lunes, enviamos el martes, llega en su punto óptimo.
                  Hasta un <span className="text-green-400 font-bold">20% de descuento</span> frente al precio puntual.
                </p>
              </motion.div>
            </div>
          </div>
        )}

        {/* Main content */}
        <div className="max-w-2xl mx-auto px-4 py-10">
          {confirmed ? (
            <SuccessScreen config={config} subId={subId} onReset={handleReset} />
          ) : (
            <>
              <StepBar step={step} />
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <Step1
                    config={config}
                    setConfig={setConfig}
                    onNext={() => setStep(2)}
                  />
                )}
                {step === 2 && (
                  <Step2
                    config={config}
                    setConfig={setConfig}
                    onNext={() => setStep(3)}
                    onBack={() => setStep(1)}
                  />
                )}
                {step === 3 && (
                  <Step3
                    config={config}
                    setConfig={setConfig}
                    onNext={() => setStep(4)}
                    onBack={() => setStep(2)}
                  />
                )}
                {step === 4 && (
                  <Step4
                    config={config}
                    onBack={() => setStep(3)}
                    onSubmit={handleSubmit}
                    submitting={submitting}
                  />
                )}
              </AnimatePresence>

              {/* Live price preview (steps 2-4) */}
              <AnimatePresence>
                {step >= 2 && config.cafe && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="mt-8 p-4 bg-stone-900 border border-amber-500/30 rounded-2xl flex items-center justify-between gap-4"
                  >
                    <div className="text-sm text-stone-400">
                      <span className="text-stone-300 font-semibold">Precio estimado: </span>
                      {coffees.find(c => c.id === config.cafe)?.nombre} · {config.gramos}g · {frecuenciaLabel}
                    </div>
                    <div className="flex-shrink-0 text-amber-400 font-black text-xl">
                      €{calcPrice(config).toFixed(2)}
                      <span className="text-stone-500 font-normal text-xs ml-1">/envío</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        {/* Footer trust bar */}
        {!confirmed && (
          <div className="border-t border-stone-800 py-8">
            <div className="max-w-2xl mx-auto px-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                {[
                  { icon: '🫘', title: '2.400+ suscriptores', desc: 'Confían en Bean & Brew' },
                  { icon: '🔥', title: 'Tostado semanal', desc: 'Siempre fresco, nunca añejo' },
                  { icon: '🌍', title: '12+ orígenes', desc: 'Los mejores cafés del mundo' },
                ].map(item => (
                  <div key={item.title}>
                    <div className="text-3xl mb-2">{item.icon}</div>
                    <div className="text-white font-bold text-sm">{item.title}</div>
                    <div className="text-stone-500 text-xs mt-0.5">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
