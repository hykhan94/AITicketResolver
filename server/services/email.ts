export interface EmailParams {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    // In a real implementation, this would use SendGrid, Nodemailer, or similar
    // For now, we'll log the email that would be sent
    console.log(`📧 Email would be sent to: ${params.to}`);
    console.log(`📧 Subject: ${params.subject}`);
    console.log(`📧 Content: ${params.text}`);
    
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return true;
  } catch (error) {
    console.error("Email sending error:", error);
    return false;
  }
}

export async function sendTicketNotification(userEmail: string, ticketTitle: string, action: string): Promise<boolean> {
  const subject = `TicketAI: ${action} - ${ticketTitle}`;
  const text = `Your ticket "${ticketTitle}" has been ${action.toLowerCase()}.
  
Please log in to your TicketAI dashboard to view details.

Best regards,
The TicketAI Team`;

  return sendEmail({
    to: userEmail,
    subject,
    text,
  });
}

export async function sendWelcomeEmail(userEmail: string): Promise<boolean> {
  const subject = "Welcome to TicketAI!";
  const text = `Welcome to TicketAI! 

We're excited to have you on board. You can now create tickets, track their progress, and benefit from our AI-powered support system.

Get started by logging in to your dashboard.

Best regards,
The TicketAI Team`;

  return sendEmail({
    to: userEmail,
    subject,
    text,
  });
}
