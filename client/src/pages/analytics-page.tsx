import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Ticket, AnalyticsStats } from "@shared/schema";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart as PieChartIcon,
  Clock,
  Users,
  CheckCircle,
  AlertTriangle,
  Bot,
  Target,
  Calendar,
  Activity
} from "lucide-react";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState("7d");

  const { data: stats } = useQuery<AnalyticsStats>({
    queryKey: ["/api/analytics/stats"],
  });

  const { data: tickets = [] } = useQuery<Ticket[]>({
    queryKey: ["/api/tickets"],
  });

  // Calculate analytics data
  const analyticsData = tickets.length > 0 ? {
    totalTickets: tickets.length,
    openTickets: tickets.filter(t => t.status === "TODO" || t.status === "IN_PROGRESS").length,
    resolvedTickets: tickets.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length,
    highPriorityTickets: tickets.filter(t => t.priority === "high").length,
    avgSentiment: tickets.reduce((acc: number, t) => acc + (t.sentimentScore || 3), 0) / tickets.length,
    escalationRisk: {
      low: tickets.filter(t => t.escalationRisk === "low").length,
      medium: tickets.filter(t => t.escalationRisk === "medium").length,
      high: tickets.filter(t => t.escalationRisk === "high").length,
    },
    statusDistribution: {
      TODO: tickets.filter((t: any) => t.status === "TODO").length,
      IN_PROGRESS: tickets.filter((t: any) => t.status === "IN_PROGRESS").length,
      RESOLVED: tickets.filter((t: any) => t.status === "RESOLVED").length,
      CLOSED: tickets.filter((t: any) => t.status === "CLOSED").length,
    },
    priorityDistribution: {
      low: tickets.filter(t => t.priority === "low").length,
      medium: tickets.filter(t => t.priority === "medium").length,
      high: tickets.filter(t => t.priority === "high").length,
    }
  } : {
    totalTickets: 0,
    openTickets: 0,
    resolvedTickets: 0,
    highPriorityTickets: 0,
    avgSentiment: 3,
    escalationRisk: { low: 0, medium: 0, high: 0 },
    statusDistribution: { TODO: 0, IN_PROGRESS: 0, RESOLVED: 0, CLOSED: 0 },
    priorityDistribution: { low: 0, medium: 0, high: 0 }
  };

  // Mock time series data for charts
  const weeklyData = [
    { name: "Mon", tickets: 12, resolved: 8, created: 4 },
    { name: "Tue", tickets: 19, resolved: 15, created: 7 },
    { name: "Wed", tickets: 15, resolved: 12, created: 6 },
    { name: "Thu", tickets: 22, resolved: 18, created: 8 },
    { name: "Fri", tickets: 28, resolved: 24, created: 12 },
    { name: "Sat", tickets: 8, resolved: 6, created: 3 },
    { name: "Sun", tickets: 5, resolved: 4, created: 2 },
  ];

  const responseTimeData = [
    { name: "Week 1", avgTime: 3.2, target: 2.0 },
    { name: "Week 2", avgTime: 2.8, target: 2.0 },
    { name: "Week 3", avgTime: 2.1, target: 2.0 },
    { name: "Week 4", avgTime: 1.9, target: 2.0 },
  ];

  const statusPieData = analyticsData ? [
    { name: "Open", value: analyticsData.statusDistribution.TODO, color: "#f59e0b" },
    { name: "In Progress", value: analyticsData.statusDistribution.IN_PROGRESS, color: "#3b82f6" },
    { name: "Resolved", value: analyticsData.statusDistribution.RESOLVED, color: "#10b981" },
    { name: "Closed", value: analyticsData.statusDistribution.CLOSED, color: "#6b7280" },
  ] : [];

  const priorityPieData = analyticsData ? [
    { name: "Low", value: analyticsData.priorityDistribution.low, color: "#10b981" },
    { name: "Medium", value: analyticsData.priorityDistribution.medium, color: "#f59e0b" },
    { name: "High", value: analyticsData.priorityDistribution.high, color: "#ef4444" },
  ] : [];

  const kpiCards = [
    {
      title: "Total Tickets",
      value: analyticsData?.totalTickets || 0,
      change: "+12%",
      trend: "up",
      icon: BarChart3,
      color: "text-chart-1"
    },
    {
      title: "Resolution Rate",
      value: analyticsData ? `${Math.round((analyticsData.resolvedTickets / analyticsData.totalTickets) * 100)}%` : "0%",
      change: "+8%",
      trend: "up",
      icon: CheckCircle,
      color: "text-chart-2"
    },
    {
      title: "Avg Response Time",
      value: stats?.avgResponseTime ? `${stats.avgResponseTime}h` : "2.3h",
      change: "-15%",
      trend: "down",
      icon: Clock,
      color: "text-chart-3"
    },
    {
      title: "Customer Satisfaction",
      value: `${stats?.satisfaction || 94}%`,
      change: "+3%",
      trend: "up",
      icon: Target,
      color: "text-chart-4"
    },
    {
      title: "AI Auto-Resolved",
      value: `${stats?.autoResolvedPercent || 89}%`,
      change: "+18%",
      trend: "up",
      icon: Bot,
      color: "text-primary"
    },
    {
      title: "High Priority",
      value: analyticsData?.highPriorityTickets || 0,
      change: "-5%",
      trend: "down",
      icon: AlertTriangle,
      color: "text-primary"
    }
  ];

  if (user?.role === "user") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:pl-64">
            <div className="p-6">
              <Card>
                <CardContent className="p-8 text-center">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h2 className="text-xl font-semibold text-foreground mb-2">Access Restricted</h2>
                  <p className="text-muted-foreground">Analytics are only available to moderators and administrators.</p>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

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
                <h1 className="text-3xl font-bold text-foreground">Analytics Dashboard</h1>
                <p className="text-muted-foreground mt-1">
                  Comprehensive insights into your support team's performance and ticket trends.
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger className="w-32" data-testid="select-time-range">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="24h">Last 24h</SelectItem>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
              {kpiCards.map((kpi, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                        <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
                        <div className="flex items-center mt-1">
                          {kpi.trend === "up" ? (
                            <TrendingUp className="h-4 w-4 text-chart-2 mr-1" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-chart-2 mr-1" />
                          )}
                          <span className="text-sm text-chart-2">{kpi.change}</span>
                        </div>
                      </div>
                      <div className={`w-12 h-12 rounded-lg bg-muted/50 flex items-center justify-center`}>
                        <kpi.icon className={`h-6 w-6 ${kpi.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Ticket Trends */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5" />
                    <span>Ticket Trends</span>
                  </CardTitle>
                  <CardDescription>
                    Daily ticket creation and resolution trends over the past week.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="created"
                        stackId="1"
                        stroke="hsl(var(--chart-1))"
                        fill="hsl(var(--chart-1))"
                        fillOpacity={0.6}
                      />
                      <Area
                        type="monotone"
                        dataKey="resolved"
                        stackId="1"
                        stroke="hsl(var(--chart-2))"
                        fill="hsl(var(--chart-2))"
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Response Time Trends */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="h-5 w-5" />
                    <span>Response Time Trends</span>
                  </CardTitle>
                  <CardDescription>
                    Average response time vs. target over the past month.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={responseTimeData}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="avgTime"
                        stroke="hsl(var(--chart-1))"
                        strokeWidth={3}
                        dot={{ fill: "hsl(var(--chart-1))", strokeWidth: 2, r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="target"
                        stroke="hsl(var(--chart-3))"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Status Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChartIcon className="h-5 w-5" />
                    <span>Status Distribution</span>
                  </CardTitle>
                  <CardDescription>
                    Current distribution of ticket statuses.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={statusPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {statusPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {statusPieData.map((item, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                          ></div>
                          <span>{item.name}</span>
                        </div>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Priority Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5" />
                    <span>Priority Distribution</span>
                  </CardTitle>
                  <CardDescription>
                    Distribution of tickets by priority level.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={priorityPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {priorityPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {priorityPieData.map((item, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                          ></div>
                          <span>{item.name}</span>
                        </div>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* AI Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Bot className="h-5 w-5 text-primary" />
                    <span>AI Performance</span>
                  </CardTitle>
                  <CardDescription>
                    AI-powered automation metrics and insights.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Auto-Resolution Rate</span>
                      <Badge className="bg-chart-2 text-white">89%</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-chart-2 h-2 rounded-full" style={{ width: "89%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Smart Assignment Accuracy</span>
                      <Badge className="bg-chart-1 text-white">94%</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-chart-1 h-2 rounded-full" style={{ width: "94%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Sentiment Analysis Coverage</span>
                      <Badge className="bg-chart-3 text-white">98%</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-chart-3 h-2 rounded-full" style={{ width: "98%" }}></div>
                    </div>
                  </div>

                  <div className="pt-2 text-xs text-muted-foreground">
                    AI processing has improved team efficiency by 67% this month.
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Team Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Team Performance</span>
                </CardTitle>
                <CardDescription>
                  Individual team member performance and workload distribution.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Sarah Wilson", tickets: 24, resolved: 22, rating: 4.8 },
                    { name: "Mike Johnson", tickets: 18, resolved: 16, rating: 4.6 },
                    { name: "Alex Chen", tickets: 21, resolved: 19, rating: 4.7 },
                    { name: "Emily Davis", tickets: 15, resolved: 14, rating: 4.9 },
                  ].map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-chart-1 rounded-full flex items-center justify-center text-white font-medium">
                          {member.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <div className="font-medium text-foreground">{member.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {member.resolved}/{member.tickets} tickets resolved
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="text-sm font-medium text-foreground">
                            {Math.round((member.resolved / member.tickets) * 100)}% Resolution Rate
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ⭐ {member.rating} rating
                          </div>
                        </div>
                        <div className="w-16 bg-muted rounded-full h-2">
                          <div
                            className="bg-chart-2 h-2 rounded-full"
                            style={{ width: `${(member.resolved / member.tickets) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
