import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  Star, ArrowLeft, Check, ShoppingBag, RefreshCw,
  MapPin, Mountain, Thermometer, Calendar, Package,
  ChevronDown, ChevronUp, Leaf, Droplets, Award
} from 'lucide-react';
import { products, flavorNotes, getEffectivePrice, daysSinceRoast, type GrindType } from '../data/products';
import { useCartStore } from '../store/cartStore';

const flavorBars: Record<string, { acidez: number; dulzura: number; cuerpo: number; aroma: number }> = {
  p1: { acidez: 85, dulzura: 70, cuerpo: 55, aroma: 90 },
  p2: { acidez: 60, dulzura: 80, cuerpo: 75, aroma: 72 },
  p3: { acidez: 65, dulzura: 88, cuerpo: 70, aroma: 78 },
  p4: { acidez: 90, dulzura: 65, cuerpo: 60, aroma: 88 },
  p5: { acidez: 0,  dulzura: 0,  cuerpo: 0,  aroma: 0  },
  p6: { acidez: 0,  dulzura: 0,  cuerpo: 0,  aroma: 0  },
};

const brewMethods: Record<string, string[]> = {
  p1: ['V60 / Pour-over', 'Prensa Francesa', 'Aeropress', 'Cold Brew'],
  p2: ['Espresso', 'Moka / Italiana', 'Cafetera automática'],
  p3: ['Espresso', 'V60', 'Moka', 'Prensa Francesa'],
  p4: ['V60 / Pour-over', 'Chemex', 'Aeropress'],
  p5: [],
  p6: [],
};

const relatedIds: Record<string, string[]> = {
  p1: ['p4', 'p3'],
  p2: ['p3', 'p1'],
  p3: ['p2', 'p1'],
  p4: ['p1', 'p3'],
  p5: ['p6', 'p1'],
  p6: ['p5', 'p2'],
};

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addItem = useCartStore(s => s.addItem);

  const product = products.find(p => p.id === id);

  const [selectedGrind, setSelectedGrind] = useState<GrindType | undefined>(
    product?.moliendas?.[0]
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [stockError, setStockError] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'descripcion' | 'trazabilidad' | 'extraccion'>('descripcion');

  if (!product) {
    return (
      <div className="min-h-screen bg-stone-950 pt-20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">☕</div>
          <h2 className="text-2xl font-bold text-white mb-3">Producto no encontrado</h2>
          <Link to="/shop" className="text-amber-400 hover:text-amber-300 underline">
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const { price, discounted } = getEffectivePrice(product);
  const days = product.tipo === 'Grano' ? daysSinceRoast(product.fechaTostado) : null;
  const bars = flavorBars[product.id] ?? { acidez: 0, dulzura: 0, cuerpo: 0, aroma: 0 };
  const related = (relatedIds[product.id] ?? []).map(rid => products.find(p => p.id === rid)).filter(Boolean);

  const handleAdd = () => {
    const result = addItem(
      product,
      product.tipo === 'Grano' ? (selectedGrind ?? 'Grano Entero') : undefined,
      qty,
    );
    if (!result.success) {
      setStockError(true);
      setTimeout(() => setStockError(false), 3000);
      return;
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const faqs = product.tipo === 'Grano' ? [
    {
      q: '¿Cuándo se tuesta este café?',
      a: 'Todos nuestros cafés se tuestan bajo pedido cada lunes. Si realizas tu pedido entre martes y viernes, recibirás granos del lote del próximo lunes. El envío sale el martes y llega en 24-48h en su punto óptimo de consumo (3-7 días post-tostado).'
    },
    {
      q: '¿Puedo elegir la molienda?',
      a: `Sí. Para ${product.nombre} ofrecemos las siguientes moliendas: ${product.moliendas?.join(', ') ?? 'Grano Entero'}. Selecciónala antes de añadir al carrito. Si eres suscriptor, puedes cambiarla en cualquier momento desde tu panel de usuario.`
    },
    {
      q: '¿Cómo conservar el café una vez abierto?',
      a: 'Guárdalo en un recipiente hermético, alejado de la luz directa y fuentes de calor. Nunca en el frigorífico ni el congelador: la humedad arruina las notas de cata. Consume preferiblemente en los 15 días siguientes a la apertura de la bolsa.'
    },
    {
      q: '¿Qué significa "proceso" en la etiqueta?',
      a: 'El proceso indica cómo se trató la cereza del café tras la cosecha. "Lavado" aporta acidez limpia y claridad. "Natural" da más dulzura y cuerpo, con notas frutales. "Honey" es el punto intermedio: dulce pero con buena claridad en las notas de cata.'
    },
  ] : [
    {
      q: '¿Cuánto tarda en llegar?',
      a: 'Los accesorios se envían en 24-48h laborables desde nuestro almacén. El envío siempre es gratuito.'
    },
    {
      q: '¿Tiene garantía?',
      a: 'Sí. Todos nuestros accesorios incluyen garantía de 2 años por defecto de fabricación. Para devoluciones, tienes 30 días desde la recepción sin ningún coste adicional.'
    },
  ];

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.nombre,
    description: product.descripcion,
    image: product.imagen,
    sku: product.id,
    offers: {
      '@type': 'Offer',
      price: price.toFixed(2),
      priceCurrency: 'EUR',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviews,
    },
  };

  return (
    <>
      <Helmet>
        <title>{product.nombre} — Bean & Brew | Café de Especialidad</title>
        <meta
          name="description"
          content={`${product.nombre} de ${product.origen}. ${product.descripcion.slice(0, 150)}... Compra online con trazabilidad total y envío gratis.`}
        />
        <meta property="og:title" content={`${product.nombre} — Bean & Brew`} />
        <meta property="og:description" content={product.descripcion} />
        <meta property="og:image" content={product.imagen} />
        <meta property="og:type" content="product" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <div className="min-h-screen bg-stone-950 pt-20">
        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <Link to="/" className="hover:text-amber-400 transition-colors">Inicio</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-amber-400 transition-colors">Tienda</Link>
            <span>/</span>
            <span className="text-stone-300 truncate">{product.nombre}</span>
          </div>
        </div>

        {/* Main Product Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

            {/* LEFT: Image */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="sticky top-24"
            >
              <div className="relative rounded-2xl overflow-hidden bg-stone-900 aspect-square">
                <img
                  src={product.imagen}
                  alt={product.nombre}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 to-transparent" />
                {product.badge && (
                  <span className="absolute top-4 left-4 px-4 py-1.5 bg-amber-500 text-stone-950 text-sm font-bold rounded-full shadow-lg">
                    {product.badge}
                  </span>
                )}
                {discounted && (
                  <span className="absolute top-4 right-4 px-3 py-1.5 bg-orange-500 text-white text-sm font-bold rounded-full">
                    −20% Tostado antiguo
                  </span>
                )}
                {days !== null && days <= 7 && (
                  <div className="absolute bottom-4 left-4 right-4 bg-stone-950/80 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center gap-3 border border-green-500/30">
                    <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse flex-shrink-0" />
                    <span className="text-green-400 text-sm font-semibold">
                      Tostado hace {days} día{days !== 1 ? 's' : ''} · En su punto óptimo
                    </span>
                  </div>
                )}
              </div>

              {/* Flavor profile bars — only for coffee */}
              {product.tipo === 'Grano' && (
                <div className="mt-6 bg-stone-900 rounded-2xl border border-stone-800 p-5">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <Award size={16} className="text-amber-500" />
                    Perfil de Sabor
                  </h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Acidez', value: bars.acidez, color: 'bg-lime-500' },
                      { label: 'Dulzura', value: bars.dulzura, color: 'bg-amber-500' },
                      { label: 'Cuerpo', value: bars.cuerpo, color: 'bg-orange-500' },
                      { label: 'Aroma', value: bars.aroma, color: 'bg-purple-500' },
                    ].map(bar => (
                      <div key={bar.label}>
                        <div className="flex justify-between text-xs text-stone-400 mb-1.5">
                          <span>{bar.label}</span>
                          <span className="font-semibold text-stone-300">{bar.value}/100</span>
                        </div>
                        <div className="h-2 bg-stone-800 rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${bar.color}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${bar.value}%` }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* RIGHT: Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* Back button */}
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-stone-500 hover:text-amber-400 text-sm mb-5 transition-colors group"
              >
                <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
                Volver a la tienda
              </button>

              {/* Origin & Rating */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-amber-500 text-sm font-bold uppercase tracking-wider">
                  {product.tipo === 'Grano' ? `☕ ${product.origen}` : `🔧 ${product.origen}`}
                </span>
                <div className="flex items-center gap-1.5">
                  <Star size={15} className="text-amber-400 fill-amber-400" />
                  <span className="text-white font-bold">{product.rating}</span>
                  <span className="text-stone-500 text-sm">({product.reviews} reseñas)</span>
                </div>
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-white leading-tight mb-4">
                {product.nombre}
              </h1>

              {/* Quick metadata — coffee only */}
              {product.tipo === 'Grano' && (
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { icon: <MapPin size={14} />, label: 'Finca', value: product.finca },
                    { icon: <Mountain size={14} />, label: 'Altura', value: product.altura },
                    { icon: <Leaf size={14} />, label: 'Proceso', value: product.proceso },
                    { icon: <Calendar size={14} />, label: 'Tostado', value: product.fechaTostado },
                  ].map(item => (
                    <div key={item.label} className="bg-stone-900 rounded-xl p-3 border border-stone-800 flex items-start gap-2.5">
                      <span className="text-amber-500 mt-0.5 flex-shrink-0">{item.icon}</span>
                      <div>
                        <div className="text-stone-500 text-xs">{item.label}</div>
                        <div className="text-white text-xs font-semibold leading-tight">{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Flavor tags */}
              {product.notas_cata.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {product.notas_cata.map(nota => {
                    const noteData = flavorNotes.find(n => n.value === nota);
                    return (
                      <span
                        key={nota}
                        className={`px-3 py-1 rounded-full text-sm font-medium border ${noteData?.color ?? 'bg-stone-700 text-stone-300 border-stone-600'}`}
                      >
                        {noteData?.emoji} {nota}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-5xl font-black text-amber-400">€{price.toFixed(2)}</span>
                {discounted && (
                  <span className="text-stone-500 text-xl line-through">€{product.precio.toFixed(2)}</span>
                )}
                {product.precio_suscripcion && !discounted && (
                  <div className="flex flex-col">
                    <span className="text-green-400 text-sm font-semibold">
                      €{product.precio_suscripcion.toFixed(2)} con suscripción
                    </span>
                    <span className="text-stone-500 text-xs">
                      Ahorra €{(product.precio - product.precio_suscripcion).toFixed(2)} por entrega
                    </span>
                  </div>
                )}
              </div>

              {/* Stock indicator */}
              <div className="flex items-center gap-2 mb-6">
                <Package size={14} className={product.stock > 0 ? 'text-green-400' : 'text-red-400'} />
                <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {product.stockUnit === 'gr'
                    ? `${(product.stock / 1000).toFixed(1)} kg disponibles`
                    : `${product.stock} unidades en stock`}
                </span>
                {product.stockUnit === 'gr' && product.stock < 3000 && (
                  <span className="text-xs px-2 py-0.5 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-full">
                    ⚠ Pocas existencias
                  </span>
                )}
              </div>

              {/* Grind Selector */}
              {product.tipo === 'Grano' && product.moliendas && product.moliendas.length > 0 && (
                <div className="mb-6">
                  <p className="text-stone-300 text-sm font-semibold mb-3 flex items-center gap-2">
                    <Thermometer size={14} className="text-amber-500" />
                    Tipo de molienda
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {product.moliendas.map(grind => (
                      <button
                        key={grind}
                        onClick={() => setSelectedGrind(grind)}
                        className={`py-2.5 px-3 rounded-xl text-sm font-semibold transition-all border ${
                          selectedGrind === grind
                            ? 'bg-amber-500/20 border-amber-500 text-amber-400 ring-1 ring-amber-500/40'
                            : 'bg-stone-900 border-stone-700 text-stone-400 hover:border-stone-500 hover:text-white'
                        }`}
                      >
                        {grind}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity + Add to Cart */}
              <div className="flex gap-3 mb-4">
                <div className="flex items-center bg-stone-900 border border-stone-700 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    className="px-4 py-3.5 text-stone-400 hover:text-white hover:bg-stone-800 transition-colors text-lg font-bold"
                  >
                    −
                  </button>
                  <span className="px-5 py-3.5 text-white font-bold text-lg min-w-[3rem] text-center">
                    {qty}
                  </span>
                  <button
                    onClick={() => setQty(q => q + 1)}
                    className="px-4 py-3.5 text-stone-400 hover:text-white hover:bg-stone-800 transition-colors text-lg font-bold"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={handleAdd}
                  className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-base transition-all ${
                    added
                      ? 'bg-green-500 text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-stone-950 hover:scale-[1.02] active:scale-100 shadow-lg shadow-amber-500/25'
                  }`}
                >
                  {added ? (
                    <>
                      <Check size={18} />
                      ¡Añadido al carrito!
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={18} />
                      Añadir al carrito
                    </>
                  )}
                </button>
              </div>

              {/* Subscription CTA */}
              {product.precio_suscripcion && (
                <Link
                  to="/subscription"
                  className="flex items-center justify-center gap-2 w-full py-3.5 border-2 border-amber-500/40 hover:border-amber-500 text-amber-500 hover:text-amber-400 font-semibold rounded-xl transition-all mb-6 group"
                >
                  <RefreshCw size={16} className="group-hover:rotate-180 transition-transform duration-300" />
                  Suscribirme y ahorrar €{(product.precio - product.precio_suscripcion).toFixed(2)} por entrega
                </Link>
              )}

              {/* Stock error toast */}
              {stockError && (
                <div className="mb-4 flex items-center gap-2 px-4 py-3 bg-red-500/20 border border-red-500/40 rounded-xl text-red-400 text-sm">
                  <span className="text-base">⚠️</span>
                  Stock insuficiente para la cantidad seleccionada. Reduce la cantidad.
                </div>
              )}

              {/* Trust signals */}
              <div className="grid grid-cols-3 gap-3 py-4 border-t border-stone-800">
                {[
                  { icon: '🚚', label: 'Envío gratuito' },
                  { icon: '🔒', label: 'Pago seguro' },
                  { icon: '↩️', label: '30 días devolución' },
                ].map(item => (
                  <div key={item.label} className="text-center">
                    <div className="text-xl mb-1">{item.icon}</div>
                    <div className="text-stone-500 text-xs">{item.label}</div>
                  </div>
                ))}
              </div>

              {/* Brew Methods */}
              {(brewMethods[product.id] ?? []).length > 0 && (
                <div className="mt-4 p-4 bg-stone-900/60 border border-stone-800 rounded-xl">
                  <p className="text-stone-400 text-xs font-semibold mb-2 flex items-center gap-1.5">
                    <Droplets size={12} className="text-amber-500" />
                    Métodos de extracción recomendados
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(brewMethods[product.id] ?? []).map(method => (
                      <span
                        key={method}
                        className="px-2.5 py-1 bg-stone-800 border border-stone-700 text-stone-300 text-xs rounded-lg"
                      >
                        {method}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* ── Tabs: Descripción / Trazabilidad / Extracción ── */}
          <div className="mt-16">
            <div className="flex border-b border-stone-800 mb-8 overflow-x-auto">
              {([
                { id: 'descripcion', label: 'Descripción' },
                { id: 'trazabilidad', label: 'Trazabilidad' },
                { id: 'extraccion', label: 'Consejos de Extracción' },
              ] as const).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-3.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
                    activeTab === tab.id
                      ? 'border-amber-500 text-amber-400'
                      : 'border-transparent text-stone-500 hover:text-stone-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'descripcion' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl"
              >
                <p className="text-stone-300 text-lg leading-relaxed mb-6">{product.descripcion}</p>
                {product.tipo === 'Grano' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { label: 'País de origen', value: product.origen, icon: '🌍' },
                      { label: 'Finca', value: product.finca, icon: '🏡' },
                      { label: 'Altitud de cultivo', value: product.altura, icon: '⛰️' },
                      { label: 'Proceso de beneficiado', value: product.proceso, icon: '🌿' },
                      { label: 'Fecha de tostado', value: product.fechaTostado, icon: '🔥' },
                      { label: 'Días desde tostado', value: days !== null ? `${days} días` : '—', icon: '📅' },
                    ].map(item => (
                      <div key={item.label} className="bg-stone-900 border border-stone-800 rounded-xl p-4">
                        <div className="text-xl mb-1">{item.icon}</div>
                        <div className="text-stone-500 text-xs mb-0.5">{item.label}</div>
                        <div className="text-white font-semibold text-sm">{item.value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'trazabilidad' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl"
              >
                {product.tipo !== 'Grano' ? (
                  <p className="text-stone-400 text-lg">La trazabilidad completa está disponible para cafés de especialidad.</p>
                ) : (
                  <>
                    <p className="text-stone-400 mb-8 text-lg">
                      Seguimiento completo del viaje de tu café desde la planta hasta tu taza.
                    </p>
                    <div className="relative">
                      <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-stone-800" />
                      {[
                        { icon: '🌱', label: 'Cultivo', desc: `Finca ${product.finca}, ${product.origen}. Altitud: ${product.altura}.`, status: 'done' },
                        { icon: '🍒', label: 'Cosecha', desc: 'Selección manual de cerezas en su punto óptimo de madurez.', status: 'done' },
                        { icon: '🌿', label: 'Procesado', desc: `Proceso ${product.proceso}. Separación, fermentación y secado controlado.`, status: 'done' },
                        { icon: '✈️', label: 'Importación', desc: 'Transporte en contenedores climatizados. Verificación de calidad en destino.', status: 'done' },
                        { icon: '🧪', label: 'Cata de calidad', desc: 'Evaluación por Q-Grader certificado. Puntuación SCA y perfilado de sabor.', status: 'done' },
                        { icon: '🔥', label: 'Tostado artesanal', desc: `Tostado en Madrid el ${product.fechaTostado}. Perfil de tueste personalizado.`, status: 'done' },
                        { icon: '📦', label: 'Empaquetado', desc: 'Sellado al vacío con válvula desgasificadora. Nitrógenado para máxima frescura.', status: 'done' },
                        { icon: '🚚', label: 'Envío a tu puerta', desc: 'Mensajería 24h refrigerada. Trazabilidad de entrega en tiempo real.', status: 'pending' },
                      ].map((step, i) => (
                        <div key={i} className="relative flex items-start gap-5 mb-6 pl-12">
                          <div className={`absolute left-0 w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 ${
                            step.status === 'done'
                              ? 'bg-amber-500/20 border-amber-500'
                              : 'bg-stone-900 border-stone-700'
                          }`}>
                            {step.icon}
                          </div>
                          <div className="flex-1 pt-1.5 pb-4 border-b border-stone-800/50 last:border-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-white font-bold">{step.label}</h4>
                              {step.status === 'done' && (
                                <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 border border-green-500/30 rounded-full">
                                  ✓ Completado
                                </span>
                              )}
                            </div>
                            <p className="text-stone-400 text-sm leading-relaxed">{step.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {activeTab === 'extraccion' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl"
              >
                {product.tipo !== 'Grano' ? (
                  <p className="text-stone-400 text-lg">Los consejos de extracción están disponibles para cafés de especialidad.</p>
                ) : (
                  <div className="space-y-4">
                    <p className="text-stone-300 text-lg leading-relaxed mb-6">
                      Para obtener lo mejor de este café, te recomendamos los siguientes parámetros según el método de extracción.
                    </p>
                    {(brewMethods[product.id] ?? []).map((method, i) => {
                      const params: Record<string, { ratio: string; temp: string; tiempo: string; molienda: string }> = {
                        'V60 / Pour-over': { ratio: '60g/L', temp: '93-96°C', tiempo: '2:30-3:30 min', molienda: 'Media-gruesa' },
                        'Prensa Francesa': { ratio: '65g/L', temp: '94°C', tiempo: '4 min', molienda: 'Gruesa' },
                        'Aeropress': { ratio: '75g/L', temp: '85-93°C', tiempo: '1:30-2:30 min', molienda: 'Media-fina' },
                        'Cold Brew': { ratio: '80g/L', temp: 'Agua fría', tiempo: '12-18 horas', molienda: 'Extra gruesa' },
                        'Espresso': { ratio: '1:2 (café:agua)', temp: '90-94°C', tiempo: '25-30 seg', molienda: 'Muy fina' },
                        'Moka / Italiana': { ratio: 'Llenar filtro', temp: '90°C (agua previa)', tiempo: '4-5 min', molienda: 'Fina-media' },
                        'Cafetera automática': { ratio: '60g/L', temp: '90-95°C', tiempo: 'Automático', molienda: 'Media' },
                        'Chemex': { ratio: '60g/L', temp: '94-96°C', tiempo: '4-5 min', molienda: 'Gruesa' },
                      };
                      const p = params[method];
                      if (!p) return null;
                      return (
                        <div key={i} className="bg-stone-900 border border-stone-800 rounded-2xl p-5">
                          <h4 className="text-white font-bold text-lg mb-4">{method}</h4>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                              { label: 'Ratio', value: p.ratio },
                              { label: 'Temperatura', value: p.temp },
                              { label: 'Tiempo', value: p.tiempo },
                              { label: 'Molienda', value: p.molienda },
                            ].map(param => (
                              <div key={param.label} className="bg-stone-800 rounded-xl p-3 text-center">
                                <div className="text-stone-500 text-xs mb-1">{param.label}</div>
                                <div className="text-amber-400 font-bold text-sm">{param.value}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </div>

          {/* ── FAQ ── */}
          <div className="mt-16 max-w-3xl">
            <h2 className="text-2xl font-black text-white mb-6">Preguntas frecuentes</h2>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div
                  key={i}
                  className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between px-5 py-4 text-left gap-4"
                  >
                    <span className="text-white font-semibold text-sm">{faq.q}</span>
                    {openFaq === i
                      ? <ChevronUp size={16} className="text-amber-500 flex-shrink-0" />
                      : <ChevronDown size={16} className="text-stone-500 flex-shrink-0" />
                    }
                  </button>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-5 pb-5"
                    >
                      <p className="text-stone-400 text-sm leading-relaxed">{faq.a}</p>
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── Related Products ── */}
          {related.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-black text-white mb-6">También te puede interesar</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {related.map(rel => {
                  if (!rel) return null;
                  const { price: relPrice } = getEffectivePrice(rel);
                  return (
                    <Link
                      key={rel.id}
                      to={`/product/${rel.id}`}
                      className="bg-stone-900 rounded-2xl border border-stone-800 hover:border-amber-500/40 overflow-hidden group transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 flex gap-4 p-4"
                    >
                      <img
                        src={rel.imagen}
                        alt={rel.nombre}
                        className="w-20 h-20 object-cover rounded-xl flex-shrink-0 group-hover:scale-105 transition-transform"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-amber-500 text-xs font-semibold">{rel.origen}</p>
                        <h3 className="text-white font-bold leading-tight line-clamp-2">{rel.nombre}</h3>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Star size={12} className="text-amber-400 fill-amber-400" />
                          <span className="text-stone-400 text-xs">{rel.rating}</span>
                          <span className="text-amber-400 font-bold ml-auto">€{relPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
