import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coffee, Mail, Lock, User } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', nombre: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-stone-950 pt-20 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-amber-500 rounded-full flex items-center justify-center text-stone-950 mx-auto mb-4">
            <Coffee size={24} strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-black text-white">
            {isRegister ? 'Crear cuenta' : 'Bienvenido de vuelta'}
          </h1>
          <p className="text-stone-400 mt-2">
            {isRegister ? 'Únete a la comunidad Bean & Brew' : 'Accede a tus suscripciones y pedidos'}
          </p>
        </div>

        <div className="bg-stone-900 rounded-2xl border border-stone-800 p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-stone-400 text-sm mb-2">Nombre completo</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500" />
                  <input
                    type="text"
                    value={form.nombre}
                    onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                    placeholder="Tu nombre"
                    className="w-full bg-stone-800 border border-stone-700 text-white rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-amber-500 transition-colors placeholder:text-stone-600"
                  />
                </div>
              </div>
            )}
            <div>
              <label className="block text-stone-400 text-sm mb-2">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="tu@email.com"
                  className="w-full bg-stone-800 border border-stone-700 text-white rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-amber-500 transition-colors placeholder:text-stone-600"
                />
              </div>
            </div>
            <div>
              <label className="block text-stone-400 text-sm mb-2">Contraseña</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500" />
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full bg-stone-800 border border-stone-700 text-white rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-amber-500 transition-colors placeholder:text-stone-600"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-100"
            >
              {isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
            </button>
          </form>

          {!isRegister && (
            <button className="w-full mt-3 text-stone-500 hover:text-stone-300 text-sm transition-colors">
              ¿Olvidaste tu contraseña?
            </button>
          )}

          <div className="mt-6 pt-6 border-t border-stone-800 text-center">
            <span className="text-stone-500 text-sm">
              {isRegister ? '¿Ya tienes cuenta?' : '¿Nuevo en Bean & Brew?'}{' '}
            </span>
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-amber-400 hover:text-amber-300 text-sm font-semibold transition-colors"
            >
              {isRegister ? 'Iniciar sesión' : 'Crear cuenta gratis'}
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-stone-600 text-xs">
          Al continuar aceptas nuestros{' '}
          <a href="#" className="text-stone-500 hover:text-stone-300 transition-colors">Términos de servicio</a>
          {' '}y{' '}
          <a href="#" className="text-stone-500 hover:text-stone-300 transition-colors">Política de privacidad</a>
        </div>
      </div>
    </div>
  );
}
