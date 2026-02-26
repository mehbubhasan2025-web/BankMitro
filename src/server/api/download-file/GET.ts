import type { Request, Response } from 'express';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export default async function handler(req: Request, res: Response) {
  try {
    const { path: filePath } = req.query;

    if (!filePath || typeof filePath !== 'string') {
      return res.status(400).json({ error: 'File path is required' });
    }

    // Security: Prevent directory traversal
    if (filePath.includes('..') || filePath.includes('~')) {
      return res.status(403).json({ error: 'Invalid file path' });
    }

    // Get the project root directory
    const projectRoot = process.cwd();
    const fullPath = join(projectRoot, filePath);

    // Check if file exists
    if (!existsSync(fullPath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Read the file
    const fileContent = await readFile(fullPath);
    const fileName = filePath.split('/').pop() || 'download';

    // Determine content type based on file extension
    const ext = fileName.split('.').pop()?.toLowerCase();
    let contentType = 'application/octet-stream';

    const contentTypes: Record<string, string> = {
      'js': 'application/javascript',
      'jsx': 'application/javascript',
      'ts': 'application/typescript',
      'tsx': 'application/typescript',
      'json': 'application/json',
      'md': 'text/markdown',
      'txt': 'text/plain',
      'html': 'text/html',
      'css': 'text/css',
      'sh': 'application/x-sh',
      'cjs': 'application/javascript',
      'mjs': 'application/javascript',
      'conf': 'text/plain',
      'env': 'text/plain',
    };

    if (ext && contentTypes[ext]) {
      contentType = contentTypes[ext];
    }

    // Set headers for download
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Length', fileContent.length);

    // Send file
    res.send(fileContent);
  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(500).json({ error: 'Failed to download file' });
  }
}
