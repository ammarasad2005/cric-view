/* ============================================================
   DramaGhar — utils.js  (shared JS helpers)
   ============================================================ */

'use strict';

// ── Toast Notifications ──────────────────────────────────────────
function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: 'check-circle', error: 'alert-circle', info: 'info' };
  const colors = { success: 'var(--color-success)', error: 'var(--color-error)', info: 'var(--color-primary-400)' };

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <span class="toast__icon" style="color:${colors[type]};">
      <i data-lucide="${icons[type]||'info'}" style="width:18px;height:18px;"></i>
    </span>
    <span class="toast__msg">${message}</span>
    <button class="toast__close" aria-label="Close notification">&times;</button>
  `;
  container.appendChild(toast);
  if (window.lucide) lucide.createIcons({ nodes: [toast] });

  const remove = () => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 300);
  };
  toast.querySelector('.toast__close').addEventListener('click', remove);
  setTimeout(remove, duration);
}

// Show flash message from server on page load
document.addEventListener('DOMContentLoaded', () => {
  if (window.APP_FLASH && window.APP_FLASH.message) {
    showToast(window.APP_FLASH.message, window.APP_FLASH.type || 'info');
  }
});

// ── Navbar Scroll Effect ─────────────────────────────────────────
(function initNavbar() {
  const navbar = document.getElementById('mainNavbar');
  if (!navbar) return;
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// ── Mobile Drawer ────────────────────────────────────────────────
(function initDrawer() {
  const hamburger = document.getElementById('hamburger');
  const drawer    = document.getElementById('mobileDrawer');
  const overlay   = document.getElementById('drawerOverlay');
  const close     = document.getElementById('drawerClose');
  if (!hamburger || !drawer) return;

  function openDrawer() {
    drawer.classList.add('open');
    overlay.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  hamburger.addEventListener('click', openDrawer);
  if (close)   close.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
})();

// ── Avatar Dropdown ──────────────────────────────────────────────
(function initDropdown() {
  const btn      = document.getElementById('avatarBtn');
  const dropdown = document.getElementById('avatarDropdown');
  if (!btn || !dropdown) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = dropdown.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', () => {
    dropdown.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  });
})();

// ── Countdown Engine ─────────────────────────────────────────────
function getNextAirMs(schedules) {
  if (!schedules || !schedules.length) return null;
  const days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const now  = new Date();
  const todayIdx = now.getDay();
  let minMs = Infinity;

  schedules.forEach(s => {
    const targetDayIdx = days.indexOf(s.day_of_week);
    if (targetDayIdx === -1) return;
    const [hh, mm] = (s.air_time || '00:00').split(':').map(Number);
    const candidate = new Date(now);
    let daysUntil = (targetDayIdx - todayIdx + 7) % 7;
    candidate.setDate(now.getDate() + daysUntil);
    candidate.setHours(hh, mm, 0, 0);
    if (candidate <= now) candidate.setDate(candidate.getDate() + 7);
    const ms = candidate - now;
    if (ms < minMs) minMs = ms;
  });

  return minMs === Infinity ? null : minMs;
}

function msToCountdown(ms) {
  if (ms === null || ms <= 0) return { days: 0, hours: 0, mins: 0, secs: 0 };
  const secs  = Math.floor(ms / 1000);
  return {
    days:  Math.floor(secs / 86400),
    hours: Math.floor((secs % 86400) / 3600),
    mins:  Math.floor((secs % 3600) / 60),
    secs:  secs % 60,
  };
}

function pad(n) { return String(n).padStart(2, '0'); }

// ── Follow / Unfollow (AJAX) ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.follow-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!window.APP_USER) {
        window.location.href = `/auth/login?redirect=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
      const id    = btn.dataset.dramaId;
      const title = btn.dataset.dramaTitle || 'Drama';
      const icon  = btn.querySelector('[data-lucide]');
      btn.disabled = true;
      try {
        const res  = await fetch(`/user/follow/${id}`, { method: 'POST' });
        const data = await res.json();
        if (data.followed) {
          if (icon) { icon.setAttribute('fill', 'var(--color-primary-500)'); icon.style.color = 'var(--color-primary-500)'; }
          showToast(`${title} aapki list mein add ho gaya! ❤️`, 'success');
        }
      } catch {
        showToast('Network error. Try again.', 'error');
      } finally {
        btn.disabled = false;
      }
    });
  });
});

// Unfollow (used on my-list page)
async function unfollowDrama(id, title, btn) {
  if (btn) btn.disabled = true;
  try {
    await fetch(`/user/follow/${id}`, { method: 'DELETE' });
    showToast(`${title} list se remove ho gaya.`, 'info');
    const card = document.getElementById(`followed-card-${id}`);
    const cw   = document.getElementById(`cw-${id}`);
    if (card) card.remove();
    if (cw)   cw.remove();
  } catch {
    showToast('Error. Try again.', 'error');
    if (btn) btn.disabled = false;
  }
}

// ── Admin Modal helpers ──────────────────────────────────────────
function initModal(openId, overlayId, closeIds = []) {
  const overlay = document.getElementById(overlayId);
  const openBtn = document.getElementById(openId);
  if (!overlay || !openBtn) return;
  openBtn.addEventListener('click', () => { overlay.style.display = 'flex'; });
  closeIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => { overlay.style.display = 'none'; });
  });
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.style.display = 'none'; });
}

document.addEventListener('DOMContentLoaded', () => {
  initModal('openAddDrama',   'addDramaOverlay',   ['closeAddDrama','cancelAddDrama']);
  initModal('openAddChannel', 'addChannelOverlay',  ['closeAddChannel','cancelAddChannel']);

  // Schedule row add (admin drama form)
  const addRowBtn = document.getElementById('addScheduleRow');
  const rowsContainer = document.getElementById('scheduleRows');
  if (addRowBtn && rowsContainer) {
    let idx = 1;
    addRowBtn.addEventListener('click', () => {
      const div = document.createElement('div');
      div.className = 'schedule-input-row';
      div.style.cssText = 'display:flex;gap:var(--spacing-3);margin-bottom:var(--spacing-2);';
      div.innerHTML = `
        <select name="schedules[${idx}][day]" class="form-control" style="flex:1;">
          ${['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].map(d=>`<option value="${d}">${d.charAt(0).toUpperCase()+d.slice(1)}</option>`).join('')}
        </select>
        <input type="time" name="schedules[${idx}][time]" class="form-control" style="flex:1;" value="20:00">
        <button type="button" style="flex-shrink:0;" class="btn btn-ghost btn-sm" onclick="this.parentElement.remove()">✕</button>
      `;
      rowsContainer.appendChild(div);
      idx++;
    });
  }
});
