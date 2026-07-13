
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Users, Star, Code2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { signIn, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);



  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

 

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast({
        title: "Fields Required",
        description: "Please enter both email and password.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await signIn(formData.email, formData.password);
      
      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          toast({
            title: "Login Failed",
            description: "Invalid email or password. Please check your credentials.",
            variant: "destructive"
          });
        } else if (error.message.includes('Email not confirmed')) {
          toast({
            title: "Email Not Confirmed",
            description: "Please check your email and click the confirmation link.",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Login Failed",
            description: error.message || "An error occurred during login.",
            variant: "destructive"
          });
        }
      } else {
        toast({
          title: "Login Successful!",
          description: "Welcome back to HackVibe.",
        });
        navigate('/');
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

return (
  <div className="min-h-screen bg-background px-8 lg:px-16">
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center">

      <div className="mb-16">
        <Link to="/" className="inline-flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
            <span className="font-bold text-primary-foreground">HV</span>
          </div>

          <div>
            <h1 className="font-semibold text-xl">HackVibe</h1>
            <p className="text-sm text-muted-foreground">
              Studio
            </p>
          </div>
        </Link>
      </div>

      <div className="max-w-2xl">
        <h2 className="text-5xl font-bold tracking-tight">
          Welcome back.
        </h2>

        <p className="mt-4 text-lg text-muted-foreground">
          Continue building, collaborating and shipping your next hackathon
          project.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-16 space-y-8"
      >
        <div className="grid gap-8 md:grid-cols-2">

          <div>
            <label className="mb-3 block text-sm font-medium">
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              disabled={isLoading}
              placeholder="you@example.com"
              className="w-full border-b border-border bg-transparent px-0 py-4 outline-none focus:border-foreground"
            />
          </div>

          <div>
            <label className="mb-3 block text-sm font-medium">
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleInputChange}
                disabled={isLoading}
                placeholder="••••••••"
                className="w-full border-b border-border bg-transparent px-0 py-4 pr-10 outline-none focus:border-foreground"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

        </div>

        <div className="flex items-center justify-between pt-4">

           <p className="text-muted-foreground">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="font-medium text-foreground"
          >
            Create one
          </Link>
        </p>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 rounded-lg"
          >
            <LogIn className="h-4 w-4" />
            {isLoading ? "Signing In..." : "Sign In"}
          </button>

        </div>

      </form>


    </div>
  </div>
);
};

export default Login;
