import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertTicketSchema, insertSessionSchema } from "@shared/schema";
import { analyzeTicket, findSimilarTickets, generateAutoResponse } from "./services/ai";
import { sendTicketNotification, sendWelcomeEmail } from "./services/email";
import { wsService } from "./services/websocket";
import { meetingService } from "./services/meet";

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

  // Session routes (expert meetings)
  app.get("/api/sessions", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const user = req.user!;
      let sessions;

      // Build filters based on user role and query parameters
      const filters: any = {};
      
      if (user.role === "user") {
        // Users can only see sessions they're involved in
        filters.userId = user.id;
      } else if (user.role === "moderator") {
        // Moderators can see sessions they're experts in
        filters.expertId = user.id;
      }
      // Admins can see all sessions (no filters)

      // Add query filters
      if (req.query.ticketId) filters.ticketId = req.query.ticketId as string;
      if (req.query.status) filters.status = req.query.status as string;
      if (req.query.expertId && user.role === "admin") filters.expertId = req.query.expertId as string;
      if (req.query.userId && user.role === "admin") filters.userId = req.query.userId as string;

      sessions = await storage.getSessions(filters);

      // Populate user and ticket information
      const sessionsWithDetails = await Promise.all(
        sessions.map(async (session) => {
          const [user, expert, ticket] = await Promise.all([
            storage.getUser(session.userId),
            storage.getUser(session.expertId),
            storage.getTicket(session.ticketId),
          ]);

          return {
            ...session,
            user: user ? { id: user.id, email: user.email, displayName: user.displayName } : null,
            expert: expert ? { id: expert.id, email: expert.email, displayName: expert.displayName } : null,
            ticket: ticket ? { id: ticket.id, title: ticket.title } : null,
          };
        })
      );

      res.json(sessionsWithDetails);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      const user = req.user!;
      
      // Check permissions - users can only see their own sessions
      if (user.role === "user" && session.userId !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }
      if (user.role === "moderator" && session.expertId !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Populate related data
      const [sessionUser, expert, ticket] = await Promise.all([
        storage.getUser(session.userId),
        storage.getUser(session.expertId),
        storage.getTicket(session.ticketId),
      ]);

      res.json({
        ...session,
        user: sessionUser ? { id: sessionUser.id, email: sessionUser.email, displayName: sessionUser.displayName } : null,
        expert: expert ? { id: expert.id, email: expert.email, displayName: expert.displayName } : null,
        ticket: ticket ? { id: ticket.id, title: ticket.title, description: ticket.description } : null,
      });
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const user = req.user!;
      const validatedData = insertSessionSchema.parse(req.body);

      // Verify the ticket exists and user has access
      const ticket = await storage.getTicket(validatedData.ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      // Users can only create sessions for their own tickets
      if (user.role === "user" && ticket.createdBy !== user.id) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Verify the expert exists and is available
      const expert = await storage.getUser(validatedData.expertId);
      if (!expert || expert.role !== "moderator") {
        return res.status(400).json({ message: "Invalid expert" });
      }

      // Generate Google Meet link
      const startTime = validatedData.scheduledAt ? new Date(validatedData.scheduledAt) : new Date();
      const meeting = await meetingService.createMeeting({
        title: `Support Session: ${ticket.title}`,
        description: `Expert consultation session for ticket: ${ticket.title}`,
        startTime,
        duration: validatedData.durationMin || 60,
        attendees: [user.email, expert.email],
      });

      // Create the session with meeting link
      const session = await storage.createSession({
        ...validatedData,
        userId: user.id,
        meetLink: meeting.meetLink,
        status: validatedData.scheduledAt ? "scheduled" : "proposed",
      });

      // Send notifications
      await storage.createNotification({
        userId: expert.id,
        title: "New Session Request",
        message: `Session requested for ticket: ${ticket.title}`,
        type: "session_requested",
        ticketId: ticket.id,
      });

      // Notify via WebSocket
      wsService.notifySessionCreated(expert.id, session.id, ticket.title);

      res.status(201).json({
        ...session,
        user: { id: user.id, email: user.email, displayName: user.displayName },
        expert: { id: expert.id, email: expert.email, displayName: expert.displayName },
        ticket: { id: ticket.id, title: ticket.title },
      });
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  app.patch("/api/sessions/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      const user = req.user!;
      
      // Check permissions
      const canUpdate = user.role === "admin" || 
                       session.userId === user.id || 
                       session.expertId === user.id;
      
      if (!canUpdate) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Update the session
      const updatedSession = await storage.updateSession(req.params.id, req.body);
      if (!updatedSession) {
        return res.status(404).json({ message: "Session not found" });
      }

      // Send notifications for status changes
      if (req.body.status && req.body.status !== session.status) {
        const [sessionUser, expert] = await Promise.all([
          storage.getUser(session.userId),
          storage.getUser(session.expertId),
        ]);

        if (sessionUser && expert) {
          const notificationMessage = `Session status changed to ${req.body.status}`;
          
          // Notify both parties
          await Promise.all([
            storage.createNotification({
              userId: sessionUser.id,
              title: "Session Updated",
              message: notificationMessage,
              type: "session_updated",
            }),
            storage.createNotification({
              userId: expert.id,
              title: "Session Updated", 
              message: notificationMessage,
              type: "session_updated",
            }),
          ]);

          // WebSocket notifications
          wsService.notifySessionUpdate(sessionUser.id, session.id, req.body.status);
          wsService.notifySessionUpdate(expert.id, session.id, req.body.status);
        }
      }

      res.json(updatedSession);
    } catch (error) {
      console.error("Error updating session:", error);
      res.status(500).json({ message: "Failed to update session" });
    }
  });

  app.delete("/api/sessions/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      const user = req.user!;
      
      // Check permissions - only the user who created it, the expert, or admin can cancel
      const canCancel = user.role === "admin" || 
                       session.userId === user.id || 
                       session.expertId === user.id;
      
      if (!canCancel) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Cancel the session
      const success = await storage.cancelSession(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Session not found" });
      }

      // Cancel the Google Meet (in real implementation)
      // await meetingService.cancelMeeting(meeting.meetingId);

      // Send notifications
      const [sessionUser, expert] = await Promise.all([
        storage.getUser(session.userId),
        storage.getUser(session.expertId),
      ]);

      if (sessionUser && expert) {
        await Promise.all([
          storage.createNotification({
            userId: sessionUser.id,
            title: "Session Canceled",
            message: "Your session has been canceled",
            type: "session_canceled",
          }),
          storage.createNotification({
            userId: expert.id,
            title: "Session Canceled",
            message: "Session has been canceled",
            type: "session_canceled",
          }),
        ]);
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error canceling session:", error);
      res.status(500).json({ message: "Failed to cancel session" });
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
