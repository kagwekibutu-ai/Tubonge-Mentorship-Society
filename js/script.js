document.addEventListener('DOMContentLoaded', () => {

const site = document.getElementById('site');
const DESIGN_WIDTH = 1200;

function fitSite() {
if (!site) return;
const scale = Math.min(window.innerWidth / DESIGN_WIDTH, 1);
site.style.zoom = scale;
}

fitSite();
window.addEventListener('resize', fitSite);
window.addEventListener('orientationchange', fitSite);

const toggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');

if (toggle && navLinks) {
toggle.addEventListener('click', () => navLinks.classList.toggle('active'));
navLinks.querySelectorAll('a').forEach(link => {
link.addEventListener('click', () => navLinks.classList.remove('active'));
});
}

const navbar = document.getElementById('navbar');
const progress = document.getElementById('scroll-progress');
const toTop = document.getElementById('to-top');

function onScroll() {
const y = window.scrollY;

if (navbar) navbar.classList.toggle('scrolled', y > 30);
if (toTop) toTop.classList.toggle('show', y > 600);

if (progress) {
const height = document.documentElement.scrollHeight - window.innerHeight;
progress.style.width = (height > 0 ? (y / height) * 100 : 0) + '%';
}
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const marqueeTrack = document.querySelector('.marquee-track');
if (marqueeTrack) marqueeTrack.innerHTML += marqueeTrack.innerHTML;

const orbit = document.getElementById('gallery-orbit');
const galleryImages = [
{ src: 'images/gallery-school-talk.jpg', caption: 'Mentorship talk at a school assembly' },
{ src: 'images/gallery-assembly.jpg', caption: 'School outreach assembly' },
{ src: 'images/gallery-outdoor.jpg', caption: 'Outdoor mentorship session' },
{ src: 'images/gallery-worship-1.jpg', caption: 'Worship encounter' },
{ src: 'images/gallery-worship-2.jpg', caption: 'Worship encounter' },
{ src: 'images/gallery-worship-3.jpg', caption: 'Worship encounter' },
{ src: 'images/gallery-prayer.jpg', caption: 'Praying with students' },
{ src: 'images/gallery-gifts-1.jpg', caption: 'Sharing gifts and care packages' },
{ src: 'images/gallery-gifts-2.jpg', caption: 'Sharing gifts and care packages' }
];

if (orbit) {
const RADIUS = 570;
const SPEED = 0.06;
const CARD_COUNT = galleryImages.length * 3;
const cardHeights = [220, 260, 290, 315, 335, 315, 290, 260, 220];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const orbitCards = [];

for (let i = 0; i < CARD_COUNT; i++) {
const item = galleryImages[i % galleryImages.length];
const card = document.createElement('div');
card.className = 'orbit-card';
card.dataset.src = item.src;
card.dataset.caption = item.caption;
card.style.height = cardHeights[i % cardHeights.length] + 'px';

const img = document.createElement('img');
img.src = item.src;
img.alt = item.caption;
img.loading = 'lazy';

const caption = document.createElement('div');
caption.className = 'gallery-caption';
caption.textContent = item.caption;

card.appendChild(img);
card.appendChild(caption);
orbit.appendChild(card);
orbitCards.push({ el: card, base: (i / CARD_COUNT) * Math.PI * 2 });
}

let elapsed = 0;
let lastTime = null;
let paused = false;

orbit.addEventListener('mouseenter', () => { paused = true; });
orbit.addEventListener('mouseleave', () => { paused = false; });

function renderOrbit(now) {
if (lastTime !== null && !paused) {
elapsed += Math.min((now - lastTime) / 1000, 0.1);
}
lastTime = now;

const cx = orbit.clientWidth / 2;
const cy = 300 - RADIUS;
const time = reduceMotion ? 0 : elapsed;

orbitCards.forEach(({ el, base }) => {
const angle = base - time * SPEED;
const wrapped = Math.atan2(Math.sin(angle), Math.cos(angle));
const distance = Math.abs(wrapped);
const x = cx + RADIUS * Math.sin(angle);
const y = cy + RADIUS * Math.cos(angle);
const halfW = el.offsetWidth / 2;
const halfH = el.offsetHeight / 2;
const fadeStart = 0.65;
const fadeEnd = 1.0;
const opacity = distance <= fadeStart ? 1 : distance >= fadeEnd ? 0 : 1 - (distance - fadeStart) / (fadeEnd - fadeStart);
const scale = 1 - distance * 0.04;

el.style.transform = 'translate3d(' + (x - halfW) + 'px, ' + (y - halfH) + 'px, 0) scale(' + scale + ')';
el.style.opacity = opacity.toFixed(3);
el.style.zIndex = String(100 - Math.round(distance * 40));
el.style.pointerEvents = opacity > 0.3 ? 'auto' : 'none';
});

if (!reduceMotion) requestAnimationFrame(renderOrbit);
}

requestAnimationFrame(renderOrbit);

orbit.addEventListener('click', (e) => {
const card = e.target.closest('.orbit-card');
if (card) openLightbox(card.dataset.src, card.dataset.caption);
});
}

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const closeLightboxBtn = document.getElementById('close-lightbox');

function openLightbox(src, caption) {
if (!lightbox) return;
lightboxImg.src = src;
if (lightboxCaption) lightboxCaption.textContent = caption || '';
lightbox.style.display = 'flex';
document.body.style.overflow = 'hidden';
}

function closeLightbox() {
if (!lightbox) return;
lightbox.style.display = 'none';
document.body.style.overflow = '';
}

if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
if (lightbox) {
lightbox.addEventListener('click', (e) => {
if (e.target === lightbox) closeLightbox();
});
}

document.addEventListener('keydown', (e) => {
if (e.key === 'Escape') closeLightbox();
});

const revealSelectors = [
'.section-header',
'.about-image',
'.about-text',
'.vision-card',
'.slogan-banner',
'.program-card',
'.impact-photo',
'.impact-card',
'.member',
'.partner-card',
'.contact-info',
'.contact-form'
];

const revealElements = document.querySelectorAll(revealSelectors.join(','));

revealElements.forEach(el => {
el.classList.add('reveal');
if (el.matches('.about-image, .impact-photo, .contact-info')) el.classList.add('from-left');
if (el.matches('.about-text, .contact-form')) el.classList.add('from-right');
});

const groups = new Map();
revealElements.forEach(el => {
const parent = el.parentElement;
const count = groups.get(parent) || 0;
el.style.transitionDelay = Math.min(count * 90, 360) + 'ms';
groups.set(parent, count + 1);
});

if ('IntersectionObserver' in window) {
const observer = new IntersectionObserver((entries) => {
entries.forEach(entry => {
if (entry.isIntersecting) {
entry.target.classList.add('visible');
observer.unobserve(entry.target);
}
});
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealElements.forEach(el => observer.observe(el));
} else {
revealElements.forEach(el => el.classList.add('visible'));
}

const statNumbers = document.querySelectorAll('.stat-number');
statNumbers.forEach(el => {
el.dataset.target = el.textContent.trim();
el.textContent = '0';
});

let statsAnimated = false;

function animateStats() {
if (statsAnimated) return;
statsAnimated = true;

statNumbers.forEach(el => {
const target = parseInt(el.dataset.target, 10);
if (isNaN(target)) return;
const duration = 1600;
const start = performance.now();

function tick(now) {
const progressRatio = Math.min((now - start) / duration, 1);
const eased = 1 - Math.pow(1 - progressRatio, 3);
el.textContent = Math.round(target * eased);
if (progressRatio < 1) requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
});
}

const statsSection = document.querySelector('.stats');

if (statsSection) {
if ('IntersectionObserver' in window) {
const statsObserver = new IntersectionObserver((entries, obs) => {
if (entries[0].isIntersecting) {
animateStats();
obs.disconnect();
}
}, { threshold: 0.3 });
statsObserver.observe(statsSection);
} else {
animateStats();
}
}

const prlxElements = document.querySelectorAll('.hero-photo, .hero-badge');

if (prlxElements.length && window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
window.addEventListener('mousemove', (e) => {
const x = (e.clientX / window.innerWidth - 0.5) * 2;
const y = (e.clientY / window.innerHeight - 0.5) * 2;
prlxElements.forEach((el, i) => {
const factor = i === 0 ? -8 : 14;
el.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
});
}, { passive: true });
}

const form = document.getElementById('contact-form');

if (form) {
form.addEventListener('submit', (e) => {
e.preventDefault();

const name = form.elements['name'].value.trim();
const email = form.elements['email'].value.trim();
const interestField = form.elements['interest'];
const interest = interestField.options[interestField.selectedIndex].text;
const message = form.elements['message'].value.trim();

const whatsappNumber = '254743204611';
const text = 'Hello Tubonge Mentorship Society!\n\n'
+ 'Name: ' + name + '\n'
+ 'Email: ' + email + '\n'
+ 'Interested in: ' + interest + '\n\n'
+ 'Message:\n' + message;
const url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(text);

const btn = form.querySelector('button[type="submit"]');
const original = btn.textContent;
btn.textContent = 'Opening WhatsApp...';
btn.disabled = true;

window.open(url, '_blank');

setTimeout(() => {
btn.textContent = original;
btn.disabled = false;
}, 1600);
});
}

});