import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { domains } from '../../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { promisify } from 'util';
import { resolve4, resolveTxt, Resolver } from 'dns';

const resolve4Async = promisify(resolve4);
const resolveTxtAsync = promisify(resolveTxt);

/**
 * POST /api/super-admin/domains/:domainId/verify
 * Enhanced DNS verification with multiple DNS servers and detailed error messages
 */
export default async function handler(req: Request, res: Response) {
  try {
    const domainId = parseInt(req.params.domainId);

    if (isNaN(domainId)) {
      return res.status(400).json({ 
        error: 'Invalid domain ID', 
        message: 'Domain ID must be a number' 
      });
    }

    // Check if domain exists
    const domain = await db.select().from(domains).where(eq(domains.id, domainId)).limit(1);
    if (domain.length === 0) {
      return res.status(404).json({ 
        error: 'Domain not found', 
        message: `Domain with ID ${domainId} does not exist` 
      });
    }

    const domainName = domain[0].domain;

    try {
      // Parse DNS records to get verification token
      const dnsRecordsData = domain[0].dnsRecords ? JSON.parse(domain[0].dnsRecords) : null;
      const expectedToken = dnsRecordsData?.verificationToken;

      if (!expectedToken) {
        return res.status(400).json({ 
          success: false, 
          message: 'No verification token found for this domain',
          status: 'failed'
        });
      }

      // Check multiple DNS servers for TXT record
      const dnsServers = [
        { name: 'Google DNS', ip: '8.8.8.8' },
        { name: 'Cloudflare DNS', ip: '1.1.1.1' },
        { name: 'System DNS', ip: null } // Use system default
      ];

      let txtVerified = false;
      let txtRecordFound = false;
      let foundRecords: string[] = [];
      const verificationResults: any[] = [];

      for (const server of dnsServers) {
        try {
          let txtRecords: string[][];
          
          if (server.ip) {
            // Use specific DNS server
            const resolver = new Resolver();
            resolver.setServers([server.ip]);
            const resolveTxtCustom = promisify(resolver.resolveTxt.bind(resolver));
            txtRecords = await resolveTxtCustom(`_bankmitro-verification.${domainName}`);
          } else {
            // Use system DNS
            txtRecords = await resolveTxtAsync(`_bankmitro-verification.${domainName}`);
          }

          const flatRecords = txtRecords.flat();
          txtRecordFound = true;
          foundRecords = flatRecords;

          const isValid = flatRecords.some(record => record === expectedToken);
          
          verificationResults.push({
            server: server.name,
            found: true,
            records: flatRecords,
            valid: isValid
          });

          if (isValid) {
            txtVerified = true;
            break; // Found valid record, no need to check other servers
          }
        } catch (error: any) {
          verificationResults.push({
            server: server.name,
            found: false,
            error: error.code || 'LOOKUP_FAILED'
          });
        }
      }

      // Detailed error responses
      if (!txtRecordFound) {
        return res.status(400).json({ 
          success: false, 
          message: 'TXT record not found on any DNS server',
          status: 'failed',
          details: {
            recordName: `_bankmitro-verification.${domainName}`,
            recordType: 'TXT',
            expectedValue: expectedToken,
            serversChecked: verificationResults,
            troubleshooting: [
              '1. Verify you added the TXT record at your domain registrar',
              '2. Check the record name is exactly: _bankmitro-verification',
              '3. Wait 1-48 hours for DNS propagation',
              '4. Use https://dnschecker.org to verify record visibility',
              '5. Ensure no quotes around the TXT value'
            ]
          }
        });
      }

      if (!txtVerified) {
        return res.status(400).json({ 
          success: false, 
          message: 'TXT record found but verification token does not match',
          status: 'failed',
          details: {
            recordName: `_bankmitro-verification.${domainName}`,
            expectedValue: expectedToken,
            foundValues: foundRecords,
            serversChecked: verificationResults,
            troubleshooting: [
              '1. Copy the verification token exactly as shown',
              '2. Remove any extra spaces or quotes',
              '3. Delete old TXT records if you recreated the domain',
              '4. Wait 1-2 hours after updating the record',
              '5. Clear your DNS cache: ipconfig /flushdns (Windows) or sudo dscacheutil -flushcache (Mac)'
            ]
          }
        });
      }

      // Verify DNS A record (optional - for full setup)
      let addresses: string[] = [];
      let aRecordConfigured = false;
      try {
        addresses = await resolve4Async(domainName);
        aRecordConfigured = addresses.length > 0;
      } catch (aRecordError) {
        console.log('A record not found (optional):', aRecordError);
      }
      
      // TXT record verified - mark as active
      await db
        .update(domains)
        .set({ 
          status: 'active',
          verifiedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(domains.id, domainId));

      return res.json({ 
        success: true, 
        message: 'Domain verified successfully! TXT record is valid.',
        status: 'active',
        verification: {
          txtVerified: true,
          aRecordConfigured,
          ipAddresses: addresses,
          verifiedAt: new Date().toISOString(),
          serversChecked: verificationResults.filter(r => r.found)
        },
        nextSteps: aRecordConfigured 
          ? ['Domain is fully configured', 'SSL certificate can now be enabled']
          : [
              'TXT verification complete',
              'Add A records to point domain to server',
              'Then enable SSL certificate'
            ]
      });
    } catch (dnsError: any) {
      // DNS lookup failed
      await db
        .update(domains)
        .set({ 
          status: 'failed',
          updatedAt: new Date(),
        })
        .where(eq(domains.id, domainId));

      return res.status(400).json({ 
        success: false, 
        message: `DNS verification failed: ${dnsError.code || 'Unable to resolve domain'}`,
        status: 'failed',
        error: dnsError.message,
        troubleshooting: [
          'Ensure DNS records are added at your domain registrar',
          'Wait 24-48 hours for DNS propagation',
          'Check DNS records using: dig TXT _bankmitro-verification.' + domainName,
          'Verify domain is not expired or locked'
        ]
      });
    }
  } catch (error) {
    console.error('Error verifying domain:', error);
    res.status(500).json({ 
      error: 'Failed to verify domain', 
      message: String(error) 
    });
  }
}
