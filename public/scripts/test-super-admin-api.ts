// Test script to verify super admin login API
import fetch from 'node-fetch';

async function testSuperAdminLogin() {
  console.log('Testing Super Admin Login API...');
  console.log('=' .repeat(50));

  const baseUrl = 'http://localhost:5173'; // Adjust if needed
  
  // Test 1: Super Admin Login with Email
  console.log('\n1. Testing Super Admin Login (Email + Password)');
  console.log('   Endpoint: POST /api/auth/super-admin/login');
  console.log('   Email: superadmin@bankmitro.com');
  console.log('   Password: SuperAdmin@123');
  
  try {
    const response = await fetch(`${baseUrl}/api/auth/super-admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'superadmin@bankmitro.com',
        password: 'SuperAdmin@123',
      }),
    });

    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log('   ✅ SUCCESS!');
      console.log('   User:', data.data.user.fullName);
      console.log('   Role:', data.data.user.role);
      console.log('   Token:', data.data.token.substring(0, 20) + '...');
    } else {
      console.log('   ❌ FAILED!');
      console.log('   Error:', data.error);
    }
  } catch (error) {
    console.log('   ❌ ERROR!');
    console.log('   ', error.message);
  }

  // Test 2: Regular Login should block super admin
  console.log('\n2. Testing Regular Login (Should Block Super Admin)');
  console.log('   Endpoint: POST /api/auth/login');
  console.log('   User ID: BMS20261');
  console.log('   Password: SuperAdmin@123');
  
  try {
    const response = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'BMS20261',
        password: 'SuperAdmin@123',
      }),
    });

    const data = await response.json();
    
    if (response.status === 403) {
      console.log('   ✅ CORRECTLY BLOCKED!');
      console.log('   Error:', data.error);
    } else if (response.ok) {
      console.log('   ❌ SHOULD BE BLOCKED!');
      console.log('   Super admin was allowed to login via regular endpoint');
    } else {
      console.log('   ⚠️  Unexpected response');
      console.log('   Status:', response.status);
      console.log('   Error:', data.error);
    }
  } catch (error) {
    console.log('   ❌ ERROR!');
    console.log('   ', error.message);
  }

  // Test 3: Wrong password
  console.log('\n3. Testing Wrong Password');
  console.log('   Endpoint: POST /api/auth/super-admin/login');
  console.log('   Email: superadmin@bankmitro.com');
  console.log('   Password: WrongPassword123');
  
  try {
    const response = await fetch(`${baseUrl}/api/auth/super-admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'superadmin@bankmitro.com',
        password: 'WrongPassword123',
      }),
    });

    const data = await response.json();
    
    if (response.status === 401) {
      console.log('   ✅ CORRECTLY REJECTED!');
      console.log('   Error:', data.error);
    } else {
      console.log('   ❌ SHOULD BE REJECTED!');
    }
  } catch (error) {
    console.log('   ❌ ERROR!');
    console.log('   ', error.message);
  }

  // Test 4: Non-super-admin email
  console.log('\n4. Testing Non-Super-Admin Email');
  console.log('   Endpoint: POST /api/auth/super-admin/login');
  console.log('   Email: admin@example.com');
  console.log('   Password: password123');
  
  try {
    const response = await fetch(`${baseUrl}/api/auth/super-admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'password123',
      }),
    });

    const data = await response.json();
    
    if (response.status === 403 || response.status === 401) {
      console.log('   ✅ CORRECTLY REJECTED!');
      console.log('   Error:', data.error);
    } else {
      console.log('   ❌ SHOULD BE REJECTED!');
    }
  } catch (error) {
    console.log('   ❌ ERROR!');
    console.log('   ', error.message);
  }

  console.log('\n' + '='.repeat(50));
  console.log('Testing Complete!');
  console.log('\nSuper Admin Login URL:');
  console.log('  https://a7oe12i1t4.preview.c24.airoapp.ai/super-admin/login');
  console.log('\nCredentials:');
  console.log('  Email: superadmin@bankmitro.com');
  console.log('  Password: SuperAdmin@123');
}

testSuperAdminLogin();
