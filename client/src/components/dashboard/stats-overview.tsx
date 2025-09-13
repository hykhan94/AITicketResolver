import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Users,
  CheckCircle,
  AlertTriangle,
  Bot,
  Target,
  BarChart3,
  Activity
} from "lucide-react";

interface StatsOverviewProps {
  stats: any;
  isLoading: boolean;
}

export function StatsOverview({ stats, isLoading }: StatsOverviewProps) {
  // Mock data for charts - in a real app this would come from API
  const weeklyTicketData = [
    { name: "Mon", created: 12, resolved: 8, inProgress: 4 },
    { name: "Tue", created: 19, resolved: 15, inProgress: 6 },
    { name: "Wed", created: 15, resolved: 12, inProgress: 8 },
    { name: "Thu", created: 22, resolved: 18, inProgress: 5 },
    { name: "Fri", created: 28, resolved: 24, inProgress: 7 },
    { name: "Sat", created: 8, resolved: 6, inProgress: 3 },
    { name: "Sun", created: 5, resolved: 4, inProgress: 2 },
  ];

  const responseTimeData = [
    { name: "Week 1", avgTime: 3.2, target: 2.5 },
    { name: "Week 2", avgTime: 2.8, target: 2.5 },
    { name: "Week 3", avgTime: 2.1, target: 2.5 },
    { name: "Week 4", avgTime: 1.9, target: 2.5 },
  ];

  const satisfactionData = [
    { name: "Jan", satisfaction: 89 },
    { name: "Feb", satisfaction: 91 },
    { name: "Mar", satisfaction: 88 },
    { name: "Apr", satisfaction: 94 },
    { name: "May", satisfaction: 96 },
    { name: "Jun", satisfaction: 94 },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const kpiData = [
    {
      title: "Total Tickets",
      value: stats?.total || 0,
      change: "+12%",
      trend: "up" as const,
      icon: BarChart3,
      color: "text-chart-1"
    },
    {
      title: "Open Tickets", 
      value: stats?.open || 0,
      change: "-8%",
      trend: "down" as const,
      icon: Clock,
      color: "text-chart-3"
    },
    {
      title: "Resolved Tickets",
      value: stats?.resolved || 0, 
      change: "+15%",
      trend: "up" as const,
      icon: CheckCircle,
      color: "text-chart-2"
    },
    {
      title: "Avg Response Time",
      value: stats?.avgResponseTime ? `${stats.avgResponseTime}h` : "2.3h",
      change: "-18%",
      trend: "down" as const,
      icon: Target,
      color: "text-chart-4"
    }
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                  <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
                  <div className="flex items-center space-x-1">
                    {kpi.trend === "up" ? (
                      <TrendingUp className="h-3 w-3 text-chart-2" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-chart-2" />
                    )}
                    <span className="text-xs text-chart-2">{kpi.change}</span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                  <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ticket Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Ticket Trends</span>
            </CardTitle>
            <CardDescription>
              Daily ticket creation and resolution over the past week.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={weeklyTicketData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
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

        {/* Response Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Response Time</span>
            </CardTitle>
            <CardDescription>
              Average response time vs target over the past month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={responseTimeData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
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

      {/* Satisfaction Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Customer Satisfaction Trend</span>
          </CardTitle>
          <CardDescription>
            Monthly customer satisfaction scores showing improvement over time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
                <span className="text-sm text-muted-foreground">Current Score</span>
              </div>
              <Badge className="bg-chart-2 text-white">
                {stats?.satisfaction || 94}% Satisfaction
              </Badge>
            </div>
            <div className="flex items-center space-x-1">
              <TrendingUp className="h-4 w-4 text-chart-2" />
              <span className="text-sm font-medium text-chart-2">+5% vs last month</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={satisfactionData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12 }}
                axisLine={false}
              />
              <YAxis 
                domain={[80, 100]}
                tick={{ fontSize: 12 }}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value) => [`${value}%`, 'Satisfaction']}
              />
              <Area
                type="monotone"
                dataKey="satisfaction"
                stroke="hsl(var(--chart-2))"
                fill="hsl(var(--chart-2))"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* AI Performance Metrics */}
      <Card className="bg-gradient-to-r from-primary/5 to-chart-1/5">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-primary" />
            <span>AI Performance Metrics</span>
          </CardTitle>
          <CardDescription>
            AI-powered automation is improving your team's efficiency.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Auto-Resolution Rate</span>
                <Badge className="bg-chart-2 text-white">
                  {stats?.autoResolvedPercent || 89}%
                </Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-chart-2 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats?.autoResolvedPercent || 89}%` }}
                ></div>
              </div>
              <p className="text-xs text-muted-foreground">
                AI automatically resolved {stats?.autoResolvedPercent || 89}% of tickets this month.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Smart Assignment Accuracy</span>
                <Badge className="bg-chart-1 text-white">94%</Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-chart-1 h-2 rounded-full transition-all duration-500" style={{ width: "94%" }}></div>
              </div>
              <p className="text-xs text-muted-foreground">
                AI correctly assigned tickets to the most suitable team members.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Sentiment Analysis Coverage</span>
                <Badge className="bg-chart-3 text-white">98%</Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-chart-3 h-2 rounded-full transition-all duration-500" style={{ width: "98%" }}></div>
              </div>
              <p className="text-xs text-muted-foreground">
                AI analyzed customer sentiment for nearly all tickets.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
