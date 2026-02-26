import { db } from '../src/server/db/client.js';
import { brands, domains } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';

async function checkBrandDomain() {
  try {
    console.log('\n🔍 Checking brand-domain relationship...\n');

    // Get the domain from domains table
    const customDomain = await db.select().from(domains).where(eq(domains.domain, 'aicomunication.com')).limit(1);
    
    if (customDomain.length === 0) {
      console.log('❌ Domain aicomunication.com not found in domains table\n');
      process.exit(1);
    }

    console.log('✅ Found in domains table:');
    console.log(`   Domain: ${customDomain[0].domain}`);
    console.log(`   Brand ID: ${customDomain[0].brandId}`);
    console.log(`   Status: ${customDomain[0].status}`);
    console.log(`   SSL: ${customDomain[0].sslEnabled}`);
    console.log('');

    // Get the brand
    const brand = await db.select().from(brands).where(eq(brands.id, customDomain[0].brandId)).limit(1);
    
    if (brand.length === 0) {
      console.log(`❌ Brand with ID ${customDomain[0].brandId} not found\n`);
      process.exit(1);
    }

    console.log('✅ Found brand:');
    console.log(`   Brand ID: ${brand[0].id}`);
    console.log(`   Brand Name: ${brand[0].brandName}`);
    console.log(`   Business Name: ${brand[0].businessName}`);
    console.log(`   Domain field: ${brand[0].domain || 'NOT SET'}`);
    console.log(`   Active: ${brand[0].isActive}`);
    console.log('');

    // Check if domain field matches
    if (brand[0].domain === customDomain[0].domain) {
      console.log('✅ Domain field matches! Multi-tenant should work.\n');
    } else {
      console.log('❌ ISSUE FOUND: Domain field does not match!');
      console.log(`   Expected: ${customDomain[0].domain}`);
      console.log(`   Actual: ${brand[0].domain || 'NULL'}`);
      console.log('');
      console.log('🔧 Fix: Update brands.domain to match domains.domain');
      console.log(`   UPDATE brands SET domain = '${customDomain[0].domain}' WHERE id = ${brand[0].id};`);
      console.log('');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkBrandDomain();
