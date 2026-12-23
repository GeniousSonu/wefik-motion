/**
 * Runs in <head>, before anything is drawn. It only marks the page; the rest is CSS on the logo in the header,
 * so nothing is covered, hidden or waited for. Without script the page is simply there.
 */
export const introScript = `try { if (location.pathname === '/' && !sessionStorage.wefikIntro && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  sessionStorage.wefikIntro = 1;
  document.documentElement.dataset.intro = '';
  setTimeout(function () { delete document.documentElement.dataset.intro }, 1500);
} } catch (e) {}`
