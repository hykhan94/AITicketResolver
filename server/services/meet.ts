interface MeetingDetails {
  title: string;
  description?: string;
  startTime: Date;
  duration: number; // in minutes
  attendees: string[]; // email addresses
}

interface CreatedMeeting {
  meetLink: string;
  meetingId: string;
  title: string;
  startTime: Date;
  endTime: Date;
}

export class MeetingService {
  /**
   * Creates a Google Meet session for expert-user meetings
   * Currently implements stub functionality - will be replaced with real Google Calendar API
   */
  async createMeeting(details: MeetingDetails): Promise<CreatedMeeting> {
    try {
      // Generate a realistic Google Meet link ID
      const meetingId = this.generateMeetingId();
      const meetLink = `https://meet.google.com/${meetingId}`;
      
      const endTime = new Date(details.startTime);
      endTime.setMinutes(endTime.getMinutes() + details.duration);

      // In real implementation, this would:
      // 1. Authenticate with Google Calendar API
      // 2. Create calendar event with Google Meet
      // 3. Add attendees to the event
      // 4. Return the actual meet link from Google
      
      console.log(`[STUB] Creating Google Meet for: ${details.title}`);
      console.log(`[STUB] Attendees: ${details.attendees.join(', ')}`);
      console.log(`[STUB] Start: ${details.startTime.toISOString()}`);
      console.log(`[STUB] Duration: ${details.duration} minutes`);
      console.log(`[STUB] Generated meet link: ${meetLink}`);

      return {
        meetLink,
        meetingId,
        title: details.title,
        startTime: details.startTime,
        endTime,
      };
    } catch (error) {
      console.error("Error creating Google Meet:", error);
      throw new Error("Failed to create meeting");
    }
  }

  /**
   * Updates an existing meeting (placeholder for future implementation)
   */
  async updateMeeting(meetingId: string, updates: Partial<MeetingDetails>): Promise<CreatedMeeting | null> {
    console.log(`[STUB] Updating meeting ${meetingId}:`, updates);
    
    // For now, return null to indicate the meeting couldn't be updated
    // Real implementation would update the Google Calendar event
    return null;
  }

  /**
   * Cancels a meeting (placeholder for future implementation)
   */
  async cancelMeeting(meetingId: string): Promise<boolean> {
    console.log(`[STUB] Canceling meeting ${meetingId}`);
    
    // Real implementation would cancel the Google Calendar event
    return true;
  }

  /**
   * Generates a realistic Google Meet ID format
   * Format: xxx-xxxx-xxx (3-4-3 pattern with letters and numbers)
   */
  private generateMeetingId(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    
    const part1 = this.randomString(chars, 3);
    const part2 = this.randomString(chars, 4);
    const part3 = this.randomString(chars, 3);
    
    return `${part1}-${part2}-${part3}`;
  }

  private randomString(chars: string, length: number): string {
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Validates if a meet link looks like a valid Google Meet URL
   */
  static isValidMeetLink(link: string): boolean {
    const meetLinkRegex = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/;
    return meetLinkRegex.test(link);
  }

  /**
   * Extracts meeting ID from a Google Meet link
   */
  static extractMeetingId(meetLink: string): string | null {
    const match = meetLink.match(/https:\/\/meet\.google\.com\/([a-z]{3}-[a-z]{4}-[a-z]{3})/);
    return match ? match[1] : null;
  }
}

// Export singleton instance
export const meetingService = new MeetingService();

/*
 * FUTURE GOOGLE CALENDAR API INTEGRATION PLAN:
 * 
 * 1. Install Google APIs client library:
 *    npm install googleapis
 * 
 * 2. Set up OAuth2 credentials:
 *    - Create Google Cloud Project
 *    - Enable Google Calendar API
 *    - Create OAuth2 credentials
 *    - Store client ID/secret in environment variables
 * 
 * 3. Implement OAuth2 flow:
 *    - User authorization for calendar access
 *    - Store refresh tokens securely
 * 
 * 4. Replace stub methods with real API calls:
 *    - calendar.events.insert() to create events with Meet
 *    - calendar.events.patch() to update events
 *    - calendar.events.delete() to cancel events
 * 
 * 5. Handle error cases:
 *    - API rate limiting
 *    - Authentication failures
 *    - Network timeouts
 * 
 * 6. Add calendar invitation features:
 *    - Send calendar invites to attendees
 *    - Handle timezone conversions
 *    - Add meeting reminders
 */