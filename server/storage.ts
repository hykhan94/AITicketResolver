import { type User, type InsertUser, type Ticket, type InsertTicket, type Notification, type InsertNotification, type Session, type InsertSession } from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;

  // Tickets
  getTicket(id: string): Promise<Ticket | undefined>;
  getTickets(filters?: { createdBy?: string; assignedTo?: string; status?: string; priority?: string }): Promise<Ticket[]>;
  createTicket(ticket: InsertTicket & { createdBy: string }): Promise<Ticket>;
  updateTicket(id: string, updates: Partial<Ticket>): Promise<Ticket | undefined>;
  deleteTicket(id: string): Promise<boolean>;

  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<boolean>;

  // Sessions (expert meetings)
  getSession(id: string): Promise<Session | undefined>;
  getSessions(filters?: { userId?: string; expertId?: string; ticketId?: string; status?: string }): Promise<Session[]>;
  createSession(session: InsertSession): Promise<Session>;
  updateSession(id: string, updates: Partial<Session>): Promise<Session | undefined>;
  cancelSession(id: string): Promise<boolean>;

  // Session store
  sessionStore: session.Store;

  // Analytics
  getTicketStats(): Promise<{
    total: number;
    open: number;
    resolved: number;
    avgResponseTime: number;
    satisfaction: number;
    autoResolvedPercent: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tickets: Map<string, Ticket>;
  private notifications: Map<string, Notification>;
  private sessions: Map<string, Session>;
  sessionStore: session.Store;

  constructor() {
    this.users = new Map();
    this.tickets = new Map();
    this.notifications = new Map();
    this.sessions = new Map();
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });

    // Create default admin user
    this.createDefaultAdmin();
  }

  private async createDefaultAdmin() {
    const adminUser: User = {
      id: randomUUID(),
      email: "admin@ticketai.com",
      password: "$2b$10$8K1p/a0dUWABnzEPp8YhOuf.s0n9Z4iSvOlMn1Z4iSvOlMn1Z4iS", // password: admin123
      role: "admin",
      skills: ["management", "technical", "customer-service"],
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Create sample moderator
    const moderatorUser: User = {
      id: randomUUID(),
      email: "moderator@ticketai.com", 
      password: "$2b$10$8K1p/a0dUWABnzEPp8YhOuf.s0n9Z4iSvOlMn1Z4iSvOlMn1Z4iS", // password: admin123
      role: "moderator",
      skills: ["javascript", "react", "node.js", "troubleshooting"],
      createdAt: new Date(),
    };
    this.users.set(moderatorUser.id, moderatorUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      role: insertUser.role || 'user',
      createdAt: new Date(),
      skills: insertUser.skills || []
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getTicket(id: string): Promise<Ticket | undefined> {
    return this.tickets.get(id);
  }

  async getTickets(filters?: { createdBy?: string; assignedTo?: string; status?: string; priority?: string }): Promise<Ticket[]> {
    let tickets = Array.from(this.tickets.values());
    
    if (filters) {
      if (filters.createdBy) {
        tickets = tickets.filter(t => t.createdBy === filters.createdBy);
      }
      if (filters.assignedTo) {
        tickets = tickets.filter(t => t.assignedTo === filters.assignedTo);
      }
      if (filters.status) {
        tickets = tickets.filter(t => t.status === filters.status);
      }
      if (filters.priority) {
        tickets = tickets.filter(t => t.priority === filters.priority);
      }
    }
    
    return tickets.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createTicket(ticket: InsertTicket & { createdBy: string }): Promise<Ticket> {
    const id = randomUUID();
    const newTicket: Ticket = {
      ...ticket,
      id,
      status: "TODO",
      priority: ticket.priority || "medium",
      relatedSkills: [],
      attachments: ticket.attachments || [],
      comments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      assignedTo: null,
      helpfulNotes: null,
      sentimentScore: null,
      escalationRisk: "low",
      aiSuggestions: null,
    };
    this.tickets.set(id, newTicket);
    return newTicket;
  }

  async updateTicket(id: string, updates: Partial<Ticket>): Promise<Ticket | undefined> {
    const ticket = this.tickets.get(id);
    if (!ticket) return undefined;
    
    const updatedTicket = { ...ticket, ...updates, updatedAt: new Date() };
    this.tickets.set(id, updatedTicket);
    return updatedTicket;
  }

  async deleteTicket(id: string): Promise<boolean> {
    return this.tickets.delete(id);
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const newNotification: Notification = {
      ...notification,
      id,
      read: false,
      createdAt: new Date(),
      ticketId: notification.ticketId || null,
    };
    this.notifications.set(id, newNotification);
    return newNotification;
  }

  async markNotificationRead(id: string): Promise<boolean> {
    const notification = this.notifications.get(id);
    if (!notification) return false;
    
    notification.read = true;
    this.notifications.set(id, notification);
    return true;
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async getSessions(filters?: { userId?: string; expertId?: string; ticketId?: string; status?: string }): Promise<Session[]> {
    let sessions = Array.from(this.sessions.values());
    
    if (filters) {
      if (filters.userId) {
        sessions = sessions.filter(s => s.userId === filters.userId);
      }
      if (filters.expertId) {
        sessions = sessions.filter(s => s.expertId === filters.expertId);
      }
      if (filters.ticketId) {
        sessions = sessions.filter(s => s.ticketId === filters.ticketId);
      }
      if (filters.status) {
        sessions = sessions.filter(s => s.status === filters.status);
      }
    }
    
    return sessions.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = {
      ...insertSession,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.sessions.set(id, session);
    return session;
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<Session | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates, updatedAt: new Date() };
    this.sessions.set(id, updatedSession);
    return updatedSession;
  }

  async cancelSession(id: string): Promise<boolean> {
    const session = this.sessions.get(id);
    if (!session) return false;
    
    const canceledSession = { ...session, status: "canceled" as const, updatedAt: new Date() };
    this.sessions.set(id, canceledSession);
    return true;
  }

  async getTicketStats(): Promise<{
    total: number;
    open: number;
    resolved: number;
    avgResponseTime: number;
    satisfaction: number;
    autoResolvedPercent: number;
  }> {
    const tickets = Array.from(this.tickets.values());
    const total = tickets.length;
    const open = tickets.filter(t => t.status === "TODO" || t.status === "IN_PROGRESS").length;
    const resolved = tickets.filter(t => t.status === "RESOLVED" || t.status === "CLOSED").length;
    
    // Mock calculated values for demo
    return {
      total,
      open,
      resolved,
      avgResponseTime: 2.3, // hours
      satisfaction: 94, // percentage
      autoResolvedPercent: 89, // percentage
    };
  }
}

export const storage = new MemStorage();
