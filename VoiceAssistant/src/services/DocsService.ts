// Google Docs API wrapper

export interface CreateDocParams {
  title: string;
  content: string;
  folderId?: string;
}

export interface Document {
  docId: string;
  title: string;
  docUrl: string;
}

export const createDoc = async (
  accessToken: string,
  params: CreateDocParams
): Promise<Document> => {
  try {
    // Step 1: Create blank document
    const createResponse = await fetch('https://docs.googleapis.com/v1/documents', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: params.title }),
    });

    if (!createResponse.ok) {
      const errorData = await createResponse.json();
      throw new Error(`Docs API error: ${createResponse.status} ${errorData.error?.message || createResponse.statusText}`);
    }

    const docData = await createResponse.json();
    const docId = docData.documentId || docData.documentId;

    // Step 2: Insert content
    const batchUpdateResponse = await fetch(`https://docs.googleapis.com/v1/documents/${docId}:batchUpdate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [{
          insertText: {
            location: { index: 1 },
            text: params.content
          }
        }]
      }),
    });

    if (!batchUpdateResponse.ok) {
      const errorData = await batchUpdateResponse.json();
      throw new Error(`Docs API batch update error: ${batchUpdateResponse.status} ${errorData.error?.message || batchUpdateResponse.statusText}`);
    }

    const docUrl = `https://docs.google.com/document/d/${docId}/edit`;
    
    return {
      docId,
      title: params.title,
      docUrl,
    };
  } catch (error) {
    console.error('Docs service error:', error);
    throw error;
  }
};