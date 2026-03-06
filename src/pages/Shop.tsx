import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, Star, Check, RefreshCw, Eye, AlertCircle } from 'lucide-react';
import {
  products, flavorNotes,
  type FlavorNote, type ProductType, type GrindType,
  getEffectivePrice,
} from '../data/products';
import { useCartStore } from '../store/cartStore';

/* ─── Skeleton card ──────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="bg-stone-900 rounded-2xl overflow-hidden border border-stone-800 flex flex-col animate-pulse">
      {/* image placeholder */}
      <div className="h-52 bg-stone-800" />
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="h-3 w-20 bg-stone-800 rounded-full" />
        <div className="h-5 w-3/4 bg-stone-800 rounded-full" />
        <div className="h-3 w-full bg-stone-800 rounded-full" />
        <div className="h-3 w-2/3 bg-stone-800 rounded-full" />
        <div className="flex gap-2 mt-2">
          <div className="h-6 w-16 bg-stone-800 rounded-full" />
          <div className="h-6 w-16 bg-stone-800 rounded-full" />
        </div>
        <div className="mt-auto pt-3 flex justify-between items-center">
          <div className="h-8 w-20 bg-stone-800 rounded-lg" />
          <div className="h-5 w-12 bg-stone-800 rounded-full" />
        </div>
        <div className="h-11 w-full bg-stone-800 rounded-xl mt-1" />
      </div>
    </div>
  );
}

export default function Shop() {
  const navigate = useNavigate();
  const addItem = useCartStore(s => s.addItem);

  /* Simulate a brief "loading" phase to show skeletons */
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  const [selectedNotes, setSelectedNotes] = useState<FlavorNote[]>([]);
  const [selectedType, setSelectedType] = useState<ProductType | 'Todos'>('Todos');
  const [sortBy, setSortBy] = useState<'precio-asc' | 'precio-desc' | 'rating' | 'nombre'>('rating');
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [stockErrKey, setStockErrKey] = useState<string | null>(null);
  const [selectedGrinds, setSelectedGrinds] = useState<Record<string, GrindType>>({});

  const toggleNote = (note: FlavorNote) =>
    setSelectedNotes(prev =>
      prev.includes(note) ? prev.filter(n => n !== note) : [...prev, note],
    );

  const handleAdd = (productId: string) => {
    const product = products.find(p => p.id === productId)!;
    const grind =
      product.tipo === 'Grano'
        ? (selectedGrinds[productId] ?? product.moliendas?.[0] ?? 'Grano Entero')
        : undefined;

    const result = addItem(product, grind);
    const key = `${productId}-${grind ?? 'none'}`;

    if (result.success) {
      setAddedKey(key);
      setTimeout(() => setAddedKey(null), 1500);
    } else {
      setStockErrKey(key);
      setTimeout(() => setStockErrKey(null), 2500);
    }
  };

  const filtered = products
    .filter(p => selectedType === 'Todos' || p.tipo === selectedType)
    .filter(p =>
      selectedNotes.length === 0 || selectedNotes.every(n => p.notas_cata.includes(n)),
    )
    .sort((a, b) => {
      if (sortBy === 'precio-asc') return a.precio - b.precio;
      if (sortBy === 'precio-desc') return b.precio - a.precio;
      if (sortBy === 'rating') return b.rating - a.rating;
      return a.nombre.localeCompare(b.nombre);
    });

  return (
    <>
      <Helmet>
        <title>Tienda de Café de Especialidad — Bean & Brew</title>
        <meta
          name="description"
          content="Compra café de especialidad con trazabilidad total. Filtra por notas de cata: frutal, chocolate, cítrico. Cafés de Etiopía, Colombia, Kenya y Guatemala. Suscripción con descuento."
        />
        <meta name="keywords" content="café especialidad online, comprar café origen, café etiopía yirgacheffe, café colombia huila, granos frescos tostado, suscripción café" />
        <meta property="og:title" content="Tienda de Café de Especialidad — Bean & Brew" />
        <meta property="og:description" content="Descubre cafés únicos con trazabilidad total. Tostado bajo pedido, envío gratis." />
        <link rel="canonical" href="https://beanandbrew.com/shop" />
      </Helmet>

      <div className="min-h-screen bg-stone-950 pt-20">
        {/* Header */}
        <div className="bg-stone-900 border-b border-stone-800 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-black text-white mb-2">
              La <span className="text-amber-500">Tienda</span>
            </h1>
            <p className="text-stone-400">Café de especialidad tostado bajo pedido + accesorios seleccionados</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="w-full lg:w-64 flex-shrink-0">
              <div className="bg-stone-900 rounded-2xl p-6 border border-stone-800 sticky top-24">
                <div className="flex items-center gap-2 mb-5">
                  <SlidersHorizontal size={16} className="text-amber-500" />
                  <h3 className="text-white font-bold text-lg">Filtros</h3>
                </div>

                {/* Product Type */}
                <div className="mb-6">
                  <p className="text-stone-400 text-xs font-semibold mb-3 uppercase tracking-wider">Tipo</p>
                  <div className="flex flex-col gap-2">
                    {(['Todos', 'Grano', 'Accesorio'] as const).map(type => (
                      <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`text-left px-4 py-2 rounded-lg text-sm transition-all ${
                          selectedType === type
                            ? 'bg-amber-500 text-stone-950 font-semibold'
                            : 'text-stone-400 hover:text-white hover:bg-stone-800'
                        }`}
                      >
                        {type === 'Todos' ? 'Todos los productos' : type === 'Grano' ? '☕ Cafés de especialidad' : '🔧 Accesorios'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Flavor Notes */}
                <div>
                  <p className="text-stone-400 text-xs font-semibold mb-3 uppercase tracking-wider">Notas de Cata</p>
                  <div className="flex flex-col gap-2">
                    {flavorNotes.map(note => (
                      <button
                        key={note.value}
                        onClick={() => toggleNote(note.value)}
                        className={`flex items-center gap-2 text-left px-3 py-2 rounded-lg text-sm transition-all border ${
                          selectedNotes.includes(note.value)
                            ? 'border-amber-500 bg-amber-500/10 text-amber-400'
                            : 'border-transparent text-stone-400 hover:text-white hover:bg-stone-800'
                        }`}
                      >
                        <span>{note.emoji}</span>
                        <span>{note.label}</span>
                        {selectedNotes.includes(note.value) && (
                          <Check size={12} className="ml-auto text-amber-500" />
                        )}
                      </button>
                    ))}
                  </div>
                  {selectedNotes.length > 0 && (
                    <button
                      onClick={() => setSelectedNotes([])}
                      className="mt-3 flex items-center gap-1 text-xs text-stone-500 hover:text-amber-400 transition-colors"
                    >
                      <RefreshCw size={11} /> Limpiar filtros
                    </button>
                  )}
                </div>
              </div>
            </aside>

            {/* Products Grid */}
            <main className="flex-1">
              <div className="flex items-center justify-between mb-6">
                <p className="text-stone-400 text-sm">
                  {loading ? (
                    <span className="inline-block h-4 w-36 bg-stone-800 rounded-full animate-pulse" />
                  ) : (
                    <><span className="text-white font-semibold">{filtered.length}</span> productos encontrados</>
                  )}
                </p>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as typeof sortBy)}
                  className="bg-stone-800 text-stone-300 border border-stone-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500"
                >
                  <option value="rating">Más valorados</option>
                  <option value="precio-asc">Precio: menor a mayor</option>
                  <option value="precio-desc">Precio: mayor a menor</option>
                  <option value="nombre">Nombre A-Z</option>
                </select>
              </div>

              {/* ── Skeleton state ── */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <SkeletonCard />
                    </motion.div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-20 text-stone-500">
                  <div className="text-5xl mb-4">☕</div>
                  <p className="text-lg mb-2">Sin resultados</p>
                  <p className="text-sm">Prueba con otros filtros</p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filtered.map(product => {
                      const { price, discounted } = getEffectivePrice(product);
                      const currentGrind = selectedGrinds[product.id] ?? product.moliendas?.[0];
                      const cardKey = `${product.id}-${currentGrind ?? 'none'}`;
                      const isAdded = addedKey === cardKey;
                      const hasStockErr = stockErrKey === cardKey;
                      const outOfStock = product.stockUnit === 'gr'
                        ? product.stock < 250
                        : product.stock === 0;

                      return (
                        <motion.div
                          key={product.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="bg-stone-900 rounded-2xl overflow-hidden border border-stone-800 hover:border-amber-500/40 hover:shadow-xl hover:shadow-amber-500/10 transition-colors group flex flex-col"
                        >
                          {/* Image */}
                          <Link to={`/product/${product.id}`} className="relative h-52 overflow-hidden flex-shrink-0 block">
                            <img
                              src={product.imagen}
                              alt={product.nombre}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 to-transparent" />
                            {product.badge && (
                              <span className="absolute top-3 left-3 px-3 py-1 bg-amber-500 text-stone-950 text-xs font-bold rounded-full">
                                {product.badge}
                              </span>
                            )}
                            {discounted && (
                              <span className="absolute top-3 right-3 px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded-full">
                                −20%
                              </span>
                            )}
                            {outOfStock && (
                              <div className="absolute inset-0 bg-stone-950/70 flex items-center justify-center">
                                <span className="px-4 py-2 bg-stone-800 border border-stone-700 text-stone-300 text-sm font-bold rounded-full">
                                  Sin stock
                                </span>
                              </div>
                            )}
                            {!outOfStock && (
                              <div className="absolute inset-0 bg-stone-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white px-4 py-2 rounded-full text-sm font-semibold">
                                  <Eye size={14} /> Ver detalle
                                </span>
                              </div>
                            )}
                            <div className="absolute bottom-3 left-3 flex items-center gap-1 text-amber-400 text-sm">
                              <Star size={13} fill="currentColor" />
                              <span className="font-semibold">{product.rating}</span>
                              <span className="text-stone-400 text-xs">({product.reviews})</span>
                            </div>
                          </Link>

                          {/* Body */}
                          <div className="p-5 flex flex-col flex-1">
                            <p className="text-amber-500 text-xs font-semibold uppercase tracking-wider mb-1">
                              {product.origen}
                            </p>
                            <Link
                              to={`/product/${product.id}`}
                              className="text-white font-bold text-lg leading-tight mb-1 hover:text-amber-400 transition-colors"
                            >
                              {product.nombre}
                            </Link>

                            {product.tipo === 'Grano' && (
                              <p className="text-stone-500 text-xs mb-3">
                                📍 {product.finca} · ⛰️ {product.altura} · 🌿 {product.proceso}
                              </p>
                            )}

                            <p className="text-stone-400 text-sm leading-relaxed mb-4 line-clamp-2">
                              {product.descripcion}
                            </p>

                            {/* Flavor Tags */}
                            {product.notas_cata.length > 0 && (
                              <div className="flex gap-1 flex-wrap mb-4">
                                {product.notas_cata.map(nota => {
                                  const noteData = flavorNotes.find(n => n.value === nota);
                                  return (
                                    <span
                                      key={nota}
                                      className={`px-2 py-0.5 rounded-full text-xs font-medium border ${noteData?.color ?? 'bg-stone-700 text-stone-300 border-stone-600'}`}
                                    >
                                      {noteData?.emoji} {nota}
                                    </span>
                                  );
                                })}
                              </div>
                            )}

                            {/* Grind selector */}
                            {product.tipo === 'Grano' && product.moliendas && product.moliendas.length > 1 && (
                              <div className="mb-4">
                                <p className="text-stone-500 text-xs mb-2 font-medium">Tipo de molienda:</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {product.moliendas.map(grind => (
                                    <button
                                      key={grind}
                                      onClick={() =>
                                        setSelectedGrinds(prev => ({ ...prev, [product.id]: grind }))
                                      }
                                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                                        currentGrind === grind
                                          ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                                          : 'bg-stone-800 border-stone-700 text-stone-400 hover:border-stone-500 hover:text-white'
                                      }`}
                                    >
                                      {grind}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Price + Stock */}
                            <div className="flex items-end justify-between mb-4 mt-auto">
                              <div>
                                <div className="flex items-baseline gap-2">
                                  <p className="text-amber-400 font-black text-2xl">€{price.toFixed(2)}</p>
                                  {discounted && (
                                    <p className="text-stone-500 text-sm line-through">€{product.precio.toFixed(2)}</p>
                                  )}
                                </div>
                                {product.precio_suscripcion && !discounted && (
                                  <p className="text-green-400 text-xs font-medium">
                                    €{product.precio_suscripcion.toFixed(2)} con suscripción
                                  </p>
                                )}
                              </div>
                              <div className="text-right text-xs text-stone-500">
                                {product.stockUnit === 'gr'
                                  ? `${(product.stock / 1000).toFixed(1)} kg`
                                  : `${product.stock} u`}
                                {' '}en stock
                              </div>
                            </div>

                            {/* Stock error message */}
                            <AnimatePresence>
                              {hasStockErr && (
                                <motion.div
                                  initial={{ opacity: 0, y: -6, height: 0 }}
                                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                                  exit={{ opacity: 0, y: -6, height: 0 }}
                                  className="mb-3 flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2"
                                >
                                  <AlertCircle size={13} />
                                  Stock máximo alcanzado para esta selección
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* CTA Buttons */}
                            <button
                              onClick={() => handleAdd(product.id)}
                              disabled={outOfStock}
                              className={`w-full py-3 font-semibold text-sm rounded-xl transition-all ${
                                outOfStock
                                  ? 'bg-stone-800 text-stone-600 cursor-not-allowed'
                                  : isAdded
                                  ? 'bg-green-500 text-white'
                                  : hasStockErr
                                  ? 'bg-red-500/20 border border-red-500/50 text-red-400'
                                  : 'bg-amber-500 hover:bg-amber-400 text-stone-950 hover:scale-[1.02] active:scale-100'
                              }`}
                            >
                              {outOfStock ? (
                                'Sin stock'
                              ) : isAdded ? (
                                <span className="flex items-center justify-center gap-2">
                                  <Check size={16} /> Añadido al carrito
                                </span>
                              ) : hasStockErr ? (
                                <span className="flex items-center justify-center gap-2">
                                  <AlertCircle size={16} /> Límite de stock
                                </span>
                              ) : (
                                'Añadir al carrito'
                              )}
                            </button>

                            <div className="flex gap-2 mt-2">
                              <Link
                                to={`/product/${product.id}`}
                                className="flex-1 py-2.5 border border-stone-700 hover:border-amber-500/50 text-stone-400 hover:text-amber-400 font-medium text-sm rounded-xl transition-all text-center"
                              >
                                Ver detalle
                              </Link>
                              {product.precio_suscripcion && (
                                <button
                                  onClick={() => navigate('/subscription')}
                                  className="flex-1 py-2.5 border border-amber-500/40 hover:border-amber-500 text-amber-500 hover:text-amber-400 font-medium text-sm rounded-xl transition-all"
                                >
                                  Suscribirse
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </AnimatePresence>
              )}
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
