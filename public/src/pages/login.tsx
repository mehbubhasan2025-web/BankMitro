import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, RefreshCw, Fingerprint } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const navigate = useNavigate();
  const [userIdOrMobile, setUserIdOrMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Determine if input is User ID (starts with BM) or Mobile (10 digits)
      const isUserId = /^BM[SADR]\d+$/i.test(userIdOrMobile);
      const isMobile = /^[6-9]\d{9}$/.test(userIdOrMobile);

      if (!isUserId && !isMobile) {
        toast.error('Please enter a valid User ID or Mobile Number');
        setIsLoading(false);
        return;
      }

      const requestBody = isUserId
        ? { userId: userIdOrMobile.toUpperCase(), password }
        : { mobile: userIdOrMobile, password };

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store token and user data
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));

        toast.success(`Welcome ${data.data.user.fullName}!`);

        // Navigate to dashboard
        navigate('/dashboard');
      } else {
        toast.error(data.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Failed to connect to server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Background Image with Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/assets/uploads/file-1768466643149-106264234.png" 
          alt="Background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/90 via-blue-700/90 to-amber-600/90" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md">
        {/* Login Card */}
        <Card className="shadow-2xl border-white/20 bg-white/10 backdrop-blur-xl">
          <CardContent className="p-8">
            {/* Logo/Header */}
            <div className="text-center mb-8">
              <div className="flex flex-col items-center gap-3">
                <div className="h-20 w-20 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Fingerprint className="h-12 w-12 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-white">Bank Mitro</h1>
                <p className="text-white/70 text-sm">Financial Services Platform</p>
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Input
                  id="userIdOrMobile"
                  type="text"
                  placeholder="User ID or Mobile Number"
                  value={userIdOrMobile}
                  onChange={(e) => setUserIdOrMobile(e.target.value)}
                  required
                  className="h-12 text-base bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-white/40 focus:ring-white/20"
                />
                <p className="text-xs text-white/60 px-1">
                  Enter User ID (e.g., BMS001) or Mobile Number
                </p>
              </div>

              <div className="space-y-2">
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12 text-base pr-10 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-white/40 focus:ring-white/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base bg-white text-blue-700 hover:bg-white/90 font-semibold"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-white/70">
          <p>© 2026 Bank Mitro. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
