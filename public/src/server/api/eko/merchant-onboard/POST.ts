/**
 * AePS Merchant Onboarding API
 * 
 * Handles merchant onboarding with Eko for instant AePS activation.
 * Validates merchant details, documents, and submits to Eko API.
 * 
 * Flow:
 * 1. Validate merchant details (personal, business, bank)
 * 2. Validate all required documents are uploaded
 * 3. Submit to Eko merchant onboarding API
 * 4. Update user record with Eko merchant ID
 * 5. Activate AePS service
 * 6. Store activation details in user_services table
 */

import type { Request, Response } from 'express';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { db } from '../../../db/client.js';
import { users, ekoDocuments, userServices } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { ekoApiClient } from '../../../../lib/eko-api-client.js';
import fs from 'fs/promises';
// import path from 'path';

export default async function handler(req: Request, res: Response) {
  await authenticate(req, res, async () => {
    try {
      const userId = (req as any).user.id;
      const { merchantDetails } = req.body;

      console.log('Merchant onboarding request:', { userId, merchantDetails });

      // Validate merchant details
      if (!merchantDetails) {
        return res.status(400).json({
          success: false,
          error: 'Merchant details are required',
        });
      }

      // Validate required fields
      const requiredFields = [
        'fullName', 'mobile', 'email', 'aadhaarNumber', 'panNumber', 'dateOfBirth',
        'businessName', 'shopAddress', 'city', 'state', 'pincode',
        'accountNumber', 'ifscCode', 'bankName', 'accountHolderName'
      ];

      const missingFields = requiredFields.filter(field => !merchantDetails[field]);
      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          error: `Missing required fields: ${missingFields.join(', ')}`,
        });
      }

      // Validate Aadhaar number
      if (!/^\d{12}$/.test(merchantDetails.aadhaarNumber)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Aadhaar number. Must be 12 digits.',
        });
      }

      // Validate PAN number
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(merchantDetails.panNumber.toUpperCase())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid PAN number format.',
        });
      }

      // Validate mobile number
      if (!/^[6-9]\d{9}$/.test(merchantDetails.mobile)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid mobile number. Must be 10 digits starting with 6-9.',
        });
      }

      // Validate IFSC code
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(merchantDetails.ifscCode.toUpperCase())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid IFSC code format.',
        });
      }

      // Validate pincode
      if (!/^\d{6}$/.test(merchantDetails.pincode)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid pincode. Must be 6 digits.',
        });
      }

      // Check if all required documents are uploaded
      const requiredDocs = ['aadhaar_front', 'aadhaar_back', 'pan_card', 'photo'];
      const uploadedDocs = await db
        .select()
        .from(ekoDocuments)
        .where(eq(ekoDocuments.userId, userId));

      console.log('📄 Checking documents for userId:', userId);
      console.log('📄 Found documents:', uploadedDocs.map(d => ({ id: d.id, type: d.documentType, status: d.status })));

      const uploadedTypes = uploadedDocs.map((d) => d.documentType as string);
      const missingDocs = requiredDocs.filter((type) => !uploadedTypes.includes(type));
      
      console.log('📄 Uploaded types:', uploadedTypes);
      console.log('📄 Required docs:', requiredDocs);
      console.log('📄 Missing docs:', missingDocs);

      if (missingDocs.length > 0) {
        return res.status(400).json({
          success: false,
          error: `Missing required documents: ${missingDocs.join(', ').replace(/_/g, ' ')}`,
        });
      }

      // Get user details
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }

      // Generate or use existing Eko user code
      let ekoUserCode = user.ekoUserCode;
      if (!ekoUserCode) {
        // Generate unique Eko user code: EKO + userId + timestamp
        ekoUserCode = `EKO${userId}${Date.now().toString().slice(-6)}`;
      }

      // Read and convert documents to base64
      console.log('📄 Reading documents from disk...');
      const documentsBase64: any = {};
      
      for (const doc of uploadedDocs) {
        try {
          const fileBuffer = await fs.readFile(doc.filePath);
          const base64 = fileBuffer.toString('base64');
          
          // Map document types to Eko format
          const docTypeMap: any = {
            'aadhaar_front': 'aadhaar_front',
            'aadhaar_back': 'aadhaar_back',
            'pan_card': 'pan_card',
            'photo': 'photo',
          };
          
          const ekoDocType = docTypeMap[doc.documentType];
          if (ekoDocType) {
            documentsBase64[ekoDocType] = base64;
            console.log(`✅ Converted ${doc.documentType} to base64 (${Math.round(base64.length / 1024)}KB)`);
          }
        } catch (error) {
          console.error(`❌ Failed to read document ${doc.documentType}:`, error);
          return res.status(500).json({
            success: false,
            error: `Failed to read document: ${doc.documentType}`,
          });
        }
      }

      // Prepare Eko merchant onboarding payload
      const ekoPayload = {
        user_code: ekoUserCode,
        name: merchantDetails.fullName,
        mobile: merchantDetails.mobile,
        email: merchantDetails.email,
        aadhaar: merchantDetails.aadhaarNumber,
        pan: merchantDetails.panNumber.toUpperCase(),
        address: merchantDetails.shopAddress,
        city: merchantDetails.city,
        state: merchantDetails.state,
        pincode: merchantDetails.pincode,
        business_name: merchantDetails.businessName,
        services: ['aeps'], // Request AEPS service activation
        documents: documentsBase64,
      };

      console.log('🚀 Submitting to Eko API:', {
        user_code: ekoPayload.user_code,
        name: ekoPayload.name,
        mobile: ekoPayload.mobile,
        services: ekoPayload.services,
        documents: Object.keys(documentsBase64),
      });

      // Submit to Eko Production API - No fallback
      console.log('🚀 Calling Eko Production API for merchant onboarding...');
      
      const ekoResponse = await ekoApiClient.merchantOnboard(ekoPayload);
      console.log('✅ Eko Production API response:', ekoResponse);
      
      // Check if Eko API returned success
      if (ekoResponse.response_status_id !== 0) {
        console.error('❌ Eko API returned error:', ekoResponse);
        return res.status(400).json({
          success: false,
          error: ekoResponse.message || 'Eko API returned an error',
          ekoResponse,
        });
      }

      // Update user record with merchant details and Eko user code
      await db
        .update(users)
        .set({
          ekoUserCode,
          fullName: merchantDetails.fullName,
          mobile: merchantDetails.mobile,
          email: merchantDetails.email,
          panNumber: merchantDetails.panNumber.toUpperCase(),
          address: merchantDetails.shopAddress,
          businessName: merchantDetails.businessName,
          aepsActivated: true,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      // Mark all documents as verified
      await db
        .update(ekoDocuments)
        .set({
          status: 'verified',
          verifiedAt: new Date(),
          ekoResponse: JSON.stringify(ekoResponse),
          updatedAt: new Date(),
        })
        .where(eq(ekoDocuments.userId, userId));

      // Check if AEPS service already exists
      const existingService = await db
        .select()
        .from(userServices)
        .where(and(eq(userServices.userId, userId), eq(userServices.serviceName, 'aeps')))
        .limit(1);

      if (existingService.length === 0) {
        // Insert new AEPS service
        await db.insert(userServices).values({
          userId,
          serviceName: 'aeps',
          isActive: true,
          ekoServiceId: ekoResponse.data?.merchant_id,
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
            ekoServiceId: ekoResponse.data?.merchant_id,
            ekoResponse: JSON.stringify(ekoResponse),
            updatedAt: new Date(),
          })
          .where(eq(userServices.id, existingService[0].id));
      }

      console.log('Merchant onboarding completed successfully');

      res.json({
        success: true,
        message: '✅ AePS merchant activated successfully with Eko Production! You can now start using AePS services.',
        mode: 'production',
        data: {
          ekoUserCode,
          merchantId: ekoResponse.data?.merchant_id || ekoResponse.data?.user_code,
          status: ekoResponse.data?.status || 'active',
          activatedServices: ekoResponse.data?.services_activated || ['aeps'],
          verificationStatus: ekoResponse.data?.verification_status || 'verified',
          documentsSubmitted: Object.keys(documentsBase64).length,
        },
        ekoResponse: {
          response_status_id: ekoResponse.response_status_id,
          message: ekoResponse.message,
        },
      });
    } catch (error) {
      console.error('Merchant onboarding error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to onboard merchant',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });
}
