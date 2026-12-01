import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(PROJECT_ROOT, 'dist');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
const USE_DEV = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';
const SERVE_ROOT = !USE_DEV && fs.existsSync(DIST_DIR) ? DIST_DIR : PUBLIC_DIR;
const DATA_FILE = path.join(__dirname, 'data.json');
const PORT = Number(process.env.PORT) || 8000;

function loadDatabase() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading data.json:', err.message);
    return { events: [], artists: [], gallery: [], inquiries: [] };
  }
}

function saveDatabase(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    // Keep dist/backend/data.json synced if dist exists
    const distSeed = path.join(DIST_DIR, 'backend', 'data.json');
    if (fs.existsSync(path.dirname(distSeed))) {
      fs.writeFileSync(distSeed, JSON.stringify(data), 'utf-8');
    }
  } catch (err) {
    console.error('Error saving data.json:', err.message);
  }
}

let db = loadDatabase();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm'
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt', '.svg']);

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 2 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(parsedUrl.pathname);

  // ── API ROUTES ──
  if (pathname === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, {
      status: 'ok',
      mode: SERVE_ROOT === DIST_DIR ? 'production' : 'development',
      serving: path.relative(PROJECT_ROOT, SERVE_ROOT),
      uptimeSeconds: Math.floor(process.uptime())
    });
    return;
  }

  if (pathname === '/api/stats' && req.method === 'GET') {
    sendJson(res, 200, {
      totalEvents: db.events.length,
      confirmedEvents: db.events.filter((e) => e.status === 'CONFIRMED').length,
      activeArtists: db.artists.filter((a) => a.isActive).length,
      totalMedia: db.gallery.length,
      newInquiries: db.inquiries.filter((i) => i.status === 'NEW').length,
      totalInquiries: db.inquiries.length
    });
    return;
  }

  // Events CRUD
  if (pathname === '/api/events') {
    if (req.method === 'GET') {
      const statusFilter = parsedUrl.searchParams.get('status');
      const events =
        statusFilter && statusFilter !== 'ALL'
          ? db.events.filter((e) => e.status.toUpperCase() === statusFilter.toUpperCase())
          : db.events;
      sendJson(res, 200, events);
      return;
    }
    if (req.method === 'POST') {
      const body = await parseBody(req);
      const newEvent = {
        id: 'ev-' + Date.now(),
        title: body.title || 'Untitled Event',
        slug: (body.title || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
        status: body.status || 'DRAFT',
        date: body.date || new Date().toISOString(),
        doorsTime: body.doorsTime || '22:00',
        city: body.city || 'Mumbai',
        venue: body.venue || 'TBA',
        genre: body.genre || 'Electronic',
        flyerUrl: body.flyerUrl || 'assets/hero.jpg',
        flyerRatio: body.flyerRatio || 'PORTRAIT_4_5',
        ticketUrl: body.ticketUrl || '',
        conceptBrief: body.conceptBrief || '',
        isFeatured: Boolean(body.isFeatured),
        capacity: Number(body.capacity) || 500,
        ticketPriceMin: Number(body.ticketPriceMin) || 0
      };
      db.events.unshift(newEvent);
      saveDatabase(db);
      sendJson(res, 201, newEvent);
      return;
    }
  }

  if (pathname.startsWith('/api/events/')) {
    const id = pathname.split('/')[3];
    const index = db.events.findIndex((e) => e.id === id);
    if (index === -1) return sendJson(res, 404, { error: 'Event not found' });
    if (req.method === 'PUT') {
      const body = await parseBody(req);
      db.events[index] = { ...db.events[index], ...body, id };
      saveDatabase(db);
      return sendJson(res, 200, db.events[index]);
    }
    if (req.method === 'DELETE') {
      const deleted = db.events.splice(index, 1);
      saveDatabase(db);
      return sendJson(res, 200, { success: true, deleted: deleted[0] });
    }
  }

  // Artists CRUD
  if (pathname === '/api/artists') {
    if (req.method === 'GET') return sendJson(res, 200, db.artists);
    if (req.method === 'POST') {
      const body = await parseBody(req);
      const newArtist = {
        id: 'art-' + Date.now(),
        stageName: body.stageName || 'Artist Name',
        slug: (body.stageName || 'artist').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        primaryGenre: body.primaryGenre || 'Techno',
        originCity: body.originCity || 'London',
        originCountry: body.originCountry || 'UK',
        bio: body.bio || '',
        pressShotUrl: body.pressShotUrl || 'assets/artist1.jpg',
        pressShotRatio: body.pressShotRatio || 'PORTRAIT_4_5',
        orderPriority: db.artists.length + 1,
        isActive: body.isActive !== undefined ? body.isActive : true,
        instagramHandle: body.instagramHandle || '',
        soundcloudUrl: body.soundcloudUrl || '',
        spotifyUrl: body.spotifyUrl || '',
        residentAdvisor: body.residentAdvisor || ''
      };
      db.artists.push(newArtist);
      saveDatabase(db);
      return sendJson(res, 201, newArtist);
    }
  }

  if (pathname.startsWith('/api/artists/')) {
    const id = pathname.split('/')[3];
    const index = db.artists.findIndex((a) => a.id === id);
    if (index === -1) return sendJson(res, 404, { error: 'Artist not found' });
    if (req.method === 'PUT') {
      const body = await parseBody(req);
      db.artists[index] = { ...db.artists[index], ...body, id };
      saveDatabase(db);
      return sendJson(res, 200, db.artists[index]);
    }
    if (req.method === 'DELETE') {
      const deleted = db.artists.splice(index, 1);
      saveDatabase(db);
      return sendJson(res, 200, { success: true, deleted: deleted[0] });
    }
  }

  // Gallery CRUD
  if (pathname === '/api/gallery') {
    if (req.method === 'GET') return sendJson(res, 200, db.gallery);
    if (req.method === 'POST') {
      const body = await parseBody(req);
      const newMedia = {
        id: 'gal-' + Date.now(),
        title: body.title || 'Untitled Media',
        caption: body.caption || '',
        mediaType: body.mediaType || 'IMAGE',
        mediaUrl: body.mediaUrl || 'assets/ig_1.jpg',
        aspectRatio: body.aspectRatio || 'SQUARE_1_1',
        location: body.location || 'India',
        isFeatured: Boolean(body.isFeatured),
        orderPriority: db.gallery.length + 1
      };
      db.gallery.unshift(newMedia);
      saveDatabase(db);
      return sendJson(res, 201, newMedia);
    }
  }

  if (pathname.startsWith('/api/gallery/')) {
    const id = pathname.split('/')[3];
    const index = db.gallery.findIndex((g) => g.id === id);
    if (index === -1) return sendJson(res, 404, { error: 'Media not found' });
    if (req.method === 'PUT') {
      const body = await parseBody(req);
      db.gallery[index] = { ...db.gallery[index], ...body, id };
      saveDatabase(db);
      return sendJson(res, 200, db.gallery[index]);
    }
    if (req.method === 'DELETE') {
      const deleted = db.gallery.splice(index, 1);
      saveDatabase(db);
      return sendJson(res, 200, { success: true, deleted: deleted[0] });
    }
  }

  // Inquiries CRUD & CSV Export
  if (pathname === '/api/inquiries/export-csv' && req.method === 'GET') {
    let csv = 'ID,Sender Name,Email,Phone,Type,Status,Read,Budget Range,Created At,Message\n';
    db.inquiries.forEach((i) => {
      const cleanMsg = (i.message || '').replace(/"/g, '""').replace(/\n/g, ' ');
      csv += `"${i.id}","${i.senderName}","${i.email}","${i.phone || ''}","${i.inquiryType}","${i.status}","${i.isRead}","${i.budgetRange || ''}","${i.createdAt}","${cleanMsg}"\n`;
    });
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="r2g-leads-export.csv"'
    });
    res.end(csv);
    return;
  }

  if (pathname === '/api/inquiries') {
    if (req.method === 'GET') return sendJson(res, 200, db.inquiries);
    if (req.method === 'POST') {
      const body = await parseBody(req);
      const newInquiry = {
        id: 'inq-' + Date.now(),
        senderName: body.senderName || 'Anonymous',
        email: body.email || 'unknown@example.com',
        phone: body.phone || '',
        inquiryType: body.inquiryType || 'GENERAL',
        status: 'NEW',
        isRead: false,
        message: body.message || '',
        budgetRange: body.budgetRange || '',
        targetDate: body.targetDate || null,
        adminNotes: '',
        createdAt: new Date().toISOString()
      };
      db.inquiries.unshift(newInquiry);
      saveDatabase(db);
      return sendJson(res, 201, newInquiry);
    }
  }

  if (pathname.startsWith('/api/inquiries/')) {
    const id = pathname.split('/')[3];
    const index = db.inquiries.findIndex((i) => i.id === id);
    if (index === -1) return sendJson(res, 404, { error: 'Inquiry not found' });
    if (req.method === 'PUT') {
      const body = await parseBody(req);
      db.inquiries[index] = { ...db.inquiries[index], ...body, id };
      saveDatabase(db);
      return sendJson(res, 200, db.inquiries[index]);
    }
    if (req.method === 'DELETE') {
      const deleted = db.inquiries.splice(index, 1);
      saveDatabase(db);
      return sendJson(res, 200, { success: true, deleted: deleted[0] });
    }
  }

  // ── STATIC PRODUCTION FILE SERVING ──
  let filePath = path.join(SERVE_ROOT, pathname === '/' ? 'index.html' : pathname);
  if (pathname === '/admin' || pathname === '/admin/') {
    filePath = path.join(SERVE_ROOT, 'admin', 'index.html');
  }

  if (!filePath.startsWith(SERVE_ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      const fallback404 = path.join(SERVE_ROOT, '404.html');
      if (fs.existsSync(fallback404)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(fallback404).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found: ' + pathname);
      }
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const cacheControl = ext === '.html' || ext === '.json' ? 'no-cache' : 'public, max-age=86400';

    // HTTP Byte-Range support for large binary assets (e.g. 65MB r2g-logo.glb)
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
      if (!Number.isNaN(start) && start < stats.size && end < stats.size) {
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${stats.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': contentType,
          'Cache-Control': cacheControl
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }

    const acceptEncoding = req.headers['accept-encoding'] || '';
    if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(acceptEncoding)) {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Encoding': 'gzip',
        'Vary': 'Accept-Encoding',
        'Cache-Control': cacheControl
      });
      fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': cacheControl
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  const modeLabel = SERVE_ROOT === DIST_DIR ? 'PRODUCTION BUILD (dist/)' : 'DEV SOURCE (public/)';
  console.log(`[R2G Services Engine] Mode: ${modeLabel}`);
  console.log(`[R2G Services Engine] Website: http://localhost:${PORT}`);
  console.log(`[R2G Services Engine] Admin Suite: http://localhost:${PORT}/admin`);
});

process.on('SIGINT', () => server.close(() => process.exit(0)));
process.on('SIGTERM', () => server.close(() => process.exit(0)));
