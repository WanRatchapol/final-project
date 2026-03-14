import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * Function 3.4: Secure File Vault Streamer
 *
 * Demonstrates:
 *  - C1: File Path — resolves safe path within /vault directory
 *  - C2: User-Agent Sniffing — logs and checks requesting client
 *  - C3: Proper 404 Handling — returns 404 if file does not exist
 *  - C4: Memory Stability — uses fs.createReadStream + stream.pipe(res)
 *        instead of fs.readFile (which loads entire file into RAM)
 *  - C5: Content-Type Header — sets correct MIME type based on extension
 *
 * Streaming Only: ไฟล์จะถูกส่งทีละชิ้น (chunk) ผ่าน Stream
 * ไม่โหลดทั้งไฟล์เข้า RAM ทำให้ Memory คงที่แม้ไฟล์จะใหญ่
 */

// ES Module equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Vault directory — files available for streaming
const VAULT_DIR = path.join(__dirname, '..', 'vault');

// Function 3.4 C5: MIME type lookup by file extension
const MIME_TYPES = {
  '.txt':  'text/plain',
  '.json': 'application/json',
  '.csv':  'text/csv',
  '.html': 'text/html',
  '.pdf':  'application/pdf',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.zip':  'application/zip',
};

/**
 * GET /api/files/:filename
 *
 * Streams a file from the vault directory to the client.
 * Uses createReadStream for memory-efficient delivery.
 */
export const streamFile = (req, res) => {
  const { filename } = req.params;

  // Function 3.4 C2: User-Agent Sniffing — log and inspect the requesting client
  const userAgent = req.headers['user-agent'] || 'Unknown';
  console.log(`[FileVault] Request for "${filename}" from User-Agent: ${userAgent}`);

  // Streaming Only: restrict browser direct downloads (optional security check)
  if (req.query.strict === 'true' && !userAgent.includes('Postman') && !userAgent.includes('curl')) {
    return res.status(403).json({
      status: 'error',
      message: 'Direct browser downloads are restricted. Use an API client.',
      userAgent,
    });
  }

  // Function 3.4 C1: Resolve file path safely within vault directory
  const safeName = path.basename(filename); // prevent directory traversal
  const filePath = path.join(VAULT_DIR, safeName);

  // Function 3.4 C3: Proper 404 Handling — check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      status: 'error',
      message: `File "${safeName}" not found in vault.`,
    });
  }

  // Get file stats for Content-Length header
  const stat = fs.statSync(filePath);
  const ext = path.extname(safeName).toLowerCase();

  // Function 3.4 C5: Set correct Content-Type based on file extension
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', stat.size);
  res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
  res.setHeader('X-File-Size-Bytes', stat.size);

  // Function 3.4 C4: Memory Stability — stream file using createReadStream + pipe
  // This sends data in chunks instead of loading the entire file into RAM.
  const readStream = fs.createReadStream(filePath);

  // Error Handling: stream.on('error') prevents server crash on read failure
  readStream.on('error', (err) => {
    console.error(`[FileVault] Stream error for "${safeName}":`, err.message);
    if (!res.headersSent) {
      res.status(500).json({
        status: 'error',
        message: 'Failed to stream file.',
      });
    }
  });

  // Pipe the readable stream directly to the HTTP response
  readStream.pipe(res);
};

/**
 * GET /api/files
 *
 * List all files available in the vault.
 */
export const listFiles = (req, res) => {
  // Function 3.4 C2: Log User-Agent
  const userAgent = req.headers['user-agent'] || 'Unknown';
  console.log(`[FileVault] File listing requested from User-Agent: ${userAgent}`);

  try {
    const files = fs.readdirSync(VAULT_DIR).map((name) => {
      const filePath = path.join(VAULT_DIR, name);
      const stat = fs.statSync(filePath);
      const ext = path.extname(name).toLowerCase();
      return {
        name,
        size: stat.size,
        sizeMB: (stat.size / 1024 / 1024).toFixed(2),
        type: MIME_TYPES[ext] || 'application/octet-stream',
        lastModified: stat.mtime.toISOString(),
      };
    });

    res.status(200).json({
      status: 'success',
      message: `${files.length} file(s) in vault`,
      data: { files },
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to list vault files.',
    });
  }
};
