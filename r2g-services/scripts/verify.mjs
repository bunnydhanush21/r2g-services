import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');

function walkHtml(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walkHtml(full));
    else if (e.isFile() && e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function checkRef(htmlFile, rawRef) {
  if (!rawRef) return;
  const ref = rawRef.split('#')[0].split('?')[0].trim();
  if (
    !ref ||
    ref.startsWith('http://') ||
    ref.startsWith('https://') ||
    ref.startsWith('mailto:') ||
    ref.startsWith('tel:') ||
    ref.startsWith('data:') ||
    ref.startsWith('javascript:')
  ) {
    return;
  }

  let target;
  if (ref.startsWith('/')) {
    target = path.join(DIST_DIR, ref.slice(1));
  } else {
    target = path.resolve(path.dirname(htmlFile), ref);
  }

  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }

  if (!fs.existsSync(target)) {
    throw new Error(`Broken local reference "${rawRef}" in ${path.relative(DIST_DIR, htmlFile)} -> expected ${target}`);
  }
}

function verify() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ directory not found. Run "npm run build" first.');
  }

  const requiredFiles = [
    'index.html',
    'admin/index.html',
    '404.html',
    'robots.txt',
    'sitemap.xml',
    'css/style.css',
    'js/main.js',
    'assets/r2g-logo.glb',
    'backend/data.json',
    'build-manifest.json'
  ];

  for (const rel of requiredFiles) {
    const p = path.join(DIST_DIR, rel);
    if (!fs.existsSync(p)) {
      throw new Error(`Missing required production artifact: dist/${rel}`);
    }
  }

  // Validate JSON artifacts
  JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'backend/data.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'build-manifest.json'), 'utf8'));

  // Validate JS files
  execFileSync(process.execPath, ['--check', path.join(DIST_DIR, 'js/main.js')], { stdio: 'pipe' });
  execFileSync(process.execPath, ['--check', path.join(ROOT, 'backend/server.js')], { stdio: 'pipe' });

  // Validate HTML references & inline scripts
  const htmlFiles = walkHtml(DIST_DIR);
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');

    for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      if (m[1].includes('${')) continue;
      checkRef(file, m[1]);
    }

    for (const m of html.matchAll(/gltfLoader\.load\('([^']+)'/g)) {
      checkRef(file, m[1]);
    }

    let idx = 0;
    for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
      const tmp = path.join(DIST_DIR, '.tmp-verify.mjs');
      fs.writeFileSync(tmp, m[1], 'utf8');
      try {
        execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' });
      } finally {
        if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
      }
      idx++;
    }
  }

  console.log(`[R2G Verify] Passed all checks across ${htmlFiles.length} HTML pages and ${manifest.fileCount} dist/ files.`);
}

verify();
