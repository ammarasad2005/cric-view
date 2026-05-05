/* ============================================================
   my-list.js — My List page JS
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const followed = window.FOLLOWED_DRAMAS || [];

  // ── Notification Permission Banner ──────────────────────────────
  const banner = document.getElementById('notifBanner');
  const toggleLabel = document.getElementById('notifToggleLabel');
  const toggle = document.getElementById('notifToggle');

  if ('Notification' in window) {
    const perm = Notification.permission;
    if (perm === 'default' && banner) banner.style.display = 'block';
    if (toggleLabel) toggleLabel.textContent = `Browser Notifications: ${perm === 'granted' ? 'Enabled ✅' : 'Disabled'}`;
    if (toggle) toggle.checked = perm === 'granted';
  }

  const enableBtn = document.getElementById('enableNotifBtn');
  if (enableBtn) {
    enableBtn.addEventListener('click', async () => {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        if (banner) banner.style.display = 'none';
        if (toggleLabel) toggleLabel.textContent = 'Browser Notifications: Enabled ✅';
        if (toggle) toggle.checked = true;
        showToast('Notifications enabled! 🔔', 'success');
        restoreNotifications();
      }
    });
  }

  // ── Restore pending notifications from localStorage ─────────────
  function restoreNotifications() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('dg_notif_'));
    keys.forEach(key => {
      try {
        const { target, dramaId } = JSON.parse(localStorage.getItem(key));
        const remaining = target - Date.now();
        if (remaining > 0) {
          setTimeout(() => {
            const drama = followed.find(d => d.id === dramaId);
            new Notification('DramaGhar 📺', {
              body: drama ? `${drama.title} shuru hone wala hai!` : 'Aap ka drama shuru ho raha hai!',
              icon: '/images/logo-icon.png',
              tag: `drama-${dramaId}`,
            });
            localStorage.removeItem(key);
          }, remaining);
        } else {
          localStorage.removeItem(key);
        }
      } catch { localStorage.removeItem(key); }
    });
  }

  if (Notification.permission === 'granted') restoreNotifications();

  // ── Notify preference dropdowns ─────────────────────────────────
  document.querySelectorAll('.notify-select').forEach(select => {
    select.addEventListener('change', async () => {
      const dramaId = select.dataset.dramaId;
      const mins    = parseInt(select.value);
      try {
        await fetch(`/user/notify/${dramaId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ minutes: mins }),
        });
        showToast(`Notification set to ${mins} min before!`, 'success');
      } catch { showToast('Error saving preference.', 'error'); }
    });
  });

  // ── My List Countdown Widgets ────────────────────────────────────
  followed.forEach(drama => {
    if (!drama.schedules || !drama.schedules.length) return;
    const dEl  = document.getElementById(`cwd-${drama.id}`);
    const hEl  = document.getElementById(`cwh-${drama.id}`);
    const mEl  = document.getElementById(`cwm-${drama.id}`);
    if (!dEl) return;

    function tick() {
      const ms = getNextAirMs(drama.schedules);
      if (ms === null) { dEl.textContent = '—'; return; }
      const { days, hours, mins } = msToCountdown(ms);
      dEl.textContent = pad(days);
      if (hEl) hEl.textContent = pad(hours);
      if (mEl) mEl.textContent = pad(mins);
    }
    tick();
    setInterval(tick, 60000);
  });

  // ── Next Air Time for grid cards ────────────────────────────────
  document.querySelectorAll('.next-air').forEach(el => {
    try {
      const schedules = JSON.parse(el.dataset.schedules || '[]');
      const ms = getNextAirMs(schedules);
      if (ms === null) { el.textContent = '—'; return; }
      const { days, hours, mins } = msToCountdown(ms);
      el.textContent = days > 0 ? `in ${days}d ${pad(hours)}h` : `in ${pad(hours)}h ${pad(mins)}m`;
    } catch { el.textContent = '—'; }
  });
});
