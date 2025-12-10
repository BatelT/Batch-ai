import { CsvData } from '../types';

export const parseCsv = async (file: File): Promise<CsvData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) {
          resolve({ headers: [], rows: [] });
          return;
        }

        const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
        if (lines.length === 0) {
          resolve({ headers: [], rows: [] });
          return;
        }

        // Simple CSV parser - assuming comma separation
        const headers = lines[0].split(',').map(h => h.trim());
        const rows: Record<string, string>[] = [];

        for (let i = 1; i < lines.length; i++) {
          const currentLine = lines[i].split(',');
          // Handle case where row might not match header length perfectly
          if (currentLine.length > 0) {
            const rowData: Record<string, string> = {};
            headers.forEach((header, index) => {
              // Basic handling: strip quotes if present
              let val = currentLine[index] || '';
              val = val.trim().replace(/^"(.*)"$/, '$1'); 
              rowData[header] = val;
            });
            rows.push(rowData);
          }
        }

        resolve({ headers, rows });
      } catch (e) {
        reject(e);
      }
    };

    reader.onerror = (e) => reject(e);
    reader.readAsText(file);
  });
};

export const interpolatePrompt = (template: string, row: Record<string, string>): string => {
  let result = template;
  Object.entries(row).forEach(([key, value]) => {
    // Replace {{key}} case-insensitive
    const regex = new RegExp(`{{${key}}}`, 'gi');
    result = result.replace(regex, value);
  });
  return result;
};