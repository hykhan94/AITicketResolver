import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Ticket, Notification, AnalyticsStats } from "@shared/schema";
import { useWebSocket } from "@/lib/websocket";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { StatsOverview } from "@/components/dashboard/stats-overview";
import { RecentTickets } from "@/components/dashboard/recent-tickets";
import { Bot, Plus, Bell, TrendingUp, Clock, Users, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function DashboardPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { isConnected } = useWebSocket(user?.id);

  const { data: stats, isLoading: statsLoading } = useQuery<AnalyticsStats>({
    queryKey: ["/api/analytics/stats"],
  });

  const { data: tickets = [], isLoading: ticketsLoading } = useQuery<Ticket[]>({
    queryKey: ["/api/tickets"],
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const recentTickets = tickets.slice(0, 5);
  const unreadNotifications = notifications.filter(n => !n.read).length;

  const handleCreateTicket = () => {
    setLocation("/tickets");
  };

  const quickStats = [
    {
      title: "Open Tickets",
      value: stats?.open || 0,
      icon: Clock,
      color: "text-chart-1",
      description: "Currently active tickets"
    },
    {
      title: "Resolved Today",
      value: stats?.resolved || 0,
      icon: CheckCircle,
      color: "text-chart-2",
      description: "Completed tickets"
    },
    {
      title: "Team Members",
      value: user?.role === "admin" ? "12" : "5",
      icon: Users,
      color: "text-chart-3",
      description: "Active team members"
    },
    {
      title: "AI Auto-Resolved",
      value: "89%",
      icon: Bot,
      color: "text-chart-4",
      description: "Automatic resolution rate"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:pl-64">
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">
                  Welcome back, {user?.email?.split('@')[0] || 'User'}!
                </h1>
                <p className="text-muted-foreground mt-1">
                  Here's what's happening with your support tickets today.
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-sm">
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-chart-2' : 'bg-muted'}`}></div>
                  <span className="text-muted-foreground">
                    {isConnected ? 'Live updates' : 'Connecting...'}
                  </span>
                </div>
                
                {unreadNotifications > 0 && (
                  <Button variant="outline" size="sm" className="relative">
                    <Bell className="h-4 w-4" />
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs bg-primary">
                      {unreadNotifications}
                    </Badge>
                  </Button>
                )}
                
                <Button onClick={handleCreateTicket} data-testid="button-create-ticket">
                  <Plus className="h-4 w-4 mr-2" />
                  New Ticket
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {quickStats.map((stat, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                        <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                        <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                      </div>
                      <div className={`w-12 h-12 rounded-lg bg-muted/50 flex items-center justify-center`}>
                        <stat.icon className={`h-6 w-6 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Main Dashboard Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Stats Overview */}
              <div className="lg:col-span-2">
                <StatsOverview stats={stats} isLoading={statsLoading} />
              </div>

              {/* AI Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Bot className="h-5 w-5 text-primary" />
                    <span>AI Insights</span>
                  </CardTitle>
                  <CardDescription>
                    Smart recommendations for your support team
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-chart-1/10 rounded-lg border border-chart-1/20">
                    <div className="flex items-start space-x-3">
                      <TrendingUp className="h-5 w-5 text-chart-1 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-card-foreground">Response Time Improving</h4>
                        <p className="text-sm text-muted-foreground">
                          Your team's average response time has improved by 15% this week.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-chart-2/10 rounded-lg border border-chart-2/20">
                    <div className="flex items-start space-x-3">
                      <Bot className="h-5 w-5 text-chart-2 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-card-foreground">Auto-Resolution Ready</h4>
                        <p className="text-sm text-muted-foreground">
                          3 tickets can be automatically resolved with suggested solutions.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-chart-3/10 rounded-lg border border-chart-3/20">
                    <div className="flex items-start space-x-3">
                      <Users className="h-5 w-5 text-chart-3 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-card-foreground">Workload Balanced</h4>
                        <p className="text-sm text-muted-foreground">
                          AI has optimally distributed tickets across your team.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Tickets */}
            <RecentTickets tickets={recentTickets} isLoading={ticketsLoading} />
          </div>
        </main>
      </div>
    </div>
  );
}
