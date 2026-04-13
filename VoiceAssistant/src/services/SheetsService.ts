// Google Sheets API wrapper

export interface AppendRowsParams {
  spreadsheetId: string;
  sheetName: string;
  rowData: string[][];
}

export interface AppendRowsResult {
  updatedRange: string;
  updatedRows: number;
}

export const appendRows = async (
  accessToken: string,
  params: AppendRowsParams
): Promise<AppendRowsResult> => {
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${params.spreadsheetId}/values/${params.sheetName}!A1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
    
    const requestBody = {
      values: params.rowData
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Sheets API error: ${response.status} ${errorData.error?.message || response.statusText}`);
    }

    const resultData = await response.json();
    
    return {
      updatedRange: resultData.updatedRange,
      updatedRows: resultData.updatedRows,
    };
  } catch (error) {
    console.error('Sheets service error:', error);
    throw error;
  }
};