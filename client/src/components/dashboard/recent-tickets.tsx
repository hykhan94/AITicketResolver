import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import {
  Ticket,
  Clock,
  User,
  ArrowRight,
  Bot,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  Sparkles,
  TrendingUp,
  FileText,
  Plus
} from "lucide-react";

interface RecentTicketsProps {
  tickets: any[];
  isLoading: boolean;
}

export function RecentTickets({ tickets, isLoading }: RecentTicketsProps) {
  const [, setLocation] = useLocation();

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case "high": return "bg-primary text-primary-foreground";
      case "medium": return "bg-chart-3 text-white";
      case "low": return "bg-chart-2 text-white";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "TODO": return "bg-chart-3 text-white";
      case "IN_PROGRESS": return "bg-chart-1 text-white";
      case "RESOLVED": return "bg-chart-2 text-white";
      case "CLOSED": return "bg-muted text-muted-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toUpperCase()) {
      case "TODO": return <Clock className="h-3 w-3" />;
      case "IN_PROGRESS": return <AlertTriangle className="h-3 w-3" />;
      case "RESOLVED": return <CheckCircle className="h-3 w-3" />;
      case "CLOSED": return <CheckCircle className="h-3 w-3" />;
      default: return <Clock className="h-3 w-3" />;
    }
  };

  const formatStatus = (status: string) => {
    return status?.replace("_", " ").toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || "Unknown";
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="flex items-center space-x-4 p-4 border rounded-lg">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <div className="space-y-1">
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

  if (!tickets || tickets.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Ticket className="h-5 w-5" />
            <span>Recent Tickets</span>
          </CardTitle>
          <CardDescription>
            Your latest support tickets and their status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Ticket className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No tickets yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first ticket to get started with our AI-powered support system.
            </p>
            <Button onClick={() => setLocation("/tickets")} data-testid="button-create-first-ticket">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Ticket
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Ticket className="h-5 w-5" />
              <span>Recent Tickets</span>
            </CardTitle>
            <CardDescription>
              Your latest support tickets and their status.
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setLocation("/tickets")}
            data-testid="button-view-all-tickets"
          >
            View All
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {tickets.map((ticket, index) => {
            const comments = ticket.comments?.length || 0;
            const hasAiInsights = ticket.helpfulNotes || ticket.aiSuggestions || ticket.sentimentScore;
            
            return (
              <div
                key={ticket.id}
                className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-muted/30 transition-colors cursor-pointer group"
                onClick={() => setLocation(`/tickets/${ticket.id}`)}
                data-testid={`ticket-item-${index}`}
              >
                {/* Ticket Icon/Avatar */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-chart-1/20 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5 text-primary" />
                </div>

                {/* Ticket Content */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {ticket.title}
                      </h4>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {ticket.description}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
                      <Badge className={getPriorityColor(ticket.priority)} size="sm">
                        {ticket.priority}
                      </Badge>
                      <Badge className={getStatusColor(ticket.status)} size="sm">
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(ticket.status)}
                          <span>{formatStatus(ticket.status)}</span>
                        </div>
                      </Badge>
                    </div>
                  </div>

                  {/* Ticket Meta Information */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1 text-muted-foreground">
                        <User className="h-3 w-3" />
                        <span>{ticket.createdByUser?.email || "Unknown"}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{formatDistanceToNow(new Date(ticket.createdAt!))} ago</span>
                      </div>
                      {comments > 0 && (
                        <div className="flex items-center space-x-1 text-muted-foreground">
                          <MessageSquare className="h-3 w-3" />
                          <span>{comments}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {hasAiInsights && (
                        <div className="flex items-center space-x-1 text-chart-1">
                          <Bot className="h-3 w-3" />
                          <span className="text-xs">AI Processed</span>
                        </div>
                      )}
                      {ticket.assignedToUser && (
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {ticket.assignedToUser.email.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  </div>

                  {/* AI Insights Preview */}
                  {hasAiInsights && (
                    <div className="flex items-center space-x-4 text-xs bg-gradient-to-r from-chart-1/10 to-chart-2/10 rounded-md p-2">
                      <Sparkles className="h-3 w-3 text-chart-1" />
                      <div className="flex items-center space-x-3 text-muted-foreground">
                        {ticket.sentimentScore && (
                          <span>Sentiment: {ticket.sentimentScore}/5</span>
                        )}
                        {ticket.escalationRisk && (
                          <span>Risk: {ticket.escalationRisk}</span>
                        )}
                        {ticket.relatedSkills?.length > 0 && (
                          <span>Skills: {ticket.relatedSkills.length}</span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Skills Tags */}
                  {ticket.relatedSkills && ticket.relatedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {ticket.relatedSkills.slice(0, 3).map((skill: string, skillIndex: number) => (
                        <Badge key={skillIndex} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {ticket.relatedSkills.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{ticket.relatedSkills.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="mt-6 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <TrendingUp className="h-4 w-4 text-chart-2" />
                <span>Response time improved by 15% this week</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => setLocation("/analytics")}>
                <BarChart3 className="h-4 w-4 mr-2" />
                View Analytics
              </Button>
              <Button size="sm" onClick={() => setLocation("/tickets")}>
                <Plus className="h-4 w-4 mr-2" />
                New Ticket
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
