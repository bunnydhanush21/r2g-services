import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const BACKEND_DIR = path.join(ROOT, 'backend');
const DIST_DIR = path.join(ROOT, 'dist');

function minifyCss(css) {
  let out = '';
  let i = 0;
  let inSingle = false;
  let inDouble = false;

  while (i < css.length) {
    const ch = css[i];
    const next = css[i + 1];

    if (ch === "'" && !inDouble && css[i - 1] !== '\\') {
      inSingle = !inSingle;
      out += ch;
      i++;
      continue;
    }
    if (ch === '"' && !inSingle && css[i - 1] !== '\\') {
      inDouble = !inDouble;
      out += ch;
      i++;
      continue;
    }
    if (!inSingle && !inDouble && ch === '/' && next === '*') {
      i += 2;
      while (i < css.length && !(css[i] === '*' && css[i + 1] === '/')) {
        i++;
      }
      i += 2;
      continue;
    }
    out += ch;
    i++;
  }

  // Collapse whitespace safely outside quoted strings
  const parts = out.split(/("[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*')/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}:;,>+~])\s*/g, '$1')
        .replace(/;}/g, '}');
    })
    .join('')
    .trim();
}

function assertValidJs(code, label) {
  const tmp = path.join(DIST_DIR, '.tmp-check.mjs');
  fs.writeFileSync(tmp, code, 'utf8');
  try {
    execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' });
  } catch (err) {
    throw new Error(`JS syntax check failed in ${label}:\n${err.stderr?.toString() || err.message}`);
  } finally {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

function optimizeJsLines(js) {
  // Trim blank lines & leading indentation conservatively without breaking ASI or regexes
  return js
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .filter((line) => line.trim().length > 0)
    .join('\n');
}

function optimizeHtml(html, filename) {
  // 1. Minify inline <style> blocks
  let processed = html.replace(/<style>([\s\S]*?)<\/style>/gi, (_, css) => {
    return `<style>${minifyCss(css)}</style>`;
  });

  // 2. Validate & compact inline <script> blocks (non-src)
  let scriptIdx = 0;
  processed = processed.replace(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi, (full, attrs, js) => {
    const compacted = optimizeJsLines(js);
    assertValidJs(compacted, `${filename} inline script #${scriptIdx++}`);
    return `<script${attrs}>${compacted}</script>`;
  });

  // 3. Remove HTML comments (except conditional/structured comments if any) & compact lines
  processed = processed
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .join('\n');

  return processed;
}

function create404Page() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#000000">
  <title>404 — R2G Services Ltd</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2rem;background:#000;color:#f5f5f5;">
  <p class="mono" style="color:#ff0000;letter-spacing:0.25em;margin-bottom:0.75rem;">// ERROR 404</p>
  <h1 style="font-size:clamp(2.25rem,6vw,4.5rem);letter-spacing:-0.03em;margin-bottom:1rem;">SIGNAL LOST</h1>
  <p class="text-body" style="max-width:28rem;margin-bottom:2rem;">The route you requested does not exist on the R2G Services platform.</p>
  <div style="display:flex;gap:1rem;flex-wrap:wrap;justify-content:center;">
    <a href="./" class="hero-cta" style="margin-top:0;">Return Home &rarr;</a>
    <a href="admin/" class="btn-outline">Admin Suite</a>
  </div>
</body>
</html>`;
}

function createRobotsTxt() {
  return `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://bunnydhanush21.github.io/r2g-services/sitemap.xml\n`;
}

function createSitemapXml() {
  const base = 'https://bunnydhanush21.github.io/r2g-services';
  const pages = ['', '/events.html', '/artists.html', '/gallery.html', '/about.html', '/contact.html'];
  const lastmod = new Date().toISOString().split('T')[0];
  const entries = pages
    .map((p) => `  <url>\n    <loc>${base}${p || '/'}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function walkFiles(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function build() {
  const start = Date.now();
  console.log('[R2G Build] Cleaning dist/ ...');
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  const manifestFiles = [];
  let sourceBytes = 0;
  let distBytes = 0;

  const files = walkFiles(PUBLIC_DIR);
  for (const srcPath of files) {
    const rel = path.relative(PUBLIC_DIR, srcPath);
    if (rel.startsWith('.')) continue;

    const outPath = path.join(DIST_DIR, rel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });

    const ext = path.extname(rel).toLowerCase();
    const rawBuf = fs.readFileSync(srcPath);
    sourceBytes += rawBuf.length;

    let outBuf = rawBuf;
    if (ext === '.css') {
      const minified = minifyCss(rawBuf.toString('utf8'));
      outBuf = Buffer.from(minified, 'utf8');
    } else if (ext === '.js') {
      const optimized = optimizeJsLines(rawBuf.toString('utf8'));
      assertValidJs(optimized, rel);
      outBuf = Buffer.from(optimized, 'utf8');
    } else if (ext === '.html') {
      const optimized = optimizeHtml(rawBuf.toString('utf8'), rel);
      outBuf = Buffer.from(optimized, 'utf8');
    }

    fs.writeFileSync(outPath, outBuf);
    distBytes += outBuf.length;

    manifestFiles.push({
      path: rel.replace(/\\/g, '/'),
      sourceBytes: rawBuf.length,
      distBytes: outBuf.length,
      sha256: sha256(outBuf)
    });
  }

  // Copy backend/data.json into dist/backend/data.json for static edge seeding
  const seedSrc = path.join(BACKEND_DIR, 'data.json');
  if (fs.existsSync(seedSrc)) {
    const seedOut = path.join(DIST_DIR, 'backend', 'data.json');
    fs.mkdirSync(path.dirname(seedOut), { recursive: true });
    const seedMin = JSON.stringify(JSON.parse(fs.readFileSync(seedSrc, 'utf8')));
    fs.writeFileSync(seedOut, seedMin, 'utf8');
    distBytes += Buffer.byteLength(seedMin, 'utf8');
    manifestFiles.push({
      path: 'backend/data.json',
      sourceBytes: fs.statSync(seedSrc).size,
      distBytes: Buffer.byteLength(seedMin, 'utf8'),
      sha256: sha256(Buffer.from(seedMin, 'utf8'))
    });
  }

  // Emit 404.html, robots.txt, sitemap.xml
  const extraFiles = [
    ['404.html', create404Page()],
    ['robots.txt', createRobotsTxt()],
    ['sitemap.xml', createSitemapXml()]
  ];
  for (const [rel, content] of extraFiles) {
    const outPath = path.join(DIST_DIR, rel);
    const buf = Buffer.from(content, 'utf8');
    fs.writeFileSync(outPath, buf);
    distBytes += buf.length;
    manifestFiles.push({
      path: rel,
      sourceBytes: buf.length,
      distBytes: buf.length,
      sha256: sha256(buf)
    });
  }

  const manifest = {
    name: 'r2g-services',
    version: '2.6.0',
    builtAt: new Date().toISOString(),
    durationMs: Date.now() - start,
    fileCount: manifestFiles.length,
    totalSourceBytes: sourceBytes,
    totalDistBytes: distBytes,
    files: manifestFiles
  };

  fs.writeFileSync(
    path.join(DIST_DIR, 'build-manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  const savedKb = ((sourceBytes - distBytes) / 1024).toFixed(1);
  console.log(`[R2G Build] Production build ready in dist/ (${manifest.fileCount} files, ${(distBytes / 1024 / 1024).toFixed(2)} MB total, ${savedKb} KB compacted in ${manifest.durationMs}ms)`);
}

build();
