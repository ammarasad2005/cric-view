/* ============================================================
   schedule.js — Schedule page JS
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const now  = new Date();
  const todayIdx = now.getDay();
  const currentTimeMs = now.getHours() * 3600000 + now.getMinutes() * 60000;

  // ── Live / Countdown status for each row ────────────────────────
  function updateStatuses() {
    const fresh = new Date();
    document.querySelectorAll('.schedule-status').forEach(el => {
      const airTime = el.dataset.airtime; // "HH:MM"
      const dayName = el.dataset.day;
      if (!airTime || !dayName) return;

      const targetDayIdx = days.indexOf(dayName);
      const [hh, mm] = airTime.split(':').map(Number);

      // Build target Date
      let daysUntil = (targetDayIdx - fresh.getDay() + 7) % 7;
      const target = new Date(fresh);
      target.setDate(fresh.getDate() + daysUntil);
      target.setHours(hh, mm, 0, 0);

      const diff = target - fresh;

      if (daysUntil === 0 && diff <= 0 && diff > -45 * 60 * 1000) {
        // Currently airing (within last 45 minutes)
        el.innerHTML = `<span class="badge badge-live"><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--color-success);margin-right:4px;animation:pulseRing 1.5s infinite;"></span>Airing</span>`;
        el.closest('tr').classList.add('schedule-row--live');
      } else if (diff <= 0) {
        el.innerHTML = `<span class="badge badge-completed">Ended</span>`;
      } else if (diff < 3600000) {
        const m = Math.floor(diff / 60000);
        el.innerHTML = `<span class="badge badge-upcoming">⏱ ${m} min</span>`;
      } else if (diff < 86400000) {
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        el.innerHTML = `<span class="badge badge-upcoming">${h}h ${pad(m)}m</span>`;
      } else {
        const d = Math.floor(diff / 86400000);
        el.innerHTML = `<span class="text-muted">${d}d away</span>`;
      }
    });
  }

  updateStatuses();
  setInterval(updateStatuses, 60000);

  // ── Jump to Now ──────────────────────────────────────────────────
  window.scrollToNow = function() {
    const liveRow = document.querySelector('.schedule-row--live');
    if (liveRow) {
      liveRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      // Find the soonest upcoming
      const upcomingBadges = document.querySelectorAll('.badge-upcoming');
      if (upcomingBadges.length) {
        upcomingBadges[0].closest('tr').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };
});
