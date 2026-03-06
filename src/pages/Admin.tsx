import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Package, RefreshCw, Database,
  Plus, Minus, CheckCircle, AlertTriangle, Clock,
  Truck, Edit3, X, Save, Search, Filter,
  Download, Activity, Users, BarChart2,
} from 'lucide-react';
import { products as initialProducts, daysSinceRoast, type Product } from '../data/products';
import { useAdminStore, type PagoEstado } from '../store/adminStore';

/* ─── Helpers ────────────────────────────────────────────────────────── */
function getTostadoSchedule(totalGramos: number, activeSubs: number) {
  const today = new Date();
  const dow = today.getDay();
  const daysToMonday = dow === 0 ? 1 : dow === 1 ? 7 : 8 - dow;
  const monday = new Date(today.getTime() + daysToMonday * 86400000);
  const tuesday = new Date(monday.getTime() + 86400000);
  const fmt = (d: Date) =>
    d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  return {
    tostado: fmt(monday),
    envio: fmt(tuesday),
    lote: `LOTE-${monday.toISOString().slice(0, 10).replace(/-/g, '')}`,
    suscripciones: activeSubs,
    gramos: totalGramos,
  };
}

const pagoColors: Record<PagoEstado, string> = {
  Pagado: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Enviado: 'bg-green-500/20 text-green-400 border-green-500/30',
  Pendiente: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Reembolsado: 'bg-red-500/20 text-red-400 border-red-500/30',
};

// Fake weekly revenue data for mini bar chart
const weeklyRevenue = [312, 287, 445, 398, 502, 421, 389];
const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

/* ─── CSV Export ─────────────────────────────────────────────────────── */
function exportToCSV(data: object[], filename: string) {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const rows = data.map(row =>
    headers.map(h => {
      const v = (row as Record<string, unknown>)[h];
      return typeof v === 'string' && v.includes(',') ? `"${v}"` : v;
    }).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ─── Live Clock ─────────────────────────────────────────────────────── */
function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="text-right text-sm">
      <p className="text-white font-mono font-semibold tabular-nums">
        {time.toLocaleTimeString('es-ES')}
      </p>
      <p className="text-stone-500 text-xs">
        {time.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
      </p>
    </div>
  );
}

/* ─── MRR Mini Bar Chart ─────────────────────────────────────────────── */
function MiniBarChart() {
  const max = Math.max(...weeklyRevenue);
  return (
    <div className="flex items-end gap-1.5 h-16">
      {weeklyRevenue.map((val, i) => (
        <div key={i} className="flex flex-col items-center gap-1 flex-1">
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${(val / max) * 100}%` }}
            transition={{ delay: i * 0.06, duration: 0.5, ease: 'easeOut' }}
            className="w-full bg-amber-500 rounded-t-sm min-h-[2px]"
            title={`€${val}`}
          />
          <span className="text-stone-600 text-xs">{weekDays[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────── */
export default function Admin() {
  const {
    subscriptions,
    pedidos,
    toggleSubStatus,
    advanceOrderStatus,
    activeSubs,
    pendingOrders,
    totalRevenue,
    estimatedMRR,
  } = useAdminStore();

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'suscripciones' | 'pedidos' | 'inventario'
  >('dashboard');

  const [inventory, setInventory] = useState<Product[]>(initialProducts);
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [stockDelta, setStockDelta] = useState<Record<string, number>>({});
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<PagoEstado | 'Todos'>('Todos');
  const [editingNote, setEditingNote] = useState<{ id: string; note: string } | null>(null);
  const [subSearch, setSubSearch] = useState('');
  const [exportMsg, setExportMsg] = useState('');
  const exportTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const _totalStockKg =
    inventory.filter(p => p.stockUnit === 'gr').reduce((a, p) => a + p.stock, 0) / 1000;
  void _totalStockKg; // available for future use in stat cards

  const activeSubsArr = activeSubs();
  const totalGramos = activeSubsArr.reduce((a, s) => a + parseInt(s.gramos), 0);
  const schedule = getTostadoSchedule(totalGramos, activeSubsArr.length);

  /* Stock mutations */
  const applyStockDelta = (productId: string) => {
    const delta = stockDelta[productId] ?? 0;
    if (delta === 0) { setEditingStock(null); return; }
    setInventory(prev =>
      prev.map(p => p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p)
    );
    setStockDelta(prev => ({ ...prev, [productId]: 0 }));
    setEditingStock(null);
  };

  const adjustDelta = (productId: string, amount: number) => {
    setStockDelta(prev => ({ ...prev, [productId]: (prev[productId] ?? 0) + amount }));
  };

  /* CSV Export */
  const handleExport = (type: 'subs' | 'pedidos') => {
    if (type === 'subs') {
      exportToCSV(subscriptions, 'bean-brew-suscripciones.csv');
    } else {
      exportToCSV(pedidos, 'bean-brew-pedidos.csv');
    }
    setExportMsg('✓ Exportado');
    if (exportTimer.current) clearTimeout(exportTimer.current);
    exportTimer.current = setTimeout(() => setExportMsg(''), 2500);
  };

  const filteredPedidos = pedidos
    .filter(p => orderFilter === 'Todos' || p.estado_pago === orderFilter)
    .filter(p =>
      orderSearch === '' ||
      p.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      p.usuario.toLowerCase().includes(orderSearch.toLowerCase())
    );

  const filteredSubs = subscriptions.filter(s =>
    subSearch === '' ||
    s.usuario.toLowerCase().includes(subSearch.toLowerCase()) ||
    s.cafe.toLowerCase().includes(subSearch.toLowerCase())
  );

  const tabs = [
    { id: 'dashboard',      label: 'Dashboard',      icon: <TrendingUp size={15} /> },
    { id: 'suscripciones',  label: 'Suscripciones',  icon: <RefreshCw size={15} /> },
    { id: 'pedidos',        label: 'Pedidos',         icon: <Package size={15} /> },
    { id: 'inventario',     label: 'Inventario',      icon: <Database size={15} /> },
  ];

  const stats = [
    {
      label: 'Suscripciones activas',
      value: activeSubsArr.length,
      icon: '🔄',
      color: 'text-green-400',
      bg: 'bg-green-500/10 border-green-500/30',
      sub: `${subscriptions.filter(s => s.estado === 'Pausada').length} pausadas`,
    },
    {
      label: 'Pedidos totales',
      value: pedidos.length,
      icon: '📦',
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/30',
      sub: `${pendingOrders().length} pendientes`,
    },
    {
      label: 'Ingresos confirmados',
      value: `€${totalRevenue().toFixed(2)}`,
      icon: '💰',
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/30',
      sub: 'Pagado + Enviado',
    },
    {
      label: 'MRR estimado',
      value: `€${estimatedMRR().toFixed(0)}`,
      icon: '📈',
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/30',
      sub: 'Suscripciones × frecuencia',
    },
  ];

  return (
    <div className="min-h-screen bg-stone-950 pt-20">
      {/* Header */}
      <div className="bg-stone-900 border-b border-stone-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div>
            <span className="inline-block px-2 py-0.5 bg-red-500/20 border border-red-500/30 rounded text-red-400 text-xs font-black uppercase tracking-wider mb-1">
              🔐 Panel Admin
            </span>
            <h1 className="text-2xl font-black text-white">Panel de Administración</h1>
            <p className="text-stone-500 text-sm mt-0.5">Gestión operacional — Bean & Brew</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <LiveClock />
            <div className="text-green-400 text-xs flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              admin@beanandbrew.com · Sistema activo
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-stone-950'
                  : 'bg-stone-900 border border-stone-800 text-stone-400 hover:text-white hover:border-stone-700'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── DASHBOARD ────────────────────────────────────────────── */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map(stat => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl border p-5 ${stat.bg}`}
                >
                  <div className="text-2xl mb-2">{stat.icon}</div>
                  <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
                  <div className="text-stone-400 text-xs mt-1">{stat.label}</div>
                  <div className="text-stone-600 text-xs mt-0.5">{stat.sub}</div>
                </motion.div>
              ))}
            </div>

            {/* Weekly Revenue Chart + MRR */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <BarChart2 size={16} className="text-amber-500" />
                    Ventas esta semana
                  </h3>
                  <span className="text-amber-400 font-black text-lg">
                    €{weeklyRevenue.reduce((a, v) => a + v, 0).toLocaleString()}
                  </span>
                </div>
                <MiniBarChart />
                <p className="text-stone-600 text-xs mt-2 text-center">
                  Ingresos diarios (€) — últimos 7 días
                </p>
              </div>

              <div className="bg-stone-900 rounded-2xl border border-amber-500/30 p-6">
                <h3 className="text-white font-bold mb-1 flex items-center gap-2">
                  <Activity size={16} className="text-amber-500" />
                  MRR (Ingresos Recurrentes Mensuales)
                </h3>
                <p className="text-stone-500 text-xs mb-4">
                  Calculado en tiempo real desde las suscripciones activas
                </p>
                <div className="text-amber-400 font-black text-5xl mb-2">
                  €{estimatedMRR().toFixed(0)}
                </div>
                <p className="text-stone-400 text-sm">
                  {activeSubsArr.length} suscripciones activas ×
                  frecuencia media
                </p>
                <div className="mt-4 space-y-2">
                  {(['Semanal', 'Quincenal', 'Mensual'] as const).map(f => {
                    const count = activeSubsArr.filter(s => s.frecuencia === f).length;
                    const pct = activeSubsArr.length > 0 ? Math.round((count / activeSubsArr.length) * 100) : 0;
                    return (
                      <div key={f} className="flex items-center gap-3">
                        <span className="text-stone-400 text-xs w-20">{f}</span>
                        <div className="flex-1 h-1.5 bg-stone-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            className="h-full bg-amber-500 rounded-full"
                          />
                        </div>
                        <span className="text-stone-400 text-xs w-12 text-right">{count} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Roasting Schedule */}
            <div className="bg-stone-900 rounded-2xl border border-amber-500/30 p-6">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h3 className="text-white font-bold text-lg">🔥 Próximo Lote de Tostado</h3>
                  <p className="text-stone-400 text-sm">Logística automática de frescura — calculada en tiempo real</p>
                </div>
                <span className="px-3 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full text-amber-400 text-xs font-bold">
                  AUTO-CALCULADO
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: 'ID del Lote', value: schedule.lote, icon: '🏷️' },
                  { label: 'Fecha de Tostado', value: schedule.tostado, icon: '🔥' },
                  { label: 'Fecha de Envío', value: schedule.envio, icon: '🚚' },
                  { label: 'Suscripciones', value: `${schedule.suscripciones} pedidos`, icon: '📋' },
                  { label: 'Gramos a tostar', value: `${schedule.gramos}g`, icon: '⚖️' },
                ].map(item => (
                  <div key={item.label} className="bg-stone-800 rounded-xl p-4">
                    <div className="text-lg mb-1">{item.icon}</div>
                    <div className="text-stone-500 text-xs">{item.label}</div>
                    <div className="text-white font-semibold text-sm mt-0.5">{item.value}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-sm text-green-400">
                ✓ Tosta el lunes → envía el martes → llega miércoles/jueves. Punto óptimo de consumo: 3–7 días post-tostado.
              </div>
            </div>

            {/* Pending Orders */}
            <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6">
              <h3 className="text-white font-bold text-lg mb-5 flex items-center gap-2">
                <AlertTriangle size={18} className="text-yellow-400" />
                Pedidos pendientes de acción
                {pendingOrders().length > 0 && (
                  <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 rounded-full text-xs font-bold ml-auto">
                    {pendingOrders().length}
                  </span>
                )}
              </h3>
              <div className="space-y-3">
                {pendingOrders().map(p => (
                  <div key={p.id} className="flex items-center justify-between gap-4 py-3 border-b border-stone-800 last:border-0 flex-wrap">
                    <div className="min-w-0">
                      <span className="text-amber-400 font-mono text-sm font-bold">{p.id}</span>
                      <span className="text-stone-400 text-sm ml-3">{p.usuario}</span>
                      <span className="text-stone-500 text-xs ml-3 truncate">{p.items}</span>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${pagoColors[p.estado_pago]}`}>
                        {p.estado_pago}
                      </span>
                      <button
                        onClick={() => advanceOrderStatus(p.id)}
                        className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 text-xs font-semibold rounded-lg transition-colors"
                      >
                        {p.estado_pago === 'Pendiente' ? 'Marcar Pagado →' : 'Marcar Enviado →'}
                      </button>
                    </div>
                  </div>
                ))}
                {pendingOrders().length === 0 && (
                  <div className="flex items-center gap-2 text-green-400 text-sm py-2">
                    <CheckCircle size={16} /> Todos los pedidos están al día. ¡Buen trabajo!
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6">
              <h3 className="text-white font-bold text-lg mb-5 flex items-center gap-2">
                <Activity size={16} className="text-amber-500" />
                Actividad reciente
              </h3>
              <div className="space-y-3">
                {[
                  ...subscriptions.slice(0, 2).map(s => ({
                    time: 'Reciente',
                    msg: `Nueva suscripción de ${s.usuario} — ${s.cafe} (${s.frecuencia})`,
                    type: 'success',
                  })),
                  ...pedidos.filter(p => p.estado_pago === 'Pendiente').slice(0, 1).map(p => ({
                    time: 'Reciente',
                    msg: `Pedido ${p.id} pendiente de pago — €${p.total.toFixed(2)}`,
                    type: 'warning',
                  })),
                  {
                    time: 'Hace 1h',
                    msg: `Stock bajo: Kenya AA Nyeri — quedan ${(inventory.find(i => i.id === 'p4')?.stock ?? 0) / 1000} kg`,
                    type: 'error',
                  },
                  {
                    time: 'Hace 2h',
                    msg: 'Tracking ES12345678 entregado a María García',
                    type: 'success',
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 py-3 border-b border-stone-800 last:border-0">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      item.type === 'success' ? 'bg-green-500' :
                      item.type === 'warning' ? 'bg-yellow-500' :
                      item.type === 'error' ? 'bg-red-500' : 'bg-stone-500'
                    }`} />
                    <p className="text-stone-300 text-sm flex-1">{item.msg}</p>
                    <span className="text-stone-600 text-xs flex-shrink-0">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── SUBSCRIPTIONS ────────────────────────────────────────── */}
        {activeTab === 'suscripciones' && (
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-white font-black text-xl">Gestión de Suscripciones</h2>
                <p className="text-stone-500 text-sm mt-0.5">
                  {subscriptions.length} total ·{' '}
                  <span className="text-green-400">{activeSubsArr.length} activas</span> ·{' '}
                  <span className="text-stone-400">{subscriptions.filter(s => s.estado === 'Pausada').length} pausadas</span>
                </p>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                  <input
                    type="text"
                    placeholder="Buscar suscriptor..."
                    value={subSearch}
                    onChange={e => setSubSearch(e.target.value)}
                    className="bg-stone-800 border border-stone-700 rounded-lg pl-8 pr-4 py-2 text-sm text-white placeholder-stone-600 focus:outline-none focus:border-amber-500 w-48"
                  />
                </div>
                <button
                  onClick={() => handleExport('subs')}
                  className="flex items-center gap-1.5 px-3 py-2 bg-stone-800 border border-stone-700 hover:border-stone-600 text-stone-400 hover:text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <Download size={13} />
                  {exportMsg || 'Exportar CSV'}
                </button>
              </div>
            </div>

            {/* MRR card */}
            <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-4">
              <div className="text-3xl">💰</div>
              <div className="flex-1">
                <p className="text-stone-400 text-xs uppercase tracking-wider font-semibold">MRR estimado</p>
                <p className="text-amber-400 font-black text-2xl">€{estimatedMRR().toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-stone-500 text-xs">Gramos mensuales estimados</p>
                <p className="text-white font-bold">{activeSubsArr.reduce((a, s) => {
                  const m = s.frecuencia === 'Semanal' ? 4 : s.frecuencia === 'Quincenal' ? 2 : 1;
                  return a + parseInt(s.gramos) * m;
                }, 0)}g</p>
              </div>
            </div>

            <div className="space-y-4">
              <AnimatePresence>
                {filteredSubs.map(sub => (
                  <motion.div
                    key={sub.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-stone-900 rounded-2xl border border-stone-800 p-5"
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                          <h3 className="text-white font-bold">{sub.usuario}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            sub.estado === 'Activa'
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                              : 'bg-stone-700 text-stone-400 border border-stone-600'
                          }`}>
                            {sub.estado}
                          </span>
                          <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-xs">
                            🔄 Recurrente
                          </span>
                          {sub.id.startsWith('S00') === false && (
                            <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-xs">
                              ✨ Nuevo
                            </span>
                          )}
                        </div>
                        <p className="text-stone-500 text-sm">{sub.email} · ID: {sub.id}</p>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-stone-500 text-xs">Café</p>
                          <p className="text-white font-medium text-xs leading-tight">{sub.cafe}</p>
                        </div>
                        <div>
                          <p className="text-stone-500 text-xs">Molienda</p>
                          <p className="text-white font-medium">{sub.molienda}</p>
                        </div>
                        <div>
                          <p className="text-stone-500 text-xs">Plan</p>
                          <p className="text-white font-medium">{sub.frecuencia} · {sub.gramos}g</p>
                        </div>
                        <div>
                          <p className="text-stone-500 text-xs">Precio / envío</p>
                          <p className="text-amber-400 font-black">€{sub.precio_por_envio.toFixed(2)}</p>
                        </div>
                      </div>

                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => toggleSubStatus(sub.id)}
                          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                            sub.estado === 'Activa'
                              ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30'
                              : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                          }`}
                        >
                          {sub.estado === 'Activa' ? 'Pausar' : 'Activar'}
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-stone-800 flex items-center gap-4 text-xs text-stone-500">
                      <span>Creada: {sub.createdAt}</span>
                      <span>·</span>
                      <span className={sub.proxima_entrega === '—' ? 'text-stone-600' : 'text-amber-400'}>
                        Próxima entrega: {sub.proxima_entrega}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {filteredSubs.length === 0 && (
                <div className="text-center py-12 text-stone-500">
                  <Users size={36} className="mx-auto mb-3 opacity-30" />
                  <p>No se encontraron suscripciones.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ORDERS ───────────────────────────────────────────────── */}
        {activeTab === 'pedidos' && (
          <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-white font-black text-xl">Gestión de Pedidos</h2>
                <p className="text-stone-500 text-sm mt-0.5">
                  {pedidos.length} pedidos ·{' '}
                  <span className="text-amber-400 font-semibold">€{totalRevenue().toFixed(2)} facturado</span>
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                  <input
                    type="text"
                    placeholder="Buscar pedido o cliente..."
                    value={orderSearch}
                    onChange={e => setOrderSearch(e.target.value)}
                    className="bg-stone-800 border border-stone-700 rounded-lg pl-8 pr-4 py-2 text-sm text-white placeholder-stone-600 focus:outline-none focus:border-amber-500 w-52"
                  />
                </div>
                <div className="relative">
                  <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                  <select
                    value={orderFilter}
                    onChange={e => setOrderFilter(e.target.value as typeof orderFilter)}
                    className="bg-stone-800 border border-stone-700 rounded-lg pl-8 pr-4 py-2 text-sm text-stone-300 focus:outline-none focus:border-amber-500 appearance-none"
                  >
                    <option value="Todos">Todos</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Pagado">Pagado</option>
                    <option value="Enviado">Enviado</option>
                    <option value="Reembolsado">Reembolsado</option>
                  </select>
                </div>
                <button
                  onClick={() => handleExport('pedidos')}
                  className="flex items-center gap-1.5 px-3 py-2 bg-stone-800 border border-stone-700 hover:border-stone-600 text-stone-400 hover:text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <Download size={13} />
                  {exportMsg || 'CSV'}
                </button>
              </div>
            </div>

            <div className="bg-stone-900 rounded-2xl border border-stone-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-stone-800 border-b border-stone-700">
                    <tr>
                      {['ID Pedido', 'Cliente', 'Productos', 'Total', 'Estado', 'Tracking', 'Tipo', 'Fecha', 'Acción'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-stone-400 uppercase tracking-wider whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800">
                    {filteredPedidos.map(pedido => {
                      const canAdvance = pedido.estado_pago === 'Pendiente' || pedido.estado_pago === 'Pagado';
                      return (
                        <tr key={pedido.id} className="hover:bg-stone-800/50 transition-colors">
                          <td className="px-4 py-4 text-amber-400 font-mono text-sm font-semibold">{pedido.id}</td>
                          <td className="px-4 py-4 text-white text-sm font-medium">{pedido.usuario}</td>
                          <td className="px-4 py-4 text-stone-400 text-xs max-w-32 truncate">{pedido.items}</td>
                          <td className="px-4 py-4 text-white font-bold">€{pedido.total.toFixed(2)}</td>
                          <td className="px-4 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${pagoColors[pedido.estado_pago]}`}>
                              {pedido.estado_pago}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-stone-400 font-mono text-xs">
                            {pedido.tracking !== '—'
                              ? <span className="text-blue-400">{pedido.tracking}</span>
                              : <span className="text-stone-600">—</span>
                            }
                          </td>
                          <td className="px-4 py-4">
                            {pedido.es_recurrente
                              ? <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded-full border border-amber-500/30">🔄 Sub</span>
                              : <span className="text-stone-500 text-xs">Puntual</span>
                            }
                          </td>
                          <td className="px-4 py-4 text-stone-400 text-sm">{pedido.fecha}</td>
                          <td className="px-4 py-4">
                            {canAdvance ? (
                              <button
                                onClick={() => advanceOrderStatus(pedido.id)}
                                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1"
                              >
                                <Truck size={11} />
                                {pedido.estado_pago === 'Pendiente' ? 'Confirmar' : 'Enviar'}
                              </button>
                            ) : (
                              <span className="flex items-center gap-1 text-xs text-stone-600">
                                <CheckCircle size={12} /> Completado
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredPedidos.length === 0 && (
                  <div className="text-center py-10 text-stone-500">
                    <Package size={36} className="mx-auto mb-3 opacity-30" />
                    <p>No se encontraron pedidos con esos filtros.</p>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4 flex gap-4 text-sm text-stone-400">
              <span>{filteredPedidos.length} pedidos mostrados</span>
              <span>·</span>
              <span className="text-amber-400 font-semibold">
                Total: €{filteredPedidos.reduce((a, p) => a + p.total, 0).toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* ── INVENTORY ────────────────────────────────────────────── */}
        {activeTab === 'inventario' && (
          <div>
            <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
              <h2 className="text-white font-black text-xl">Control de Inventario por Lotes</h2>
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <Clock size={13} />
                <span>Haz clic en «Editar» para modificar el stock en tiempo real.</span>
              </div>
            </div>
            <p className="text-stone-500 text-sm mb-8">
              Cafés en gramos (g) · Accesorios en unidades (u) ·
              Café con <span className="text-orange-400 font-semibold">+30 días</span> → descuento automático del 20%
            </p>

            {/* Note modal */}
            <AnimatePresence>
              {editingNote && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-stone-950/80 z-50 flex items-center justify-center p-4"
                  onClick={() => setEditingNote(null)}
                >
                  <motion.div
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.95 }}
                    className="bg-stone-900 border border-stone-700 rounded-2xl p-6 w-full max-w-md"
                    onClick={e => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-white font-bold flex items-center gap-2">
                        <Edit3 size={16} className="text-amber-500" /> Nota de lote
                      </h3>
                      <button onClick={() => setEditingNote(null)} className="text-stone-500 hover:text-white">
                        <X size={18} />
                      </button>
                    </div>
                    <textarea
                      value={editingNote.note}
                      onChange={e => setEditingNote({ ...editingNote, note: e.target.value })}
                      rows={3}
                      placeholder="Ej: Lote especial. Llega lunes 14. Proveedor: Exportcafé Colombia."
                      className="w-full bg-stone-800 border border-stone-700 focus:border-amber-500 rounded-xl px-4 py-3 text-white text-sm placeholder-stone-600 focus:outline-none resize-none mb-4"
                    />
                    <button
                      onClick={() => setEditingNote(null)}
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl flex items-center justify-center gap-2"
                    >
                      <Save size={15} /> Guardar nota
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Coffee inventory */}
            <h3 className="text-stone-400 text-xs uppercase tracking-widest font-semibold mb-4">
              ☕ Cafés de Especialidad
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              {inventory.filter(p => p.tipo === 'Grano').map(product => {
                const maxStock = 10000;
                const isLow = product.stock < 3000;
                const days = daysSinceRoast(product.fechaTostado);
                const isStale = days > 30;
                const isEditing = editingStock === product.id;
                const delta = stockDelta[product.id] ?? 0;

                return (
                  <motion.div
                    key={product.id}
                    layout
                    className={`bg-stone-900 rounded-2xl border p-5 ${isLow ? 'border-red-500/40' : 'border-stone-800'}`}
                  >
                    <div className="flex gap-4 mb-4">
                      <img src={product.imagen} alt={product.nombre} className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div>
                            <p className="text-amber-500 text-xs font-semibold">{product.origen}</p>
                            <h3 className="text-white font-bold text-sm leading-tight">{product.nombre}</h3>
                          </div>
                          <div className="flex gap-1 flex-wrap">
                            {isLow && <span className="px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-xs font-bold">⚠ Bajo</span>}
                            {isStale && <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-full text-xs font-bold">+30d →−20%</span>}
                          </div>
                        </div>
                        <p className="text-stone-500 text-xs mt-0.5">
                          Tostado: {product.fechaTostado} ·{' '}
                          <span className={isStale ? 'text-orange-400' : 'text-green-400'}>{days} días</span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-stone-400">Stock disponible</span>
                        <span className={`font-bold ${isLow ? 'text-red-400' : 'text-white'}`}>
                          {((product.stock + delta) / 1000).toFixed(2)} kg
                          {delta !== 0 && (
                            <span className={`ml-1 text-xs ${delta > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              ({delta > 0 ? '+' : ''}{(delta / 1000).toFixed(2)} kg)
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="w-full bg-stone-800 rounded-full h-2">
                        <motion.div
                          className={`h-2 rounded-full transition-all ${isLow ? 'bg-red-500' : ((product.stock + delta) / maxStock) > 0.6 ? 'bg-green-500' : 'bg-yellow-500'}`}
                          style={{ width: `${Math.min(((product.stock + delta) / maxStock) * 100, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-stone-600">
                        <span>0 kg</span>
                        <span>10 kg máx.</span>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isEditing && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-4 overflow-hidden"
                        >
                          <p className="text-stone-400 text-xs mb-2 font-semibold">Ajustar stock (gramos):</p>
                          <div className="flex flex-wrap gap-2">
                            {[250, 500, 1000].map(amt => (
                              <div key={amt} className="flex gap-1">
                                <button
                                  onClick={() => adjustDelta(product.id, -amt)}
                                  className="px-2 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 text-xs rounded-lg transition-colors flex items-center gap-1"
                                >
                                  <Minus size={10} /> {amt}g
                                </button>
                                <button
                                  onClick={() => adjustDelta(product.id, amt)}
                                  className="px-2 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 text-xs rounded-lg transition-colors flex items-center gap-1"
                                >
                                  <Plus size={10} /> {amt}g
                                </button>
                              </div>
                            ))}
                          </div>
                          <button
                            onClick={() => adjustDelta(product.id, 5000)}
                            className="mt-2 w-full py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1"
                          >
                            <Plus size={11} /> Añadir lote completo (+5 kg)
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex gap-2">
                      {!isEditing ? (
                        <>
                          <button
                            onClick={() => { setEditingStock(product.id); setStockDelta(p => ({ ...p, [product.id]: 0 })); }}
                            className="flex-1 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-sm rounded-lg transition-colors border border-stone-700 flex items-center justify-center gap-1"
                          >
                            <Edit3 size={13} /> Editar stock
                          </button>
                          <button
                            onClick={() => setEditingNote({ id: product.id, note: '' })}
                            className="px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 text-sm rounded-lg transition-colors border border-amber-500/30"
                            title="Añadir nota de lote"
                          >
                            <Edit3 size={14} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => applyStockDelta(product.id)}
                            className="flex-1 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 text-sm rounded-lg transition-colors flex items-center justify-center gap-1 font-semibold"
                          >
                            <Save size={13} /> Guardar cambios
                          </button>
                          <button
                            onClick={() => { setEditingStock(null); setStockDelta(p => ({ ...p, [product.id]: 0 })); }}
                            className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-400 text-sm rounded-lg transition-colors border border-stone-700"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Accessories */}
            <h3 className="text-stone-400 text-xs uppercase tracking-widest font-semibold mb-4">🔧 Accesorios</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {inventory.filter(p => p.tipo === 'Accesorio').map(product => {
                const maxUnits = 30;
                const isLow = product.stock < 5;
                const isEditing = editingStock === product.id;
                const delta = stockDelta[product.id] ?? 0;

                return (
                  <motion.div
                    key={product.id}
                    layout
                    className={`bg-stone-900 rounded-2xl border p-5 ${isLow ? 'border-red-500/40' : 'border-stone-800'}`}
                  >
                    <div className="flex gap-4 mb-4">
                      <img src={product.imagen} alt={product.nombre} className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
                      <div className="flex-1 flex items-start justify-between gap-2">
                        <div>
                          <p className="text-amber-500 text-xs">{product.origen}</p>
                          <h3 className="text-white font-bold text-sm leading-tight">{product.nombre}</h3>
                          <p className="text-stone-500 text-xs mt-0.5">€{product.precio.toFixed(2)} / unidad</p>
                        </div>
                        {isLow && (
                          <span className="px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-xs font-bold whitespace-nowrap">
                            ⚠ Stock Bajo
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-stone-400">Unidades en stock</span>
                        <span className={`font-bold ${isLow ? 'text-red-400' : 'text-white'}`}>
                          {product.stock + delta} u
                          {delta !== 0 && (
                            <span className={`ml-1 text-xs ${delta > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              ({delta > 0 ? '+' : ''}{delta})
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="w-full bg-stone-800 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${isLow ? 'bg-red-500' : ((product.stock + delta) / maxUnits) > 0.6 ? 'bg-green-500' : 'bg-yellow-500'}`}
                          style={{ width: `${Math.min(((product.stock + delta) / maxUnits) * 100, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-stone-600">
                        <span>0 u</span>
                        <span>30 u máx.</span>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isEditing && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mb-4 overflow-hidden"
                        >
                          <div className="flex gap-2">
                            {[-5, -1, 1, 5, 10].map(amt => (
                              <button
                                key={amt}
                                onClick={() => adjustDelta(product.id, amt)}
                                className={`flex-1 py-1.5 text-xs rounded-lg transition-colors font-semibold ${
                                  amt < 0
                                    ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                                    : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                                }`}
                              >
                                {amt > 0 ? '+' : ''}{amt}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex gap-2">
                      {!isEditing ? (
                        <button
                          onClick={() => { setEditingStock(product.id); setStockDelta(p => ({ ...p, [product.id]: 0 })); }}
                          className="flex-1 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-sm rounded-lg transition-colors border border-stone-700 flex items-center justify-center gap-1"
                        >
                          <Edit3 size={13} /> Editar stock
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => applyStockDelta(product.id)}
                            className="flex-1 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 text-sm rounded-lg transition-colors flex items-center justify-center gap-1 font-semibold"
                          >
                            <Save size={13} /> Guardar
                          </button>
                          <button
                            onClick={() => { setEditingStock(null); setStockDelta(p => ({ ...p, [product.id]: 0 })); }}
                            className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-400 text-sm rounded-lg transition-colors border border-stone-700"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
