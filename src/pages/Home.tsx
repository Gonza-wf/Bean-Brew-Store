import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { products, flavorNotes } from '../data/products';
import { useCartStore } from '../store/cartStore';

export default function Home() {
  const navigate = useNavigate();
  const addItem = useCartStore(s => s.addItem);

  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [heroVisible, setHeroVisible] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  const featuredProducts = products.filter(p => p.tipo === 'Grano').slice(0, 3);

  const handleAddToCart = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    addItem(product);
    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <>
    <Helmet>
      <title>Bean & Brew — Café de Especialidad con Trazabilidad Total</title>
      <meta name="description" content="Café de especialidad tostado bajo pedido. Trazabilidad total: finca, altura y proceso. Suscríbete y recibe granos frescos cada semana, quincena o mes. Envío gratis." />
      <meta name="keywords" content="café especialidad suscripción, café fresco tostado, café con trazabilidad, granos café origen, comprar café online españa" />
      <meta property="og:title" content="Bean & Brew — Café de Especialidad con Suscripción" />
      <meta property="og:description" content="De la finca a tu taza en 72h. Trazabilidad total, perfiles de sabor y suscripciones dinámicas." />
      <link rel="canonical" href="https://beanandbrew.com/" />
    </Helmet>
    <div className="min-h-screen bg-stone-950">
      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1600&q=80"
            alt="Coffee beans"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/80 to-transparent" />
        </div>

        <div
          className={`relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 transition-all duration-1000 ${
            heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/20 border border-amber-500/30 rounded-full text-amber-400 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
              Tostado esta semana · Envío el martes
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
              Café que
              <br />
              <span className="text-amber-500">cuenta una historia</span>
            </h1>
            <p className="text-xl text-stone-300 leading-relaxed mb-8 max-w-xl">
              De la finca a tu taza en menos de 72 horas. Suscríbete y recibe granos frescos
              tostados bajo pedido, con trazabilidad total y perfiles de sabor únicos.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/subscription')}
                className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-lg rounded-xl transition-all hover:scale-105 shadow-lg shadow-amber-500/25"
              >
                Iniciar mi Suscripción →
              </button>
              <button
                onClick={() => navigate('/shop')}
                className="px-8 py-4 border-2 border-stone-600 hover:border-amber-500 text-stone-300 hover:text-white font-semibold text-lg rounded-xl transition-all"
              >
                Ver la Tienda
              </button>
            </div>

            <div className="flex gap-8 mt-12 pt-8 border-t border-stone-800">
              {[
                { value: '12+', label: 'Orígenes' },
                { value: '72h', label: 'De finca a taza' },
                { value: '2.400+', label: 'Suscriptores' },
                { value: '4.9★', label: 'Valoración' },
              ].map(stat => (
                <div key={stat.label}>
                  <div className="text-2xl font-black text-amber-400">{stat.value}</div>
                  <div className="text-sm text-stone-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-stone-500 text-xs animate-bounce">
          <span>Explorar</span>
          <ChevronDown size={16} />
        </div>
      </section>

      {/* ── Flavor Filter ── */}
      <section className="py-20 bg-stone-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
              Filtra por <span className="text-amber-500">Perfil de Sabor</span>
            </h2>
            <p className="text-stone-400 text-lg">
              Selecciona las notas que más te gustan y encuentra tu café ideal
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {flavorNotes.map(note => (
              <button
                key={note.value}
                onClick={() => setActiveNote(activeNote === note.value ? null : note.value)}
                className={`flex items-center gap-2 px-5 py-3 rounded-full border-2 font-semibold text-sm transition-all ${
                  activeNote === note.value
                    ? 'bg-amber-500 border-amber-500 text-stone-950 scale-105'
                    : 'border-stone-700 text-stone-300 hover:border-amber-500/50 hover:text-white'
                }`}
              >
                <span>{note.emoji}</span>
                {note.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProducts
              .filter(p => !activeNote || p.notas_cata.includes(activeNote as any))
              .map(product => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-stone-800 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-amber-500/10 transition-all hover:-translate-y-1 group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={product.imagen}
                      alt={product.nombre}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {product.badge && (
                      <span className="absolute top-3 left-3 px-3 py-1 bg-amber-500 text-stone-950 text-xs font-bold rounded-full">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-amber-500 text-xs font-semibold uppercase tracking-wider">
                          {product.origen}
                        </p>
                        <h3 className="text-white font-bold text-lg leading-tight">{product.nombre}</h3>
                      </div>
                      <div className="text-right">
                        <p className="text-amber-400 font-black text-xl">€{product.precio}</p>
                        {product.precio_suscripcion && (
                          <p className="text-stone-500 text-xs">€{product.precio_suscripcion} con sub.</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap mb-4">
                      {product.notas_cata.map(nota => {
                        const noteData = flavorNotes.find(n => n.value === nota);
                        return (
                          <span
                            key={nota}
                            className={`px-2 py-0.5 rounded-full text-xs font-medium border ${noteData?.color ?? 'bg-stone-700 text-stone-300'}`}
                          >
                            {noteData?.emoji} {nota}
                          </span>
                        );
                      })}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAddToCart(product.id)}
                        className={`flex-1 py-2 font-semibold text-sm rounded-lg transition-all ${
                          addedId === product.id
                            ? 'bg-green-500 text-white'
                            : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                        }`}
                      >
                        {addedId === product.id ? (
                          <span className="flex items-center justify-center gap-1">
                            <Check size={14} /> Añadido
                          </span>
                        ) : (
                          'Añadir al carrito'
                        )}
                      </button>
                      <Link
                        to={`/product/${product.id}`}
                        className="px-3 py-2 border border-stone-600 hover:border-amber-500 text-stone-400 hover:text-white rounded-lg transition-colors text-sm"
                      >
                        Ver más
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
          </div>

          {featuredProducts.filter(p => !activeNote || p.notas_cata.includes(activeNote as any)).length === 0 && (
            <div className="text-center py-12 text-stone-500">
              <div className="text-4xl mb-3">☕</div>
              <p>No hay cafés con esa nota exacta. ¡Prueba una combinación diferente!</p>
            </div>
          )}

          <div className="text-center mt-8">
            <button
              onClick={() => navigate('/shop')}
              className="px-8 py-3 border-2 border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-stone-950 font-semibold rounded-xl transition-all"
            >
              Ver todos los productos →
            </button>
          </div>
        </div>
      </section>

      {/* ── How Subscription Works ── */}
      <section className="py-20 bg-stone-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
              Cómo funciona la <span className="text-amber-500">Suscripción</span>
            </h2>
            <p className="text-stone-400 text-lg">Fresco, flexible y en tu punto óptimo</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '01', icon: '🎯', title: 'Elige tu perfil', desc: 'Selecciona origen, tipo de molienda y frecuencia de entrega' },
              { step: '02', icon: '🌱', title: 'Finca lo prepara', desc: 'Notificamos a la finca para iniciar el proceso de tostado' },
              { step: '03', icon: '🔥', title: 'Tostado artesanal', desc: 'Tu café se tuesta el lunes en lotes pequeños para máxima frescura' },
              { step: '04', icon: '📦', title: 'Envío el martes', desc: 'Sale de nuestras instalaciones y llega en 24-48h en su punto óptimo' },
            ].map(item => (
              <div key={item.step} className="text-center group">
                <div className="relative mb-6 inline-block">
                  <div className="w-20 h-20 bg-stone-800 group-hover:bg-amber-500/20 border border-stone-700 group-hover:border-amber-500 rounded-2xl flex items-center justify-center text-3xl transition-all">
                    {item.icon}
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 bg-amber-500 text-stone-950 text-xs font-black rounded-full flex items-center justify-center">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-stone-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => navigate('/subscription')}
              className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-lg rounded-xl transition-all hover:scale-105 shadow-lg shadow-amber-500/25"
            >
              Comenzar mi suscripción gratis 30 días →
            </button>
          </div>
        </div>
      </section>

      {/* ── Traceability Banner ── */}
      <section className="py-16 bg-gradient-to-r from-amber-900/30 via-amber-800/20 to-amber-900/30 border-y border-amber-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="md:col-span-2">
              <h2 className="text-3xl font-black text-white mb-3">
                Conoce el origen de cada sorbo ☕
              </h2>
              <p className="text-stone-300 text-lg mb-6">
                Cada producto muestra la finca, la altura de cultivo, el proceso y la fecha exacta de tostado.
                Transparencia total de campo a taza.
              </p>
              <button
                onClick={() => navigate('/traceability')}
                className="px-6 py-3 border-2 border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-stone-950 font-semibold rounded-xl transition-all"
              >
                Ver trazabilidad completa
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: '🌍', label: 'País de origen', value: 'Etiopía, Colombia, Kenya...' },
                { icon: '⛰️', label: 'Altitud', value: '1.500 – 2.200 msnm' },
                { icon: '🔥', label: 'Tostado', value: 'Hace menos de 7 días' },
                { icon: '🌿', label: 'Proceso', value: 'Natural, Lavado, Honey' },
              ].map(item => (
                <div key={item.label} className="bg-stone-900/50 rounded-xl p-4 border border-stone-800">
                  <div className="text-2xl mb-1">{item.icon}</div>
                  <div className="text-stone-400 text-xs">{item.label}</div>
                  <div className="text-white text-sm font-semibold">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-stone-950 border-t border-stone-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-stone-950 font-black text-sm">
                  B
                </div>
                <span className="text-white font-bold text-lg">Bean & Brew</span>
              </div>
              <p className="text-stone-500 text-sm leading-relaxed">
                Café de especialidad con trazabilidad total. De la finca a tu taza.
              </p>
            </div>
            {[
              { title: 'Tienda', links: ['Todos los Cafés', 'Accesorios', 'Bundles', 'Novedades'] },
              { title: 'Empresa', links: ['Nuestra Historia', 'Sostenibilidad', 'Fincas Aliadas', 'Prensa'] },
              { title: 'Ayuda', links: ['Mi Suscripción', 'Envíos', 'Devoluciones', 'Contacto'] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="text-white font-semibold mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map(link => (
                    <li key={link}>
                      <a href="#" className="text-stone-500 hover:text-amber-400 text-sm transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-stone-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-stone-600 text-sm">© 2025 Bean & Brew. Todos los derechos reservados.</p>
            <div className="flex gap-4 text-stone-600 text-sm">
              <a href="#" className="hover:text-stone-400">Privacidad</a>
              <a href="#" className="hover:text-stone-400">Términos</a>
              <a href="#" className="hover:text-stone-400">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}
