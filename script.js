// Wealthbot static site interactions

// Set current year in footer
document.addEventListener('DOMContentLoaded', () => {
  const yearElement = document.getElementById('year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
});

const byId = (id) => document.getElementById(id);
const $navToggle = document.querySelector('.nav-toggle');
const $navList = document.getElementById('nav-list');
const $links = document.querySelectorAll('.nav-link');

// Mobile nav toggle
if ($navToggle && $navList) {
  $navToggle.addEventListener('click', () => {
    const open = $navList.classList.toggle('is-open');
    $navToggle.setAttribute('aria-expanded', String(open));
  });
}

// Smooth scroll and close menu on selection
$links.forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const y = target.getBoundingClientRect().top + window.pageYOffset - 70;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
      if ($navList.classList.contains('is-open')) {
        $navList.classList.remove('is-open');
        $navToggle.setAttribute('aria-expanded', 'false');
      }
    }
  });
});

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach((el) => io.observe(el));

// Ensure above-the-fold elements are visible on initial load (fallback for browsers
// that don't fire IntersectionObserver immediately until after a resize/scroll)
function revealVisibleOnLoad() {
  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      el.classList.add('is-visible');
    }
  });
}
window.addEventListener('load', () => {
  revealVisibleOnLoad();
  // Run one more tick after layout settles
  setTimeout(revealVisibleOnLoad, 150);
});

// Active link highlight
const sectionIds = ['home', 'platform', 'solutions', 'insights', 'how', 'contact'];
const sections = sectionIds.map((id) => ({ id, el: document.getElementById(id) })).filter(s => s.el);

function updateActiveLink() {
  let activeId = 'home';
  const scrollY = window.scrollY + 90;
  for (const { id, el } of sections) {
    const top = el.offsetTop;
    if (scrollY >= top) activeId = id;
  }
  $links.forEach((a) => {
    const isActive = a.getAttribute('href') === `#${activeId}`;
    a.classList.toggle('is-active', isActive);
  });
}

window.addEventListener('scroll', updateActiveLink);
window.addEventListener('resize', updateActiveLink);
window.addEventListener('load', () => {
  updateActiveLink();
  const y = byId('year');
  if (y) y.textContent = String(new Date().getFullYear());
  // On iOS Safari, pages can be restored from bfcache without firing load normally
  revealVisibleOnLoad();
});

// Handle back/forward cache restores on mobile Safari
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    revealVisibleOnLoad();
    updateActiveLink();
  }
});


