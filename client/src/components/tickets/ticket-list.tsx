import { useState } from "react";
import { TicketCard } from "./ticket-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { 
  Ticket, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Grid, 
  List,
  Plus,
  Search,
  Clock,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

interface TicketListProps {
  tickets: any[];
  isLoading: boolean;
}

export function TicketList({ tickets, isLoading }: TicketListProps) {
  const [, setLocation] = useLocation();
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading Tickets...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-20 w-full" />
                <div className="flex space-x-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-20" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (tickets.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="space-y-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
              <Ticket className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">No tickets found</h3>
              <p className="text-muted-foreground mt-1">
                No tickets match your current filters. Try adjusting your search criteria or create a new ticket.
              </p>
            </div>
            <Button onClick={() => setLocation("/tickets")} data-testid="button-create-first-ticket">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Ticket
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Sort tickets
  const sortedTickets = [...tickets].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime();
      case "oldest":
        return new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime();
      case "priority":
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return (priorityOrder[b.priority as keyof typeof priorityOrder] || 0) - 
               (priorityOrder[a.priority as keyof typeof priorityOrder] || 0);
      case "status":
        const statusOrder = { TODO: 1, IN_PROGRESS: 2, RESOLVED: 3, CLOSED: 4 };
        return (statusOrder[a.status as keyof typeof statusOrder] || 0) - 
               (statusOrder[b.status as keyof typeof statusOrder] || 0);
      default:
        return 0;
    }
  });

  // Group tickets by status for better organization
  const groupedTickets = {
    active: sortedTickets.filter(t => t.status === "TODO" || t.status === "IN_PROGRESS"),
    resolved: sortedTickets.filter(t => t.status === "RESOLVED" || t.status === "CLOSED"),
  };

  const sortOptions = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "priority", label: "Priority" },
    { value: "status", label: "Status" },
  ];

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Ticket className="h-5 w-5" />
                <span>Tickets ({tickets.length})</span>
              </CardTitle>
              <CardDescription>
                Manage and track all your support requests.
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40" data-testid="select-sort-tickets">
                  <SelectValue placeholder="Sort by..." />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  data-testid="button-grid-view"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  data-testid="button-list-view"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-r from-chart-3/10 to-chart-3/5">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-chart-3 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Active Tickets</div>
                <div className="text-2xl font-bold text-foreground">{groupedTickets.active.length}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-primary/10 to-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">High Priority</div>
                <div className="text-2xl font-bold text-foreground">
                  {tickets.filter(t => t.priority === "high").length}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-chart-2/10 to-chart-2/5">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-chart-2 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Resolved</div>
                <div className="text-2xl font-bold text-foreground">{groupedTickets.resolved.length}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Tickets */}
      {groupedTickets.active.length > 0 && (
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <h3 className="text-lg font-semibold text-foreground">Active Tickets</h3>
            <Badge variant="secondary">{groupedTickets.active.length}</Badge>
          </div>
          <div className={`grid gap-6 ${
            viewMode === "grid" 
              ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" 
              : "grid-cols-1"
          }`}>
            {groupedTickets.active.map((ticket) => (
              <TicketCard 
                key={ticket.id} 
                ticket={ticket} 
                viewMode={viewMode}
              />
            ))}
          </div>
        </div>
      )}

      {/* Resolved Tickets */}
      {groupedTickets.resolved.length > 0 && (
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <h3 className="text-lg font-semibold text-foreground">Resolved Tickets</h3>
            <Badge variant="secondary">{groupedTickets.resolved.length}</Badge>
          </div>
          <div className={`grid gap-6 ${
            viewMode === "grid" 
              ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" 
              : "grid-cols-1"
          }`}>
            {groupedTickets.resolved.map((ticket) => (
              <TicketCard 
                key={ticket.id} 
                ticket={ticket} 
                viewMode={viewMode}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
