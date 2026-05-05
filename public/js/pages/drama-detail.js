/* ============================================================
   drama-detail.js — Drama detail page JS
   Relies on: window.DRAMA_ID, window.DRAMA_SCHEDULES, window.IS_FOLLOWED
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const schedules  = window.DRAMA_SCHEDULES || [];
  const dramaId    = window.DRAMA_ID;

  // ── Countdown ─────────────────────────────────────────────────────
  const cdDays  = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins  = document.getElementById('cd-mins');
  const cdSecs  = document.getElementById('cd-secs');

  if (cdDays && schedules.length) {
    function tick() {
      const ms = getNextAirMs(schedules);
      if (ms === null) { cdDays.textContent = '—'; return; }
      const { days, hours, mins, secs } = msToCountdown(ms);
      cdDays.textContent  = pad(days);
      cdHours.textContent = pad(hours);
      cdMins.textContent  = pad(mins);
      if (cdSecs) cdSecs.textContent = pad(secs);
    }
    tick();
    setInterval(tick, 1000);
  }

  // ── Follow Button ─────────────────────────────────────────────────
  const followBtn  = document.getElementById('mainFollowBtn');
  const followText = document.getElementById('followBtnText');
  let isFollowed   = window.IS_FOLLOWED === true || window.IS_FOLLOWED === 'true';

  if (followBtn) {
    updateFollowBtnUI();
    followBtn.addEventListener('click', async () => {
      if (!window.APP_USER) {
        window.location.href = `/auth/login?redirect=/drama/${dramaId}`;
        return;
      }
      followBtn.disabled = true;
      try {
        if (!isFollowed) {
          const res = await fetch(`/user/follow/${dramaId}`, { method: 'POST' });
          const data = await res.json();
          if (data.followed) { isFollowed = true; }
        } else {
          await fetch(`/user/follow/${dramaId}`, { method: 'DELETE' });
          isFollowed = false;
        }
        updateFollowBtnUI();
      } finally {
        followBtn.disabled = false;
      }
    });
  }

  function updateFollowBtnUI() {
    if (!followBtn) return;
    const icon = followBtn.querySelector('[data-lucide]');
    if (isFollowed) {
      followBtn.style.background = 'var(--color-surface-2)';
      followBtn.style.border = '1.5px solid var(--color-primary-500)';
      followBtn.style.color  = 'var(--color-primary-400)';
      if (icon)       { icon.setAttribute('fill','var(--color-primary-500)'); }
      if (followText) followText.textContent = 'Following ❤️';
    } else {
      followBtn.style.background = '';
      followBtn.style.border = '';
      followBtn.style.color  = '';
      if (icon)       { icon.setAttribute('fill','none'); }
      if (followText) followText.textContent = 'Follow Drama';
    }
    if (window.lucide) lucide.createIcons({ nodes: [followBtn] });
  }

  // ── Notify Button ─────────────────────────────────────────────────
  const notifyBtn = document.getElementById('notifyBtn');
  if (notifyBtn) {
    notifyBtn.addEventListener('click', async () => {
      if (!window.APP_USER) {
        window.location.href = `/auth/login?redirect=/drama/${dramaId}`;
        return;
      }
      if (!('Notification' in window)) {
        showToast('Aap ke browser mein notifications support nahi hai.', 'error');
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        registerNotification(dramaId, schedules, window.NOTIFY_MINS || 30);
        showToast('Notifications enable ho gayi! 🔔', 'success');
        notifyBtn.innerHTML = `<i data-lucide="bell" style="width:18px;height:18px;fill:var(--color-accent-500);color:var(--color-accent-500);"></i> Notifications On`;
        if (window.lucide) lucide.createIcons({ nodes: [notifyBtn] });
      } else {
        showToast('Notifications allow nahi ki. Browser settings check karo.', 'error');
      }
    });
  }

  // ── Notify preference selector ────────────────────────────────────
  const notifySelect = document.getElementById('notifySelect');
  if (notifySelect) {
    notifySelect.addEventListener('change', async () => {
      const mins = notifySelect.value;
      await fetch(`/user/notify/${dramaId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ minutes: parseInt(mins) }),
      });
      showToast(`Notification set to ${mins} minutes before!`, 'success');
    });
  }
});

// ── Register Browser Notification ─────────────────────────────────
function registerNotification(dramaId, schedules, minutesBefore) {
  const msUntil = getNextAirMs(schedules);
  if (!msUntil) return;
  const notifyAt = msUntil - minutesBefore * 60 * 1000;
  if (notifyAt <= 0) return;

  const storedKey = `dg_notif_${dramaId}`;
  const stored = JSON.parse(localStorage.getItem(storedKey) || '{}');
  const target = Date.now() + notifyAt;

  if (stored.target && stored.target > Date.now()) return; // already registered

  localStorage.setItem(storedKey, JSON.stringify({ target, dramaId }));

  setTimeout(() => {
    new Notification('DramaGhar 📺', {
      body: `Aap ka drama ${minutesBefore} minute mein shuru ho raha hai!`,
      icon: '/images/logo-icon.png',
      tag: `drama-${dramaId}`,
    });
    localStorage.removeItem(storedKey);
  }, notifyAt);
}
