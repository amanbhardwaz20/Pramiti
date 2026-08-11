/**
 * Pramiti Ephemeral File Exporter & 7-Minute Storage Purger
 * Generates downloadable .docx, .pdf, .csv, .py, .txt, .html files
 * Automatically purges blob URLs from RAM after 7 minutes (420,000 ms)
 */

const activePurgeRegistry = new Map();
const PURGE_TIMEOUT_MS = 7 * 60 * 1000; // 7 Minutes

function registerForSevenMinutePurge(blobUrl, name) {
  if (!blobUrl || typeof blobUrl !== 'string' || !blobUrl.startsWith('blob:')) return;

  const timer = setTimeout(() => {
    try {
      URL.revokeObjectURL(blobUrl);
      activePurgeRegistry.delete(blobUrl);
      console.log(`[7-Min Purge Storage Manager] Evicted ephemeral file memory: ${name || blobUrl}`);
    } catch (_) {}
  }, PURGE_TIMEOUT_MS);

  activePurgeRegistry.set(blobUrl, { timer, createdAt: Date.now(), name });
}

export function downloadBlobFile(blob, filename) {
  const blobUrl = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Register blob for 7-minute auto-purge
  registerForSevenMinutePurge(blobUrl, filename);
}

export function exportToTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  downloadBlobFile(blob, filename);
}

export function exportToCsvFile(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  downloadBlobFile(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export function exportToDocxFile(filename, content) {
  const htmlHeader = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>Pramiti Document</title>
    <style>
      body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; line-height: 1.6; color: #111827; padding: 20px; }
      h1 { font-size: 20pt; color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 5px; margin-bottom: 12px; }
      h2 { font-size: 15pt; color: #1e40af; margin-top: 16px; margin-bottom: 8px; }
      h3 { font-size: 12pt; color: #2563eb; margin-top: 12px; margin-bottom: 6px; }
      pre, code { font-family: Consolas, monospace; background-color: #0f172a; color: #f8fafc; padding: 10px; border-radius: 6px; font-size: 9.5pt; }
      table { border-collapse: collapse; width: 100%; margin: 15px 0; }
      th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; }
      th { background-color: #f3f4f6; font-weight: bold; color: #0f172a; }
      p { margin-bottom: 10px; }
    </style>
    </head><body>
  `;
  const htmlFooter = `</body></html>`;
  
  const formattedBody = (content || '')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br/>');

  const fullHtml = `${htmlHeader}<h1>Pramiti AI Generated Document</h1><p>${formattedBody}</p>${htmlFooter}`;
  const blob = new Blob(['\ufeff' + fullHtml], { type: 'application/msword;charset=utf-8' });
  downloadBlobFile(blob, filename.endsWith('.docx') || filename.endsWith('.doc') ? filename : `${filename}.docx`);
}

export function exportToPdfFile(filename, content) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    exportToDocxFile(filename, content);
    return;
  }

  const formattedContent = (content || '')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${filename}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; color: #111827; line-height: 1.6; }
        h1 { color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; }
        code { background: #f3f4f6; padding: 2px 6px; font-family: monospace; border-radius: 4px; }
        pre { background: #0f172a; color: #f8fafc; padding: 14px; border-radius: 8px; overflow-x: auto; }
      </style>
    </head>
    <body>
      <h1>Pramiti AI Generated Report</h1>
      <div>${formattedContent}</div>
      <script>
        window.onload = function() {
          window.print();
          setTimeout(() => window.close(), 1000);
        }
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
}
