const http = require('http');
const fs = require('fs');
const path = require('path');
const app = require('../server/index');
const db = require('../data/db');
const renderer = require('../server/renderer');

async function runFrontendSyncTest() {
  console.log('======================================================');
  console.log(' Testing Frontend-to-Dashboard Dynamic Synchronization');
  console.log('======================================================\n');

  // 1. Read existing content
  const originalContent = db.readContent();
  const testServiceTitle = 'Custom AI Integration ' + Date.now();
  const testTestimonialAuthor = 'Test Client ' + Date.now();

  console.log('[Step 1] Adding a new Testimonial and Service to CMS content...');
  const newContent = JSON.parse(JSON.stringify(originalContent));

  newContent.services.push({
    id: 'srv-test-' + Date.now(),
    number: String(newContent.services.length + 1).padStart(2, '0'),
    title: testServiceTitle,
    description: 'Automated test service description for testing frontend sync.',
    bullets: ['AI Integration', 'Smart Automations', 'API Connectors'],
    link: '#contact',
    price: '$999',
    priceStartingFrom: 'From',
    showPrice: true,
    order: newContent.services.length + 1
  });

  newContent.testimonials.push({
    id: 't-test-' + Date.now(),
    quote: 'This is an automated test testimonial verifying live site synchronization.',
    author: testTestimonialAuthor,
    role: 'CEO, Test Corp',
    photo: '',
    rating: 5,
    visible: true,
    order: newContent.testimonials.length + 1
  });

  // 2. Save content and trigger renderer
  await db.saveContent(newContent);
  renderer.renderAll(newContent);

  // 3. Verify server-side file synchronization (index.html on disk)
  console.log('[Step 2] Verifying server-side synchronization in index.html...');
  const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

  const serviceInHtml = indexHtml.includes(testServiceTitle);
  const testimonialInHtml = indexHtml.includes(testTestimonialAuthor);

  if (serviceInHtml) {
    console.log('  ✓ Pass: New Service successfully rendered in index.html on disk');
  } else {
    console.error('  ✗ Fail: Service not found in index.html');
  }

  if (testimonialInHtml) {
    console.log('  ✓ Pass: New Testimonial successfully rendered in index.html on disk');
  } else {
    console.error('  ✗ Fail: Testimonial not found in index.html');
  }

  // 4. Verify API delivers the new content
  console.log('[Step 3] Verifying public /api/content delivers the new items for client sync...');
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;

  try {
    const res = await fetch(`http://localhost:${port}/api/content`);
    const data = await res.json();

    const serviceInApi = data.services.some(s => s.title === testServiceTitle);
    const testimonialInApi = data.testimonials.some(t => t.author === testTestimonialAuthor);

    if (serviceInApi) {
      console.log('  ✓ Pass: New Service is present in public /api/content response');
    } else {
      console.error('  ✗ Fail: Service missing from /api/content');
    }

    if (testimonialInApi) {
      console.log('  ✓ Pass: New Testimonial is present in public /api/content response');
    } else {
      console.error('  ✗ Fail: Testimonial missing from /api/content');
    }

    // 5. Clean up - restore original content
    console.log('[Step 4] Cleaning up test data and restoring original content...');
    await db.saveContent(originalContent);
    renderer.renderAll(originalContent);
    console.log('  ✓ Pass: Restored original content successfully');

    if (serviceInHtml && testimonialInHtml && serviceInApi && testimonialInApi) {
      console.log('\n======================================================');
      console.log(' ALL FRONTEND SYNC CHECKS PASSED (100% OPERATIONAL)');
      console.log('======================================================');
    } else {
      throw new Error('Some sync assertions failed.');
    }
  } finally {
    server.close();
  }
}

runFrontendSyncTest().catch(err => {
  console.error('Frontend sync test failed:', err);
  process.exit(1);
});
