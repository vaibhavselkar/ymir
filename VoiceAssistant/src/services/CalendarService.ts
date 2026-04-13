// Google Calendar API wrapper
import { GoogleUser } from '../auth/GoogleAuth';

export interface CreateEventParams {
  title: string;
  startTime: string;
  endTime: string;
  description?: string;
  attendees?: string[];
}

export interface CalendarEvent {
  eventId: string;
  htmlLink: string;
  summary: string;
}

export const createEvent = async (
  accessToken: string,
  params: CreateEventParams
): Promise<CalendarEvent> => {
  try {
    const requestBody = {
      summary: params.title,
      start: { dateTime: params.startTime },
      end: { dateTime: params.endTime },
      description: params.description || undefined,
      attendees: params.attendees ? params.attendees.map(email => ({ email })) : undefined
    };

    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Calendar API error: ${response.status} ${errorData.error?.message || response.statusText}`);
    }

    const eventData = await response.json();
    
    return {
      eventId: eventData.id,
      htmlLink: eventData.htmlLink,
      summary: eventData.summary,
    };
  } catch (error) {
    console.error('Calendar service error:', error);
    throw error;
  }
};