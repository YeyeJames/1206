
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogIn, ShieldCheck, User as UserIcon, Lock } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const success = await login(username, password);
      if (success) {
        navigate('/');
      } else {
        setError('帳號或密碼錯誤，請重新輸入');
      }
    } catch (err) {
      setError('登入系統時發生錯誤');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cheer-yellow/10 p-4">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-cheer-yellow -skew-y-3 origin-top-left -z-10 shadow-2xl" />
      
      <div className="max-w-md w-full glass rounded-clinic border border-white shadow-2xl p-8 md:p-12 space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-4">
          <div className="inline-flex w-20 h-20 bg-white rounded-full items-center justify-center shadow-xl mb-2">
            <ShieldCheck size={40} className="text-cheer-orange" />
          </div>
          <h1 className="text-4xl font-black text-cheer-dark tracking-tighter">佳樂診所</h1>
          <p className="text-gray-500 font-medium">管理系統 · 核心登入</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="relative group">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cheer-orange transition-colors" size={20} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="使用者帳號"
                className="w-full pl-12 pr-4 py-4 bg-white/50 border-2 border-transparent focus:border-cheer-yellow rounded-2xl outline-none transition-all font-bold text-cheer-dark shadow-sm"
                required
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cheer-orange transition-colors" size={20} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="密碼"
                className="w-full pl-12 pr-4 py-4 bg-white/50 border-2 border-transparent focus:border-cheer-yellow rounded-2xl outline-none transition-all font-bold text-cheer-dark shadow-sm"
                required
              />
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-500 text-sm font-bold rounded-xl animate-bounce">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={`
              w-full py-4 bg-cheer-orange text-white rounded-2xl font-black text-xl shadow-xl shadow-cheer-orange/30
              hover:bg-cheer-orange/90 active:scale-95 transition-all flex items-center justify-center gap-3
              ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}
            `}
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>進入系統</span>
                <LogIn size={24} />
              </>
            )}
          </button>
        </form>

        <div className="text-center">
          <p className="text-xs text-gray-400 font-medium">
            &copy; 2024 Cheer Clinic Management System.<br/>v1.0.2 Stable Build
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
