import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { domains } from '../../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import https from 'https';

/**
 * POST /api/super-admin/domains/:domainId/mark-ssl-enabled
 * Mark SSL as enabled after manual certificate installation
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

    const domainData = domain[0];
    const domainName = domainData.domain;

    // Verify SSL is actually working
    try {
      await new Promise<void>((resolve, reject) => {
        const options = {
          hostname: domainName,
          port: 443,
          path: '/',
          method: 'HEAD',
          timeout: 5000,
          rejectUnauthorized: true // Verify certificate is valid
        };

        const req = https.request(options, (res) => {
          if (res.statusCode) {
            resolve();
          } else {
            reject(new Error('No response from HTTPS'));
          }
        });

        req.on('error', (error) => {
          reject(error);
        });

        req.on('timeout', () => {
          req.destroy();
          reject(new Error('Request timeout'));
        });

        req.end();
      });

      // SSL is working, update database
      await db
        .update(domains)
        .set({ 
          sslEnabled: true,
          updatedAt: new Date(),
        })
        .where(eq(domains.id, domainId));

      return res.json({ 
        success: true, 
        message: 'SSL certificate verified and marked as enabled',
        sslEnabled: true,
        httpsUrl: `https://${domainName}`
      });

    } catch (sslError: any) {
      return res.status(400).json({
        success: false,
        message: 'SSL certificate verification failed',
        error: sslError.message,
        details: {
          domain: domainName,
          httpsUrl: `https://${domainName}`,
          issue: 'Unable to establish HTTPS connection',
          possibleCauses: [
            'SSL certificate not installed yet',
            'Certificate is invalid or expired',
            'Nginx not configured for HTTPS',
            'Port 443 not open in firewall',
            'DNS not pointing to correct server'
          ],
          troubleshooting: [
            'Test SSL manually: curl -I https://' + domainName,
            'Check certificate: sudo certbot certificates',
            'Check Nginx config: sudo nginx -t',
            'Check firewall: sudo ufw status',
            'Wait 5-10 minutes after running certbot'
          ]
        }
      });
    }
  } catch (error) {
    console.error('Error marking SSL as enabled:', error);
    res.status(500).json({ 
      error: 'Failed to mark SSL as enabled', 
      message: String(error) 
    });
  }
}
