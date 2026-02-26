import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { domains } from '../../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

/**
 * POST /api/super-admin/domains/:domainId/enable-ssl
 * Enable SSL certificate for a verified domain using Let's Encrypt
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

    // Check if domain exists and is verified
    const domain = await db.select().from(domains).where(eq(domains.id, domainId)).limit(1);
    if (domain.length === 0) {
      return res.status(404).json({ 
        error: 'Domain not found', 
        message: `Domain with ID ${domainId} does not exist` 
      });
    }

    const domainData = domain[0];

    // Check if domain is verified
    if (domainData.status !== 'active') {
      return res.status(400).json({ 
        error: 'Domain not verified', 
        message: 'Domain must be verified before enabling SSL. Please verify DNS records first.',
        status: domainData.status
      });
    }

    // Check if SSL is already enabled
    if (domainData.sslEnabled) {
      return res.status(400).json({ 
        error: 'SSL already enabled', 
        message: 'SSL certificate is already enabled for this domain',
        sslEnabled: true
      });
    }

    const domainName = domainData.domain;

    try {
      // Check if certbot is installed
      try {
        await execAsync('which certbot');
      } catch (error) {
        return res.status(500).json({
          error: 'Certbot not installed',
          message: 'Let\'s Encrypt Certbot is not installed on this server',
          instructions: [
            'Install Certbot:',
            'Ubuntu/Debian: sudo apt install certbot python3-certbot-nginx',
            'CentOS/RHEL: sudo yum install certbot python3-certbot-nginx',
            'Then try again'
          ]
        });
      }

      // Check if nginx config exists for this domain
      const nginxConfigPath = `/etc/nginx/sites-available/${domainName}`;
      try {
        await fs.access(nginxConfigPath);
      } catch (error) {
        // Create nginx config if it doesn't exist
        const nginxConfig = `
server {
    listen 80;
    server_name ${domainName} www.${domainName};

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
`;

        return res.status(400).json({
          error: 'Nginx configuration required',
          message: 'Nginx configuration file not found for this domain',
          instructions: [
            'Create Nginx config file:',
            `sudo nano /etc/nginx/sites-available/${domainName}`,
            '',
            'Paste this configuration:',
            nginxConfig,
            '',
            'Enable the site:',
            `sudo ln -s /etc/nginx/sites-available/${domainName} /etc/nginx/sites-enabled/`,
            'sudo nginx -t',
            'sudo systemctl reload nginx',
            '',
            'Then try enabling SSL again'
          ],
          nginxConfig
        });
      }

      // Obtain SSL certificate using certbot
      const certbotCommand = `certbot --nginx -d ${domainName} -d www.${domainName} --non-interactive --agree-tos --email admin@${domainName} --redirect`;
      
      // Note: This requires sudo privileges
      // In production, this should be run manually or via a separate privileged service
      return res.status(200).json({
        success: false,
        message: 'SSL certificate must be enabled manually',
        instructions: [
          'Run this command on your server (requires sudo):',
          '',
          certbotCommand,
          '',
          'Or use the step-by-step guide:',
          '',
          '1. SSH into your server',
          '2. Run: sudo certbot --nginx -d ' + domainName + ' -d www.' + domainName,
          '3. Follow the prompts:',
          '   - Enter email address',
          '   - Agree to Terms of Service',
          '   - Choose: Redirect HTTP to HTTPS (option 2)',
          '4. Test auto-renewal: sudo certbot renew --dry-run',
          '5. After successful SSL setup, click "Mark SSL as Enabled" button',
          '',
          'Alternative: Use Cloudflare SSL (easier):',
          '1. Add domain to Cloudflare',
          '2. Update nameservers at registrar',
          '3. Enable SSL in Cloudflare dashboard (Flexible or Full)',
          '4. SSL will be active within 24 hours'
        ],
        command: certbotCommand,
        manualSteps: true
      });

    } catch (sslError: any) {
      console.error('SSL enablement error:', sslError);
      return res.status(500).json({
        error: 'Failed to enable SSL',
        message: sslError.message || 'An error occurred while enabling SSL',
        details: sslError.stderr || sslError.stdout
      });
    }
  } catch (error) {
    console.error('Error enabling SSL:', error);
    res.status(500).json({ 
      error: 'Failed to enable SSL', 
      message: String(error) 
    });
  }
}
