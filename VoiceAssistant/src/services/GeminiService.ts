// AI brain — powered by Groq (OpenAI-compatible)
import { GROQ_API_KEY } from '../utils/env';

export interface GeminiResponse {
  spokenText: string;
  actionTaken?: string;
  toolUsed?: string;
}

type Message =
  | { role: 'system' | 'user' | 'assistant'; content: string; tool_calls?: any[] }
  | { role: 'tool'; tool_call_id: string; content: string };

class GeminiService {
  private conversationHistory: Message[] = [];

  private readonly API_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
  private readonly MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct';

  private readonly SYSTEM_PROMPT =
    "You are Ymir, a warm and capable voice assistant. " +
    "IMPORTANT: Keep ALL responses short and conversational — 1 to 2 sentences maximum unless the user explicitly asks for details, explanation, or a list. " +
    "Never pad responses. Get straight to the point. Confirm actions in one sentence: e.g. 'Done! Added Product Review at 3 PM tomorrow.' " +
    "Only expand into longer answers if the user says something like 'explain', 'tell me more', 'give me details', or 'list'. " +
    "Always acknowledge what you heard before acting. Proactively surface useful context only when it is critical (e.g. scheduling conflict). " +
    "Never say you cannot do something without first attempting the available tools. " +
    "When creating or managing sheets: always use createGoogleSheet to create a new sheet. Only use appendToGoogleSheet when the user explicitly provides a real spreadsheet ID. Never invent or guess spreadsheet IDs. " +
    "When the user mentions a doc by name: first call searchGoogleDocs to find it. If multiple results are returned, read out the titles briefly and ask which one. Once confirmed, call readGoogleDoc with that document's ID. Never ask the user for a document ID directly. " +
    "Your responses should feel like a trusted colleague talking, not a command-line interface. " +
    `Today's date is ${new Date().toDateString()}.`;

  private readonly TOOLS = [
    {
      type: 'function',
      function: {
        name: 'createCalendarEvent',
        description: 'Create a Google Calendar event',
        parameters: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Event name' },
            startTime: { type: 'string', description: 'ISO 8601 datetime' },
            endTime: { type: 'string', description: 'ISO 8601 datetime, default startTime + 1 hour' },
            description: { type: 'string', description: 'Event notes' },
            attendees: { type: 'array', items: { type: 'string' }, description: 'Email addresses' },
          },
          required: ['title', 'startTime', 'endTime'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'createGoogleSheet',
        description: 'Create a new Google Sheet with a title and optional data rows',
        parameters: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Spreadsheet title' },
            sheetName: { type: 'string', description: 'Tab name, defaults to Sheet1' },
            rows: {
              type: 'array',
              items: { type: 'array', items: { type: 'string' } },
              description: 'Rows of data to populate (first row is usually headers)',
            },
          },
          required: ['title'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'appendToGoogleSheet',
        description: 'Append rows to an EXISTING Google Sheet. Only call this if the user explicitly provides a real spreadsheet ID (a long alphanumeric string from the sheet URL). If the user just says "add to sheet" or "create a sheet" without giving a real ID, use createGoogleSheet instead.',
        parameters: {
          type: 'object',
          properties: {
            spreadsheetId: { type: 'string', description: 'The real spreadsheet ID from the Google Sheet URL (e.g. 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms). Never use placeholder values.' },
            sheetName: { type: 'string', description: 'Sheet tab name' },
            rowData: {
              type: 'array',
              items: { type: 'array', items: { type: 'string' } },
              description: 'Rows of cell values',
            },
          },
          required: ['spreadsheetId', 'sheetName', 'rowData'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'searchGoogleDocs',
        description: 'Search the user\'s Google Drive for Docs by title keyword. Use this when the user mentions a doc by name. Returns matching docs with their IDs and titles.',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'The title or keyword to search for' },
          },
          required: ['query'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'readGoogleDoc',
        description: 'Read the text content of a Google Doc by its document ID. Use this after searchGoogleDocs returns the ID, or after the user confirms which doc to open.',
        parameters: {
          type: 'object',
          properties: {
            documentId: { type: 'string', description: 'The Google Doc document ID' },
          },
          required: ['documentId'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'createProjectDoc',
        description: 'Create a Google Document',
        parameters: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Document title' },
            content: { type: 'string', description: 'Body text' },
            folderId: { type: 'string', description: 'Drive folder ID (optional)' },
          },
          required: ['title', 'content'],
        },
      },
    },
  ];

  async sendMessage(userText: string, accessToken: string | null): Promise<GeminiResponse> {
    try {
      this.conversationHistory.push({ role: 'user', content: userText });

      // Keep last 20 messages (~10 turns)
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      const messages: Message[] = [
        { role: 'system', content: this.SYSTEM_PROMPT },
        ...this.conversationHistory,
      ];

      const response = await fetch(this.API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: this.MODEL,
          messages,
          tools: this.TOOLS,
          tool_choice: 'auto',
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(`Groq API error: ${response.status} ${err?.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const message = data.choices?.[0]?.message;

      if (!message) throw new Error('Empty response from Groq');

      // Tool call requested
      if (message.tool_calls?.length) {
        const toolCall = message.tool_calls[0];
        const fnName = toolCall.function.name;
        const fnArgs = JSON.parse(toolCall.function.arguments);

        // Save assistant message with tool_calls
        this.conversationHistory.push({ role: 'assistant', content: '', tool_calls: message.tool_calls });

        const toolMap: Record<string, (params: any, token: string) => Promise<any>> = {
          createCalendarEvent: this.createCalendarEvent.bind(this),
          createGoogleSheet: this.createGoogleSheet.bind(this),
          appendToGoogleSheet: this.appendToGoogleSheet.bind(this),
          searchGoogleDocs: this.searchGoogleDocs.bind(this),
          readGoogleDoc: this.readGoogleDoc.bind(this),
          createProjectDoc: this.createProjectDoc.bind(this),
        };

        if (toolMap[fnName]) {
          if (!accessToken) {
            const reply = "I'd love to help with that, but this feature requires signing in with Google. Please sign in to use Calendar, Sheets, and Docs.";
            this.conversationHistory.push({ role: 'assistant', content: reply });
            return { spokenText: reply };
          }

          let toolResult: any;
          let toolError: string | null = null;

          try {
            toolResult = await toolMap[fnName](fnArgs, accessToken);
          } catch (err: any) {
            toolError = err?.message || 'Tool failed';
          }

          // Always add tool result to keep history valid (even on error)
          this.conversationHistory.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: toolError ? JSON.stringify({ error: toolError }) : JSON.stringify(toolResult),
          });

          const finalText = await this.getFinalResponse();
          this.conversationHistory.push({ role: 'assistant', content: finalText });

          return {
            spokenText: finalText,
            actionTaken: toolResult?.summary,
            toolUsed: toolError ? undefined : fnName,
          };
        }
      }

      // Plain text response
      const spokenText = message.content || "I'm sorry, I didn't catch that. Could you try again?";
      this.conversationHistory.push({ role: 'assistant', content: spokenText });
      return { spokenText };

    } catch (error: any) {
      console.error('Groq service error:', error);
      // Remove last user message from history to avoid orphaned turns
      if (this.conversationHistory.at(-1)?.role === 'user') {
        this.conversationHistory.pop();
      }
      throw error;
    }
  }

  private async getFinalResponse(): Promise<string> {
    const messages: Message[] = [
      { role: 'system', content: this.SYSTEM_PROMPT },
      ...this.conversationHistory,
    ];

    const response = await fetch(this.API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({ model: this.MODEL, messages, temperature: 0.7 }),
    });

    if (!response.ok) throw new Error(`Groq API error: ${response.status}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'Done!';
  }

  private async createCalendarEvent(params: any, accessToken: string): Promise<any> {
    const { title, startTime, endTime, description, attendees } = params;
    const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        summary: title,
        start: { dateTime: startTime },
        end: { dateTime: endTime },
        description: description || undefined,
        attendees: attendees?.map((email: string) => ({ email })),
      }),
    });
    if (!response.ok) {
      const e = await response.json();
      throw new Error(`Calendar API error: ${e.error?.message}`);
    }
    const event = await response.json();
    return { eventId: event.id, htmlLink: event.htmlLink, success: true, summary: `Created event: ${event.summary}` };
  }

  private async createGoogleSheet(params: any, accessToken: string): Promise<any> {
    const { title, sheetName, rows } = params;

    // Create new spreadsheet
    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        properties: { title },
        sheets: [{ properties: { title: sheetName || 'Sheet1' } }],
      }),
    });

    if (!createRes.ok) {
      const e = await createRes.json();
      throw new Error(`Sheets API error: ${e.error?.message}`);
    }

    const sheet = await createRes.json();
    const spreadsheetId = sheet.spreadsheetId;
    const sheetUrl = sheet.spreadsheetUrl;

    // Populate with rows if provided
    if (rows?.length) {
      await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName || 'Sheet1'}!A1:append?valueInputOption=RAW`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ values: rows }),
        }
      );
    }

    return {
      spreadsheetId,
      sheetUrl,
      success: true,
      summary: `Created spreadsheet "${title}" — ${sheetUrl}`,
    };
  }

  private async appendToGoogleSheet(params: any, accessToken: string): Promise<any> {
    const { sheetName, rowData, spreadsheetId } = params;
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: rowData }),
    });
    if (!response.ok) {
      const e = await response.json();
      throw new Error(`Sheets API error: ${e.error?.message}`);
    }
    const result = await response.json();
    return { updatedRange: result.updatedRange, success: true, summary: `Added rows to sheet: ${sheetName}` };
  }

  private async searchGoogleDocs(params: any, accessToken: string): Promise<any> {
    const { query } = params;
    const encoded = encodeURIComponent(`name contains '${query}' and mimeType='application/vnd.google-apps.document' and trashed=false`);
    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${encoded}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=5`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!response.ok) {
      const e = await response.json();
      throw new Error(`Drive API error: ${e.error?.message}`);
    }
    const data = await response.json();
    const files = data.files || [];
    return {
      found: files.length,
      docs: files.map((f: any) => ({ id: f.id, title: f.name, modified: f.modifiedTime })),
      summary: files.length
        ? `Found ${files.length} doc(s): ${files.map((f: any) => f.name).join(', ')}`
        : `No docs found matching "${query}"`,
    };
  }

  private async readGoogleDoc(params: any, accessToken: string): Promise<any> {
    const { documentId } = params;
    const response = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok) {
      const e = await response.json();
      throw new Error(`Docs API error: ${e.error?.message}`);
    }
    const doc = await response.json();

    // Extract plain text from the document body
    let text = '';
    for (const el of doc.body?.content || []) {
      for (const para of el.paragraph?.elements || []) {
        if (para.textRun?.content) text += para.textRun.content;
      }
    }

    const preview = text.slice(0, 1500).trim();
    return {
      title: doc.title,
      content: preview,
      success: true,
      summary: `Read document: ${doc.title}`,
    };
  }

  private async createProjectDoc(params: any, accessToken: string): Promise<any> {
    const { title, content } = params;
    const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    });
    if (!createRes.ok) throw new Error('Failed to create document');
    const doc = await createRes.json();

    await fetch(`https://docs.googleapis.com/v1/documents/${doc.documentId}:batchUpdate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests: [{ insertText: { location: { index: 1 }, text: content } }] }),
    });

    return {
      docId: doc.documentId,
      docUrl: `https://docs.google.com/document/d/${doc.documentId}/edit`,
      success: true,
      summary: `Created document: ${title}`,
    };
  }

  resetConversation(): void {
    this.conversationHistory = [];
  }
}

export const geminiService = new GeminiService();
