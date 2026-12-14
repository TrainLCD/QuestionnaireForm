const localized = (ja, en) => document.documentElement.lang === 'ja' ? ja : en;
// Static DOM equivalent of TrainLCD/Website's ServiceStatus component.
const states = new Map([
  ['operational', [localized('異常なし', 'Operational'), 'indicator']],
  ['partiallyMaintenance', [localized('支障あり', 'Disrupted'), 'warningIcon']],
  ['maintenance', [localized('メンテナンス中', 'Under maintenance'), 'warningIcon']],
  ['partiallyDegraded', [localized('支障あり', 'Disrupted'), 'warningIcon']],
  ['degraded', [localized('支障あり', 'Disrupted'), 'warningIcon']],
  ['outage', [localized('障害発生中', 'Outage'), 'errorIcon']],
  ['unknown', [localized('調査中', 'Investigating'), 'errorIcon']],
]);

async function showStatus() {
  let state;
  try {
    const response = await fetch('/api/header-status');
    if (response.ok) state = states.get((await response.json()).statusLabel);
  } finally {
    const [label, icon] = state ?? states.get('unknown');
    const status = document.querySelector('.header .status');
    status.querySelector('.statusText').textContent = label;
    status.querySelector('.' + icon).hidden = false;
    status.hidden = false;
  }
}

showStatus().catch(console.error);
document.getElementById('copyright-year').textContent = new Date().getFullYear();
