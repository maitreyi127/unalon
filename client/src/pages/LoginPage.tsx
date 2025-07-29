import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async () => {
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        // For demo purposes, auto-login after registration
        // In real app, would register then login
        await login(email, password);
      }
      toast({ title: "Welcome to Unalon!" });
    } catch (error) {
      toast({ 
        title: "Authentication failed", 
        description: "Please check your credentials and try again.",
        variant: "destructive" 
      });
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    try {
      await login(demoEmail, 'demo');
      toast({ title: "Welcome to Unalon!" });
    } catch (error) {
      toast({ 
        title: "Demo login failed", 
        description: "Please try again.",
        variant: "destructive" 
      });
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-white overflow-x-hidden">
      {/* Centered heading content */}
      <div className="flex flex-col flex-grow items-center justify-center text-center px-4">
        <div className="max-w-[480px] mx-auto">
          <h2 className="text-unalon-900 text-[64px] font-black leading-none unalon-logo">
            unalon
          </h2>
          <h2 
            className="text-unalon-900 tracking-widest text-[15px] font-light uppercase mt-0.5 ml-12"
            style={{ letterSpacing: '0.2em' }}
          >
            NEVER DO IT ALONE
          </h2>
        </div>
      </div>

      {/* Auth Form or Demo Buttons */}
      <div className="pb-10">
        <div className="flex justify-center">
          <div className="flex flex-1 gap-3 max-w-[480px] flex-col items-stretch px-4 py-3 mx-auto">
            {/* Demo Login Buttons */}
            <button
              onClick={() => handleDemoLogin('ethan@example.com')}
              className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-5 bg-black text-white text-base font-bold leading-normal tracking-[0.015em] w-full button-effect"
            >
              <span className="truncate">Continue as Ethan (Demo)</span>
            </button>
            <button
              onClick={() => handleDemoLogin('sarah@example.com')}
              className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-5 bg-blue-600 text-white text-base font-bold leading-normal tracking-[0.015em] w-full button-effect"
            >
              <span className="truncate">Continue as Sarah (Demo)</span>
            </button>
            <button
              onClick={() => handleDemoLogin('marcus@example.com')}
              className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-5 bg-black text-white text-base font-bold leading-normal tracking-[0.015em] w-full button-effect"
            >
              <span className="truncate">Continue as Marcus (Demo)</span>
            </button>
          </div>
        </div>
        <p className="text-black text-sm font-normal leading-normal pb-3 pt-1 px-4 text-center underline">
          By continuing, you agree to our Terms and Conditions
        </p>
      </div>
    </div>
  );
}
