/**
 * adminStore.ts
 * Shared Zustand store for subscriptions and orders.
 * Used by both Admin.tsx (read/write) and Subscription.tsx (write on confirm).
 * Persisted to localStorage so data survives page refreshes.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type SubEstado = 'Activa' | 'Pausada';
export type PagoEstado = 'Pendiente' | 'Pagado' | 'Enviado' | 'Reembolsado';
export type Frecuencia = 'Semanal' | 'Quincenal' | 'Mensual';

export interface Subscription {
  id: string;
  usuario: string;
  email: string;
  cafe: string;
  cafeId: string;
  frecuencia: Frecuencia;
  molienda: string;
  gramos: string;
  estado: SubEstado;
  proxima_entrega: string;
  precio_por_envio: number;
  es_recurrente: true;
  createdAt: string;
}

export interface Pedido {
  id: string;
  usuario: string;
  email: string;
  total: number;
  estado_pago: PagoEstado;
  tracking: string;
  es_recurrente: boolean;
  fecha: string;
  items: string;
}

interface AdminStore {
  subscriptions: Subscription[];
  pedidos: Pedido[];

  // Subscription actions
  addSubscription: (sub: Omit<Subscription, 'id' | 'createdAt'>) => string;
  toggleSubStatus: (id: string) => void;
  removeSubscription: (id: string) => void;

  // Order actions
  addPedido: (pedido: Omit<Pedido, 'id' | 'fecha'>) => string;
  advanceOrderStatus: (id: string) => void;

  // Computed helpers (non-reactive — call inline)
  activeSubs: () => Subscription[];
  pendingOrders: () => Pedido[];
  totalRevenue: () => number;
  estimatedMRR: () => number;
}

const pagoFlow: PagoEstado[] = ['Pendiente', 'Pagado', 'Enviado'];

// ── Seed data ──────────────────────────────────────────────────────────────
const seedSubs: Subscription[] = [
  {
    id: 'S001', usuario: 'María García', email: 'maria@email.com',
    cafe: 'Etiopía Yirgacheffe Natural', cafeId: 'p1',
    frecuencia: 'Quincenal', molienda: 'Filtro', gramos: '250',
    estado: 'Activa', proxima_entrega: '2025-07-21',
    precio_por_envio: 15.99, es_recurrente: true, createdAt: '2025-07-06',
  },
  {
    id: 'S002', usuario: 'Carlos Ruiz', email: 'carlos@email.com',
    cafe: 'Colombia Huila Lavado', cafeId: 'p2',
    frecuencia: 'Semanal', molienda: 'Espresso', gramos: '500',
    estado: 'Activa', proxima_entrega: '2025-07-14',
    precio_por_envio: 27.98, es_recurrente: true, createdAt: '2025-07-07',
  },
  {
    id: 'S003', usuario: 'Ana Torres', email: 'ana@email.com',
    cafe: 'Guatemala Antigua Honey', cafeId: 'p3',
    frecuencia: 'Mensual', molienda: 'Grano Entero', gramos: '250',
    estado: 'Pausada', proxima_entrega: '—',
    precio_por_envio: 14.50, es_recurrente: true, createdAt: '2025-07-01',
  },
  {
    id: 'S004', usuario: 'Luis Pérez', email: 'luis@email.com',
    cafe: 'Kenya AA Nyeri Lavado', cafeId: 'p4',
    frecuencia: 'Quincenal', molienda: 'Filtro', gramos: '125',
    estado: 'Activa', proxima_entrega: '2025-07-22',
    precio_por_envio: 8.95, es_recurrente: true, createdAt: '2025-07-02',
  },
  {
    id: 'S005', usuario: 'Sofía León', email: 'sofia@email.com',
    cafe: 'Colombia Huila Lavado', cafeId: 'p2',
    frecuencia: 'Mensual', molienda: 'Filtro', gramos: '250',
    estado: 'Activa', proxima_entrega: '2025-08-01',
    precio_por_envio: 13.99, es_recurrente: true, createdAt: '2025-07-05',
  },
];

const seedPedidos: Pedido[] = [
  { id: 'P-2025-001', usuario: 'María García', email: 'maria@email.com', total: 15.99, estado_pago: 'Enviado', tracking: 'ES12345678', es_recurrente: true, fecha: '2025-07-08', items: 'Etiopía Yirgacheffe × 1' },
  { id: 'P-2025-002', usuario: 'Carlos Ruiz', email: 'carlos@email.com', total: 27.98, estado_pago: 'Pagado', tracking: '—', es_recurrente: true, fecha: '2025-07-08', items: 'Colombia Huila × 2' },
  { id: 'P-2025-003', usuario: 'Pedro Díaz', email: 'pedro@email.com', total: 42.00, estado_pago: 'Enviado', tracking: 'ES12345680', es_recurrente: false, fecha: '2025-07-07', items: 'Prensa Francesa × 1' },
  { id: 'P-2025-004', usuario: 'Sofía León', email: 'sofia@email.com', total: 18.90, estado_pago: 'Pendiente', tracking: '—', es_recurrente: false, fecha: '2025-07-09', items: 'Kenya AA × 1' },
  { id: 'P-2025-005', usuario: 'Luis Pérez', email: 'luis@email.com', total: 14.50, estado_pago: 'Pagado', tracking: '—', es_recurrente: true, fecha: '2025-07-06', items: 'Guatemala Honey × 1' },
  { id: 'P-2025-006', usuario: 'Elena Mora', email: 'elena@email.com', total: 56.40, estado_pago: 'Pagado', tracking: '—', es_recurrente: false, fecha: '2025-07-10', items: 'Colombia × 2, Etiopía × 1' },
];

let subCounter = seedSubs.length + 1;
let pedidoCounter = seedPedidos.length + 1;

function genSubId(): string {
  return `S${String(subCounter++).padStart(3, '0')}`;
}
function genPedidoId(): string {
  return `P-2025-${String(pedidoCounter++ + 6).padStart(3, '0')}`;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set, get) => ({
      subscriptions: seedSubs,
      pedidos: seedPedidos,

      addSubscription: (sub) => {
        const id = genSubId();
        const newSub: Subscription = {
          ...sub,
          id,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        set(s => ({ subscriptions: [newSub, ...s.subscriptions] }));
        return id;
      },

      toggleSubStatus: (id) => {
        set(s => ({
          subscriptions: s.subscriptions.map(sub =>
            sub.id !== id ? sub : {
              ...sub,
              estado: sub.estado === 'Activa' ? 'Pausada' : 'Activa',
              proxima_entrega:
                sub.estado === 'Activa'
                  ? '—'
                  : new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            }
          ),
        }));
      },

      removeSubscription: (id) => {
        set(s => ({ subscriptions: s.subscriptions.filter(sub => sub.id !== id) }));
      },

      addPedido: (pedido) => {
        const id = genPedidoId();
        const newPedido: Pedido = {
          ...pedido,
          id,
          fecha: new Date().toISOString().slice(0, 10),
        };
        set(s => ({ pedidos: [newPedido, ...s.pedidos] }));
        return id;
      },

      advanceOrderStatus: (id) => {
        set(s => ({
          pedidos: s.pedidos.map(p => {
            if (p.id !== id) return p;
            const idx = pagoFlow.indexOf(p.estado_pago);
            if (idx < 0 || idx >= pagoFlow.length - 1) return p;
            const next = pagoFlow[idx + 1];
            const tracking =
              next === 'Enviado'
                ? `ES${Math.floor(10000000 + Math.random() * 89999999)}`
                : p.tracking;
            return { ...p, estado_pago: next, tracking };
          }),
        }));
      },

      activeSubs: () => get().subscriptions.filter(s => s.estado === 'Activa'),

      pendingOrders: () =>
        get().pedidos.filter(
          p => p.estado_pago === 'Pendiente' || p.estado_pago === 'Pagado',
        ),

      totalRevenue: () =>
        get()
          .pedidos.filter(
            p => p.estado_pago === 'Pagado' || p.estado_pago === 'Enviado',
          )
          .reduce((a, p) => a + p.total, 0),

      estimatedMRR: () => {
        const active = get().subscriptions.filter(s => s.estado === 'Activa');
        return active.reduce((acc, s) => {
          const multiplier =
            s.frecuencia === 'Semanal' ? 4 : s.frecuencia === 'Quincenal' ? 2 : 1;
          return acc + s.precio_por_envio * multiplier;
        }, 0);
      },
    }),
    { name: 'bean-brew-admin' },
  ),
);
