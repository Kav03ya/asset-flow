import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clipboard, ShieldCheck, Mail, Lock, LogIn } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../context/AuthContext';

type RoleTab = 'Admin' | 'Asset Manager' | 'Department Head' | 'Employee';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [activeRoleTab, setActiveRoleTab] = useState<RoleTab>('Admin');
  const [email, setEmail] = useState('admin@mail.com');
  const [password, setPassword] = useState('Admin@123');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Pre-fill credentials based on selected role tab
  const handleTabChange = (role: RoleTab) => {
    setActiveRoleTab(role);
    setErrorMsg(null);
    if (role === 'Admin') {
      setEmail('admin@mail.com');
      setPassword('Admin@123');
    } else if (role === 'Asset Manager') {
      setEmail('manager@mail.com');
      setPassword('Manager@123');
    } else if (role === 'Department Head') {
      setEmail('head@mail.com');
      setPassword('Head@123');
    } else {
      setEmail('employee@mail.com');
      setPassword('Employee@123');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please verify your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-lg space-y-6">
        
        {/* System Branding Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="bg-brand-primary p-3 rounded-2xl text-white shadow-md">
            <Clipboard className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-text-primary">
            Asset<span className="text-brand-primary">Flow</span>
          </h1>
          <p className="text-sm text-brand-text-secondary">
            Enterprise Resource & Asset Lifecycle Directory
          </p>
        </div>

        {/* Auth form card */}
        <Card className="shadow-lg border border-brand-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-center">Secure Core Sign In</CardTitle>
            <CardDescription className="text-xs text-center">
              Select your role tab below to load compliance testing accounts.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-5 pt-3">
            {errorMsg && (
              <Alert variant="danger" title="Authentication Failure">
                {errorMsg}
              </Alert>
            )}

            {/* Role Tabs Switcher Grid */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {(['Admin', 'Asset Manager', 'Department Head', 'Employee'] as RoleTab[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleTabChange(role)}
                  className={`py-2 text-[10px] sm:text-xs font-semibold rounded-md transition-all ${
                    activeRoleTab === role
                      ? 'bg-white text-brand-primary shadow-sm'
                      : 'text-brand-text-secondary hover:text-brand-text-primary'
                  }`}
                >
                  {role === 'Department Head' ? 'Dept Head' : role}
                </button>
              ))}
            </div>

            {/* Login Fields Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <Input
                label="Business Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
              />
              
              <Input
                label="Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />

              {/* Developer Fast-Pass indicator */}
              <div className="bg-blue-50 border border-blue-100 p-3.5 rounded-enterprise flex items-start space-x-2.5 text-xs text-brand-text-secondary leading-relaxed">
                <ShieldCheck className="w-4.5 h-4.5 text-brand-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-brand-text-primary">Demo Quick Access Mode</span>
                  <p className="mt-0.5">
                    Credentials have been pre-filled for **{activeRoleTab}**. Click "Sign In" directly, or modify the values to test manual verification.
                  </p>
                </div>
              </div>

              <Button type="submit" loading={loading} className="w-full mt-2 py-2.5">
                <LogIn className="w-4 h-4 mr-2" /> Sign In as {activeRoleTab}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="bg-slate-50 py-3 text-[10px] text-center justify-center text-brand-text-secondary rounded-b-enterprise border-t border-brand-border">
            AssetFlow Compliance Security Policy. Unauthorized access is recorded.
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};
