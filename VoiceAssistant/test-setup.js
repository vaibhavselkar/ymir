// Test script to verify component integration
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧪 Testing Aria Voice Assistant Setup...\n');

// Test 1: Check if all required files exist
console.log('📁 Checking file structure...');
const requiredFiles = [
  'src/auth/GoogleAuth.ts',
  'src/auth/useGoogleAuth.ts',
  'src/services/GeminiService.ts',
  'src/services/CalendarService.ts',
  'src/services/SheetsService.ts',
  'src/services/DocsService.ts',
  'src/store/useAppStore.ts',
  'src/screens/LoginScreen.tsx',
  'src/screens/VoiceScreen.tsx',
  'src/components/MicButton.tsx',
  'src/components/StatusOrb.tsx',
  'src/components/ActionLog.tsx',
  'src/hooks/useVoiceRecorder.ts',
  'src/hooks/useTextToSpeech.ts',
  'src/utils/supabaseClient.ts',
  'src/utils/speechUtils.ts',
  'src/utils/types.ts',
  'App.tsx',
  '.env',
  'database/schema.sql',
  'README.md'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`  ✅ ${file}`);
  } else {
    console.log(`  ❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

// Test 2: Check package.json dependencies
console.log('\n📦 Checking dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const requiredDeps = [
    '@react-native-async-storage/async-storage',
    '@react-native-google-signin/google-signin',
    '@react-navigation/native',
    '@react-navigation/native-stack',
    'expo-av',
    'expo-speech',
    'expo-status-bar',
    'react-native-reanimated',
    'react-native-safe-area-context',
    'react-native-screens',
    'zustand'
  ];

  const missingDeps = [];
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies[dep]) {
      console.log(`  ✅ ${dep} v${packageJson.dependencies[dep]}`);
    } else {
      console.log(`  ❌ ${dep} - MISSING`);
      missingDeps.push(dep);
    }
  });

  if (missingDeps.length > 0) {
    console.log(`\n⚠️  Missing dependencies: ${missingDeps.join(', ')}`);
    console.log('Run: npm install ' + missingDeps.join(' '));
  }
} catch (error) {
  console.log('  ❌ Could not read package.json');
}

// Test 3: Check environment variables
console.log('\n🌍 Checking environment configuration...');
try {
  const envContent = fs.readFileSync('.env', 'utf8');
  const requiredEnvVars = [
    'GEMINI_API_KEY',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_ANDROID_CLIENT_ID',
    'GOOGLE_IOS_CLIENT_ID',
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY'
  ];

  requiredEnvVars.forEach(envVar => {
    if (envContent.includes(envVar)) {
      console.log(`  ✅ ${envVar}`);
    } else {
      console.log(`  ❌ ${envVar} - MISSING`);
    }
  });
} catch (error) {
  console.log('  ❌ Could not read .env file');
}

// Test 4: TypeScript compilation check
console.log('\n🔍 Checking TypeScript compilation...');
try {
  execSync('npx tsc --noEmit --skipLibCheck', { stdio: 'pipe' });
  console.log('  ✅ TypeScript compilation successful');
} catch (error) {
  console.log('  ⚠️  TypeScript compilation issues detected');
  console.log('  Run: npx tsc --noEmit for detailed errors');
}

// Test 5: Expo configuration
console.log('\n📱 Checking Expo configuration...');
try {
  const appJson = JSON.parse(fs.readFileSync('app.json', 'utf8'));
  if (appJson.expo && appJson.expo.name) {
    console.log(`  ✅ Expo app name: ${appJson.expo.name}`);
    console.log(`  ✅ SDK version: ${appJson.expo.sdkVersion || 'latest'}`);
  } else {
    console.log('  ❌ Invalid Expo configuration');
  }
} catch (error) {
  console.log('  ❌ Could not read app.json');
}

// Summary
console.log('\n📊 Setup Summary:');
if (allFilesExist) {
  console.log('  ✅ All required files are present');
} else {
  console.log('  ❌ Some files are missing - check the file structure above');
}

console.log('\n🚀 Next Steps:');
console.log('1. Fill in your API keys in .env file');
console.log('2. Set up Google Cloud project and enable APIs');
console.log('3. Create Supabase project and run database/schema.sql');
console.log('4. Run: npm start');
console.log('5. Test the application on your preferred platform');

console.log('\n📖 For detailed setup instructions, see README.md');