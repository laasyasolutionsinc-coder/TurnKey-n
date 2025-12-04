import React, { useState, useContext, useEffect } from 'react';
import { Eye, EyeOff, UserCircle, Briefcase, Mail, Lock, CheckSquare, Square } from 'lucide-react';
import { DataContext } from '../App';
import { UserRole, User } from '../types';
import { PasswordStrengthMeter } from './DashboardComponents';

const SocialButton: React.FC<{ provider: string; color: string }> = ({ provider, color }) => (
  <button className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition font-medium text-slate-600 text-sm`}>
    <span className={`w-4 h-4 rounded-full ${color}`} />
    {provider}
  </button>
);

export const AuthScreen: React.FC = () => {
  const context = useContext(DataContext);
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>(UserRole.EMPLOYER);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [employerName, setEmployerName] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Password Policy Logic
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('turnkey_remember_email');
    if (saved) {
      setEmail(saved);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (rememberMe) localStorage.setItem('turnkey_remember_email', email);
    else localStorage.removeItem('turnkey_remember_email');

    const success = context?.login(email, role);
    if (!success) alert('Invalid credentials or role mismatch.');
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passwordRegex.test(password)) {
      setPasswordError('Password does not meet requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    if (role === UserRole.EMPLOYER) {
      const newUser: User = {
        id: `emp_${Date.now()}`,
        name: employerName,
        email,
        password,
        role: UserRole.EMPLOYER
      };
      context?.addUser(newUser);
      alert('Employer Account Created! Please Login.');
      setIsLogin(true);
    }
  };

  const handleForgotPassword = () => {
    const emailInput = prompt("Enter your registered email to reset password:");
    if (emailInput) alert(`Password reset link sent to ${emailInput}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
        {/* Header / Tabs */}
        <div className="flex text-sm font-semibold border-b">
          <button 
            onClick={() => setRole(UserRole.EMPLOYER)}
            className={`flex-1 py-4 text-center transition-colors ${role === UserRole.EMPLOYER ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Employer
          </button>
          <button 
            onClick={() => { setRole(UserRole.EMPLOYEE); setIsLogin(true); }} // Employees can't signup here publicly in this model
            className={`flex-1 py-4 text-center transition-colors ${role === UserRole.EMPLOYEE ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Employee
          </button>
        </div>

        <div className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-800">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="text-slate-500 text-sm mt-1">{role === UserRole.EMPLOYER ? 'Manage your workforce efficiently' : 'Access your tasks and requests'}</p>
          </div>

          <form onSubmit={isLogin ? handleLogin : handleSignup} className="space-y-4">
            
            {!isLogin && role === UserRole.EMPLOYER && (
              <div className="relative">
                <UserCircle className="absolute left-3 top-3.5 text-slate-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Company / Employer Name"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                  value={employerName}
                  onChange={e => setEmployerName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-slate-400" size={20} />
              <input 
                type="email" 
                placeholder="Email Address"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-slate-400" size={20} />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Password"
                className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                value={password}
                onChange={e => { setPassword(e.target.value); setPasswordError(''); }}
                required
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            
            {!isLogin && (
              <>
                 <PasswordStrengthMeter password={password} />
                 <div className="relative">
                  <Lock className="absolute left-3 top-3.5 text-slate-400" size={20} />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Confirm Password"
                    className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                {passwordError && <p className="text-xs text-red-500">{passwordError}</p>}
                <p className="text-xs text-slate-400">Policy: 8+ chars, 1 Uppercase, 1 Lowercase, 1 Number, 1 Special.</p>
              </>
            )}

            {isLogin && (
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={() => setRememberMe(!rememberMe)} className="flex items-center gap-2 text-slate-600 hover:text-slate-900">
                  {rememberMe ? <CheckSquare size={16} className="text-blue-600" /> : <Square size={16} />}
                  Remember Me
                </button>
                <button type="button" onClick={handleForgotPassword} className="text-blue-600 hover:underline">Forgot Password?</button>
              </div>
            )}

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition shadow-lg shadow-blue-200">
              {isLogin ? 'Login' : 'Create Account'}
            </button>
          </form>

          {/* Social Logins */}
          {isLogin && (
            <div className="mt-8">
              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-slate-500">Or continue with</span></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <SocialButton provider="Google" color="bg-red-500" />
                <SocialButton provider="Facebook" color="bg-blue-600" />
                <SocialButton provider="Instagram" color="bg-pink-500" />
                <SocialButton provider="Apple" color="bg-black" />
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="mt-6 text-center text-sm space-y-2">
            {role === UserRole.EMPLOYER && (
              <p>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button onClick={() => setIsLogin(!isLogin)} className="text-blue-600 font-bold hover:underline">
                  {isLogin ? 'Sign Up' : 'Login'}
                </button>
              </p>
            )}
            
            <button onClick={() => context?.setGuest()} className="text-slate-500 hover:text-slate-800 underline">
              Continue as Guest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
