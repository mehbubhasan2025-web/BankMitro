/**
 * DMT - Register Sender
 * 
 * Registers a new sender (customer) in Eko system
 * Required fields: mobile, name
 * Optional fields: address, pincode, dob
 */

import type { Request, Response } from 'express';
import { DmtService } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { mobile, name, address, pincode, dob } = req.body;

    // Validate mobile number
    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid mobile number. Must be 10 digits starting with 6-9',
      });
    }

    // Validate name
    if (!name || name.trim().length < 3) {
      return res.status(400).json({
        success: false,
        error: 'Name must be at least 3 characters long',
      });
    }

    console.log('👤 Registering DMT sender:', { mobile, name });

    // Prepare registration payload
    const registrationData: any = {
      mobile,
      name: name.trim(),
    };

    // Add optional fields if provided
    if (address && address.trim()) {
      registrationData.address = address.trim();
    }
    if (pincode && /^\d{6}$/.test(pincode)) {
      registrationData.pincode = pincode;
    }
    if (dob) {
      registrationData.dob = dob;
    }

    // Call Eko API to register sender
    const ekoResponse = await DmtService.registerSender(registrationData);

    console.log('✅ Eko register sender response:', ekoResponse);

    // Check response status
    if (ekoResponse.response_status_id === 0 && ekoResponse.data) {
      // Registration successful
      const senderData = ekoResponse.data;
      
      return res.json({
        success: true,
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
        message: 'Sender registered successfully',
      });
    } else {
      // Registration failed
      return res.status(400).json({
        success: false,
        error: ekoResponse.message || 'Failed to register sender',
        ekoResponse,
      });
    }
  } catch (error: any) {
    console.error('❌ DMT register sender error:', error);
    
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
      error: 'Failed to register sender',
      message: error.message,
    });
  }
}
