/* CampusVault: support-fix.js */
/* Support page: report-to-admins card (Ultra v2 final) */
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
      card.innerHTML = '<strong>🛡️ Report a problem — fast lane to admins</strong>' +
        '<div class="subtle" style="margin-top:4px;">Scam, harassment, fake proofs, stolen PDFs, bugs — send it straight to the admin queue with your evidence.</div>' +
        '<div class="flex gap-8 wrap" style="margin-top:8px;">' +
        '<button class="btn btn-accent btn-sm" id="cvRepBtn">🚨 Report a problem</button>' +
        '<button class="btn btn-surface btn-sm" id="cvRepMine">📨 My reports</button>' +
        (isStaff() ? '<button class="btn btn-dark btn-sm" id="cvRepQueue">👑 Admin queue</button>' : '') + '</div>';
      shell.insertBefore(card, shell.firstChild);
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
