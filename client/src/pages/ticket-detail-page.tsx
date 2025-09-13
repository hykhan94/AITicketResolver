import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Ticket } from "@shared/schema";
import { useWebSocket } from "@/lib/websocket";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Bot,
  Clock,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  User,
  Mail,
  Calendar,
  Sparkles,
  Brain,
  TrendingUp,
  Send,
  FileText,
  Edit
} from "lucide-react";

export default function TicketDetailPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const { subscribe } = useWebSocket(user?.id);
  const [newComment, setNewComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const { data: ticket, isLoading } = useQuery<Ticket>({
    queryKey: ["/api/tickets", id],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:pl-64">
            <div className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-8 bg-muted rounded w-1/3"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-32 bg-muted rounded"></div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:pl-64">
            <div className="p-6">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-foreground mb-4">Ticket Not Found</h1>
                <p className="text-muted-foreground">The requested ticket could not be found.</p>
                <Button onClick={() => setLocation('/tickets')} className="mt-4">
                  Back to Tickets
                </Button>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const updateTicketMutation = useMutation({
    mutationFn: async (updates: any) => {
      const res = await apiRequest("PATCH", `/api/tickets/${id}`, updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tickets", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/tickets"] });
      toast({
        title: "Ticket updated successfully",
        description: "The ticket has been updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to update ticket",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", `/api/tickets/${id}/comments`, { content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tickets", id] });
      setNewComment("");
      toast({
        title: "Comment added",
        description: "Your comment has been added to the ticket.",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to add comment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Subscribe to real-time updates
  useEffect(() => {
    if (!id) return;

    const unsubscribe = subscribe("ticket_updated", (data) => {
      if (data.ticketId === id) {
        queryClient.invalidateQueries({ queryKey: ["/api/tickets", id] });
      }
    });

    return unsubscribe;
  }, [id, subscribe]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:pl-64">
            <div className="p-6">
              <div className="animate-pulse space-y-6">
                <div className="h-8 bg-muted rounded w-1/3"></div>
                <div className="h-64 bg-muted rounded"></div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:pl-64">
            <div className="p-6">
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h2 className="text-xl font-semibold text-foreground mb-2">Ticket Not Found</h2>
                  <p className="text-muted-foreground mb-4">The ticket you're looking for doesn't exist or you don't have access to it.</p>
                  <Button onClick={() => setLocation("/tickets")} data-testid="button-back-to-tickets">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Tickets
                  </Button>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const comments = (ticket.comments || []).map((comment: string) => {
    try {
      return JSON.parse(comment);
    } catch {
      return null;
    }
  }).filter(Boolean) || [];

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

  const canEdit = user?.role !== "user" || ticket.createdBy === user?.id;

  const handleStatusChange = (newStatus: string) => {
    updateTicketMutation.mutate({ status: newStatus });
  };

  const handlePriorityChange = (newPriority: string) => {
    updateTicketMutation.mutate({ priority: newPriority });
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    addCommentMutation.mutate(newComment);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:pl-64">
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setLocation("/tickets")}
                  data-testid="button-back"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Ticket #{ticket.id.slice(-8)}</h1>
                  <p className="text-muted-foreground">
                    Created {formatDistanceToNow(new Date(ticket.createdAt!))} ago
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Badge className={getPriorityColor(ticket.priority)}>
                  {ticket.priority} Priority
                </Badge>
                <Badge className={getStatusColor(ticket.status)}>
                  {ticket.status?.replace("_", " ")}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Ticket Details */}
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="text-xl">{ticket.title}</CardTitle>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <div className="flex items-center space-x-1">
                            <User className="h-4 w-4" />
                            <span>Created by {ticket.createdByUser?.email}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(ticket.createdAt!).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      {canEdit && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsEditing(!isEditing)}
                          data-testid="button-edit-ticket"
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Description</h4>
                        <p className="text-muted-foreground whitespace-pre-wrap">{ticket.description}</p>
                      </div>

                      {ticket.helpfulNotes && (
                        <div className="p-4 bg-chart-1/10 rounded-lg border border-chart-1/20">
                          <div className="flex items-start space-x-3">
                            <Brain className="h-5 w-5 text-chart-1 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-card-foreground mb-2">AI Analysis</h4>
                              <p className="text-sm text-muted-foreground">{ticket.helpfulNotes}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {ticket.aiSuggestions && (
                        <div className="p-4 bg-chart-2/10 rounded-lg border border-chart-2/20">
                          <div className="flex items-start space-x-3">
                            <Sparkles className="h-5 w-5 text-chart-2 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-card-foreground mb-2">AI Suggestions</h4>
                              <p className="text-sm text-muted-foreground">{ticket.aiSuggestions}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Comments */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <MessageSquare className="h-5 w-5" />
                      <span>Comments ({comments.length})</span>
                    </CardTitle>
                    <CardDescription>
                      Internal comments and updates for this ticket.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {comments.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No comments yet. Be the first to add one!</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {comments.map((comment: any, index: number) => (
                          <div key={index} className="flex space-x-3">
                            <Avatar>
                              <AvatarFallback>
                                {comment.authorEmail === "TicketAI Assistant" ? (
                                  <Bot className="h-4 w-4" />
                                ) : (
                                  comment.authorEmail.charAt(0).toUpperCase()
                                )}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-medium text-sm">
                                  {comment.authorEmail === "TicketAI Assistant" ? "AI Assistant" : comment.authorEmail}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(new Date(comment.createdAt))} ago
                                </span>
                              </div>
                              <div className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {comment.content}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <Separator />

                    {/* Add Comment */}
                    <div className="space-y-3">
                      <Textarea
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        data-testid="textarea-new-comment"
                      />
                      <Button
                        onClick={handleAddComment}
                        disabled={!newComment.trim() || addCommentMutation.isPending}
                        data-testid="button-add-comment"
                      >
                        <Send className="h-4 w-4 mr-2" />
                        {addCommentMutation.isPending ? "Adding..." : "Add Comment"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Ticket Actions */}
                {canEdit && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Ticket Actions</CardTitle>
                      <CardDescription>
                        Update ticket status and priority
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">Status</label>
                        <Select
                          value={ticket.status}
                          onValueChange={handleStatusChange}
                          disabled={updateTicketMutation.isPending}
                        >
                          <SelectTrigger data-testid="select-status">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="TODO">Open</SelectItem>
                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                            <SelectItem value="RESOLVED">Resolved</SelectItem>
                            <SelectItem value="CLOSED">Closed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">Priority</label>
                        <Select
                          value={ticket.priority}
                          onValueChange={handlePriorityChange}
                          disabled={updateTicketMutation.isPending}
                        >
                          <SelectTrigger data-testid="select-priority">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Assignment Info */}
                {ticket.assignedToUser && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <User className="h-5 w-5" />
                        <span>Assigned To</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback>
                            {ticket.assignedToUser.email.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-foreground">{ticket.assignedToUser.email}</div>
                          <div className="text-sm text-muted-foreground">Team Member</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* AI Insights */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Brain className="h-5 w-5 text-primary" />
                      <span>AI Insights</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {ticket.sentimentScore && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Sentiment Score</span>
                        <Badge variant="outline">
                          {ticket.sentimentScore}/5
                        </Badge>
                      </div>
                    )}

                    {ticket.escalationRisk && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Escalation Risk</span>
                        <Badge 
                          className={
                            ticket.escalationRisk === "high" ? "bg-primary text-primary-foreground" :
                            ticket.escalationRisk === "medium" ? "bg-chart-3 text-white" :
                            "bg-chart-2 text-white"
                          }
                        >
                          {ticket.escalationRisk}
                        </Badge>
                      </div>
                    )}

                    {ticket.relatedSkills && ticket.relatedSkills.length > 0 && (
                      <div>
                        <span className="text-sm text-muted-foreground mb-2 block">Required Skills</span>
                        <div className="flex flex-wrap gap-1">
                          {ticket.relatedSkills.map((skill: string, index: number) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Ticket Meta */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Clock className="h-5 w-5" />
                      <span>Ticket Information</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Created</span>
                      <span className="text-foreground">
                        {new Date(ticket.createdAt!).toLocaleDateString()}
                      </span>
                    </div>
                    {ticket.updatedAt && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Last Updated</span>
                        <span className="text-foreground">
                          {formatDistanceToNow(new Date(ticket.updatedAt))} ago
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ticket ID</span>
                      <span className="text-foreground font-mono">#{ticket.id.slice(-8)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
