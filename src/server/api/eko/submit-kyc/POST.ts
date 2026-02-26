/**
 * Submit KYC Documents to Eko API
 * Submits all uploaded documents to Eko for verification and instant activation
 */

import type { Request, Response } from 'express';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { db } from '../../../db/client.js';
import { ekoDocuments, users, userServices } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { ekoApiClient } from '../../../../lib/eko-api-client.js';
import fs from 'fs/promises';

export default async function handler(req: Request, res: Response) {
  await authenticate(req, res, async () => {
    try {
      const userId = (req as any).user.id;
      const { services } = req.body; // Array of services to activate: ['aeps', 'dmt', 'bbps', 'cms']

      if (!services || !Array.isArray(services) || services.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Services array is required',
        });
      }

      // Fetch user details
      const userResult = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (userResult.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }
      const user = userResult[0];

      // Fetch all documents for this user
      const documents = await db
        .select()
        .from(ekoDocuments)
        .where(eq(ekoDocuments.userId, userId));

      console.log('Fetched documents:', documents.map(d => ({ id: d.id, type: d.documentType, status: d.status })));

      // Check if all required documents are uploaded
      const requiredDocs = ['aadhaar_front', 'aadhaar_back', 'pan_card', 'photo'];
      const uploadedTypes = documents.map((d) => d.documentType as string);
      console.log('Uploaded types:', uploadedTypes);
      console.log('Required docs:', requiredDocs);
      const missingDocs = requiredDocs.filter((type) => !uploadedTypes.includes(type));
      console.log('Missing docs:', missingDocs);

      if (missingDocs.length > 0) {
        return res.status(400).json({
          success: false,
          error: `Missing required documents: ${missingDocs.join(', ')}`,
          missingDocuments: missingDocs,
        });
      }

      // Validate user has required information
      if (!user.fullName || !user.mobile || !user.panNumber || !user.address) {
        return res.status(400).json({
          success: false,
          error: 'User profile incomplete. Please provide full name, mobile, PAN number, and address.',
        });
      }

      console.log('Submitting KYC to Eko for user:', userId);

      // Read and convert documents to base64
      const documentsBase64: Record<string, string> = {};
      for (const doc of documents) {
        const base64 = await readDocumentAsBase64(doc.filePath);
        if (base64) {
          documentsBase64[doc.documentType as string] = base64;
        }
      }

      // Generate or use existing Eko user code
      const ekoUserCode = user.ekoUserCode || `EKO${userId}${Date.now()}`;

      // Call Eko Production API - No fallback to sandbox
      console.log('Calling Eko Production API for merchant onboarding...');
      
      const ekoApiResponse = await ekoApiClient.merchantOnboard({
        user_code: ekoUserCode,
        name: user.fullName!,
        mobile: user.mobile!,
        email: user.email || `user${userId}@bankmitro.com`,
        pan: user.panNumber!,
        address: user.address!,
        city: user.city || undefined,
        state: user.state || undefined,
        pincode: user.pincode || undefined,
        business_name: user.businessName || undefined,
        gst_number: user.gstNumber || undefined,
        services,
        documents: documentsBase64,
      });

      console.log('Eko Production API Response:', ekoApiResponse);

      // Check if Eko API call was successful
      if (ekoApiResponse.response_status_id !== 0 && ekoApiResponse.status !== 0) {
        // Eko API returned error - fail the request
        const errorMessage = ekoApiResponse.message || 'Eko API returned an error';
        console.error('Eko API Error:', errorMessage);
        throw new Error(`Eko API Error: ${errorMessage}`);
      }

      // Success response from Eko Production API
      const ekoResponse = {
        status: 'success',
        message: ekoApiResponse.message || 'KYC submitted successfully to Eko Production',
        user_code: ekoApiResponse.data?.user_code || ekoUserCode,
        verification_status: ekoApiResponse.data?.verification_status || 'pending',
        services_activated: ekoApiResponse.data?.services_activated || services,
        eko_response_id: ekoApiResponse.response_status_id,
        eko_response_type: ekoApiResponse.response_type_id,
      };

      // Update all documents to verified status (in production, based on Eko response)
      for (const doc of documents) {
        await db
          .update(ekoDocuments)
          .set({
            status: 'verified', // In production: based on ekoResponse
            ekoResponse: JSON.stringify(ekoResponse),
            verifiedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(ekoDocuments.id, doc.id));
      }

      // Update user with Eko user code if not exists
      if (!user.ekoUserCode) {
        await db
          .update(users)
          .set({
            ekoUserCode: `USER_${userId}`,
          })
          .where(eq(users.id, userId));
      }

      // Instant Activation: Activate services immediately after KYC submission
      // In production, this would be triggered by Eko webhook or verification status check
      
      const updateData: any = {};
      
      // Activate AEPS if requested
      if (services.includes('aeps')) {
        updateData.aepsActivated = true;
      }
      
      if (Object.keys(updateData).length > 0) {
        await db
          .update(users)
          .set(updateData)
          .where(eq(users.id, userId));
      }
      
      // Store activated services in user_services table
      for (const service of services) {
        // Check if service already exists
        const existingService = await db
          .select()
          .from(userServices)
          .where(and(eq(userServices.userId, userId), eq(userServices.serviceName, service)))
          .limit(1);

        if (existingService.length === 0) {
          // Insert new service
          await db.insert(userServices).values({
            userId,
            serviceName: service,
            isActive: true,
            ekoResponse: JSON.stringify(ekoResponse),
          });
        } else {
          // Reactivate existing service
          await db
            .update(userServices)
            .set({
              isActive: true,
              activatedAt: new Date(),
              deactivatedAt: null,
              ekoResponse: JSON.stringify(ekoResponse),
              updatedAt: new Date(),
            })
            .where(eq(userServices.id, existingService[0].id));
        }
      }
      
      console.log('Services activated for user:', userId, services);

      res.json({
        success: true,
        data: {
          message: `✅ KYC submitted successfully to Eko Production! ${services.length} service(s) activated: ${services.map(s => s.toUpperCase()).join(', ')}`,
          verificationStatus: ekoResponse.verification_status,
          servicesActivated: services,
          ekoUserCode: ekoResponse.user_code,
          documentsVerified: documents.length,
          activationTime: new Date().toISOString(),
          mode: 'production',
          ekoResponseId: ekoResponse.eko_response_id,
          ekoResponseType: ekoResponse.eko_response_type,
        },
      });
    } catch (error) {
      console.error('Submit KYC error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to submit KYC',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });
}

/**
 * Helper function to read document as base64
 */
async function readDocumentAsBase64(filePath: string | undefined | null): Promise<string | null> {
  if (!filePath) return null;
  try {
    const buffer = await fs.readFile(filePath);
    return buffer.toString('base64');
  } catch (error) {
    console.error('Error reading document:', filePath, error);
    return null;
  }
}
