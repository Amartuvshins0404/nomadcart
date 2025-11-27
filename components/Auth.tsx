
import React, { useState } from 'react';
import { Smartphone, Lock, User, ArrowRight, ShieldCheck } from 'lucide-react';

interface AuthProps {
  onLogin: (role: 'USER' | 'ADMIN', name: string) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) return alert("Бүх талбарыг бөглөнө үү");
    if (isRegistering && !name) return alert("Нэрээ оруулна уу");
    if (phone.length < 8) return alert("Утасны дугаараа зөв оруулна уу");

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      onLogin('USER', name || 'Nomad User');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-brand-blue/20 rounded-full blur-[100px]" />
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[100px]" />
      </div>

      <div className="bg-gray-800/50 backdrop-blur-xl border border-gray-700 w-full max-w-md p-8 rounded-3xl shadow-2xl relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-blue rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-500/30">
            <span className="text-3xl font-bold text-white">N</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">NomadCart</h1>
          <p className="text-gray-400">Монголын Шилдэг Дэлгүүр</p>
        </div>

        {/* Demo Buttons */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <button
            onClick={() => onLogin('USER', 'Бат-Эрдэнэ')}
            className="flex flex-col items-center justify-center p-3 rounded-xl bg-gray-700/50 hover:bg-gray-700 border border-gray-600 hover:border-gray-500 transition-all group"
          >
            <User className="text-gray-400 group-hover:text-white mb-1" size={20} />
            <span className="text-xs font-bold text-gray-400 group-hover:text-white">Туршилтын Хэрэглэгч</span>
          </button>
          <button
            onClick={() => onLogin('ADMIN', 'Админ')}
            className="flex flex-col items-center justify-center p-3 rounded-xl bg-gray-700/50 hover:bg-gray-700 border border-gray-600 hover:border-gray-500 transition-all group"
          >
            <ShieldCheck className="text-gray-400 group-hover:text-brand-blue mb-1" size={20} />
            <span className="text-xs font-bold text-gray-400 group-hover:text-white">Туршилтын Админ</span>
          </button>
        </div>

        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-gray-800 text-gray-500">Эсвэл утсаар нэвтрэх</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Бүтэн Нэр</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Бат-Эрдэнэ"
                  className="w-full bg-gray-900/50 border border-gray-600 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase ml-1">Утасны Дугаар</label>
            <div className="relative">
              <Smartphone className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="88110000"
                maxLength={8}
                className="w-full bg-gray-900/50 border border-gray-600 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase ml-1">Нууц Үг</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-gray-400 w-5 h-5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-900/50 border border-gray-600 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-blue hover:bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-900/20 transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {isRegistering ? 'Бүртгүүлэх' : 'Нэвтрэх'} <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-400 text-sm">
            {isRegistering ? 'Бүртгэлтэй юу?' : "Хаяг байхгүй юу?"}{' '}
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-brand-blue font-bold hover:underline"
            >
              {isRegistering ? 'Нэвтрэх' : 'Бүртгүүлэх'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};