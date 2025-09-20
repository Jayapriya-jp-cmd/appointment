// Combined installation and verification script
const { execSync } = require('child_process');
const fs = require('fs');

console.log('🚀 Student Appointments Setup & Verification\n');

// Check if package.json exists
if (!fs.existsSync('package.json')) {
    console.log('📦 Creating package.json...');
    const packageJson = {
        "name": "student-appointments-backend",
        "version": "1.0.0",
        "main": "server.js",
        "scripts": {
            "start": "node server.js",
            "verify": "node verify-setup.js"
        },
        "dependencies": {
            "express": "^4.18.2",
            "cors": "^2.8.5",
            "dotenv": "^16.3.1",
            "mysql2": "^3.6.0",
            "bcryptjs": "^2.4.3",
            "jsonwebtoken": "^9.0.2"
        }
    };
    
    fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
    console.log('✅ package.json created');
}

// Install dependencies
console.log('\n📦 Installing dependencies...');
try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed successfully');
} catch (error) {
    console.error('❌ Failed to install dependencies:', error.message);
    process.exit(1);
}

// Run verification
console.log('\n🔍 Running verification...');
try {
    execSync('node verify-setup.js', { stdio: 'inherit' });
} catch (error) {
    console.log('\n💡 If verification failed, check the output above for specific issues');
}
