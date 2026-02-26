/**
 * Get Specific Document File
 * Serves the actual document file for viewing
 */

import type { Request, Response } from 'express';
import { authenticate } from '../../../../../lib/auth-middleware.js';
import { db } from '../../../../db/client.js';
import { ekoDocuments } from '../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import fs from 'fs/promises';
import path from 'path';

export default async function handler(req: Request, res: Response) {
  await authenticate(req, res, async () => {
    try {
      const userId = (req as any).user.id;
      const documentId = parseInt(req.params.documentId);

      if (isNaN(documentId)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid document ID',
        });
      }

      // Fetch document from database
      const documents = await db
        .select()
        .from(ekoDocuments)
        .where(and(eq(ekoDocuments.id, documentId), eq(ekoDocuments.userId, userId)))
        .limit(1);

      if (documents.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Document not found',
        });
      }

      const document = documents[0];

      // Read file from disk
      try {
        const fileBuffer = await fs.readFile(document.filePath);
        const ext = path.extname(document.fileName).toLowerCase();
        
        // Set content type based on file extension
        const contentTypes: Record<string, string> = {
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.gif': 'image/gif',
          '.webp': 'image/webp',
        };

        const contentType = contentTypes[ext] || 'application/octet-stream';
        
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Length', fileBuffer.length);
        res.setHeader('Cache-Control', 'private, max-age=3600');
        res.send(fileBuffer);
      } catch (fileError) {
        console.error('Error reading file:', fileError);
        return res.status(404).json({
          success: false,
          error: 'File not found on disk',
        });
      }
    } catch (error) {
      console.error('Get document error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve document',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });
}
