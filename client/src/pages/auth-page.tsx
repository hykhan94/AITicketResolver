import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Bot, Mail, Lock, User, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("login");
  const { toast } = useToast();

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (user) {
      setLocation("/dashboard");
    }
  }, [user, setLocation]);

  const onLogin = async (data: LoginFormData) => {
    try {
      await loginMutation.mutateAsync({
        username: data.email, // Note: API expects username but we use email
        password: data.password,
      });
      toast({
        title: "Welcome back!",
        description: "You have been successfully logged in.",
      });
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const onRegister = async (data: RegisterFormData) => {
    try {
      await registerMutation.mutateAsync({
        email: data.email,
        password: data.password,
        role: "user",
        skills: [],
      });
      toast({
        title: "Account created!",
        description: "Welcome to TicketAI. You can now start creating tickets.",
      });
    } catch (error) {
      console.error("Register error:", error);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left side - Auth Forms */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                <Bot className="text-white" />
              </div>
              <span className="text-2xl font-bold text-foreground">TicketAI</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {activeTab === "login" ? "Welcome back" : "Create your account"}
              </h1>
              <p className="text-muted-foreground mt-2">
                {activeTab === "login" 
                  ? "Sign in to your account to continue" 
                  : "Join thousands of teams using AI-powered support"
                }
              </p>
            </div>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login" data-testid="tab-login">Sign In</TabsTrigger>
                  <TabsTrigger value="register" data-testid="tab-register">Sign Up</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            
            <CardContent>
              <Tabs value={activeTab} className="w-full">
                <TabsContent value="login" className="space-y-4">
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                      <FormField
                        control={loginForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input 
                                  placeholder="Enter your email" 
                                  className="pl-10"
                                  data-testid="input-login-email"
                                  {...field} 
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input 
                                  type="password" 
                                  placeholder="Enter your password" 
                                  className="pl-10"
                                  data-testid="input-login-password"
                                  {...field} 
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full gradient-primary text-white" 
                        disabled={loginMutation.isPending}
                        data-testid="button-login-submit"
                      >
                        {loginMutation.isPending ? "Signing in..." : "Sign In"}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>

                <TabsContent value="register" className="space-y-4">
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                      <FormField
                        control={registerForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input 
                                  placeholder="Enter your email" 
                                  className="pl-10"
                                  data-testid="input-register-email"
                                  {...field} 
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input 
                                  type="password" 
                                  placeholder="Choose a password" 
                                  className="pl-10"
                                  data-testid="input-register-password"
                                  {...field} 
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input 
                                  type="password" 
                                  placeholder="Confirm your password" 
                                  className="pl-10"
                                  data-testid="input-register-confirm-password"
                                  {...field} 
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full gradient-primary text-white" 
                        disabled={registerMutation.isPending}
                        data-testid="button-register-submit"
                      >
                        {registerMutation.isPending ? "Creating account..." : "Create Account"}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>

              <div className="mt-6 text-center text-sm text-muted-foreground">
                <p>By continuing, you agree to our Terms of Service and Privacy Policy.</p>
              </div>
            </CardContent>
          </Card>

          {/* Demo Credentials */}
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle className="text-sm">Demo Credentials</CardTitle>
              <CardDescription className="text-xs">
                Use these credentials to explore the platform
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs space-y-2">
              <div>
                <strong>Admin:</strong> admin@ticketai.com / admin123
              </div>
              <div>
                <strong>Moderator:</strong> moderator@ticketai.com / admin123
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right side - Hero Section */}
      <div className="hidden lg:block bg-gradient-to-br from-primary/10 via-background to-chart-2/10 p-12">
        <div className="h-full flex flex-col justify-center space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Sparkles className="mr-2 h-4 w-4" />
              AI-Powered Intelligence
            </div>
            <h2 className="text-4xl font-bold text-foreground leading-tight">
              Transform Your Support with
              <span className="gradient-primary bg-clip-text text-transparent"> Intelligent Automation</span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of teams who've reduced response times by 80% and increased customer satisfaction with our AI-powered ticket management system.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-chart-1 rounded-lg flex items-center justify-center flex-shrink-0">
                <Bot className="text-white h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-card-foreground">Smart Auto-Assignment</h3>
                <p className="text-sm text-muted-foreground">AI automatically routes tickets to the best-qualified team members based on skills and workload.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-chart-2 rounded-lg flex items-center justify-center flex-shrink-0">
                <Sparkles className="text-white h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-card-foreground">Predictive Analytics</h3>
                <p className="text-sm text-muted-foreground">Anticipate escalations and prevent customer churn with advanced sentiment analysis.</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-chart-3 rounded-lg flex items-center justify-center flex-shrink-0">
                <User className="text-white h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-card-foreground">Multi-Tenant Workspaces</h3>
                <p className="text-sm text-muted-foreground">Secure, isolated environments for different teams with role-based access control.</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-6 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-chart-2 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-card-foreground">Live Dashboard Preview</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-chart-1">89%</div>
                <div className="text-xs text-muted-foreground">Auto-Resolved</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-chart-2">2.3h</div>
                <div className="text-xs text-muted-foreground">Avg Response</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-chart-3">94%</div>
                <div className="text-xs text-muted-foreground">Satisfaction</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
