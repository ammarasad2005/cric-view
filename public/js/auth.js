/* ============================================================
   auth.js — Client-side form validation & UX
   ============================================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  // ── Password Toggle ─────────────────────────────────────────────
  ['togglePwd', 'togglePwdS'].forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const inputId = id === 'togglePwd' ? 'loginPassword' : 'signupPassword';
      const input = document.getElementById(inputId);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      const icon = btn.querySelector('[data-lucide]');
      if (icon) {
        icon.setAttribute('data-lucide', isHidden ? 'eye-off' : 'eye');
        if (window.lucide) lucide.createIcons({ nodes: [btn] });
      }
    });
  });

  // ── Password Strength ───────────────────────────────────────────
  const pwdInput    = document.getElementById('signupPassword');
  const strengthBar = document.getElementById('strengthBarInner');
  const strengthTxt = document.getElementById('strengthText');
  const strengthWrap = document.getElementById('strengthBar');

  if (pwdInput && strengthBar) {
    pwdInput.addEventListener('input', () => {
      const val = pwdInput.value;
      let score = 0;
      if (val.length >= 8)    score++;
      if (/[A-Z]/.test(val))  score++;
      if (/[0-9]/.test(val))  score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      const labels = ['', 'Weak', 'Medium', 'Strong', 'Very Strong'];
      const classes = ['', 'strength-weak', 'strength-medium', 'strength-strong', 'strength-strong'];

      strengthWrap.className = `password-strength ${score > 0 ? classes[score] : ''}`;
      if (strengthTxt) {
        strengthTxt.textContent = score > 0 ? labels[score] : '';
        strengthTxt.style.color = score <= 1 ? 'var(--color-error)' : score === 2 ? 'var(--color-warning)' : 'var(--color-success)';
      }
    });
  }

  // ── Confirm Password Live Check ─────────────────────────────────
  const confirmInput = document.getElementById('confirmPassword');
  const confirmError = document.getElementById('confirmError');
  if (confirmInput && pwdInput) {
    confirmInput.addEventListener('input', () => {
      if (confirmInput.value && confirmInput.value !== pwdInput.value) {
        confirmInput.classList.add('is-invalid');
        if (confirmError) { confirmError.textContent = 'Passwords do not match'; confirmError.classList.remove('d-none'); }
      } else {
        confirmInput.classList.remove('is-invalid');
        if (confirmError) confirmError.classList.add('d-none');
      }
    });
  }

  // ── Email Live Validation ───────────────────────────────────────
  const emailInputs = document.querySelectorAll('input[type="email"]');
  emailInputs.forEach(input => {
    input.addEventListener('blur', () => {
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
      if (input.value && !valid) input.classList.add('is-invalid');
      else input.classList.remove('is-invalid');
    });
  });

  // ── Loading State on Submit ─────────────────────────────────────
  ['loginFormEl','signupFormEl'].forEach(id => {
    const form = document.getElementById(id);
    if (!form) return;
    form.addEventListener('submit', (e) => {
      const btn = form.querySelector('button[type="submit"]');
      if (!btn) return;
      // Basic HTML5 check first
      if (!form.checkValidity()) return;
      btn.disabled = true;
      btn.innerHTML = `<svg class="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> Loading...`;
    });
  });
});
