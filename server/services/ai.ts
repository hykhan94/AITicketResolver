import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

interface TicketAnalysis {
  summary: string;
  priority: "low" | "medium" | "high";
  helpfulNotes: string;
  relatedSkills: string[];
  sentimentScore: number;
  escalationRisk: "low" | "medium" | "high";
  aiSuggestions: string;
}

export async function analyzeTicket(title: string, description: string): Promise<TicketAnalysis> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert AI assistant that analyzes technical support tickets. Analyze the ticket and provide structured insights.

Return a JSON object with these exact fields:
- summary: A concise 1-2 sentence summary
- priority: One of "low", "medium", or "high"
- helpfulNotes: Detailed technical analysis and suggested approaches
- relatedSkills: Array of relevant technical skills needed (e.g., ["JavaScript", "React", "Database"])
- sentimentScore: Number from 1-5 (1=very negative, 5=very positive)
- escalationRisk: One of "low", "medium", or "high"
- aiSuggestions: Specific actionable suggestions for resolution

Respond with ONLY the JSON object, no markdown or extra text.`
        },
        {
          role: "user",
          content: `Analyze this support ticket:
Title: ${title}
Description: ${description}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const analysis = JSON.parse(response.choices[0].message.content || "{}");
    
    // Validate and ensure all required fields
    return {
      summary: analysis.summary || "Unable to analyze ticket",
      priority: ["low", "medium", "high"].includes(analysis.priority) ? analysis.priority : "medium",
      helpfulNotes: analysis.helpfulNotes || "Please review manually",
      relatedSkills: Array.isArray(analysis.relatedSkills) ? analysis.relatedSkills : [],
      sentimentScore: Math.min(5, Math.max(1, analysis.sentimentScore || 3)),
      escalationRisk: ["low", "medium", "high"].includes(analysis.escalationRisk) ? analysis.escalationRisk : "low",
      aiSuggestions: analysis.aiSuggestions || "No specific suggestions available",
    };
  } catch (error) {
    console.error("AI analysis error:", error);
    return {
      summary: "AI analysis unavailable",
      priority: "medium",
      helpfulNotes: "Please review this ticket manually",
      relatedSkills: [],
      sentimentScore: 3,
      escalationRisk: "low",
      aiSuggestions: "Manual review required",
    };
  }
}

export async function findSimilarTickets(title: string, description: string, existingTickets: any[]): Promise<any[]> {
  if (existingTickets.length === 0) return [];
  
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert at finding similar support tickets. Given a new ticket and a list of existing tickets, identify the most similar ones.

Return a JSON object with:
- similarTickets: Array of ticket IDs that are most similar (max 3)

Respond with ONLY the JSON object.`
        },
        {
          role: "user",
          content: `New ticket:
Title: ${title}
Description: ${description}

Existing tickets:
${existingTickets.map(t => `ID: ${t.id}, Title: ${t.title}, Description: ${t.description.substring(0, 200)}`).join('\n\n')}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    const similarIds = result.similarTickets || [];
    
    return existingTickets.filter(ticket => similarIds.includes(ticket.id));
  } catch (error) {
    console.error("Similar tickets analysis error:", error);
    return [];
  }
}

export async function generateAutoResponse(ticketTitle: string, ticketDescription: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a helpful technical support assistant. Generate a professional, empathetic response acknowledging the issue and providing initial guidance."
        },
        {
          role: "user",
          content: `Generate an auto-response for this support ticket:
Title: ${ticketTitle}
Description: ${ticketDescription}`
        }
      ],
    });

    return response.choices[0].message.content || "Thank you for your inquiry. We've received your ticket and will respond shortly.";
  } catch (error) {
    console.error("Auto-response generation error:", error);
    return "Thank you for contacting support. We've received your request and will get back to you soon.";
  }
}
