// Test script to verify service worker background functionality
// This can be run in the browser console to test if SW works when tab is closed

console.log('🧪 Service Worker Test Script');

// Test 1: Check if service worker is registered
async function testServiceWorkerRegistration() {
  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.ready;
    console.log('✅ Service Worker registered:', registration);
    return true;
  } else {
    console.log('❌ Service Worker not supported');
    return false;
  }
}

// Test 2: Send a test message to service worker
async function testServiceWorkerMessage() {
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'TEST_MESSAGE',
      data: 'Hello from main thread'
    });
    console.log('✅ Message sent to service worker');
    return true;
  } else {
    console.log('❌ No active service worker controller');
    return false;
  }
}

// Test 3: Check push subscription
async function testPushSubscription() {
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) {
      console.log('✅ Push subscription active:', subscription);
      return true;
    } else {
      console.log('⚠️ No push subscription found');
      return false;
    }
  } catch (error) {
    console.log('❌ Push subscription test failed:', error);
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Running Service Worker Tests...');
  
  const test1 = await testServiceWorkerRegistration();
  const test2 = await testServiceWorkerMessage();
  const test3 = await testPushSubscription();
  
  console.log('📊 Test Results:');
  console.log(`Service Worker Registration: ${test1 ? '✅' : '❌'}`);
  console.log(`Service Worker Communication: ${test2 ? '✅' : '❌'}`);
  console.log(`Push Subscription: ${test3 ? '✅' : '❌'}`);
  
  if (test1 && test2) {
    console.log('🎉 Service Worker should work in background!');
  } else {
    console.log('⚠️ Service Worker may not work properly in background');
  }
}

// Export for console use
window.testServiceWorker = runAllTests;

console.log('💡 Run testServiceWorker() in console to test');
