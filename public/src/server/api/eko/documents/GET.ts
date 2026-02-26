/**
 * Get User's Eko Documents
 * Fetch all uploaded documents with verification status
 */

import type { Request, Response } from 'express';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { db } from '../../../db/client.js';
import { ekoDocuments } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  await authenticate(req, res, async () => {
    try {
      const userId = (req as any).user.id;

      // Fetch all documents for this user
      const documents = await db
        .select()
        .from(ekoDocuments)
        .where(eq(ekoDocuments.userId, userId));

      // Group documents by type
      const documentsByType: Record<string, any> = {};
      documents.forEach((doc) => {
        documentsByType[doc.documentType] = {
          id: doc.id,
          url: doc.filePath,
          fileName: doc.fileName,
          fileSize: doc.fileSize,
          status: doc.status,
          rejectionReason: doc.rejectionReason,
          verifiedAt: doc.verifiedAt,
          uploadedAt: doc.createdAt,
        };
      });

      // Check if all required documents are uploaded and verified
      const requiredDocs = ['aadhaar_front', 'aadhaar_back', 'pan_card', 'photo'];
      const allUploaded = requiredDocs.every((type) => documentsByType[type]);
      const allVerified = requiredDocs.every(
        (type) => documentsByType[type]?.status === 'verified'
      );

      res.json({
        success: true,
        data: {
          documents: documentsByType,
          summary: {
            totalUploaded: documents.length,
            allRequiredUploaded: allUploaded,
            allVerified,
            pending: documents.filter((d) => d.status === 'pending').length,
            verified: documents.filter((d) => d.status === 'verified').length,
            rejected: documents.filter((d) => d.status === 'rejected').length,
          },
        },
      });
    } catch (error) {
      console.error('Fetch documents error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch documents',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });
}
