/* CampusVault: support-fix.js */
/* Support page: Support Tickets + Report-to-Admins fast lane */
(function () {
  'use strict';
  if (window.__CV_SUP_FIX__) return;
  window.__CV_SUP_FIX__ = true;
  function isStaff() { try { var r = state.user && state.user.role; return r === 'founder' || r === 'admin'; } catch (e) { return false; } }
  function injectCard() {
    try {
      var view = document.getElementById('view-support');
      if (!view || view.querySelector('.cv-support-plus')) return;
      var shell = view.querySelector('.support-shell') || view;
      var card = document.createElement('div');
      card.className = 'card cv-support-plus';
      card.style.marginBottom = '12px';
      card.innerHTML = '<strong>🛡️ Support &amp; Safety Center</strong>' +
        '<div class="subtle" style="margin-top:4px;">Need help? Open a live ticket to chat with admins. See scams, harassment, bad anonymous posts, or suspicious PDFs? File a report straight to the admin queue.</div>' +
        '<div class="flex gap-8 wrap" style="margin-top:10px;">' +
        '<button class="btn btn-accent btn-sm" id="cvNewTicketBtn">🎫 Open Support Ticket</button>' +
        '<button class="btn btn-surface btn-sm" id="cvRepBtn">🚨 Report a Problem</button>' +
        '<button class="btn btn-surface btn-sm" id="cvRepMine">📨 My Reports &amp; Tickets</button>' +
        (isStaff() ? '<button class="btn btn-dark btn-sm" id="cvRepQueue">👑 Admin Queue</button>' : '') + '</div>';
      shell.insertBefore(card, shell.firstChild);
      card.querySelector('#cvNewTicketBtn').addEventListener('click', function () {
        var inp = view.querySelector('input, textarea');
        if (inp) { inp.focus(); inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        if (typeof toast === 'function') toast('Write your ticket below to chat with admins', 'info');
      });
      card.querySelector('#cvRepBtn').addEventListener('click', function () { if (window.cvOpenReport) window.cvOpenReport(); });
      card.querySelector('#cvRepMine').addEventListener('click', function () { if (window.cvMyReports) window.cvMyReports(); });
      var q = card.querySelector('#cvRepQueue');
      if (q) q.addEventListener('click', function () {
        try { state.settingsTab = 'admin'; saveState(); nav('settings'); } catch (e) { try { toast('Open Settings → Admin Panel'); } catch (e2) {} }
      });
    } catch (e) {}
  }
  new MutationObserver(function () { requestAnimationFrame(injectCard); }).observe(document.body, { childList: true, subtree: true });
  injectCard();
})();
