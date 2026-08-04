import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Icons } from '../components/ui/Icons';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { authService } from '../services/authService';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await authService.login(email, password);
      const { token, user } = response.data;
      login(token, user);
      showToast('Successfully logged in', 'success');
      const redirectPath = user.role === 'SUPPLIER' ? '/supplier-portal' : '/dashboard';
      navigate(redirectPath, { replace: true });
    } catch (error: any) {
      showToast(error.response?.data?.error || error.message || 'Failed to login', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const targetEmail = email.trim() || 'your email';
    emailInputRef.current?.focus();
    showToast(`Password reset for ${targetEmail} has been prepared in demo mode.`, 'info');
  };

  return (
    <div className="min-h-screen flex w-full bg-surface">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-primary to-primary-container p-12 text-on-primary relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8 animate-fade-in-up">
            <div className="p-3 bg-on-primary/20 rounded-xl glass-card backdrop-blur-md">
              <Icons.Medication size={32} className="text-on-primary" />
            </div>
            <h1 className="text-display-lg font-bold">MediCore ERP</h1>
          </div>
          <p className="text-headline-sm text-on-primary/90 max-w-md animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Next-generation pharmacy management system for modern healthcare providers.
          </p>
        </div>
        
        {/* Abstract decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-fixed/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-secondary-fixed/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>

        <div className="flex flex-wrap gap-4 animate-fade-in-up relative z-10" style={{ animationDelay: '0.2s' }}>
          <Badge className="bg-on-primary/20 text-on-primary border border-on-primary/30 px-4 py-2 text-body-md backdrop-blur-sm shadow-sm hover:bg-on-primary/30 transition-colors cursor-default">Secure</Badge>
          <Badge className="bg-on-primary/20 text-on-primary border border-on-primary/30 px-4 py-2 text-body-md backdrop-blur-sm shadow-sm hover:bg-on-primary/30 transition-colors cursor-default">Real-time</Badge>
          <Badge className="bg-on-primary/20 text-on-primary border border-on-primary/30 px-4 py-2 text-body-md backdrop-blur-sm shadow-sm hover:bg-on-primary/30 transition-colors cursor-default">Cloud-Ready</Badge>
        </div>
      </div>
      
      {/* Right Panel */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 bg-surface relative">
        <div className="w-full max-w-md mx-auto animate-slide-in-right">
          <div className="text-center mb-10">
            <h2 className="text-headline-lg text-on-surface font-bold mb-2">Welcome Back</h2>
            <p className="text-on-surface-variant text-body-lg">Please sign in to your account</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <Input
              ref={emailInputRef}
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@medicore.com"
              leftIcon={<Icons.User size={20} />}
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Icons.Settings size={20} />}
              required
            />
            
            
            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="rounded text-primary focus:ring-primary w-4 h-4 border-outline-variant transition-colors"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="text-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors">Remember me</span>
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-body-sm text-primary hover:text-primary-container font-medium transition-colors"
              >
                Forgot Password?
              </button>
            </div>
            
            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isLoading}
              className="mt-6 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all transform hover:-translate-y-0.5"
            >
              Sign In
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
