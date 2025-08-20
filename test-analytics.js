const axios = require('axios');

// Test script to verify analytics endpoints
const API_BASE_URL = 'http://localhost:3001/api';

// Admin credentials from seed data
const ADMIN_CREDENTIALS = {
  email: 'admin@ecommerce.com',
  password: 'admin123456'
};

let accessToken = '';

async function login() {
  try {
    console.log('🔐 Logging in as admin...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, ADMIN_CREDENTIALS);
    accessToken = response.data.accessToken;
    console.log('✅ Login successful');
    return true;
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data?.error || error.message);
    return false;
  }
}

async function testAnalyticsEndpoint(endpoint, description) {
  try {
    console.log(`📊 Testing ${description}...`);
    const response = await axios.get(`${API_BASE_URL}/analytics/${endpoint}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    
    console.log(`✅ ${description} - Status: ${response.status}`);
    console.log(`   Data length: ${Array.isArray(response.data) ? response.data.length : 'N/A'}`);
    
    if (Array.isArray(response.data) && response.data.length > 0) {
      console.log(`   Sample data:`, JSON.stringify(response.data[0], null, 2));
    } else if (typeof response.data === 'object') {
      console.log(`   Data:`, JSON.stringify(response.data, null, 2));
    }
    
    return true;
  } catch (error) {
    console.error(`❌ ${description} failed:`, error.response?.data?.error || error.message);
    return false;
  }
}

async function runAnalyticsTests() {
  console.log('🚀 Starting Analytics API Tests\n');
  
  // Login first
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.log('❌ Cannot proceed without authentication');
    return;
  }
  
  console.log('\n📈 Testing Analytics Endpoints:\n');
  
  const tests = [
    { endpoint: 'dashboard-stats', description: 'Dashboard Statistics' },
    { endpoint: 'top-products', description: 'Top Products by Revenue' },
    { endpoint: 'sales-by-category', description: 'Sales by Category' },
    { endpoint: 'monthly-aov', description: 'Monthly Average Order Value' },
    { endpoint: 'repeat-customers', description: 'Repeat Customers' },
    { endpoint: 'product-ratings-histogram', description: 'Product Ratings Histogram' }
  ];
  
  let passedTests = 0;
  
  for (const test of tests) {
    const success = await testAnalyticsEndpoint(test.endpoint, test.description);
    if (success) passedTests++;
    console.log(''); // Add spacing
  }
  
  console.log('\n📊 Test Results:');
  console.log(`✅ Passed: ${passedTests}/${tests.length}`);
  console.log(`❌ Failed: ${tests.length - passedTests}/${tests.length}`);
  
  if (passedTests === tests.length) {
    console.log('\n🎉 All analytics endpoints are working correctly!');
  } else {
    console.log('\n⚠️  Some analytics endpoints need attention.');
  }
}

// Run the tests
runAnalyticsTests().catch(console.error);