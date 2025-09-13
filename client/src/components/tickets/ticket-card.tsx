import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { 
  Clock, 
  User, 
  MessageSquare, 
  Bot, 
  AlertTriangle, 
  CheckCircle, 
  ArrowRight,
  Sparkles,
  Brain
} from "lucide-react";

interface TicketCardProps {
  ticket: any;
  viewMode?: "grid" | "list";
}

export function TicketCard({ ticket, viewMode = "grid" }: TicketCardProps) {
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
      case "TODO": return <Clock className="h-4 w-4" />;
      case "IN_PROGRESS": return <AlertTriangle className="h-4 w-4" />;
      case "RESOLVED": return <CheckCircle className="h-4 w-4" />;
      case "CLOSED": return <CheckCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const formatStatus = (status: string) => {
    return status?.replace("_", " ").toLowerCase().replace(/\b\w/g, l => l.toUpperCase()) || "Unknown";
  };

  const comments = ticket.comments?.length || 0;
  const hasAiInsights = ticket.helpfulNotes || ticket.aiSuggestions || ticket.sentimentScore;

  const handleCardClick = () => {
    setLocation(`/tickets/${ticket.id}`);
  };

  if (viewMode === "list") {
    return (
      <Card className="hover:shadow-md transition-shadow cursor-pointer group" onClick={handleCardClick}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {ticket.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {ticket.description}
                  </p>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <Badge className={getPriorityColor(ticket.priority)}>
                    {ticket.priority}
                  </Badge>
                  <Badge className={getStatusColor(ticket.status)}>
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(ticket.status)}
                      <span>{formatStatus(ticket.status)}</span>
                    </div>
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1 text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>{ticket.createdByUser?.email}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{formatDistanceToNow(new Date(ticket.createdAt!))} ago</span>
                  </div>
                  {comments > 0 && (
                    <div className="flex items-center space-x-1 text-muted-foreground">
                      <MessageSquare className="h-4 w-4" />
                      <span>{comments}</span>
                    </div>
                  )}
                  {hasAiInsights && (
                    <div className="flex items-center space-x-1 text-chart-1">
                      <Bot className="h-4 w-4" />
                      <span className="text-xs">AI Processed</span>
                    </div>
                  )}
                </div>
                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                  View Details
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-all duration-200 cursor-pointer group hover:-translate-y-1" onClick={handleCardClick}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-2">
              {ticket.title}
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge className={getPriorityColor(ticket.priority)}>
                {ticket.priority}
              </Badge>
              <Badge className={getStatusColor(ticket.status)}>
                <div className="flex items-center space-x-1">
                  {getStatusIcon(ticket.status)}
                  <span>{formatStatus(ticket.status)}</span>
                </div>
              </Badge>
            </div>
          </div>
          {hasAiInsights && (
            <div className="w-8 h-8 bg-chart-1/20 rounded-lg flex items-center justify-center">
              <Bot className="h-4 w-4 text-chart-1" />
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <CardDescription className="line-clamp-3">
          {ticket.description}
        </CardDescription>

        {hasAiInsights && (
          <div className="p-3 bg-gradient-to-r from-chart-1/10 to-chart-2/10 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <Sparkles className="h-4 w-4 text-chart-1" />
              <span className="text-sm font-medium text-foreground">AI Insights Available</span>
            </div>
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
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

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {ticket.assignedToUser ? (
              <div className="flex items-center space-x-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {ticket.assignedToUser.email.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground">
                  {ticket.assignedToUser.email}
                </span>
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">Unassigned</span>
            )}
          </div>
          
          <div className="flex items-center space-x-3 text-sm text-muted-foreground">
            {comments > 0 && (
              <div className="flex items-center space-x-1">
                <MessageSquare className="h-4 w-4" />
                <span>{comments}</span>
              </div>
            )}
            <span>{formatDistanceToNow(new Date(ticket.createdAt!))} ago</span>
          </div>
        </div>

        {ticket.relatedSkills && ticket.relatedSkills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {ticket.relatedSkills.slice(0, 3).map((skill: string, index: number) => (
              <Badge key={index} variant="secondary" className="text-xs">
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
      </CardContent>
    </Card>
  );
}
