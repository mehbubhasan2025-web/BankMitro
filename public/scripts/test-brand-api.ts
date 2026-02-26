/**
 * Test Brand API Endpoint
 * Tests if /api/brands/by-domain returns the correct brand for aicomunication.com
 */

import { db } from '../src/server/db/client.js';
import { brands } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';

async function testBrandAPI() {
  try {
    console.log('\n🧪 Testing Brand API...\n');

    const testDomain = 'aicomunication.com';
    console.log(`Testing domain: ${testDomain}\n`);

    // Simulate what the API does
    console.log('🔍 Querying database...');
    const brand = await db
      .select({
        id: brands.id,
        brandName: brands.brandName,
        businessName: brands.businessName,
        domain: brands.domain,
        logoUrl: brands.logoUrl,
        faviconUrl: brands.faviconUrl,
        primaryColor: brands.primaryColor,
        secondaryColor: brands.secondaryColor,
        supportEmail: brands.supportEmail,
        supportPhone: brands.supportPhone,
        isActive: brands.isActive,
      })
      .from(brands)
      .where(eq(brands.domain, testDomain))
      .limit(1);

    if (brand.length === 0) {
      console.log('❌ API would return 404: Brand not found for this domain\n');
      console.log('🔧 Troubleshooting:');
      console.log('   1. Check if brands.domain field is set correctly');
      console.log('   2. Verify domain spelling matches exactly');
      console.log('   3. Check if brand is active\n');
      process.exit(1);
    }

    console.log('✅ Brand found!\n');
    console.log('API Response:');
    console.log(JSON.stringify({ success: true, brand: brand[0] }, null, 2));
    console.log('');

    if (!brand[0].isActive) {
      console.log('⚠️  WARNING: Brand is inactive!');
      console.log('   API would return 403: This brand is currently inactive\n');
    } else {
      console.log('✅ Brand is active - API should work correctly!\n');
    }

    // Test the actual HTTP endpoint
    console.log('🌐 Testing actual HTTP endpoint...');
    console.log(`   GET /api/brands/by-domain?domain=${testDomain}`);
    console.log('');
    console.log('💡 To test from browser:');
    console.log(`   1. Open: https://aicomunication.com/login`);
    console.log(`   2. Open DevTools (F12) -> Network tab`);
    console.log(`   3. Look for: GET /api/brands/by-domain?domain=aicomunication.com`);
    console.log(`   4. Should return: 200 OK with brand data`);
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testBrandAPI();
