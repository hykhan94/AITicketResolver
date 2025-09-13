import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Ticket,
  BarChart3,
  Users,
  Settings,
  Bot,
  Bell,
  HelpCircle,
  Plus
} from "lucide-react";

const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["user", "moderator", "admin"]
  },
  {
    title: "Tickets",
    href: "/tickets",
    icon: Ticket,
    roles: ["user", "moderator", "admin"]
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    roles: ["moderator", "admin"]
  },
  {
    title: "Administration",
    href: "/admin",
    icon: Users,
    roles: ["admin"]
  },
];

const quickActions = [
  {
    title: "New Ticket",
    href: "/tickets",
    icon: Plus,
    roles: ["user", "moderator", "admin"]
  },
  {
    title: "AI Assistant",
    href: "#",
    icon: Bot,
    roles: ["user", "moderator", "admin"]
  },
  {
    title: "Help Center",
    href: "#",
    icon: HelpCircle,
    roles: ["user", "moderator", "admin"]
  },
];

export function Sidebar() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();

  if (!user) return null;

  const userRole = user.role || "user";
  const availableNavItems = navigationItems.filter(item => 
    item.roles.includes(userRole)
  );
  const availableQuickActions = quickActions.filter(action => 
    action.roles.includes(userRole)
  );

  return (
    <aside className="fixed left-0 top-16 z-40 w-64 h-[calc(100vh-4rem)] bg-sidebar border-r border-sidebar-border hidden lg:block">
      <div className="flex flex-col h-full">
        {/* Navigation */}
        <div className="flex-1 px-4 py-6 space-y-6">
          {/* Main Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wide mb-3">
              Navigation
            </h3>
            <nav className="space-y-1">
              {availableNavItems.map((item) => {
                const isActive = location === item.href;
                return (
                  <Button
                    key={item.href}
                    variant="ghost"
                    onClick={() => setLocation(item.href)}
                    className={cn(
                      "w-full justify-start h-10 px-3",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                    )}
                    data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className="mr-3 h-4 w-4" />
                    {item.title}
                    {item.title === "Tickets" && (
                      <Badge variant="secondary" className="ml-auto bg-primary text-primary-foreground">
                        3
                      </Badge>
                    )}
                  </Button>
                );
              })}
            </nav>
          </div>

          {/* Quick Actions */}
          <div>
            <h3 className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wide mb-3">
              Quick Actions
            </h3>
            <nav className="space-y-1">
              {availableQuickActions.map((action) => (
                <Button
                  key={action.title}
                  variant="ghost"
                  onClick={() => action.href !== "#" && setLocation(action.href)}
                  className="w-full justify-start h-10 px-3 text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                  data-testid={`action-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <action.icon className="mr-3 h-4 w-4" />
                  {action.title}
                </Button>
              ))}
            </nav>
          </div>

          {/* AI Insights */}
          <div className="bg-sidebar-accent/30 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Bot className="h-5 w-5 text-sidebar-primary" />
              <h3 className="font-medium text-sidebar-foreground">AI Insights</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-sidebar-foreground/70">Auto-Resolved</span>
                <Badge variant="secondary" className="bg-chart-2 text-white text-xs">
                  89%
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sidebar-foreground/70">Avg Response</span>
                <Badge variant="secondary" className="bg-chart-1 text-white text-xs">
                  2.3h
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sidebar-foreground/70">Satisfaction</span>
                <Badge variant="secondary" className="bg-chart-3 text-white text-xs">
                  94%
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="px-4 py-4 border-t border-sidebar-border">
          <div className="bg-gradient-to-r from-sidebar-primary/10 to-sidebar-accent/10 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-2">
              <Bell className="h-4 w-4 text-sidebar-primary" />
              <span className="text-sm font-medium text-sidebar-foreground">System Status</span>
            </div>
            <div className="text-xs text-sidebar-foreground/70">
              All systems operational
            </div>
            <div className="flex items-center space-x-1 mt-1">
              <div className="w-2 h-2 bg-chart-2 rounded-full"></div>
              <span className="text-xs text-sidebar-foreground/70">Live updates active</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
