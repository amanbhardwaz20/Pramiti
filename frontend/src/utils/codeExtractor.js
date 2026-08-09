/**
 * Utility functions for code block extraction and sandbox HTML generation
 */

export function extractCodeBlocks(markdownText) {
  if (!markdownText || typeof markdownText !== 'string') return [];

  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const blocks = [];
  let match;

  while ((match = codeBlockRegex.exec(markdownText)) !== null) {
    blocks.push({
      language: (match[1] || 'plaintext').toLowerCase(),
      code: match[2].trim()
    });
  }

  return blocks;
}

export function isPreviewable(language) {
  if (!language) return false;
  const previewableLangs = ['html', 'css', 'javascript', 'js', 'jsx', 'tsx', 'svg'];
  return previewableLangs.includes(language.toLowerCase());
}

export function generateSandboxDoc(code, language = 'html') {
  const lang = (language || '').toLowerCase();

  if (lang === 'html' || lang === 'svg') {
    if (code.includes('<html') || code.includes('<!DOCTYPE html>')) {
      return code;
    }
    return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
      body {
        font-family: system-ui, -apple-system, sans-serif;
        background-color: #090D16;
        color: #F8FAFC;
        margin: 0;
        padding: 1rem;
      }
    </style>
  </head>
  <body>
    ${code}
  </body>
</html>`;
  }

  if (lang === 'css') {
    return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body { font-family: system-ui, sans-serif; background-color: #090D16; color: #F8FAFC; padding: 1rem; }
      ${code}
    </style>
  </head>
  <body>
    <div className="preview-container">
      <h2>CSS Preview Component</h2>
      <p>Styles applied dynamically above.</p>
    </div>
  </body>
</html>`;
  }

  if (lang === 'javascript' || lang === 'js' || lang === 'jsx' || lang === 'tsx') {
    return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <style>
      body {
        font-family: monospace;
        background-color: #090D16;
        color: #10B981;
        padding: 1rem;
      }
      #console-output {
        white-space: pre-wrap;
        word-break: break-all;
      }
    </style>
  </head>
  <body>
    <div id="console-output"></div>
    <script>
      const output = document.getElementById('console-output');
      const customConsole = {
        log: (...args) => { output.innerHTML += args.join(' ') + '\\n'; },
        error: (...args) => { output.innerHTML += '<span style="color:#F43F5E">Error: ' + args.join(' ') + '</span>\\n'; },
        warn: (...args) => { output.innerHTML += '<span style="color:#F59E0B">Warn: ' + args.join(' ') + '</span>\\n'; }
      };
      window.console = { ...window.console, ...customConsole };
      try {
        ${code}
      } catch (err) {
        console.error(err.message);
      }
    </script>
  </body>
</html>`;
  }

  return `<!DOCTYPE html><html><body><pre>${code}</pre></body></html>`;
}
