import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { blogPosts } from '../data/products';

const fullArticles: Record<string, string[]> = {
  b1: [
    'La cafetera Italiana (o Moka) es uno de los métodos de extracción más populares en el mundo hispanohablante. Sin embargo, muchos usuarios desconocen cómo elegir el café correcto para obtener el máximo partido.',
    'La clave está en la molienda: necesita ser más fina que para filtro, pero más gruesa que para espresso. Una molienda tipo "moka" o "media-fina" es el punto óptimo. Si mueles demasiado fino, obtendrás un café amargo y podrías dañar la junta de goma.',
    'En cuanto al origen, los cafés de Colombia (especialmente los del Huila o Nariño) con proceso lavado funcionan excepcionalmente bien. Su acidez limpia y cuerpo cremoso se traducen en una taza rica y equilibrada. También destacan los Guatemaltecos de Antigua.',
    'Temperatura: Nunca uses agua hirviendo. Llena el depósito hasta la válvula con agua caliente (90°C) y pon el fuego a intensidad media-baja. Esto evita la sobre-extracción y preserva las notas de cata.',
    'Consejo pro: Cuando escuches el borboteo, retira del fuego inmediatamente y envuelve la base en un trapo frío. Esto corta la extracción en el punto exacto y evita el café quemado que tanto caracteriza al mal uso de esta cafetera.',
  ],
  b2: [
    'El proceso de beneficiado del café es uno de los factores que más influye en el perfil final de la taza, incluso más que el origen en muchos casos. Comprender la diferencia entre proceso lavado y natural te convertirá en un consumidor mucho más informado.',
    'Proceso Lavado (Washed): Tras cosechar las cerezas, se despulpan y fermentan en agua para eliminar el mucílago. El resultado es un café con acidez más definida y pronunciada, mayor claridad en las notas de cata y un cuerpo más ligero y limpio. Los cafés de Kenya y Etiopía procesados en lavado son el ejemplo perfecto.',
    'Proceso Natural (Dry): La cereza entera se seca al sol durante semanas antes de despulpar. El mucílago se seca adherido al grano, transfiriendo azúcares y fermentados. El resultado es un café con mucho más cuerpo, más dulce, con notas de frutas tropicales, vino o incluso alcohol.',
    'Proceso Honey: Es el punto medio. Se elimina la piel, pero se deja parte del mucílago (según el porcentaje, se llama Yellow, Red o Black Honey). Combina la claridad del lavado con la dulzura del natural. Muy populares en Costa Rica y Guatemala.',
    'En Bean & Brew mostramos el proceso de cada café en la etiqueta y en la ficha del producto para que nunca tengas que adivinar qué estás bebiendo.',
  ],
  b3: [
    'El Hario V60 es el pour-over por excelencia. Su diseño cónico con espiral interior y apertura grande al fondo permite un control total del flujo y la extracción. Pero para dominarlo, hay detalles clave que marcan la diferencia.',
    'El ratio: Empieza con 60g de café por litro de agua. Para una taza de 250ml, usa 15g de café y 250ml de agua a 92-96°C. Si tu café es muy oscuro, baja a 90°C. Si es un tostado claro, sube a 96°C.',
    'La molienda: Media-gruesa para V60. Si infra-extraes (sabor agrio y acuoso), muele más fino. Si sobre-extraes (amargo y seco), muele más grueso. Ajusta de a poco.',
    'El bloom: Vierte 2-3 veces el peso del café en agua primero (30g de agua para 15g de café). Deja reposar 30-45 segundos. Este paso libera el CO2 atrapado en el grano recién tostado y garantiza una extracción homogénea.',
    'El vertido total debe durar entre 2:30 y 3:30 minutos. Si tarda más, muele más grueso. Si termina muy rápido, muele más fino. La constancia en los viertes circular es tu mejor aliada. ¡Practica, registra y mejora!',
  ],
};

const seoMeta: Record<string, { title: string; description: string; keywords: string }> = {
  b1: {
    title: 'El mejor café para cafetera Italiana (Moka) — Bean & Brew',
    description: 'Guía completa: qué café elegir, molienda correcta, temperatura ideal y técnica pro para sacar el máximo partido a tu cafetera Moka. Recomendaciones de origen.',
    keywords: 'café cafetera italiana, mejor café moka, molienda cafetera italiana, café colombia moka, café para moka pot',
  },
  b2: {
    title: 'Diferencias entre proceso Lavado y Natural en café — Bean & Brew',
    description: 'Aprende cómo el proceso de beneficiado (lavado, natural, honey) transforma el perfil de sabor del café. Guía técnica con ejemplos de orígenes.',
    keywords: 'proceso lavado café, proceso natural café, café honey, diferencia lavado natural café, beneficiado café',
  },
  b3: {
    title: 'Cómo preparar el V60 perfecto paso a paso — Bean & Brew',
    description: 'Técnica completa del V60: ratio, temperatura, bloom, molienda y tiempo de extracción. Todo lo que necesitas para dominar el pour-over más popular.',
    keywords: 'como preparar v60, hario v60 receta, pour over café, ratio v60, bloom café v60',
  },
};

export default function Blog() {
  const { id } = useParams<{ id?: string }>();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const post = id ? blogPosts.find(p => p.id === id) : null;

  // ─── Article detail view ───────────────────────────────────────────────────
  if (id && post) {
    const meta = seoMeta[post.id];
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.titulo,
      description: post.descripcion,
      image: post.imagen,
      datePublished: post.fecha,
      author: { '@type': 'Organization', name: 'Bean & Brew' },
      publisher: {
        '@type': 'Organization',
        name: 'Bean & Brew',
        logo: { '@type': 'ImageObject', url: 'https://beanandbrew.com/logo.png' },
      },
    };

    return (
      <>
        <Helmet>
          <title>{meta?.title ?? `${post.titulo} — Bean & Brew`}</title>
          <meta name="description" content={meta?.description ?? post.descripcion} />
          {meta?.keywords && <meta name="keywords" content={meta.keywords} />}
          <meta property="og:title" content={meta?.title ?? post.titulo} />
          <meta property="og:description" content={meta?.description ?? post.descripcion} />
          <meta property="og:image" content={post.imagen} />
          <meta property="og:type" content="article" />
          <link rel="canonical" href={`https://beanandbrew.com/blog/${post.id}`} />
          <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
        </Helmet>

        <div className="min-h-screen bg-stone-950 pt-20">
          <div className="max-w-3xl mx-auto px-4 py-10">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-stone-500 mb-8">
              <Link to="/" className="hover:text-amber-400 transition-colors">Inicio</Link>
              <span>/</span>
              <Link to="/blog" className="hover:text-amber-400 transition-colors">Blog</Link>
              <span>/</span>
              <span className="text-stone-300 truncate">{post.titulo}</span>
            </div>

            <div className="mb-6">
              <span className="inline-block px-3 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full text-amber-400 text-xs font-semibold mb-4">
                {post.categoria}
              </span>
              <h1 className="text-3xl md:text-4xl font-black text-white mb-4">{post.titulo}</h1>
              <div className="flex items-center gap-4 text-stone-500 text-sm mb-6 flex-wrap">
                <span>📅 {post.fecha}</span>
                <span>⏱️ {post.lectura} de lectura</span>
                <span className="px-2 py-0.5 bg-stone-800 rounded-full text-xs">{post.tag}</span>
              </div>
            </div>

            <img
              src={post.imagen}
              alt={post.titulo}
              className="w-full h-64 md:h-80 object-cover rounded-2xl mb-8"
            />

            <article>
              {(fullArticles[post.id] || []).map((para, i) => (
                <p key={i} className="text-stone-300 leading-relaxed mb-5 text-lg">
                  {para}
                </p>
              ))}
            </article>

            {/* Other articles CTA */}
            <div className="mt-10 pt-8 border-t border-stone-800">
              <h3 className="text-white font-bold text-lg mb-4">Otros artículos</h3>
              <div className="space-y-3">
                {blogPosts.filter(p => p.id !== post.id).map(other => (
                  <Link
                    key={other.id}
                    to={`/blog/${other.id}`}
                    className="flex items-center gap-4 bg-stone-900 border border-stone-800 hover:border-amber-500/40 rounded-xl p-4 group transition-all"
                  >
                    <img
                      src={other.imagen}
                      alt={other.titulo}
                      className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-amber-500 text-xs font-semibold">{other.categoria}</p>
                      <p className="text-stone-200 font-semibold text-sm group-hover:text-amber-400 transition-colors line-clamp-2">
                        {other.titulo}
                      </p>
                      <p className="text-stone-500 text-xs mt-0.5">⏱️ {other.lectura}</p>
                    </div>
                    <span className="text-amber-500 text-sm font-bold flex-shrink-0">→</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* CTA Subscribe */}
            {!subscribed ? (
              <div className="mt-12 bg-gradient-to-r from-amber-900/30 to-stone-900 rounded-2xl border border-amber-800/40 p-8 text-center">
                <h3 className="text-white font-black text-2xl mb-2">¿Te ha gustado este artículo?</h3>
                <p className="text-stone-400 mb-6">
                  Conviértete en suscriptor y recibe cada semana nuevas guías + tu café favorito tostado para ti.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    className="flex-1 bg-stone-800 border border-stone-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500"
                  />
                  <button
                    onClick={() => { if (email) setSubscribed(true); }}
                    className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all text-sm whitespace-nowrap"
                  >
                    Suscribirme
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-12 bg-green-500/10 border border-green-500/30 rounded-2xl p-8 text-center">
                <div className="text-4xl mb-3">✅</div>
                <h3 className="text-white font-bold text-xl mb-2">¡Bienvenido a la comunidad!</h3>
                <p className="text-stone-400">Revisa tu email para confirmar y obtener tu primer descuento del 15%.</p>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  // ─── Blog listing view ────────────────────────────────────────────────────
  return (
    <>
      <Helmet>
        <title>Blog & Guías de Café — Bean & Brew</title>
        <meta
          name="description"
          content="Guías de extracción, trazabilidad y cultura del café. Aprende sobre el V60, cafetera italiana, procesos lavado y natural. SEO long-tail especializado en café de especialidad."
        />
        <meta name="keywords" content="blog café especialidad, guía extracción café, como preparar v60, café cafetera italiana, proceso lavado natural café" />
        <meta property="og:title" content="Blog & Guías de Café — Bean & Brew" />
        <meta property="og:description" content="Guías especializadas para extraer el máximo de tu café. Técnicas, orígenes y recetas." />
        <link rel="canonical" href="https://beanandbrew.com/blog" />
      </Helmet>

      <div className="min-h-screen bg-stone-950 pt-20">
        {/* Header */}
        <div className="bg-stone-900 border-b border-stone-800 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-black text-white mb-2">
              Blog & <span className="text-amber-500">Guías</span>
            </h1>
            <p className="text-stone-400 text-lg max-w-2xl">
              Artículos especializados para que extraigas el máximo potencial de tu café. Estrategia SEO Long Tail integrada.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Featured Post */}
          <Link
            to={`/blog/${blogPosts[0].id}`}
            className="relative overflow-hidden rounded-2xl mb-10 cursor-pointer group block"
          >
            <img
              src={blogPosts[0].imagen}
              alt={blogPosts[0].titulo}
              className="w-full h-72 md:h-96 object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <span className="inline-block px-3 py-1 bg-amber-500 text-stone-950 text-xs font-bold rounded-full mb-3">
                {blogPosts[0].tag}
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-white mb-2 group-hover:text-amber-400 transition-colors">
                {blogPosts[0].titulo}
              </h2>
              <p className="text-stone-300 text-sm mb-3 max-w-2xl">{blogPosts[0].descripcion}</p>
              <div className="flex items-center gap-4 text-stone-400 text-xs">
                <span>{blogPosts[0].fecha}</span>
                <span>⏱️ {blogPosts[0].lectura}</span>
                <span className="text-amber-400 font-semibold">Leer artículo →</span>
              </div>
            </div>
          </Link>

          {/* Other Posts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {blogPosts.slice(1).map(post => (
              <Link
                key={post.id}
                to={`/blog/${post.id}`}
                className="bg-stone-900 rounded-2xl overflow-hidden border border-stone-800 hover:border-amber-500/40 cursor-pointer group transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 block"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={post.imagen}
                    alt={post.titulo}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 bg-stone-950/80 text-amber-400 text-xs font-semibold rounded-full backdrop-blur-sm">
                    {post.tag}
                  </span>
                </div>
                <div className="p-6">
                  <p className="text-amber-500 text-xs font-semibold uppercase tracking-wider mb-2">{post.categoria}</p>
                  <h3 className="text-white font-bold text-xl mb-2 group-hover:text-amber-400 transition-colors">{post.titulo}</h3>
                  <p className="text-stone-400 text-sm leading-relaxed mb-4">{post.descripcion}</p>
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <div className="flex gap-3">
                      <span>{post.fecha}</span>
                      <span>⏱️ {post.lectura}</span>
                    </div>
                    <span className="text-amber-400 font-semibold">Leer →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* SEO Long-tail Landing Links */}
          <div className="mt-12 bg-stone-900 border border-stone-800 rounded-2xl p-6">
            <h2 className="text-white font-bold text-lg mb-4">🔍 Guías Especializadas (Long Tail SEO)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'El mejor café para cafetera Italiana', href: '/blog/b1' },
                { label: 'Diferencias entre proceso Lavado y Natural', href: '/blog/b2' },
                { label: 'Cómo preparar el V60 perfecto', href: '/blog/b3' },
                { label: 'Café de especialidad vs. café comercial', href: '/blog/b1' },
                { label: 'Qué significa SCA y puntuación de café', href: '/blog/b2' },
                { label: 'Guía de molienda: de grano a taza', href: '/blog/b3' },
              ].map(item => (
                <Link
                  key={item.label}
                  to={item.href}
                  className="flex items-center gap-2 px-4 py-3 bg-stone-800 hover:bg-stone-700 border border-stone-700 hover:border-amber-500/40 rounded-xl text-stone-300 hover:text-amber-400 text-sm font-medium transition-all group"
                >
                  <span className="text-amber-500 text-xs group-hover:translate-x-0.5 transition-transform">→</span>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Newsletter Section */}
          {!subscribed ? (
            <div className="mt-12 bg-gradient-to-r from-amber-900/20 via-stone-900 to-amber-900/20 rounded-2xl border border-amber-800/30 p-8 md:p-12 text-center">
              <div className="text-4xl mb-4">📬</div>
              <h3 className="text-white font-black text-2xl md:text-3xl mb-3">Conviértete en un experto del café</h3>
              <p className="text-stone-400 text-lg mb-6 max-w-xl mx-auto">
                Recibe cada semana: nuevas guías de extracción, orígenes recién llegados y descuentos exclusivos para suscriptores.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="flex-1 bg-stone-800 border border-stone-700 text-white rounded-xl px-5 py-3.5 focus:outline-none focus:border-amber-500"
                />
                <button
                  onClick={() => { if (email) setSubscribed(true); }}
                  className="px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all hover:scale-105 whitespace-nowrap"
                >
                  Suscribirme gratis
                </button>
              </div>
              <p className="text-stone-600 text-xs mt-4">Sin spam. Cancela cuando quieras.</p>
            </div>
          ) : (
            <div className="mt-12 bg-green-500/10 border border-green-500/30 rounded-2xl p-10 text-center">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-white font-bold text-xl mb-2">¡Ya formas parte de la comunidad!</h3>
              <p className="text-stone-400">Te hemos enviado un email de bienvenida con un cupón del 15% de descuento.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
