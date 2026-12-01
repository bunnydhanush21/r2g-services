/* ═══════════════════════════════════════════════════════════
   R2G SERVICES — Main JavaScript
   Loading screen, scroll effects, navbar, mobile menu, reveals
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

    // ── Loading Screen ──
    const loader = document.getElementById('loader');
    const loaderFill = document.getElementById('loaderFill');
    const loaderPct = document.getElementById('loaderPct');
    let progress = 0;

    const loadInterval = setInterval(() => {
        progress += Math.random() * 12 + 3;
        if (progress >= 100) {
            progress = 100;
            clearInterval(loadInterval);
            setTimeout(() => {
                loader.classList.add('hidden');
                document.body.style.overflow = '';
                initReveals();
            }, 400);
        }
        loaderFill.style.width = progress + '%';
        loaderPct.textContent = String(Math.floor(progress)).padStart(3, '0');
    }, 80);

    // Prevent scroll during load
    document.body.style.overflow = 'hidden';

    // ── Navbar scroll effect ──
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        lastScroll = scrollY;
    }, { passive: true });

    // ── Mobile Menu ──
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileMenuClose = document.getElementById('mobileMenuClose');

    if (hamburgerBtn && mobileMenu) {
        hamburgerBtn.addEventListener('click', () => {
            mobileMenu.classList.add('open');
            document.body.style.overflow = 'hidden';
        });

        mobileMenuClose.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            document.body.style.overflow = '';
        });

        // Close on link click
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    // ── Smooth scroll for anchor links ──
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ── Intersection Observer for Scroll Reveals ──
    function initReveals() {
        const reveals = document.querySelectorAll('.reveal');
        if (!reveals.length) return;

        const revealVisibleOrPassed = () => {
            const triggerBottom = window.innerHeight * 0.96;
            reveals.forEach(el => {
                if (el.classList.contains('visible')) return;
                const rect = el.getBoundingClientRect();
                if (rect.top <= triggerBottom) {
                    el.classList.add('visible');
                }
            });
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.05,
            rootMargin: '0px 0px -20px 0px'
        });

        reveals.forEach(el => observer.observe(el));
        revealVisibleOrPassed();
        window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
        window.addEventListener('hashchange', () => setTimeout(revealVisibleOrPassed, 60));
    }

    // ── Active nav link highlighting ──
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    }, { passive: true });

    // ── Image hover parallax on cards ──
    document.querySelectorAll('.venue-card-img, .event-card-img').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            const img = card.querySelector('img');
            if (img) {
                img.style.transform = `scale(1.05) translate(${x * -8}px, ${y * -8}px)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            const img = card.querySelector('img');
            if (img) {
                img.style.transform = '';
            }
        });
    });

});
