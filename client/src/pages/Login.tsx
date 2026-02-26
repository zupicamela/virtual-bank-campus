import React, { useState } from 'react';
import { Wallet, Lock, User, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios, { AxiosError } from 'axios';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

 const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await axios.post('http://localhost:5001/api/login', {
        username,
        password
      });

      const loggedUser = response.data.user;

      // 1. Sačuvaj u localStorage (za F5 osvežavanje)
      localStorage.setItem('user', JSON.stringify(loggedUser));
      
      // 2. Ažuriraj stanje u App.tsx (za trenutni redirect)
      onLoginSuccess(loggedUser);
      
      // 3. Tek onda navigate
      navigate('/dashboard');
    } catch (err) {
      const axiosError = err as AxiosError<{message: string}>;
      setError(axiosError.response?.data?.message || "Serverska greška. Proverite da li je backend upaljen.");
    } 
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#ffffff] font-sans">
      <div className="max-w-md w-full p-8">
        
        {/* Logo sekcija */}
        <div className="text-center mb-10">
          <div className="bg-[#2d3a7f] w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Wallet color="#ffffff" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-[#2c3854]">
            Virtual Bank <span className="text-[#2d3a7f]">Campus</span>
          </h1>
        </div>

        {/* Error Message Box */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center gap-3 animate-shake">
            <AlertCircle size={20} className="text-red-500" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-[#2c3854] mb-2">Korisničko ime</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                className={`w-full pl-10 pr-4 py-3 border rounded-xl outline-none transition-all ${error ? 'border-red-300 focus:ring-2 focus:ring-red-100' : 'border-gray-200 focus:ring-2 focus:ring-[#2d3a7f]'}`}
                placeholder="Unesite username"
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#2c3854] mb-2">Lozinka</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="password"
                className={`w-full pl-10 pr-4 py-3 border rounded-xl outline-none transition-all ${error ? 'border-red-300 focus:ring-2 focus:ring-red-100' : 'border-gray-200 focus:ring-2 focus:ring-[#2d3a7f]'}`}
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#2d3a7f] hover:bg-[#1e2756] text-white font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            Prijavi se
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-8">
          Nemaš nalog? <span onClick={() => navigate('/register')} className="text-[#2d3a7f] font-bold cursor-pointer hover:underline">Registruj se</span>
        </p>
      </div>
    </div>
  );
};

export default Login;