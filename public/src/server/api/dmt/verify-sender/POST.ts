/**
 * DMT - Verify Sender
 * 
 * Checks if a sender (customer) exists in Eko system by mobile number
 * If found, returns sender details and available limits
 * If not found, returns error indicating registration is needed
 */

import type { Request, Response } from 'express';
import { DmtService } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { mobile } = req.body;

    // Validate mobile number
    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid mobile number. Must be 10 digits starting with 6-9',
      });
    }

    console.log('🔍 Verifying DMT sender:', mobile);

    // Call Eko API to verify sender
    const ekoResponse = await DmtService.verifySender(mobile);

    console.log('✅ Eko verify sender response:', ekoResponse);

    // Check response status
    if (ekoResponse.response_status_id === 0 && ekoResponse.data) {
      // Sender exists
      const senderData = ekoResponse.data;
      
      return res.json({
        success: true,
        exists: true,
        data: {
          sender_id: senderData.customer_id || mobile,
          name: senderData.name,
          mobile: mobile,
          available_limit: senderData.available_limit || 25000,
          used_limit: senderData.used_limit || 0,
          total_limit: senderData.total_limit || 25000,
          state: senderData.state,
          state_desc: senderData.state_desc,
        },
        message: 'Sender verified successfully',
      });
    } else if (ekoResponse.response_status_id === 1) {
      // Sender not found - needs registration
      return res.json({
        success: true,
        exists: false,
        message: 'Sender not registered. Please complete registration.',
      });
    } else {
      // Other error
      return res.status(400).json({
        success: false,
        error: ekoResponse.message || 'Failed to verify sender',
        ekoResponse,
      });
    }
  } catch (error: any) {
    console.error('❌ DMT verify sender error:', error);
    
    // Check if it's a "customer not found" error
    if (error.message && error.message.includes('not found')) {
      return res.json({
        success: true,
        exists: false,
        message: 'Sender not registered. Please complete registration.',
      });
    }
    
    // Check for IP whitelisting / connection errors
    if (error.cause?.code === 'EACCES' || error.message.includes('EACCES')) {
      return res.status(503).json({
        success: false,
        error: 'Connection blocked by Eko API',
        message: '⚠️ Your server IP needs to be whitelisted by Eko. Please contact Eko support to whitelist your IP address.',
        details: {
          errorCode: 'IP_NOT_WHITELISTED',
          ekoApiHost: '52.172.133.9:25002',
          action: 'Contact Eko support with your server IP address',
        },
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Failed to verify sender',
      message: error.message,
    });
  }
}
