import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data.json');
const PORT = process.env.PORT || 8000;

// Initial Seeds matching R2G Services
const initialData = {
  events: [
    {
      id: "ev-01",
      title: "R2G Presents: Subterrane",
      slug: "subterrane-mumbai-2026",
      status: "CONFIRMED",
      date: "2026-07-18T22:00:00.000Z",
      doorsTime: "22:00",
      city: "Mumbai",
      venue: "AntiSOCIAL — Lower Parel",
      genre: "Peak-Time & Industrial Techno",
      flyerUrl: "assets/ig_4.jpg",
      flyerRatio: "PORTRAIT_4_5",
      ticketUrl: "mailto:bookings@r2gservices.com?subject=Ticket%20Inquiry%20Subterrane",
      conceptBrief: "A high-octane 6-hour industrial techno expedition featuring European headliners and bespoke laser rigging.",
      isFeatured: true,
      capacity: 650,
      ticketPriceMin: 1500
    },
    {
      id: "ev-02",
      title: "Aura: Open Air Showcase",
      slug: "aura-goa-2026",
      status: "CONFIRMED",
      date: "2026-08-22T17:00:00.000Z",
      doorsTime: "17:00",
      city: "Goa",
      venue: "Origami Cliffs — Vagator",
      genre: "Melodic & Hypnotic Techno",
      flyerUrl: "assets/ig_6.jpg",
      flyerRatio: "PORTRAIT_4_5",
      ticketUrl: "mailto:bookings@r2gservices.com?subject=Ticket%20Inquiry%20Aura",
      conceptBrief: "Sunset-to-sunrise cliffside showcase over the Arabian Sea with custom Void Acoustics sound deployment.",
      isFeatured: true,
      capacity: 1200,
      ticketPriceMin: 2200
    },
    {
      id: "ev-03",
      title: "Resonance Series 004",
      slug: "resonance-bengaluru-2026",
      status: "SOLD_OUT",
      date: "2026-09-12T21:00:00.000Z",
      doorsTime: "21:00",
      city: "Bengaluru",
      venue: "Sunburn Union — Koramangala",
      genre: "Raw / Hypnotic Techno",
      flyerUrl: "assets/ig_8.jpg",
      flyerRatio: "SQUARE_1_1",
      ticketUrl: "mailto:bookings@r2gservices.com?subject=Waitlist%20Resonance",
      conceptBrief: "Sold out intimate club night with raw minimal architecture and binaural 3D lighting arrays.",
      isFeatured: false,
      capacity: 500,
      ticketPriceMin: 1200
    },
    {
      id: "ev-04",
      title: "Vortex Warehouse Ritual",
      slug: "vortex-hyderabad-2026",
      status: "DRAFT",
      date: "2026-10-31T22:00:00.000Z",
      doorsTime: "22:00",
      city: "Hyderabad",
      venue: "Prism Arena — Financial District",
      genre: "Dark Psy & Hard Techno",
      flyerUrl: "assets/ig_10.jpg",
      flyerRatio: "PORTRAIT_4_5",
      ticketUrl: "",
      conceptBrief: "Halloween special featuring immersive stage design, custom pyro arrays, and 140+ BPM tempo progression.",
      isFeatured: false,
      capacity: 2000,
      ticketPriceMin: 1800
    }
  ],
  artists: [
    {
      id: "art-01",
      stageName: "Kinetic",
      slug: "kinetic",
      primaryGenre: "Industrial Techno",
      originCity: "Berlin",
      originCountry: "Germany",
      bio: "Master of driving, unrelenting industrial rhythms and hypnotic warehouse soundscapes. Regular fixtures across Tresor and E1.",
      pressShotUrl: "assets/artist1.jpg",
      pressShotRatio: "PORTRAIT_4_5",
      orderPriority: 1,
      isActive: true,
      instagramHandle: "@kinetic_techno",
      soundcloudUrl: "https://soundcloud.com",
      spotifyUrl: "https://spotify.com",
      residentAdvisor: "https://ra.co"
    },
    {
      id: "art-02",
      stageName: "Solis",
      slug: "solis",
      primaryGenre: "Melodic Techno",
      originCity: "Amsterdam",
      originCountry: "Netherlands",
      bio: "Crafting ethereal, cinematic soundscapes and driving basslines that bridge emotional melodic depth with peak-time energy.",
      pressShotUrl: "assets/ig_1.jpg",
      pressShotRatio: "SQUARE_1_1",
      orderPriority: 2,
      isActive: true,
      instagramHandle: "@solis_sound",
      soundcloudUrl: "https://soundcloud.com",
      spotifyUrl: "https://spotify.com",
      residentAdvisor: "https://ra.co"
    },
    {
      id: "art-03",
      stageName: "Vortex 9",
      slug: "vortex-9",
      primaryGenre: "Dark Psy / Hard Techno",
      originCity: "Goa",
      originCountry: "India",
      bio: "A raw sonic force blending organic forest textures with ruthless 145+ BPM kick drums and modular synth sorcery.",
      pressShotUrl: "assets/ig_2.jpg",
      pressShotRatio: "PORTRAIT_4_5",
      orderPriority: 3,
      isActive: true,
      instagramHandle: "@vortex9_official",
      soundcloudUrl: "https://soundcloud.com",
      spotifyUrl: "https://spotify.com",
      residentAdvisor: "https://ra.co"
    }
  ],
  gallery: [
    {
      id: "gal-01",
      title: "Warehouse Mainstage Rigging",
      caption: "Void Incubus sound installation and central laser grid in Mumbai.",
      mediaType: "IMAGE",
      mediaUrl: "assets/ig_1.jpg",
      aspectRatio: "SQUARE_1_1",
      location: "Mumbai",
      isFeatured: true,
      orderPriority: 1
    },
    {
      id: "gal-02",
      title: "Origami Cliffs Sunrise",
      caption: "First light hitting the dancefloor during Aura Goa Open Air.",
      mediaType: "IMAGE",
      mediaUrl: "assets/ig_2.jpg",
      aspectRatio: "PORTRAIT_4_5",
      location: "Goa",
      isFeatured: true,
      orderPriority: 2
    },
    {
      id: "gal-03",
      title: "Subterrane Crowd Density",
      caption: "Front-row intensity during peak-time industrial headline set.",
      mediaType: "IMAGE",
      mediaUrl: "assets/ig_3.jpg",
      aspectRatio: "SQUARE_1_1",
      location: "Mumbai",
      isFeatured: true,
      orderPriority: 3
    },
    {
      id: "gal-04",
      title: "Modular Synth Performance",
      caption: "Live hardware modular rack routing by Vortex 9.",
      mediaType: "IMAGE",
      mediaUrl: "assets/ig_4.jpg",
      aspectRatio: "PORTRAIT_4_5",
      location: "Bengaluru",
      isFeatured: false,
      orderPriority: 4
    }
  ],
  inquiries: [
    {
      id: "inq-01",
      senderName: "Vikram Malhotra",
      email: "vikram@chronos-events.in",
      phone: "+91 98200 45112",
      inquiryType: "ARTIST_BOOKING",
      status: "NEW",
      isRead: false,
      message: "Interested in booking Kinetic for a 3-city club tour in November (Mumbai, Delhi, Bangalore). Budget allocated.",
      budgetRange: "₹8,00,000 - ₹12,00,000",
      targetDate: "2026-11-20T00:00:00.000Z",
      adminNotes: "Promoter verified. Held successful events at GFR Delhi.",
      createdAt: "2026-09-25T14:22:00.000Z"
    },
    {
      id: "inq-02",
      senderName: "Sarah Jenkins",
      email: "s.jenkins@prismarena.com",
      phone: "+91 99401 23890",
      inquiryType: "VENUE_PARTNERSHIP",
      status: "IN_PROGRESS",
      isRead: true,
      message: "We would like to propose a 6-month exclusive residency for R2G underground techno nights at Prism Arena Hyderabad.",
      budgetRange: "Annual Partnership",
      targetDate: "2026-10-01T00:00:00.000Z",
      adminNotes: "Drafted terms sent on Sept 24. Awaiting legal review.",
      createdAt: "2026-09-24T09:15:00.000Z"
    },
    {
      id: "inq-03",
      senderName: "Marcus Brandt",
      email: "brandt@berlin-groove.de",
      phone: "+49 176 8923 104",
      inquiryType: "TOUR_MANAGEMENT",
      status: "BOOKED",
      isRead: true,
      message: "Confirming full logistics and rider specs for Solis India Tour routing across Goa and Bengaluru.",
      budgetRange: "€15,000",
      targetDate: "2026-08-20T00:00:00.000Z",
      adminNotes: "Deposit cleared. Visas and flights secured.",
      createdAt: "2026-09-20T11:45:00.000Z"
    }
  ]
};

// Initialize or load database file
function loadDatabase() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
      return initialData;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading data.json, falling back to initial data:', err);
    return initialData;
  }
}

function saveDatabase(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving data.json:', err);
  }
}

let db = loadDatabase();

// MIME Types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm'
};

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // ── REST API ROUTES ──

  // 1. Stats & KPIs
  if (pathname === '/api/stats' && req.method === 'GET') {
    const stats = {
      totalEvents: db.events.length,
      confirmedEvents: db.events.filter(e => e.status === 'CONFIRMED').length,
      activeArtists: db.artists.filter(a => a.isActive).length,
      totalMedia: db.gallery.length,
      newInquiries: db.inquiries.filter(i => i.status === 'NEW').length,
      totalInquiries: db.inquiries.length
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(stats));
    return;
  }

  // 2. Events CRUD
  if (pathname === '/api/events') {
    if (req.method === 'GET') {
      const statusFilter = parsedUrl.searchParams.get('status');
      let events = db.events;
      if (statusFilter && statusFilter !== 'ALL') {
        events = events.filter(e => e.status.toUpperCase() === statusFilter.toUpperCase());
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(events));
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
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(newEvent));
      return;
    }
  }

  if (pathname.startsWith('/api/events/')) {
    const id = pathname.split('/')[3];
    const index = db.events.findIndex(e => e.id === id);
    if (index === -1) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Event not found' }));
      return;
    }
    if (req.method === 'PUT') {
      const body = await parseBody(req);
      db.events[index] = { ...db.events[index], ...body, id };
      saveDatabase(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.events[index]));
      return;
    }
    if (req.method === 'DELETE') {
      const deleted = db.events.splice(index, 1);
      saveDatabase(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, deleted: deleted[0] }));
      return;
    }
  }

  // 3. Artists CRUD
  if (pathname === '/api/artists') {
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.artists));
      return;
    }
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
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(newArtist));
      return;
    }
  }

  if (pathname.startsWith('/api/artists/')) {
    const id = pathname.split('/')[3];
    const index = db.artists.findIndex(a => a.id === id);
    if (index === -1) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Artist not found' }));
      return;
    }
    if (req.method === 'PUT') {
      const body = await parseBody(req);
      db.artists[index] = { ...db.artists[index], ...body, id };
      saveDatabase(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.artists[index]));
      return;
    }
    if (req.method === 'DELETE') {
      const deleted = db.artists.splice(index, 1);
      saveDatabase(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, deleted: deleted[0] }));
      return;
    }
  }

  // 4. Showcase Gallery CRUD
  if (pathname === '/api/gallery') {
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.gallery));
      return;
    }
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
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(newMedia));
      return;
    }
  }

  if (pathname.startsWith('/api/gallery/')) {
    const id = pathname.split('/')[3];
    const index = db.gallery.findIndex(g => g.id === id);
    if (index === -1) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Media not found' }));
      return;
    }
    if (req.method === 'PUT') {
      const body = await parseBody(req);
      db.gallery[index] = { ...db.gallery[index], ...body, id };
      saveDatabase(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.gallery[index]));
      return;
    }
    if (req.method === 'DELETE') {
      const deleted = db.gallery.splice(index, 1);
      saveDatabase(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, deleted: deleted[0] }));
      return;
    }
  }

  // 5. Inquiries CRUD & CSV Export
  if (pathname === '/api/inquiries/export-csv' && req.method === 'GET') {
    let csv = 'ID,Sender Name,Email,Phone,Type,Status,Read,Budget Range,Created At,Message\n';
    db.inquiries.forEach(i => {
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
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.inquiries));
      return;
    }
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
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(newInquiry));
      return;
    }
  }

  if (pathname.startsWith('/api/inquiries/')) {
    const id = pathname.split('/')[3];
    const index = db.inquiries.findIndex(i => i.id === id);
    if (index === -1) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Inquiry not found' }));
      return;
    }
    if (req.method === 'PUT') {
      const body = await parseBody(req);
      db.inquiries[index] = { ...db.inquiries[index], ...body, id };
      saveDatabase(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(db.inquiries[index]));
      return;
    }
    if (req.method === 'DELETE') {
      const deleted = db.inquiries.splice(index, 1);
      saveDatabase(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, deleted: deleted[0] }));
      return;
    }
  }

  // ── STATIC FILE SERVING ──
  let filePath = path.join(ROOT_DIR, pathname === '/' ? 'index.html' : pathname);

  // If path is /admin or /admin/
  if (pathname === '/admin' || pathname === '/admin/') {
    filePath = path.join(ROOT_DIR, 'admin', 'index.html');
  }

  // Protect against directory traversal
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found: ' + pathname);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
    });

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`[R2G Services Engine] Unified Platform Server running at http://localhost:${PORT}`);
  console.log(`[R2G Services Engine] Admin Dashboard Live at http://localhost:${PORT}/admin`);
});
