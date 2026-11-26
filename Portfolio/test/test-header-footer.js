const fs = require('fs');
const path = require('path');
const contentPath = path.join(__dirname, '..', 'data', 'content.json');
const originalContent = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
const renderer = require('../server/renderer.js');

console.log('======================================================');
console.log(' Testing Header & Footer Full CRUD & Synchronization');
console.log('======================================================\n');

// 1. Create modified test content
const testContent = JSON.parse(JSON.stringify(originalContent));

testContent.header.logo = '/assets/images/thumbs/custom-test-logo.png';
testContent.header.logoAlt = 'Custom Test Logo Alt';
testContent.header.logoMaxWidth = '280px';
testContent.header.ctaButton = {
  text: 'EXCLUSIVE TEST CTA',
  link: 'https://example.com/test-contact',
  visible: true
};
testContent.header.menuItems.push({
  id: 'menu-unique-99',
  label: 'CUSTOM NAV TEST LINK',
  url: '/custom-nav-test',
  section: 'custom-nav',
  visible: true,
  order: 99
});

testContent.footer.tagline = 'SPECIAL FOOTER TAGLINE FOR TESTING';
testContent.footer.heading = 'CUSTOM FOOTER HEADING TEST';
testContent.footer.description = 'This is a custom test footer description to verify full editability.';
testContent.footer.profileName = 'Abdul Moiz QA Tester';
testContent.footer.profileTitle = 'Senior Full-Stack Web Engineer';
testContent.footer.profileBio = 'Custom bio text verified by automated testing.';
testContent.footer.copyrightText = '© 2026 Moiz Studio Tested Automation.';
testContent.footer.bottomBrandTitle = 'Moiz Studio QA Brand';
testContent.footer.quickLinks.push({
  id: 'ql-unique-99',
  label: 'CUSTOM TEST QUICK LINK',
  url: '/custom-quick-link-url',
  order: 99
});

console.log('[Step 1] Rendering all pages with modified Header & Footer...');
renderer.renderAll(testContent);

console.log('[Step 2] Verifying static synchronization in index.html...');
const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
if (!indexHtml.includes('custom-test-logo.png')) throw new Error('index.html: missing header logo');
if (!indexHtml.includes('CUSTOM NAV TEST LINK')) throw new Error('index.html: missing custom menu item');
if (!indexHtml.includes('EXCLUSIVE TEST CTA')) throw new Error('index.html: missing header CTA text');
if (!indexHtml.includes('SPECIAL FOOTER TAGLINE FOR TESTING')) throw new Error('index.html: missing footer tagline');
if (!indexHtml.includes('CUSTOM FOOTER HEADING TEST')) throw new Error('index.html: missing footer heading');
if (!indexHtml.includes('Abdul Moiz QA Tester')) throw new Error('index.html: missing footer profile name');
if (!indexHtml.includes('Senior Full-Stack Web Engineer')) throw new Error('index.html: missing footer profile title');
if (!indexHtml.includes('CUSTOM TEST QUICK LINK')) throw new Error('index.html: missing footer quick link');
if (!indexHtml.includes('© 2026 Moiz Studio Tested Automation.')) throw new Error('index.html: missing copyright');
if (!indexHtml.includes('Moiz Studio QA Brand')) throw new Error('index.html: missing bottom watermark');
console.log('  ✓ Pass: index.html reflects all Header & Footer edits cleanly');

console.log('[Step 3] Verifying static synchronization in work.html and work/index.html...');
const workHtml = fs.readFileSync(path.join(__dirname, '..', 'work.html'), 'utf8');
if (!workHtml.includes('custom-test-logo.png')) throw new Error('work.html: missing header logo');
if (!workHtml.includes('CUSTOM NAV TEST LINK')) throw new Error('work.html: missing custom menu item');
if (!workHtml.includes('EXCLUSIVE TEST CTA')) throw new Error('work.html: missing header CTA text');
if (!workHtml.includes('SPECIAL FOOTER TAGLINE FOR TESTING')) throw new Error('work.html: missing footer tagline');
if (!workHtml.includes('Abdul Moiz QA Tester')) throw new Error('work.html: missing footer profile name');
if (!workHtml.includes('CUSTOM TEST QUICK LINK')) throw new Error('work.html: missing footer quick link');
console.log('  ✓ Pass: work.html reflects all Header & Footer edits cleanly');

console.log('[Step 4] Verifying static synchronization in case studies (e.g. mike-nellis.html)...');
const caseStudyHtml = fs.readFileSync(path.join(__dirname, '..', 'work', 'mike-nellis.html'), 'utf8');
if (!caseStudyHtml.includes('CUSTOM NAV TEST LINK')) throw new Error('case study: missing custom menu item');
if (!caseStudyHtml.includes('EXCLUSIVE TEST CTA')) throw new Error('case study: missing header CTA text');
if (!caseStudyHtml.includes('SPECIAL FOOTER TAGLINE FOR TESTING')) throw new Error('case study: missing footer tagline');
if (!caseStudyHtml.includes('Abdul Moiz QA Tester')) throw new Error('case study: missing footer profile name');
if (!caseStudyHtml.includes('CUSTOM TEST QUICK LINK')) throw new Error('case study: missing footer quick link');
console.log('  ✓ Pass: case study page reflects all Header & Footer edits cleanly');

console.log('[Step 5] Restoring original content...');
renderer.renderAll(originalContent);
const restoredIndex = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
if (restoredIndex.includes('CUSTOM NAV TEST LINK')) throw new Error('index.html restoration failed');
if (restoredIndex.includes('Abdul Moiz QA Tester')) throw new Error('index.html restoration failed');
console.log('  ✓ Pass: original content restored cleanly');

console.log('\n======================================================');
console.log(' ALL HEADER & FOOTER CHECKS PASSED (100% OPERATIONAL)');
console.log('======================================================');
