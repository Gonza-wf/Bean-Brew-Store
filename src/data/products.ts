export type FlavorNote = 'frutal' | 'chocolate' | 'frutos secos' | 'floral' | 'cítrico' | 'caramelo' | 'especias';
export type ProductType = 'Grano' | 'Accesorio';
export type GrindType = 'Grano Entero' | 'Espresso' | 'Filtro' | 'Prensa Francesa';
export type StockUnit = 'gr' | 'unit';

export interface Product {
  id: string;
  nombre: string;
  origen: string;
  finca: string;
  altura: string;
  proceso: string;
  /** ISO date string – use parseTostadoDate() to get a real Date object */
  fechaTostado: string;
  notas_cata: FlavorNote[];
  descripcion: string;
  precio: number;
  precio_suscripcion?: number;
  /** Amount in grams (Grano) or units (Accesorio), controlled by stockUnit */
  stock: number;
  stockUnit: StockUnit;
  tipo: ProductType;
  imagen: string;
  rating: number;
  reviews: number;
  badge?: string;
  moliendas?: GrindType[];
}

/**
 * Returns a proper Date object from a product's fechaTostado string.
 * Enables date-based logic like: if days since roast > 30 → apply discount.
 */
export function parseTostadoDate(fechaTostado: string): Date {
  return new Date(fechaTostado);
}

/**
 * Returns days elapsed since the roasting date.
 */
export function daysSinceRoast(fechaTostado: string): number {
  const roastDate = parseTostadoDate(fechaTostado);
  const now = new Date();
  return Math.floor((now.getTime() - roastDate.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * If the coffee was roasted more than 30 days ago, apply a 20% discount.
 * Returns the effective price.
 */
export function getEffectivePrice(product: Product): { price: number; discounted: boolean } {
  if (product.tipo === 'Accesorio') return { price: product.precio, discounted: false };
  const days = daysSinceRoast(product.fechaTostado);
  if (days > 30) {
    return { price: parseFloat((product.precio * 0.8).toFixed(2)), discounted: true };
  }
  return { price: product.precio, discounted: false };
}

export const products: Product[] = [
  {
    id: 'p1',
    nombre: 'Etiopía Yirgacheffe Natural',
    origen: 'Etiopía',
    finca: 'Finca Kochere Cooperative',
    altura: '1.900 – 2.200 msnm',
    proceso: 'Natural',
    fechaTostado: '2025-07-08',
    notas_cata: ['frutal', 'floral', 'cítrico'],
    descripcion: 'Un café extraordinario con notas de arándano, jazmín y bergamota. Proceso natural que potencia la dulzura y complejidad de sus aromas.',
    precio: 18.90,
    precio_suscripcion: 15.99,
    stock: 5000,
    stockUnit: 'gr',
    tipo: 'Grano',
    imagen: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80',
    rating: 4.9,
    reviews: 128,
    badge: 'Más Vendido',
    moliendas: ['Grano Entero', 'Filtro', 'Prensa Francesa'],
  },
  {
    id: 'p2',
    nombre: 'Colombia Huila Lavado',
    origen: 'Colombia',
    finca: 'Finca La Esperanza',
    altura: '1.700 – 1.900 msnm',
    proceso: 'Lavado',
    fechaTostado: '2025-07-07',
    notas_cata: ['chocolate', 'caramelo', 'frutos secos'],
    descripcion: 'Equilibrio perfecto entre acidez brillante y cuerpo cremoso. Notas de chocolate con leche, avellana y panela que lo hacen irresistible.',
    precio: 16.50,
    precio_suscripcion: 13.99,
    stock: 8000,
    stockUnit: 'gr',
    tipo: 'Grano',
    imagen: 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?w=600&q=80',
    rating: 4.7,
    reviews: 203,
    badge: 'Perfecto para Espresso',
    moliendas: ['Grano Entero', 'Espresso', 'Filtro'],
  },
  {
    id: 'p3',
    nombre: 'Guatemala Antigua Honey',
    origen: 'Guatemala',
    finca: 'Finca El Injerto',
    altura: '1.500 – 1.700 msnm',
    proceso: 'Honey',
    fechaTostado: '2025-07-06',
    notas_cata: ['caramelo', 'frutal', 'especias'],
    descripcion: 'Proceso honey que aporta una dulzura natural excepcional. Notas de melocotón, canela y toffee con un final largo y suave.',
    precio: 17.20,
    precio_suscripcion: 14.50,
    stock: 3500,
    stockUnit: 'gr',
    tipo: 'Grano',
    imagen: 'https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?w=600&q=80',
    rating: 4.8,
    reviews: 87,
    moliendas: ['Grano Entero', 'Espresso', 'Filtro', 'Prensa Francesa'],
  },
  {
    id: 'p4',
    nombre: 'Kenya AA Nyeri Lavado',
    origen: 'Kenya',
    finca: 'Finca Thiriku FCS',
    altura: '1.800 – 2.100 msnm',
    proceso: 'Lavado',
    fechaTostado: '2025-07-05',
    notas_cata: ['cítrico', 'frutal', 'floral'],
    descripcion: 'La acidez vibrante de Kenya en su máxima expresión. Grosellas negras, hibisco y una viveza cítrica que despertará todos tus sentidos.',
    precio: 21.00,
    precio_suscripcion: 17.90,
    stock: 2500,
    stockUnit: 'gr',
    tipo: 'Grano',
    imagen: 'https://images.unsplash.com/photo-1610889556528-9a770e32642f?w=600&q=80',
    rating: 4.9,
    reviews: 64,
    badge: 'Edición Limitada',
    moliendas: ['Grano Entero', 'Filtro'],
  },
  {
    id: 'p5',
    nombre: 'Prensa Francesa Bodum 1L',
    origen: 'Diseño Europeo',
    finca: '—',
    altura: '—',
    proceso: '—',
    fechaTostado: '—',
    notas_cata: [],
    descripcion: 'La prensa francesa icónica de Bodum. Capacidad 1 litro, pistón de acero inoxidable y cristal de borosilicato resistente al calor.',
    precio: 42.00,
    stock: 24,
    stockUnit: 'unit',
    tipo: 'Accesorio',
    imagen: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80',
    rating: 4.6,
    reviews: 312,
  },
  {
    id: 'p6',
    nombre: 'Molinillo Manual Hario Skerton',
    origen: 'Japón',
    finca: '—',
    altura: '—',
    proceso: '—',
    fechaTostado: '—',
    notas_cata: [],
    descripcion: 'Muele tus granos en el momento con la precisión japonesa. Ajuste de molienda infinito, sin electricidad y 100% portátil.',
    precio: 38.50,
    stock: 18,
    stockUnit: 'unit',
    tipo: 'Accesorio',
    imagen: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80',
    rating: 4.5,
    reviews: 178,
  },
];

export const flavorNotes: { label: string; value: FlavorNote; emoji: string; color: string }[] = [
  { label: 'Frutal',       value: 'frutal',        emoji: '🍒', color: 'bg-red-100 text-red-700 border-red-200' },
  { label: 'Chocolate',    value: 'chocolate',     emoji: '🍫', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  { label: 'Frutos Secos', value: 'frutos secos',  emoji: '🌰', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { label: 'Floral',       value: 'floral',        emoji: '🌸', color: 'bg-pink-100 text-pink-700 border-pink-200' },
  { label: 'Cítrico',      value: 'cítrico',       emoji: '🍋', color: 'bg-lime-100 text-lime-700 border-lime-200' },
  { label: 'Caramelo',     value: 'caramelo',      emoji: '🍮', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { label: 'Especias',     value: 'especias',      emoji: '🌶️', color: 'bg-rose-100 text-rose-700 border-rose-200' },
];

export const blogPosts = [
  {
    id: 'b1',
    titulo: 'El mejor café para cafetera Italiana (Moka)',
    categoria: 'Guías de Extracción',
    fecha: '10 Jul 2025',
    lectura: '5 min',
    descripcion: 'Descubre qué molienda, temperatura y presión necesitas para sacar el máximo partido a tu Moka. Te recomendamos los mejores orígenes.',
    imagen: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80',
    tag: 'SEO: Long Tail',
  },
  {
    id: 'b2',
    titulo: 'Diferencias entre proceso Lavado y Natural',
    categoria: 'Trazabilidad',
    fecha: '5 Jul 2025',
    lectura: '7 min',
    descripcion: 'Entender cómo se procesa el café transforma tu paladar. Exploramos la química detrás de cada método y cómo afecta las notas de cata.',
    imagen: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=600&q=80',
    tag: 'Trazabilidad',
  },
  {
    id: 'b3',
    titulo: 'Cómo preparar el V60 perfecto paso a paso',
    categoria: 'Guías de Extracción',
    fecha: '28 Jun 2025',
    lectura: '6 min',
    descripcion: 'La técnica del bloom, el ratio agua-café y la temperatura exacta. Todo lo que necesitas para dominar el pour-over más popular del mundo.',
    imagen: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?w=600&q=80',
    tag: 'Extracción',
  },
];
