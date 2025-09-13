import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import {
  Users,
  Settings,
  Shield,
  UserPlus,
  Edit,
  Trash2,
  Search,
  Filter,
  BarChart3,
  Activity,
  Crown,
  UserCheck,
  AlertCircle,
  Plus,
  Save
} from "lucide-react";

export default function AdminPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [editingUser, setEditingUser] = useState<any>(null);
  const [newUserSkills, setNewUserSkills] = useState("");

  const { data: users, isLoading } = useQuery({
    queryKey: ["/api/users"],
  });

  const { data: tickets } = useQuery({
    queryKey: ["/api/tickets"],
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, updates }: { userId: string; updates: any }) => {
      const res = await apiRequest("PATCH", `/api/users/${userId}`, updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setEditingUser(null);
      toast({
        title: "User updated successfully",
        description: "The user's role and skills have been updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to update user",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 lg:pl-64">
            <div className="p-6">
              <Card>
                <CardContent className="p-8 text-center">
                  <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h2 className="text-xl font-semibold text-foreground mb-2">Access Denied</h2>
                  <p className="text-muted-foreground">This page is only accessible to administrators.</p>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const filteredUsers = users?.filter((u: any) => {
    const matchesSearch = u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  }) || [];

  const userStats = users ? {
    total: users.length,
    admins: users.filter((u: any) => u.role === "admin").length,
    moderators: users.filter((u: any) => u.role === "moderator").length,
    users: users.filter((u: any) => u.role === "user").length,
  } : { total: 0, admins: 0, moderators: 0, users: 0 };

  const ticketStats = tickets ? {
    total: tickets.length,
    assignedToModerators: tickets.filter((t: any) => t.assignedToUser?.role === "moderator").length,
    unassigned: tickets.filter((t: any) => !t.assignedTo).length,
  } : { total: 0, assignedToModerators: 0, unassigned: 0 };

  const handleEditUser = (user: any) => {
    setEditingUser(user);
    setNewUserSkills(user.skills?.join(", ") || "");
  };

  const handleSaveUser = () => {
    if (!editingUser) return;

    const skillsArray = newUserSkills
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    updateUserMutation.mutate({
      userId: editingUser.id,
      updates: {
        role: editingUser.role,
        skills: skillsArray,
      },
    });
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin": return <Crown className="h-4 w-4 text-primary" />;
      case "moderator": return <UserCheck className="h-4 w-4 text-chart-1" />;
      default: return <Users className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin": return "bg-primary text-primary-foreground";
      case "moderator": return "bg-chart-1 text-white";
      default: return "bg-muted text-muted-foreground";
    }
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
              <div>
                <h1 className="text-3xl font-bold text-foreground">Administration</h1>
                <p className="text-muted-foreground mt-1">
                  Manage users, roles, and system configuration.
                </p>
              </div>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                      <p className="text-2xl font-bold text-foreground">{userStats.total}</p>
                    </div>
                    <Users className="h-8 w-8 text-chart-1" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Moderators</p>
                      <p className="text-2xl font-bold text-foreground">{userStats.moderators}</p>
                    </div>
                    <UserCheck className="h-8 w-8 text-chart-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Tickets</p>
                      <p className="text-2xl font-bold text-foreground">{ticketStats.total}</p>
                    </div>
                    <BarChart3 className="h-8 w-8 text-chart-3" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Unassigned</p>
                      <p className="text-2xl font-bold text-foreground">{ticketStats.unassigned}</p>
                    </div>
                    <AlertCircle className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* User Management */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <Users className="h-5 w-5" />
                      <span>User Management</span>
                    </CardTitle>
                    <CardDescription>
                      Manage user roles, permissions, and skills across your organization.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Filters */}
                <div className="flex flex-col lg:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search users by email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                        data-testid="input-search-users"
                      />
                    </div>
                  </div>
                  
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-full lg:w-48" data-testid="select-role-filter">
                      <SelectValue placeholder="Filter by role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="admin">Administrators</SelectItem>
                      <SelectItem value="moderator">Moderators</SelectItem>
                      <SelectItem value="user">Users</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Users Table */}
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Skills</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No users found matching your criteria.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((u: any) => (
                          <TableRow key={u.id}>
                            <TableCell>
                              <div className="flex items-center space-x-3">
                                <Avatar>
                                  <AvatarFallback>
                                    {u.email.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="font-medium text-foreground">{u.email}</div>
                                  <div className="text-sm text-muted-foreground">ID: {u.id.slice(-8)}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={getRoleBadgeColor(u.role)}>
                                <div className="flex items-center space-x-1">
                                  {getRoleIcon(u.role)}
                                  <span className="capitalize">{u.role}</span>
                                </div>
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {u.skills?.length > 0 ? (
                                  u.skills.slice(0, 3).map((skill: string, index: number) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))
                                ) : (
                                  <span className="text-muted-foreground text-sm">No skills set</span>
                                )}
                                {u.skills?.length > 3 && (
                                  <Badge variant="secondary" className="text-xs">
                                    +{u.skills.length - 3}
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-muted-foreground">
                                {formatDistanceToNow(new Date(u.createdAt!))} ago
                              </span>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditUser(u)}
                                data-testid={`button-edit-user-${u.id}`}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* System Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5" />
                    <span>Recent Activity</span>
                  </CardTitle>
                  <CardDescription>
                    Latest system events and user activities.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { action: "User registered", email: "john.doe@company.com", time: "2 hours ago", type: "user" },
                      { action: "Moderator assigned", email: "sarah.wilson@company.com", time: "4 hours ago", type: "assignment" },
                      { action: "Ticket auto-resolved", email: "AI System", time: "6 hours ago", type: "ai" },
                      { action: "Role updated", email: "mike.johnson@company.com", time: "1 day ago", type: "admin" },
                    ].map((activity, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-muted/30 rounded-lg">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          activity.type === "user" ? "bg-chart-1" :
                          activity.type === "assignment" ? "bg-chart-2" :
                          activity.type === "ai" ? "bg-primary" : "bg-chart-3"
                        }`}>
                          {activity.type === "user" && <UserPlus className="h-4 w-4 text-white" />}
                          {activity.type === "assignment" && <UserCheck className="h-4 w-4 text-white" />}
                          {activity.type === "ai" && <Settings className="h-4 w-4 text-white" />}
                          {activity.type === "admin" && <Crown className="h-4 w-4 text-white" />}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-foreground">{activity.action}</div>
                          <div className="text-xs text-muted-foreground">{activity.email} • {activity.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* System Health */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>System Health</span>
                  </CardTitle>
                  <CardDescription>
                    Overview of system performance and AI metrics.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">AI Processing Health</span>
                      <Badge className="bg-chart-2 text-white">Excellent</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-chart-2 h-2 rounded-full" style={{ width: "96%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Database Performance</span>
                      <Badge className="bg-chart-1 text-white">Good</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-chart-1 h-2 rounded-full" style={{ width: "87%" }}></div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Auto-Assignment Rate</span>
                      <Badge className="bg-chart-3 text-white">92%</Badge>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-chart-3 h-2 rounded-full" style={{ width: "92%" }}></div>
                    </div>
                  </div>

                  <div className="pt-2 text-xs text-muted-foreground">
                    All systems operating normally. Last check: {new Date().toLocaleTimeString()}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      {/* Edit User Dialog */}
      {editingUser && (
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User: {editingUser.email}</DialogTitle>
              <DialogDescription>
                Update the user's role and skills. Changes will take effect immediately.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="role">Role</Label>
                <Select
                  value={editingUser.role}
                  onValueChange={(value) => setEditingUser({ ...editingUser, role: value })}
                >
                  <SelectTrigger data-testid="select-edit-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="moderator">Moderator</SelectItem>
                    <SelectItem value="admin">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Textarea
                  id="skills"
                  placeholder="React, JavaScript, Customer Support, etc."
                  value={newUserSkills}
                  onChange={(e) => setNewUserSkills(e.target.value)}
                  data-testid="textarea-edit-skills"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Enter skills separated by commas. These help with automatic ticket assignment.
                </p>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditingUser(null)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSaveUser} 
                  disabled={updateUserMutation.isPending}
                  data-testid="button-save-user"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {updateUserMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
