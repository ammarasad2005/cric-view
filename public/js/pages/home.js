/* ============================================================
   home.js — Home page specific JS
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  // ── Today's Schedule Countdowns ─────────────────────────────────
  const todayCards = document.querySelectorAll('.today-card__countdown');
  const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];

  function updateTodayCountdowns() {
    const now = new Date();
    todayCards.forEach(el => {
      const airTime = el.dataset.airtime; // "HH:MM"
      if (!airTime) return;
      const [hh, mm] = airTime.split(':').map(Number);
      const target = new Date(now);
      target.setHours(hh, mm, 0, 0);
      if (target < now) {
        el.innerHTML = `<span class="badge badge-live">Live Now</span>`;
        el.closest('.today-card').classList.add('today-card--live');
        return;
      }
      const ms = target - now;
      const { hours, mins } = msToCountdown(ms);
      el.innerHTML = `<span class="badge badge-upcoming">in ${hours}h ${pad(mins)}m</span>`;
    });
  }

  updateTodayCountdowns();
  setInterval(updateTodayCountdowns, 30000);

  // ── Hero staggered animation ─────────────────────────────────────
  document.querySelectorAll('.animate-fade-in-up').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.animation = `fadeInUp 0.7s ease ${i * 120}ms forwards`;
  });
});
