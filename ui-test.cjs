const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const BASE = 'http://localhost:5173';
  const results = [];
  
  // Helper
  async function testPage(name, url, checks) {
    try {
      await page.goto(BASE + url, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForSelector('#root', { timeout: 5000 });
      const title = await page.title();
      let passed = {};
      for (const [key, fn] of Object.entries(checks)) {
        try {
          passed[key] = await fn(page);
        } catch { passed[key] = false; }
      }
      results.push({ page: name, url, title, status: 'OK', checks: passed });
      console.log(`✓ ${name} (${url}) — "${title}" — ${JSON.stringify(passed)}`);
    } catch (e) {
      results.push({ page: name, url, title: 'ERROR', status: 'FAIL', error: e.message.substring(0, 100) });
      console.log(`✗ ${name} (${url}) — ERROR: ${e.message.substring(0, 100)}`);
    }
  }

  console.log('=== LICENSE COST OPTIMIZER — PLAYWRIGHT UI TESTS ===\n');

  // 1. Dashboard
  await testPage('Dashboard', '/dashboard', {
    'page-title': async (p) => (await p.title()).includes('License'),
    'root-rendered': async (p) => !!(await p.$('#root')),
    'sidebar-present': async (p) => !!(await p.$('nav')),
  });

  // 2. Intake Page
  await testPage('Intake', '/intake', {
    'page-loaded': async (p) => !!(await p.$('#root')),
    'heading-visible': async (p) => {
      const h = await p.textContent('h1');
      return h && h.includes('Intake');
    },
    'mode1-button': async (p) => {
      const text = await p.textContent('body');
      return text.includes('Mode 1') || text.includes('Manual');
    },
    'mode2-button': async (p) => {
      const text = await p.textContent('body');
      return text.includes('Mode 2') || text.includes('AI Agent');
    },
  });

  // 3. Inventory Page
  await testPage('Inventory', '/inventory', {
    'page-loaded': async (p) => !!(await p.$('#root')),
    'empty-state': async (p) => {
      const text = await p.textContent('body');
      return text.includes('No licenses') || text.includes('Intake');
    },
  });

  // 4. Ecosystem Fit Page
  await testPage('Ecosystem Fit', '/ecosystem-fit', {
    'page-loaded': async (p) => !!(await p.$('#root')),
  });

  // 5. Alternatives Page
  await testPage('Alternatives', '/alternatives', {
    'page-loaded': async (p) => !!(await p.$('#root')),
  });

  // 6. Renewals Page
  await testPage('Renewals', '/renewals', {
    'page-loaded': async (p) => !!(await p.$('#root')),
  });

  // 7. Reports Page
  await testPage('Reports', '/reports', {
    'page-loaded': async (p) => !!(await p.$('#root')),
  });

  // 8. Agents Page
  await testPage('Agents', '/agents', {
    'page-loaded': async (p) => !!(await p.$('#root')),
    'pipeline-text': async (p) => {
      const text = await p.textContent('body');
      return text.includes('Pipeline') || text.includes('INTAKE') || text.includes('Agent');
    },
  });

  // 9. Sidebar navigation test
  console.log('\n--- Sidebar Navigation ---');
  await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle' });
  const navLinks = await page.$$('nav a');
  console.log(`  Sidebar links found: ${navLinks.length}`);
  for (const link of navLinks) {
    const text = await link.textContent();
    console.log(`    ${text.trim()}`);
  }

  // 10. Intake form interaction test
  console.log('\n--- Intake Form Interaction ---');
  await page.goto(BASE + '/intake', { waitUntil: 'networkidle' });
  
  // Check Mode 2 button exists and click it
  const buttons = await page.$$('button');
  let mode2Clicked = false;
  for (const btn of buttons) {
    const text = await btn.textContent();
    if (text.includes('Mode 2') || text.includes('AI Agent')) {
      await btn.click();
      mode2Clicked = true;
      console.log(`  ✓ Clicked Mode 2 button`);
      break;
    }
  }
  if (!mode2Clicked) console.log('  ✗ Mode 2 button not found for click');

  // Wait for AI Agent form to appear
  await page.waitForTimeout(500);
  const inputs = await page.$$('input');
  console.log(`  Form inputs visible after Mode 2: ${inputs.length}`);
  
  // Check textarea in Mode 1
  await page.goto(BASE + '/intake', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const textareas = await page.$$('textarea');
  console.log(`  Textareas found (Mode 1 JSON input): ${textareas.length}`);

  // Summary
  console.log('\n=== TEST SUMMARY ===');
  const passed = results.filter(r => r.status === 'OK').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  console.log(`Total pages tested: ${results.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  
  results.forEach(r => {
    console.log(`  ${r.status === 'OK' ? '✓' : '✗'} ${r.page} — ${r.title}`);
  });

  await browser.close();
})();
