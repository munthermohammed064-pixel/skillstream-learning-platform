document.querySelectorAll('[data-enter]').forEach(
  (button) =>
    (button.onclick = () => {
      $('#landing').hidden = true;
      $('#auth-shell').hidden = false;
      setMode(button.dataset.enter);
      form.elements.email.focus();
    }),
);
if (currentUser) $('#landing').hidden = true;

// The welcome scene gets a lightweight depth response while the page moves.
// It stays isolated from the authenticated workspaces and respects reduced motion.
const landing = $('#landing');
const landingHero = landing.querySelector('.landing-hero');
const heroArt = landing.querySelector('.hero-art');
const landingCatalog = landing.querySelector('.landing-catalog');
const welcomeScene = landing.querySelector('.hero-art');
let landingFrame = 0;
const landingReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function updateWelcomeDepth() {
  landingFrame = 0;
  heroArt.style.setProperty('--scene-progress', '0');
  if (landingReducedMotion.matches || landing.hidden) return;
  const heroTop = landingHero.getBoundingClientRect().top;
  const heroProgress = Math.max(-1, Math.min(1, -heroTop / Math.max(landingHero.offsetHeight, 1)));
  const catalogTop = landingCatalog.getBoundingClientRect().top;
  const catalogProgress = Math.max(-1, Math.min(1, (window.innerHeight - catalogTop) / Math.max(window.innerHeight, 1)));
  const reveal = (selector) => {
    const section = landing.querySelector(selector);
    const bounds = section.getBoundingClientRect();
    return Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / Math.max(window.innerHeight * 0.72, 1)));
  };
  heroArt.style.setProperty('--depth-y', `${heroProgress * 42}px`);
  heroArt.style.setProperty('--depth-rotate', `${heroProgress * -4}deg`);
  heroArt.style.setProperty('--scene-progress', String(Math.max(0, Math.min(1, (100 - heroTop) / 500))));
  landing.style.setProperty('--catalog-depth', `${catalogProgress * -26}px`);
  landing.style.setProperty('--principles-progress', String(reveal('.landing-principles')));
  landing.style.setProperty('--journey-progress', String(reveal('.learning-journey')));
  landing.style.setProperty('--catalog-progress', String(reveal('.landing-catalog')));
  landing.style.setProperty('--invitation-progress', String(reveal('.landing-invitation')));
}
function requestWelcomeDepth() {
  if (!landingFrame) landingFrame = requestAnimationFrame(updateWelcomeDepth);
}
welcomeScene.addEventListener('pointermove', (event) => {
  if (landingReducedMotion.matches) return;
  const bounds = welcomeScene.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
  const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
  welcomeScene.style.setProperty('--pointer-x', `${x * 7}deg`);
  welcomeScene.style.setProperty('--pointer-y', `${y * -7}deg`);
});
welcomeScene.addEventListener('pointerleave', () => {
  welcomeScene.style.setProperty('--pointer-x', '0deg');
  welcomeScene.style.setProperty('--pointer-y', '0deg');
});
window.addEventListener('scroll', requestWelcomeDepth, { passive: true });
window.addEventListener('resize', requestWelcomeDepth);
landingReducedMotion.addEventListener?.('change', requestWelcomeDepth);
requestWelcomeDepth();
fetch('/api/public/courses')
  .then((response) => response.json())
  .then(({ courses }) => {
    if (!Array.isArray(courses)) return;
    for (const course of courses.slice(0, 3)) {
      const card = element('article', 'course-row');
      const tones = {
        'Web Development': '1',
        Databases: '6',
        'Software Engineering': '0',
        'Data Science & AI': '3',
        Cybersecurity: '4',
        'Cloud & DevOps': '5',
      };
      const cover = element('div', `course-cover cover-${tones[course.category] || '0'}`);
      cover.setAttribute('aria-hidden', 'true');
      cover.append(
        element('span', 'cover-symbol', course.category === 'Databases' ? 'SQL' : '{ }'),
        element('span', 'cover-label', course.category),
      );
      const info = element('div', 'course-info');
      info.append(
        element('span', 'course-category', course.category),
        element('h3', '', course.title),
        element('p', 'course-description', course.description),
      );
      const meta = element('p', 'welcome-course-meta', `${course.lesson_count || 0} lessons`);
      info.append(meta);
      const actions = element('div', 'course-actions');
      const button = element('button', 'secondary-button', 'Explore course →');
      button.onclick = () => {
        $('#landing').hidden = true;
        $('#auth-shell').hidden = false;
        setMode('register');
        form.elements.email.focus();
      };
      actions.append(button);
      card.append(cover, info, actions);
      $('#public-courses').append(card);
    }
  })
  .catch(() => {
    $('#public-courses').append(
      element('p', 'course-meta', 'Courses will appear when the catalog is available.'),
    );
  });
