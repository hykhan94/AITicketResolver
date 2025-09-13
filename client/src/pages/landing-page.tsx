import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme/theme-provider";
import { 
  Bot, 
  Rocket, 
  Play, 
  CheckCircle, 
  Shield, 
  Clock, 
  Sparkles,
  ChartLine,
  Lightbulb,
  AlertTriangle,
  Users,
  BarChart3,
  CreditCard,
  Calendar,
  Headphones,
  Twitter,
  Linkedin,
  Github,
  Moon,
  Sun
} from "lucide-react";

export default function LandingPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (user) {
      setLocation("/dashboard");
    }
  }, [user, setLocation]);

  const handleGetStarted = () => {
    setLocation("/auth");
  };

  const handleScrollTo = (elementId: string) => {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                <Bot className="text-white text-sm" />
              </div>
              <span className="text-xl font-bold text-foreground">TicketAI</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <button onClick={() => handleScrollTo("features")} className="text-muted-foreground hover:text-foreground transition-colors">Features</button>
              <button onClick={() => handleScrollTo("dashboard")} className="text-muted-foreground hover:text-foreground transition-colors">Dashboard</button>
              <button onClick={() => handleScrollTo("pricing")} className="text-muted-foreground hover:text-foreground transition-colors">Pricing</button>
              <a href="#docs" className="text-muted-foreground hover:text-foreground transition-colors">Docs</a>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                data-testid="button-theme-toggle"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleGetStarted} data-testid="button-sign-in">
                Sign In
              </Button>
              <Button onClick={handleGetStarted} size="sm" data-testid="button-get-started">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-background via-background to-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI-Powered Intelligence
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                  <span className="text-foreground">Smart Ticket</span>
                  <span className="gradient-primary bg-clip-text text-transparent"> Management</span>
                  <br /><span className="text-foreground">Powered by AI</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Transform your support workflow with intelligent ticket routing, priority detection, and automated assignment. Let AI handle the complexity while you focus on solving problems.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="px-8 py-4 gradient-primary text-white font-semibold hover:opacity-90" onClick={handleGetStarted} data-testid="button-start-trial">
                  <Rocket className="mr-2 h-4 w-4" />
                  Start Free Trial
                </Button>
                <Button variant="outline" className="px-8 py-4 font-semibold" data-testid="button-watch-demo">
                  <Play className="mr-2 h-4 w-4" />
                  Watch Demo
                </Button>
              </div>

              <div className="flex items-center space-x-8 pt-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="text-chart-2 h-4 w-4" />
                  <span className="text-sm text-muted-foreground">99.9% Uptime</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="text-chart-2 h-4 w-4" />
                  <span className="text-sm text-muted-foreground">SOC 2 Compliant</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="text-chart-2 h-4 w-4" />
                  <span className="text-sm text-muted-foreground">24/7 Support</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative bg-card rounded-2xl shadow-2xl p-6 animate-float">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-card-foreground">AI Analytics Dashboard</h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-chart-2 rounded-full animate-pulse"></div>
                      <span className="text-xs text-muted-foreground">Live</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="stat-card rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-chart-1">89%</div>
                      <div className="text-xs text-muted-foreground">Auto-Resolved</div>
                    </div>
                    <div className="stat-card rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-chart-2">2.3s</div>
                      <div className="text-xs text-muted-foreground">Avg Response</div>
                    </div>
                    <div className="stat-card rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-chart-3">94%</div>
                      <div className="text-xs text-muted-foreground">Satisfaction</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <span className="text-sm font-medium">Database Connection Issue</span>
                      </div>
                      <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">High</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                        <span className="text-sm font-medium">Login Authentication Bug</span>
                      </div>
                      <span className="text-xs bg-chart-3/20 text-chart-3 px-2 py-1 rounded">Medium</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 glass-card rounded-full p-3 animate-pulse">
                <Bot className="text-primary text-lg" />
              </div>
              <div className="absolute -bottom-4 -left-4 glass-card rounded-full p-3 animate-pulse" style={{animationDelay: "1s"}}>
                <Sparkles className="text-chart-2 text-lg" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-foreground">
              AI-First Features That
              <span className="gradient-secondary bg-clip-text text-transparent"> Scale Support</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Leverage advanced AI capabilities to automate routine tasks and provide intelligent insights for better customer support.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Bot,
                title: "Smart Auto-Assignment",
                description: "AI automatically routes tickets to the most qualified team members based on skills, workload, and expertise matching.",
                color: "gradient-primary"
              },
              {
                icon: ChartLine,
                title: "Sentiment Analysis",
                description: "Real-time emotion detection helps prioritize urgent issues and identify customer satisfaction trends.",
                color: "bg-chart-1"
              },
              {
                icon: Lightbulb,
                title: "Auto-Suggestions",
                description: "AI analyzes ticket content and suggests relevant solutions from your knowledge base and past resolutions.",
                color: "bg-chart-2"
              },
              {
                icon: AlertTriangle,
                title: "Escalation Prediction",
                description: "Predict which tickets are likely to escalate and take proactive measures to prevent customer churn.",
                color: "bg-chart-3"
              },
              {
                icon: Users,
                title: "Multi-Tenant Support",
                description: "Separate workspaces for different teams with role-based access control and customizable workflows.",
                color: "bg-chart-4"
              },
              {
                icon: BarChart3,
                title: "Real-Time Analytics",
                description: "Live dashboards with actionable insights, performance metrics, and team productivity analytics.",
                color: "bg-chart-5"
              }
            ].map((feature, index) => (
              <div key={index} className="feature-card bg-card rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300">
                <div className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                  <feature.icon className="text-white text-xl" />
                </div>
                <h3 className="text-xl font-semibold text-card-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground mb-4">{feature.description}</p>
                <div className="flex items-center text-primary text-sm font-medium">
                  <span>Learn more</span>
                  <span className="ml-2">→</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section id="dashboard" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-foreground">
              Intuitive Dashboard
              <span className="gradient-primary bg-clip-text text-transparent"> Built for Scale</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Experience a modern, responsive interface designed for efficiency and clarity. Every element is crafted to enhance productivity.
            </p>
          </div>

          <div className="bg-card rounded-2xl shadow-2xl overflow-hidden">
            <div className="border-b border-border p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <h3 className="text-xl font-semibold text-card-foreground">Support Dashboard</h3>
                  <div className="flex items-center space-x-2 px-3 py-1 bg-chart-2/20 text-chart-2 rounded-full text-sm">
                    <div className="w-2 h-2 bg-chart-2 rounded-full animate-pulse"></div>
                    <span>Live Updates</span>
                  </div>
                </div>
                <Button className="gradient-primary text-white" data-testid="button-new-ticket">
                  <span className="mr-2">+</span>
                  New Ticket
                </Button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: "Open Tickets", value: "24", icon: "🎫", trend: "↓12%" },
                  { label: "Avg Response", value: "2.3h", icon: "⏰", trend: "↑8%" },
                  { label: "Satisfaction", value: "94%", icon: "😊", trend: "↑3%" },
                  { label: "AI Auto-Resolved", value: "89%", icon: "🤖", trend: "↑15%" },
                ].map((stat, index) => (
                  <div key={index} className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                        <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      </div>
                      <div className="text-2xl">{stat.icon}</div>
                    </div>
                    <div className="flex items-center mt-2 text-sm">
                      <span className="text-chart-2">{stat.trend} vs last week</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-muted/30 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h4 className="font-semibold text-card-foreground">Recent Tickets</h4>
                </div>
                <div className="divide-y divide-border">
                  {[
                    { id: "#TK-001", title: "Database connection timeout issues", priority: "High", status: "Open" },
                    { id: "#TK-002", title: "User authentication not working", priority: "Medium", status: "In Progress" },
                    { id: "#TK-003", title: "Feature request: Dark mode toggle", priority: "Low", status: "Resolved" },
                  ].map((ticket, index) => (
                    <div key={index} className="px-6 py-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <span className="font-medium text-card-foreground">{ticket.id}</span>
                          <span className="font-medium text-card-foreground">{ticket.title}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            ticket.priority === "High" ? "bg-primary/20 text-primary" :
                            ticket.priority === "Medium" ? "bg-chart-3/20 text-chart-3" :
                            "bg-chart-2/20 text-chart-2"
                          }`}>
                            {ticket.priority}
                          </span>
                          <span className="text-sm text-muted-foreground">{ticket.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-foreground">
              Simple, Transparent
              <span className="gradient-primary bg-clip-text text-transparent"> Pricing</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the perfect plan for your team size and requirements. All plans include our core AI features.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: "Starter",
                price: "$29",
                description: "Perfect for small teams getting started with AI support",
                features: ["Up to 5 agents", "Basic AI auto-assignment", "Email integration", "Standard reporting", "24/7 email support"],
                popular: false
              },
              {
                name: "Professional",
                price: "$79",
                description: "Advanced AI features for growing support teams",
                features: ["Up to 25 agents", "Advanced AI with sentiment analysis", "Multi-channel integration", "Real-time analytics dashboard", "Escalation prediction", "Priority phone support"],
                popular: true
              },
              {
                name: "Enterprise",
                price: "Custom",
                description: "Enterprise-grade features for large organizations",
                features: ["Unlimited agents", "Custom AI model training", "White-label solution", "Advanced security & compliance", "Dedicated customer success manager"],
                popular: false
              }
            ].map((plan, index) => (
              <div key={index} className={`bg-card rounded-xl p-8 shadow-sm border ${plan.popular ? "border-2 border-primary relative" : "border-border"}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <div className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                      Most Popular
                    </div>
                  </div>
                )}
                
                <div className="text-center space-y-4">
                  <h3 className="text-xl font-semibold text-card-foreground">{plan.name}</h3>
                  <div className="space-y-1">
                    <div className="text-4xl font-bold text-card-foreground">{plan.price}</div>
                    <div className="text-sm text-muted-foreground">{plan.price !== "Custom" ? "per agent/month" : "contact sales"}</div>
                  </div>
                  <p className="text-muted-foreground text-sm">{plan.description}</p>
                </div>
                
                <div className="space-y-4 mt-8">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center space-x-3">
                      <CheckCircle className="text-chart-2 h-4 w-4" />
                      <span className="text-sm text-card-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
                
                <Button 
                  className={`w-full mt-8 ${plan.popular ? "gradient-primary text-white" : "border border-border text-card-foreground hover:bg-muted"}`}
                  variant={plan.popular ? "default" : "outline"}
                  onClick={handleGetStarted}
                  data-testid={`button-plan-${plan.name.toLowerCase()}`}
                >
                  {plan.price === "Custom" ? "Contact Sales" : "Start Free Trial"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-chart-2/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-4xl lg:text-5xl font-bold text-foreground">
                Ready to Transform Your
                <span className="gradient-primary bg-clip-text text-transparent"> Support Experience?</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join thousands of teams already using TicketAI to deliver exceptional customer support with the power of artificial intelligence.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="px-8 py-4 gradient-primary text-white font-semibold hover:opacity-90" onClick={handleGetStarted} data-testid="button-cta-trial">
                <Rocket className="mr-2 h-4 w-4" />
                Start Your Free 14-Day Trial
              </Button>
              <Button variant="outline" className="px-8 py-4 font-semibold" data-testid="button-cta-demo">
                <Calendar className="mr-2 h-4 w-4" />
                Schedule a Demo
              </Button>
            </div>

            <div className="flex items-center justify-center space-x-8 pt-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-4 w-4" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span>14-day free trial</span>
              </div>
              <div className="flex items-center space-x-2">
                <Headphones className="h-4 w-4" />
                <span>24/7 support</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                  <Bot className="text-white text-sm" />
                </div>
                <span className="text-xl font-bold text-card-foreground">TicketAI</span>
              </div>
              <p className="text-muted-foreground text-sm">
                Intelligent ticket management powered by AI. Transform your customer support with automated workflows and smart insights.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <Linkedin className="h-5 w-5" />
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <Github className="h-5 w-5" />
                </a>
              </div>
            </div>

            {[
              {
                title: "Product",
                links: ["Features", "Pricing", "Integrations", "API"]
              },
              {
                title: "Resources", 
                links: ["Documentation", "Help Center", "Blog", "Community"]
              },
              {
                title: "Company",
                links: ["About", "Careers", "Contact", "Privacy"]
              }
            ].map((section, index) => (
              <div key={index}>
                <h4 className="font-semibold text-card-foreground mb-4">{section.title}</h4>
                <ul className="space-y-2 text-sm">
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a href="#" className="text-muted-foreground hover:text-card-foreground transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">
              © 2024 TicketAI. All rights reserved.
            </p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <a href="#" className="text-sm text-muted-foreground hover:text-card-foreground transition-colors">Terms</a>
              <a href="#" className="text-sm text-muted-foreground hover:text-card-foreground transition-colors">Privacy</a>
              <a href="#" className="text-sm text-muted-foreground hover:text-card-foreground transition-colors">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
