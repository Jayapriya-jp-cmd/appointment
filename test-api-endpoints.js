// Test the actual API endpoints while server is running
const http = require('http');

async function makeRequest(url) {
    return new Promise((resolve, reject) => {
        const req = http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch (error) {
                    resolve({ status: res.statusCode, data: data });
                }
            });
        });
        
        req.on('error', reject);
        req.setTimeout(5000, () => {
            req.abort();
            reject(new Error('Request timeout'));
        });
    });
}

async function testAPIEndpoints() {
    console.log('🌐 Testing API Endpoints (Backend must be running on port 5100)\n');
    
    const baseURL = 'http://localhost:5100';
    const endpoints = [
        { path: '/', name: 'Root endpoint' },
        { path: '/health', name: 'Health check' },
        { path: '/api/counselors/1/dashboard', name: 'Counselor dashboard' },
        { path: '/api/appointments', name: 'All appointments' },
        { path: '/api/counselors', name: 'All counselors' }
    ];
    
    for (const endpoint of endpoints) {
        try {
            console.log(`Testing ${endpoint.name}...`);
            const response = await makeRequest(`${baseURL}${endpoint.path}`);
            
            if (response.status === 200) {
                console.log(`✅ ${endpoint.name}: ${response.status}`);
                
                if (endpoint.path === '/api/counselors/1/dashboard') {
                    const data = response.data;
                    if (data.success && data.data) {
                        console.log(`   📊 Dashboard data:`);
                        console.log(`      - Pending: ${data.data.pendingAppointments?.length || 0}`);
                        console.log(`      - Today: ${data.data.todayAppointments?.length || 0}`);
                        console.log(`      - Stats: ${JSON.stringify(data.data.statistics || {})}`);
                    }
                }
            } else {
                console.log(`❌ ${endpoint.name}: ${response.status}`);
            }
            
        } catch (error) {
            console.log(`❌ ${endpoint.name}: ${error.message}`);
            if (error.message.includes('ECONNREFUSED')) {
                console.log('   💡 Backend server not running - start with: npm start');
            }
        }
    }
    
    console.log('\n📋 If all tests pass, the dashboard should show data!');
}

testAPIEndpoints();
