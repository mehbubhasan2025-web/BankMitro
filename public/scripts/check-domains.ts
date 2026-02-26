import { db } from '../src/server/db/client.js';
import { domains } from '../src/server/db/schema.js';

async function checkDomains() {
  try {
    console.log('\n🌐 Checking custom domains...\n');

    // Fetch all domains
    const allDomains = await db.select().from(domains);

    console.log(`Total domains: ${allDomains.length}\n`);

    if (allDomains.length === 0) {
      console.log('No custom domains configured yet.\n');
      process.exit(0);
    }

    // Display domain details
    allDomains.forEach((domain, index) => {
      console.log(`${index + 1}. ${domain.domain}`);
      console.log(`   Domain ID: ${domain.id}`);
      console.log(`   Brand ID: ${domain.brandId}`);
      console.log(`   Status: ${domain.status}`);
      console.log(`   SSL: ${domain.sslEnabled ? '✅ Enabled' : '❌ Disabled'}`);
      console.log(`   Verified: ${domain.verifiedAt ? '✅ ' + new Date(domain.verifiedAt).toLocaleString() : '❌ Not verified'}`);
      
      // Parse DNS records
      if (domain.dnsRecords) {
        try {
          const dnsData = JSON.parse(domain.dnsRecords);
          console.log(`   Verification Token: ${dnsData.verificationToken || 'N/A'}`);
        } catch (e) {
          console.log(`   DNS Records: Invalid JSON`);
        }
      }
      
      console.log('');
    });

    // Summary
    const activeDomains = allDomains.filter(d => d.status === 'active');
    const pendingDomains = allDomains.filter(d => d.status === 'pending');
    const failedDomains = allDomains.filter(d => d.status === 'failed');
    const sslEnabledDomains = allDomains.filter(d => d.sslEnabled);

    console.log('\n📊 Summary:');
    console.log(`   Active: ${activeDomains.length}`);
    console.log(`   Pending: ${pendingDomains.length}`);
    console.log(`   Failed: ${failedDomains.length}`);
    console.log(`   SSL Enabled: ${sslEnabledDomains.length}`);
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkDomains();
