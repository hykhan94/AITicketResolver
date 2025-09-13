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
  Video,
  Star,
  UserCheck,
  Award,
  MessageSquare,
  DollarSign,
  Bell,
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
              <button onClick={() => handleScrollTo("features")} className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-features">Features</button>
              <button onClick={() => handleScrollTo("dashboard")} className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-how-it-works">How It Works</button>
              <button onClick={() => handleScrollTo("pricing")} className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-pricing">Pricing</button>
              <button onClick={() => handleScrollTo("features")} className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-help">Help</button>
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
                  Expert Marketplace
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                  <span className="text-foreground">Connect with</span>
                  <span className="gradient-primary bg-clip-text text-transparent"> Experts</span>
                  <br /><span className="text-foreground">Get Instant Help</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Skip the waiting game. Describe your problem and get instantly matched with verified experts who can help you solve it through live video meetings. Pay only for successful resolutions.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="px-8 py-4 gradient-primary text-white font-semibold hover:opacity-90" onClick={handleGetStarted} data-testid="button-get-help">
                  <Rocket className="mr-2 h-4 w-4" />
                  Get Help Now
                </Button>
                <Button variant="outline" className="px-8 py-4 font-semibold" onClick={handleGetStarted} data-testid="button-become-expert">
                  <Play className="mr-2 h-4 w-4" />
                  Become an Expert
                </Button>
              </div>

              <div className="flex items-center space-x-8 pt-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="text-chart-2 h-4 w-4" />
                  <span className="text-sm text-muted-foreground">Verified Experts</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="text-chart-2 h-4 w-4" />
                  <span className="text-sm text-muted-foreground">Secure Payments</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="text-chart-2 h-4 w-4" />
                  <span className="text-sm text-muted-foreground">Instant Matching</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative bg-card rounded-2xl shadow-2xl p-6 animate-float">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-card-foreground">Expert Marketplace Stats</h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-chart-2 rounded-full animate-pulse"></div>
                      <span className="text-xs text-muted-foreground">Live</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="stat-card rounded-lg p-4 text-center" data-testid="stat-success-rate">
                      <div className="text-2xl font-bold text-chart-1">98%</div>
                      <div className="text-xs text-muted-foreground">Success Rate</div>
                    </div>
                    <div className="stat-card rounded-lg p-4 text-center" data-testid="stat-match-time">
                      <div className="text-2xl font-bold text-chart-2">12min</div>
                      <div className="text-xs text-muted-foreground">Avg Match Time</div>
                    </div>
                    <div className="stat-card rounded-lg p-4 text-center" data-testid="stat-expert-rating">
                      <div className="text-2xl font-bold text-chart-3">4.9★</div>
                      <div className="text-xs text-muted-foreground">Expert Rating</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                        <span className="text-sm font-medium">React Performance Issues</span>
                      </div>
                      <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">$150/hr</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                        <span className="text-sm font-medium">AWS Architecture Review</span>
                      </div>
                      <span className="text-xs bg-chart-3/20 text-chart-3 px-2 py-1 rounded">$200/hr</span>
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
              Smart Features That
              <span className="gradient-secondary bg-clip-text text-transparent"> Connect Experts</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              AI-powered matching connects you with the right expert instantly, while secure video meetings and payment processing ensure a smooth experience.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: UserCheck,
                title: "Verified Expert Profiles",
                description: "Browse detailed profiles with verified credentials, ratings, reviews, and expertise areas. Every expert is thoroughly vetted for quality assurance.",
                color: "gradient-primary"
              },
              {
                icon: Bot,
                title: "AI-Powered Skill Matching",
                description: "Our intelligent system analyzes your problem and instantly matches you with experts who have the exact skills and experience you need.",
                color: "bg-chart-1"
              },
              {
                icon: Video,
                title: "Instant Video Meetings",
                description: "Connect with experts through high-quality video calls with screen sharing capabilities. Book instantly or schedule for later.",
                color: "bg-chart-2"
              },
              {
                icon: Shield,
                title: "Secure Escrow Payments",
                description: "Protected payments through Stripe with escrow system. Pay only when your problem is successfully resolved to your satisfaction.",
                color: "bg-chart-3"
              },
              {
                icon: Star,
                title: "Quality Guarantees",
                description: "Built-in dispute resolution and satisfaction guarantees. If you're not happy with the session, get your money back.",
                color: "bg-chart-4"
              },
              {
                icon: Award,
                title: "Expert Earnings & Reviews",
                description: "Transparent rating system and competitive payouts for experts. Build your reputation and earn based on successful problem resolutions.",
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

      {/* How It Works Section */}
      <section id="dashboard" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-foreground">
              How It
              <span className="gradient-primary bg-clip-text text-transparent"> Works</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get help in minutes with our streamlined expert matching process. From problem to solution in just a few clicks.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* For Help Seekers */}
            <div className="space-y-8">
              <div className="text-center lg:text-left">
                <h3 className="text-2xl font-bold text-foreground mb-4">For Help Seekers</h3>
                <p className="text-muted-foreground">Get instant expert help through our simple 4-step process</p>
              </div>
              
              <div className="space-y-6">
                {[
                  {
                    step: "1",
                    title: "Describe Your Problem",
                    description: "Tell us what you need help with. Our AI analyzes your request to understand the skills required.",
                    icon: MessageSquare
                  },
                  {
                    step: "2",
                    title: "Get Matched Instantly",
                    description: "AI instantly finds available experts with the right skills. Browse profiles, ratings, and hourly rates.",
                    icon: Bot
                  },
                  {
                    step: "3",
                    title: "Book & Meet",
                    description: "Schedule immediately or book for later. Join high-quality video calls with screen sharing.",
                    icon: Video
                  },
                  {
                    step: "4",
                    title: "Pay on Success",
                    description: "Secure escrow payment. Only pay when your problem is resolved to your satisfaction.",
                    icon: CheckCircle
                  }
                ].map((item, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                      {item.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <item.icon className="w-5 h-5 text-primary" />
                        <h4 className="font-semibold text-foreground">{item.title}</h4>
                      </div>
                      <p className="text-muted-foreground text-sm">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button className="gradient-primary text-white w-full" onClick={handleGetStarted} data-testid="button-get-help-steps">
                <Rocket className="mr-2 h-4 w-4" />
                Start Getting Help
              </Button>
            </div>

            {/* For Experts */}
            <div className="space-y-8">
              <div className="text-center lg:text-left">
                <h3 className="text-2xl font-bold text-foreground mb-4">For Experts</h3>
                <p className="text-muted-foreground">Share your expertise and earn money helping others</p>
              </div>
              
              <div className="space-y-6">
                {[
                  {
                    step: "1",
                    title: "Create Expert Profile",
                    description: "Verify your credentials and showcase your skills. Set your hourly rate and availability.",
                    icon: UserCheck
                  },
                  {
                    step: "2",
                    title: "Get Matched to Requests",
                    description: "Receive notifications for problems that match your expertise. Choose which requests to accept.",
                    icon: Bell
                  },
                  {
                    step: "3",
                    title: "Help & Solve",
                    description: "Connect with clients via video call. Use screen sharing to diagnose and solve their problems.",
                    icon: Award
                  },
                  {
                    step: "4",
                    title: "Get Paid",
                    description: "Receive automatic payouts after successful sessions. Build your reputation with client reviews.",
                    icon: DollarSign
                  }
                ].map((item, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-chart-2 rounded-full flex items-center justify-center text-white font-bold">
                      {item.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <item.icon className="w-5 h-5 text-chart-2" />
                        <h4 className="font-semibold text-foreground">{item.title}</h4>
                      </div>
                      <p className="text-muted-foreground text-sm">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button variant="outline" className="w-full border-chart-2 text-chart-2 hover:bg-chart-2 hover:text-white" onClick={handleGetStarted} data-testid="button-become-expert-steps">
                <Star className="mr-2 h-4 w-4" />
                Become an Expert
              </Button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 pt-16 border-t border-border">
            {[
              { label: "Active Experts", value: "2,847", icon: "👨‍💻" },
              { label: "Success Rate", value: "98.2%", icon: "✅" },
              { label: "Avg Session", value: "45min", icon: "⏱️" },
              { label: "Total Earned", value: "$2.4M+", icon: "💰" },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl mb-2">{stat.icon}</div>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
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
              Simple, transparent pricing for everyone. Seekers use the platform for free, experts earn competitive rates.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: "Seeker",
                price: "Free",
                description: "Get help from experts whenever you need it",
                features: ["Unlimited problem posts", "AI expert matching", "Secure video meetings", "Pay per successful session", "Dispute protection"],
                popular: false
              },
              {
                name: "Expert",
                price: "15%",
                description: "Share your expertise and earn money helping others",
                features: ["Professional profile", "Flexible scheduling", "Instant payouts", "Rating & review system", "Marketing support", "Priority matching"],
                popular: true
              },
              {
                name: "Enterprise",
                price: "Custom",
                description: "Custom solutions for large organizations",
                features: ["White-label platform", "Custom expert network", "Advanced analytics", "Dedicated support", "Custom integrations"],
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
                    <div className="text-sm text-muted-foreground">{plan.price === "15%" ? "platform fee" : plan.price === "Custom" ? "contact sales" : "always free"}</div>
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
                  {plan.price === "Custom" ? "Contact Sales" : plan.name === "Expert" ? "Apply as Expert" : "Get Started"}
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
                Ready to Get
                <span className="gradient-primary bg-clip-text text-transparent"> Expert Help?</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join thousands of people already getting instant expert help or earning money by sharing their expertise.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="px-8 py-4 gradient-primary text-white font-semibold hover:opacity-90" onClick={handleGetStarted} data-testid="button-cta-trial">
                <Rocket className="mr-2 h-4 w-4" />
                Get Help Now
              </Button>
              <Button variant="outline" className="px-8 py-4 font-semibold" onClick={handleGetStarted} data-testid="button-cta-demo">
                <Star className="mr-2 h-4 w-4" />
                Become an Expert
              </Button>
            </div>

            <div className="flex items-center justify-center space-x-8 pt-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-4 w-4" />
                <span>Free to get started</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span>Pay only on success</span>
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
                Expert marketplace powered by AI. Connect with verified experts for instant help or share your expertise to earn money.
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
