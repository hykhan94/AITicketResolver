import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertTicketSchema } from "@shared/schema";
import { analyzeTicket, findSimilarTickets, generateAutoResponse } from "./services/ai";
import { sendTicketNotification, sendWelcomeEmail } from "./services/email";
import { wsService } from "./services/websocket";

export function registerRoutes(app: Express): Server {
  // Setup authentication routes
  setupAuth(app);

  // Ticket routes
  app.get("/api/tickets", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const user = req.user!;
      let tickets;

      if (user.role === "user") {
        tickets = await storage.getTickets({ createdBy: user.id });
      } else {
        // Moderators and admins can see all tickets
        const filters: any = {};
        if (req.query.status) filters.status = req.query.status as string;
        if (req.query.priority) filters.priority = req.query.priority as string;
        if (req.query.assignedTo) filters.assignedTo = req.query.assignedTo as string;
        
        tickets = await storage.getTickets(filters);
      }

      // Populate user information for assigned tickets
      const ticketsWithUsers = await Promise.all(
        tickets.map(async (ticket) => {
          const createdByUser = await storage.getUser(ticket.createdBy);
          const assignedToUser = ticket.assignedTo ? await storage.getUser(ticket.assignedTo) : null;
          
          return {
            ...ticket,
            createdByUser: createdByUser ? { id: createdByUser.id, email: createdByUser.email } : null,
            assignedToUser: assignedToUser ? { id: assignedToUser.id, email: assignedToUser.email } : null,
          };
        })
      );

      res.json(ticketsWithUsers);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      res.status(500).json({ message: "Failed to fetch tickets" });
    }
  });

  app.get("/api/tickets/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const ticket = await storage.getTicket(req.params.id);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      const user = req.user!;
      
      // Check permissions
      if (user.role === "user" && ticket.createdBy !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Populate user information
      const createdByUser = await storage.getUser(ticket.createdBy);
      const assignedToUser = ticket.assignedTo ? await storage.getUser(ticket.assignedTo) : null;

      res.json({
        ...ticket,
        createdByUser: createdByUser ? { id: createdByUser.id, email: createdByUser.email } : null,
        assignedToUser: assignedToUser ? { id: assignedToUser.id, email: assignedToUser.email } : null,
      });
    } catch (error) {
      console.error("Error fetching ticket:", error);
      res.status(500).json({ message: "Failed to fetch ticket" });
    }
  });

  app.post("/api/tickets", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const validatedData = insertTicketSchema.parse(req.body);
      const user = req.user!;

      // Create the ticket
      const ticket = await storage.createTicket({
        ...validatedData,
        createdBy: user.id,
      });

      // Start AI analysis in background
      analyzeTicketAsync(ticket.id, ticket.title, ticket.description);

      res.status(201).json(ticket);
    } catch (error) {
      console.error("Error creating ticket:", error);
      res.status(500).json({ message: "Failed to create ticket" });
    }
  });

  app.patch("/api/tickets/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const ticket = await storage.getTicket(req.params.id);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      const user = req.user!;
      
      // Check permissions
      if (user.role === "user" && ticket.createdBy !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      const updatedTicket = await storage.updateTicket(req.params.id, req.body);
      if (!updatedTicket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      // Notify via WebSocket
      wsService.notifyTicketUpdate(ticket.id, updatedTicket);

      // Send email notifications for status changes
      if (req.body.status && req.body.status !== ticket.status) {
        const createdByUser = await storage.getUser(ticket.createdBy);
        if (createdByUser) {
          await sendTicketNotification(createdByUser.email, ticket.title, `Status changed to ${req.body.status}`);
        }
      }

      res.json(updatedTicket);
    } catch (error) {
      console.error("Error updating ticket:", error);
      res.status(500).json({ message: "Failed to update ticket" });
    }
  });

  // Comment routes
  app.post("/api/tickets/:id/comments", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const ticket = await storage.getTicket(req.params.id);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      const user = req.user!;
      const { content } = req.body;

      const comment = {
        id: Date.now().toString(),
        content,
        authorId: user.id,
        authorEmail: user.email,
        createdAt: new Date().toISOString(),
      };

      const comments = [...(ticket.comments || []), JSON.stringify(comment)];
      const updatedTicket = await storage.updateTicket(req.params.id, { comments });

      res.json(comment);
    } catch (error) {
      console.error("Error adding comment:", error);
      res.status(500).json({ message: "Failed to add comment" });
    }
  });

  // User management routes (admin only)
  app.get("/api/users", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const user = req.user!;
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const users = await storage.getAllUsers();
      const safeUsers = users.map(u => ({ ...u, password: undefined }));
      res.json(safeUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const user = req.user!;
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const { role, skills } = req.body;
      const updatedUser = await storage.updateUser(req.params.id, { role, skills });
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      const safeUser = { ...updatedUser, password: undefined };
      res.json(safeUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Analytics routes
  app.get("/api/analytics/stats", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const stats = await storage.getTicketStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Notification routes
  app.get("/api/notifications", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const notifications = await storage.getNotifications(req.user!.id);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const success = await storage.markNotificationRead(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to update notification" });
    }
  });

  const httpServer = createServer(app);
  wsService.initialize(httpServer);

  return httpServer;
}

// Background AI analysis function
async function analyzeTicketAsync(ticketId: string, title: string, description: string) {
  try {
    // Perform AI analysis
    const analysis = await analyzeTicket(title, description);
    
    // Find similar tickets
    const allTickets = await storage.getTickets();
    const similarTickets = await findSimilarTickets(title, description, allTickets);

    // Find best moderator match
    const moderators = (await storage.getAllUsers()).filter(u => u.role === "moderator");
    const bestModerator = findBestModerator(analysis.relatedSkills, moderators);

    // Update ticket with AI insights
    const updates: any = {
      priority: analysis.priority,
      helpfulNotes: analysis.helpfulNotes,
      relatedSkills: analysis.relatedSkills,
      sentimentScore: analysis.sentimentScore,
      escalationRisk: analysis.escalationRisk,
      aiSuggestions: analysis.aiSuggestions,
      status: "IN_PROGRESS",
    };

    if (bestModerator) {
      updates.assignedTo = bestModerator.id;
    }

    const updatedTicket = await storage.updateTicket(ticketId, updates);
    
    if (updatedTicket) {
      // Notify via WebSocket
      wsService.notifyTicketUpdate(ticketId, updatedTicket);

      // Send email notifications
      if (bestModerator) {
        await sendTicketNotification(bestModerator.email, title, "Assigned to you");
        wsService.notifyTicketAssignment(bestModerator.id, ticketId, title);
      }

      // Generate auto-response
      const autoResponse = await generateAutoResponse(title, description);
      
      // Add auto-response as a comment
      const comment = {
        id: Date.now().toString(),
        content: autoResponse,
        authorId: "system",
        authorEmail: "TicketAI Assistant",
        createdAt: new Date().toISOString(),
      };

      const comments = [...(updatedTicket.comments || []), JSON.stringify(comment)];
      await storage.updateTicket(ticketId, { comments });
    }
  } catch (error) {
    console.error("Background AI analysis failed:", error);
  }
}

function findBestModerator(requiredSkills: string[], moderators: any[]): any | null {
  if (moderators.length === 0) return null;

  let bestMatch = null;
  let bestScore = 0;

  for (const moderator of moderators) {
    const moderatorSkills = moderator.skills || [];
    const matchingSkills = requiredSkills.filter(skill => 
      moderatorSkills.some((modSkill: string) => 
        modSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(modSkill.toLowerCase())
      )
    );

    const score = matchingSkills.length;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = moderator;
    }
  }

  // If no skill match found, return first available moderator
  return bestMatch || moderators[0];
}
