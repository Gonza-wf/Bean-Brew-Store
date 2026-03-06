import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Droplets, Thermometer, Timer, Scale, ChevronRight,
  Beaker, Coffee, Info,
} from 'lucide-react';
import { products, flavorNotes } from '../data/products';

/* ─── Extraction presets by brewing method ───────────────────────────────── */
const BREW_METHODS = [
  {
    id: 'v60',
    name: 'V60 / Pour-Over',
    icon: '☕',
    ratio: 15,       // 1g coffee : 15g water
    tempC: 93,
    bloomMl: 50,     // pre-infusion ml
    bloomSec: 45,    // bloom duration in seconds
    totalTimeSec: 210,
    grindDesc: 'Media-fina (sal de mesa gruesa)',
    tips: [
      'Haz el bloom vertiendo el doble del peso del café en agua.',
      'Vierte en espiral desde el centro hacia afuera.',
      'Mantén el flujo constante para una extracción uniforme.',
    ],
  },
  {
    id: 'espresso',
    name: 'Espresso',
    icon: '⚡',
    ratio: 2,        // 1g coffee : 2g water (ristretto-style)
    tempC: 92,
    bloomMl: 0,
    bloomSec: 0,
    totalTimeSec: 28,
    grindDesc: 'Muy fina (polvo de cacao)',
    tips: [
      'La presión ideal es 9 bares.',
      'Distribuye y tampa con 20 kg de presión.',
      'Tiempo de extracción objetivo: 25–30 segundos.',
    ],
  },
  {
    id: 'prensa',
    name: 'Prensa Francesa',
    icon: '🫗',
    ratio: 12,
    tempC: 96,
    bloomMl: 0,
    bloomSec: 0,
    totalTimeSec: 240,
    grindDesc: 'Gruesa (sal gorda)',
    tips: [
      'Vierte todo el agua de golpe y remueve suavemente.',
      'Tapa sin presionar y espera 4 minutos.',
      'Presiona lentamente y sirve al instante para evitar la sobre-extracción.',
    ],
  },
  {
    id: 'moka',
    name: 'Cafetera Moka (Italiana)',
    icon: '🏺',
    ratio: 7,
    tempC: 100,
    bloomMl: 0,
    bloomSec: 0,
    totalTimeSec: 300,
    grindDesc: 'Fina-media (azúcar fino)',
    tips: [
      'Usa agua caliente en el depósito inferior para evitar la sobre-cocción.',
      'Fuego medio-bajo para controlar el flujo.',
      'Retira del fuego cuando empiece a gorgotear.',
    ],
  },
  {
    id: 'aeropress',
    name: 'AeroPress',
    icon: '🧪',
    ratio: 14,
    tempC: 85,
    bloomMl: 30,
    bloomSec: 30,
    totalTimeSec: 120,
    grindDesc: 'Media (arena fina)',
    tips: [
      'Invierte el AeroPress para un mejor control de la infusión.',
      'Temperatura más baja = menos amargor, más dulzura.',
      'Presiona en 30 segundos para una extracción limpia.',
    ],
  },
] as const;

type BrewMethodId = typeof BREW_METHODS[number]['id'];

/* ─── Extraction Calculator ─────────────────────────────────────────────── */
function ExtractionCalculator({ selectedCafeId }: { selectedCafeId: string }) {
  const [grams, setGrams] = useState(18);
  const [method, setMethod] = useState<BrewMethodId>('v60');

  const preset = BREW_METHODS.find(m => m.id === method)!;
  const waterMl = Math.round(grams * preset.ratio);
  const cups = (waterMl / 240).toFixed(1);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s > 0 ? `${s}s` : ''}`.trim() : `${s}s`;
  };

  return (
    <div className="bg-stone-900 rounded-2xl border border-amber-500/30 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-amber-500/20 border border-amber-500/30 rounded-xl flex items-center justify-center">
          <Beaker size={20} className="text-amber-400" />
        </div>
        <div>
          <h3 className="text-white font-bold text-lg">Calculadora de Extracción</h3>
          <p className="text-stone-500 text-xs">Ratio ideal según tu método de preparación</p>
        </div>
        <div className="ml-auto flex items-center gap-1 text-xs text-stone-500 bg-stone-800 px-2 py-1 rounded-lg">
          <Info size={11} />
          Ratio {preset.ratio}:1
        </div>
      </div>

      {/* Method selector */}
      <div className="mb-6">
        <p className="text-stone-400 text-xs font-semibold uppercase tracking-wider mb-3">
          Método de preparación
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {BREW_METHODS.map(m => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all text-center ${
                method === m.id
                  ? 'border-amber-500 bg-amber-500/10'
                  : 'border-stone-700 hover:border-stone-600 bg-stone-800/50'
              }`}
            >
              <span className="text-2xl">{m.icon}</span>
              <span className={`text-xs font-semibold leading-tight ${method === m.id ? 'text-amber-400' : 'text-stone-400'}`}>
                {m.name.split(' (')[0]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Grams slider */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <label className="text-stone-400 text-xs font-semibold uppercase tracking-wider">
            Cantidad de café
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setGrams(g => Math.max(5, g - 1))}
              className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 text-white flex items-center justify-center text-sm font-bold transition-colors"
            >
              −
            </button>
            <span className="text-amber-400 font-black text-xl w-16 text-center">{grams}g</span>
            <button
              onClick={() => setGrams(g => Math.min(100, g + 1))}
              className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 text-white flex items-center justify-center text-sm font-bold transition-colors"
            >
              +
            </button>
          </div>
        </div>
        <input
          type="range"
          min={5}
          max={100}
          value={grams}
          onChange={e => setGrams(Number(e.target.value))}
          className="w-full h-2 bg-stone-800 rounded-full appearance-none cursor-pointer accent-amber-500"
        />
        <div className="flex justify-between text-xs text-stone-600 mt-1">
          <span>5g (1 taza)</span>
          <span>100g (lote)</span>
        </div>
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${method}-${grams}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Main metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            {[
              {
                icon: <Droplets size={18} className="text-blue-400" />,
                label: 'Agua necesaria',
                value: `${waterMl} ml`,
                sub: `≈ ${cups} taza${Number(cups) !== 1 ? 's' : ''}`,
                bg: 'bg-blue-500/10 border-blue-500/20',
              },
              {
                icon: <Thermometer size={18} className="text-orange-400" />,
                label: 'Temperatura',
                value: `${preset.tempC}°C`,
                sub: `${(preset.tempC * 9/5 + 32).toFixed(0)}°F`,
                bg: 'bg-orange-500/10 border-orange-500/20',
              },
              {
                icon: <Timer size={18} className="text-green-400" />,
                label: 'Tiempo total',
                value: formatTime(preset.totalTimeSec),
                sub: preset.bloomSec > 0 ? `Bloom: ${preset.bloomSec}s` : 'Extracción directa',
                bg: 'bg-green-500/10 border-green-500/20',
              },
              {
                icon: <Scale size={18} className="text-purple-400" />,
                label: 'Molienda',
                value: 'Ver abajo',
                sub: preset.grindDesc,
                bg: 'bg-purple-500/10 border-purple-500/20',
              },
            ].map(metric => (
              <div
                key={metric.label}
                className={`rounded-xl border p-4 ${metric.bg}`}
              >
                <div className="mb-2">{metric.icon}</div>
                <p className="text-stone-500 text-xs mb-1">{metric.label}</p>
                <p className="text-white font-black text-lg leading-tight">{metric.value}</p>
                <p className="text-stone-500 text-xs">{metric.sub}</p>
              </div>
            ))}
          </div>

          {/* Bloom section */}
          {preset.bloomMl > 0 && (
            <div className="mb-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
              <p className="text-amber-400 font-semibold text-sm mb-1">
                💧 Pre-infusión (Bloom): {Math.round(grams * 2)} ml → {preset.bloomSec}s
              </p>
              <p className="text-stone-400 text-xs">
                Vierte {Math.round(grams * 2)} ml de agua para humedecer todos los granos y liberar el CO₂ 
                (desgasificación). Esto mejora la uniformidad de extracción.
              </p>
            </div>
          )}

          {/* Grind visual scale */}
          <div className="mb-4 p-4 bg-stone-800 rounded-xl">
            <p className="text-stone-400 text-xs font-semibold mb-3 uppercase tracking-wider">
              Escala de molienda
            </p>
            <div className="flex items-center gap-1">
              {['Muy fina', 'Fina', 'Media-fina', 'Media', 'Gruesa'].map((g, i) => {
                const targetLabels: Record<BrewMethodId, string> = {
                  espresso: 'Muy fina',
                  moka: 'Fina',
                  aeropress: 'Media',
                  v60: 'Media-fina',
                  prensa: 'Gruesa',
                };
                const isActive = g === targetLabels[method];
                return (
                  <div key={g} className="flex-1 text-center">
                    <div
                      className={`h-6 rounded-sm mx-0.5 transition-all ${
                        isActive
                          ? 'bg-amber-500 scale-110'
                          : i < ['Muy fina', 'Fina', 'Media-fina', 'Media', 'Gruesa'].indexOf(targetLabels[method])
                          ? 'bg-stone-600'
                          : 'bg-stone-700'
                      }`}
                      style={{ width: `${(i + 1) * 20}%`, maxWidth: '100%' }}
                    />
                    <p className={`text-xs mt-1.5 ${isActive ? 'text-amber-400 font-bold' : 'text-stone-600'}`}>
                      {g}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pro tips */}
          <div className="p-4 bg-stone-800 rounded-xl">
            <p className="text-white text-xs font-bold mb-2 flex items-center gap-1.5">
              <Coffee size={12} className="text-amber-500" />
              Tips Pro — {preset.name}
            </p>
            <ul className="space-y-1.5">
              {preset.tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-stone-400">
                  <span className="text-amber-500 font-bold flex-shrink-0 mt-0.5">{i + 1}.</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* CTA */}
      <div className="mt-5 pt-4 border-t border-stone-800 flex flex-col sm:flex-row gap-2 items-center justify-between">
        <p className="text-stone-500 text-xs">
          ¿Quieres el café ideal para tu método?{' '}
          <span className="text-amber-400 font-semibold">{selectedCafeId && 'Ya lo tienes seleccionado ↑'}</span>
        </p>
        <Link
          to="/shop"
          className="flex items-center gap-1 text-amber-500 hover:text-amber-400 text-sm font-semibold transition-colors"
        >
          Ver todos los cafés <ChevronRight size={14} />
        </Link>
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function Traceability() {
  const [selected, setSelected] = useState(products.filter(p => p.tipo === 'Grano')[0]);
  const coffees = products.filter(p => p.tipo === 'Grano');

  const timeline = [
    { icon: '🌱', label: 'Cultivo', detail: `Finca: ${selected.finca}`, sub: `Altura: ${selected.altura}`, done: true },
    { icon: '🍒', label: 'Cosecha', detail: 'Selección manual de cerezas', sub: 'Grano AA — Puntuación 87+', done: true },
    { icon: '🌿', label: 'Proceso', detail: `Proceso ${selected.proceso}`, sub: 'Control de humedad y fermentación', done: true },
    { icon: '🚢', label: 'Exportación', detail: 'Transporte en green beans', sub: 'Certificado de origen incluido', done: true },
    {
      icon: '🔥', label: 'Tostado', detail: 'Tostado artesanal en Madrid',
      sub: `Fecha: ${selected.fechaTostado !== '—'
        ? new Date(selected.fechaTostado).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
        : 'Bajo pedido'}`,
      done: true,
    },
    { icon: '📦', label: 'Empacado', detail: 'Bolsa con válvula desgasificante', sub: 'Sellado al vacío en 2 horas', done: true },
    { icon: '🚚', label: 'Envío', detail: 'Salida el martes', sub: 'Entrega en 24-48h', done: false },
    { icon: '☕', label: 'Tu taza', detail: 'Punto óptimo de consumo', sub: '3-21 días desde el tostado', done: false },
  ];

  return (
    <>
      <Helmet>
        <title>Trazabilidad Total — De la Finca a Tu Taza | Bean & Brew</title>
        <meta
          name="description"
          content="Conoce el viaje completo de tu café: finca de origen, altura de cultivo, proceso, fecha de tostado y logística de envío. Trazabilidad 100% transparente. Calculadora de extracción incluida."
        />
        <meta name="keywords" content="trazabilidad café especialidad, origen café finca, calculadora extracción café, ratio café agua, V60 receta, espresso extracción" />
        <meta property="og:title" content="Trazabilidad Total — Bean & Brew" />
        <link rel="canonical" href="https://beanandbrew.com/traceability" />
      </Helmet>

      <div className="min-h-screen bg-stone-950 pt-20">
        {/* Header */}
        <div className="bg-stone-900 border-b border-stone-800 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs text-stone-500 mb-4">
              <Link to="/" className="hover:text-amber-400 transition-colors">Inicio</Link>
              <ChevronRight size={12} />
              <span className="text-stone-300">Trazabilidad</span>
            </nav>

            <span className="inline-block px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-green-400 text-xs font-semibold uppercase tracking-wider mb-4">
              Transparencia Total
            </span>
            <h1 className="text-4xl font-black text-white mb-2">
              Trazabilidad <span className="text-amber-500">de Campo a Taza</span>
            </h1>
            <p className="text-stone-400 text-lg max-w-2xl">
              Cada café tiene su propia historia. Rastrea el recorrido completo desde la finca
              hasta tu taza — y calcula la receta perfecta de extracción.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Coffee selector */}
            <aside className="w-full lg:w-72 flex-shrink-0">
              <h3 className="text-stone-400 text-sm font-semibold uppercase tracking-wider mb-4">
                Selecciona un café
              </h3>
              <div className="space-y-3">
                {coffees.map(cafe => (
                  <motion.button
                    key={cafe.id}
                    onClick={() => setSelected(cafe)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`w-full p-4 rounded-2xl border-2 flex gap-3 text-left transition-all ${
                      selected.id === cafe.id
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-stone-800 bg-stone-900 hover:border-amber-500/30'
                    }`}
                  >
                    <img
                      src={cafe.imagen}
                      alt={cafe.nombre}
                      className="w-14 h-14 object-cover rounded-xl flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-amber-500 text-xs font-semibold">{cafe.origen}</p>
                      <p className="text-white text-sm font-bold leading-tight">{cafe.nombre}</p>
                      <p className="text-stone-500 text-xs">{cafe.proceso}</p>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Quick add */}
              <div className="mt-6 p-4 bg-stone-900 border border-stone-800 rounded-2xl">
                <p className="text-stone-400 text-xs mb-3 font-semibold">Precio</p>
                <p className="text-amber-400 font-black text-2xl">€{selected.precio.toFixed(2)}</p>
                {selected.precio_suscripcion && (
                  <p className="text-green-400 text-xs mt-0.5">
                    €{selected.precio_suscripcion.toFixed(2)} con suscripción
                  </p>
                )}
                <Link
                  to={`/product/${selected.id}`}
                  className="mt-3 flex w-full items-center justify-center gap-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-xl transition-all"
                >
                  Ver producto completo <ChevronRight size={14} />
                </Link>
              </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 space-y-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-8"
                >
                  {/* Product Header */}
                  <div className="bg-stone-900 rounded-2xl overflow-hidden border border-stone-800">
                    <div className="flex flex-col md:flex-row">
                      <img
                        src={selected.imagen}
                        alt={selected.nombre}
                        className="w-full md:w-64 h-48 md:h-auto object-cover flex-shrink-0"
                      />
                      <div className="p-6 flex-1">
                        {selected.badge && (
                          <span className="inline-block px-3 py-1 bg-amber-500 text-stone-950 text-xs font-bold rounded-full mb-3">
                            {selected.badge}
                          </span>
                        )}
                        <p className="text-amber-500 text-sm font-semibold uppercase tracking-wider">{selected.origen}</p>
                        <h2 className="text-2xl font-black text-white mb-2">{selected.nombre}</h2>
                        <p className="text-stone-400 leading-relaxed mb-4">{selected.descripcion}</p>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { label: 'Finca', value: selected.finca, icon: '🌿' },
                            { label: 'Altitud', value: selected.altura, icon: '⛰️' },
                            { label: 'Proceso', value: selected.proceso, icon: '🔬' },
                            {
                              label: 'Tostado',
                              value: selected.fechaTostado !== '—'
                                ? new Date(selected.fechaTostado).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })
                                : 'Bajo pedido',
                              icon: '📅',
                            },
                          ].map(item => (
                            <div key={item.label} className="bg-stone-800 rounded-xl p-3">
                              <div className="text-lg mb-1">{item.icon}</div>
                              <div className="text-stone-500 text-xs">{item.label}</div>
                              <div className="text-white text-xs font-semibold mt-0.5 leading-tight">{item.value}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Flavor Profile */}
                  <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6">
                    <h3 className="text-white font-bold text-lg mb-4">🍵 Perfil de Sabor</h3>
                    <div className="flex flex-wrap gap-3 mb-6">
                      {selected.notas_cata.map(nota => {
                        const nd = flavorNotes.find(n => n.value === nota);
                        return (
                          <span key={nota} className={`px-4 py-2 rounded-full text-sm font-semibold border-2 ${nd?.color}`}>
                            {nd?.emoji} {nota.charAt(0).toUpperCase() + nota.slice(1)}
                          </span>
                        );
                      })}
                    </div>
                    <div className="space-y-3">
                      {[
                        { label: 'Acidez', value: selected.proceso === 'Lavado' ? 90 : selected.proceso === 'Natural' ? 60 : 75, color: 'bg-lime-500' },
                        { label: 'Dulzura', value: selected.proceso === 'Natural' ? 92 : selected.proceso === 'Honey' ? 88 : 70, color: 'bg-amber-500' },
                        { label: 'Cuerpo', value: selected.origen === 'Colombia' ? 85 : selected.origen === 'Etiopía' ? 65 : 75, color: 'bg-orange-500' },
                        { label: 'Aroma', value: selected.proceso === 'Natural' ? 95 : 80, color: 'bg-purple-500' },
                      ].map(attr => (
                        <div key={attr.label} className="flex items-center gap-4">
                          <span className="text-stone-400 text-sm w-20">{attr.label}</span>
                          <div className="flex-1 bg-stone-800 rounded-full h-2.5 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${attr.value}%` }}
                              transition={{ duration: 0.7, ease: 'easeOut' }}
                              className={`${attr.color} h-2.5 rounded-full`}
                            />
                          </div>
                          <span className="text-stone-500 text-xs w-8 text-right">{attr.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ── EXTRACTION CALCULATOR (the big new feature) ── */}
                  <ExtractionCalculator selectedCafeId={selected.id} />

                  {/* Journey Timeline */}
                  <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6">
                    <h3 className="text-white font-bold text-lg mb-6">📍 El viaje de tu café</h3>
                    <div className="relative">
                      <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-stone-800" />
                      <div className="space-y-6">
                        {timeline.map((step, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.07, duration: 0.3 }}
                            className="flex items-start gap-5 pl-4"
                          >
                            <div className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center text-base flex-shrink-0 ${
                              step.done
                                ? 'bg-green-500/20 border-2 border-green-500'
                                : 'bg-stone-800 border-2 border-stone-700'
                            }`}>
                              {step.icon}
                            </div>
                            <div className="pt-1">
                              <div className="flex items-center gap-2 mb-0.5">
                                <h4 className={`font-bold ${step.done ? 'text-white' : 'text-stone-500'}`}>
                                  {step.label}
                                </h4>
                                {step.done
                                  ? <span className="text-green-500 text-xs">✓ Completado</span>
                                  : <span className="text-stone-600 text-xs">Pendiente</span>
                                }
                              </div>
                              <p className={`text-sm ${step.done ? 'text-stone-300' : 'text-stone-600'}`}>
                                {step.detail}
                              </p>
                              <p className="text-stone-600 text-xs">{step.sub}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Schema markup notice */}
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl text-sm text-blue-400">
                    <strong>SEO Schema Markup activo:</strong> Este producto incluye JSON-LD con valoraciones,
                    precio, disponibilidad y país de origen para máxima visibilidad en Google.
                  </div>
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
