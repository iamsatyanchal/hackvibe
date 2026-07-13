
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, Users, Star, Code2, Rocket } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { signUp, user } = useAuth();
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
    
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      toast({
        title: "All Fields Required",
        description: "Please fill in all the fields.",
        variant: "destructive"
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Passwords Don't Match",
        description: "Please make sure both passwords are the same.",
        variant: "destructive"
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await signUp(formData.email, formData.password, formData.name);
      
      if (error) {
        if (error.message.includes('User already registered')) {
          toast({
            title: "Account Already Exists",
            description: "An account with this email already exists. Please sign in instead.",
            variant: "destructive"
          });
        } else if (error.message.includes('Password should be at least')) {
          toast({
            title: "Password Too Weak",
            description: "Password should be at least 6 characters long.",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Signup Failed",
            description: error.message || "An error occurred during signup.",
            variant: "destructive"
          });
        }
      } else {
        toast({
          title: "Account Created!",
          description: "Please check your email for a confirmation link.",
        });
        // Don't navigate immediately - wait for email confirmation
      }
    } catch (error) {
      toast({
        title: "Signup Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

 return (
  <div className="min-h-screen bg-background px-8 lg:px-16">
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center py-12">

      {/* Logo */}
      <div className="mb-14">
        <Link to="/" className="inline-flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
            <span className="font-bold text-primary-foreground">HV</span>
          </div>

          <div>
            <h1 className="font-semibold text-xl">
              HackVibe
            </h1>
            <p className="text-sm text-muted-foreground">
              Studio
            </p>
          </div>
        </Link>
      </div>

      {/* Heading */}
      <div className="max-w-3xl">
        <h2 className="text-5xl font-bold tracking-tight">
          Create your account.
        </h2>

        <p className="mt-4 text-lg text-muted-foreground">
          Join HackVibe and start building projects, collaborating with teammates
          and shipping faster.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-16 space-y-10"
      >
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">

          {/* Name */}

          <div>
            <label
              htmlFor="name"
              className="mb-3 block text-sm font-medium"
            >
              Full Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleInputChange}
              disabled={isLoading}
              placeholder="John Doe"
              className="w-full border-b border-border bg-transparent px-0 py-4 outline-none transition-colors focus:border-foreground"
            />
          </div>

          {/* Email */}

          <div>
            <label
              htmlFor="email"
              className="mb-3 block text-sm font-medium"
            >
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
              placeholder="john@example.com"
              className="w-full border-b border-border bg-transparent px-0 py-4 outline-none transition-colors focus:border-foreground"
            />
          </div>

          {/* Password */}

          <div>
            <label
              htmlFor="password"
              className="mb-3 block text-sm font-medium"
            >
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
                placeholder="Minimum 6 characters"
                className="w-full border-b border-border bg-transparent px-0 py-4 pr-10 outline-none transition-colors focus:border-foreground"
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

          {/* Confirm */}

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-3 block text-sm font-medium"
            >
              Confirm Password
            </label>

            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                value={formData.confirmPassword}
                onChange={handleInputChange}
                disabled={isLoading}
                placeholder="Repeat password"
                className="w-full border-b border-border bg-transparent px-0 py-4 pr-10 outline-none transition-colors focus:border-foreground"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}

        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">

          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-foreground hover:underline"
            >
              Sign in
            </Link>
          </p>

          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            {isLoading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </div>

      </form>

    </div>
  </div>
);
};

export default Signup;
