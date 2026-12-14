const byId = id => document.getElementById(id);
const form = byId('form');
const input = byId('description');
const status = byId('status');
const confirmation = byId('confirmation');
let id;
let sending = false;

function refresh() {
  byId('count').textContent = input.value.length.toLocaleString('ja-JP');
  byId('review').disabled = sending || !input.value.trim();
  byId('clear').disabled = sending || !input.value;
  input.readOnly = sending;
}

input.addEventListener('input', () => {
  id = undefined;
  status.textContent = '';
  refresh();
});
byId('clear').onclick = () => {
  if (confirm('入力した内容を破棄しますか？')) {
    form.reset();
    input.dispatchEvent(new Event('input'));
    input.focus();
  }
};
form.onsubmit = event => {
  event.preventDefault();
  if (sending || !input.reportValidity() || !input.value.trim()) return;
  byId('preview').textContent = input.value.trim();
  form.hidden = true;
  confirmation.hidden = false;
  byId('help').hidden = true;
  confirmation.querySelector('h2').focus();
};
byId('back').onclick = () => {
  confirmation.hidden = true;
  byId('help').hidden = false;
  form.hidden = false;
  status.textContent = '';
  input.focus();
};
byId('send').onclick = async () => {
  if (sending) return;
  byId('send').disabled = byId('back').disabled = true;
  sending = true;
  refresh();
  status.textContent = '送信中です…';
  try {
    id ??= crypto.randomUUID();
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, description: input.value.trim() }),
      signal: AbortSignal.timeout(20000)
    });
    if (response.status === 429) {
      status.textContent = '送信が集中しています。1分ほど待ってから再度お試しください。';
      return;
    }
    if (!response.ok) throw new Error();
    form.reset();
    id = undefined;
    confirmation.hidden = true;
    byId('help').hidden = false;
    byId('success').hidden = false;
    byId('success').querySelector('h2').focus();
    status.textContent = '';
  } catch {
    status.textContent = '送信を確認できませんでした。通信状況を確認して、もう一度お試しください。';
  } finally {
    byId('send').disabled = byId('back').disabled = false;
    sending = false;
    refresh();
  }
};
window.addEventListener('beforeunload', event => {
  if (input.value.trim()) { event.preventDefault(); event.returnValue = ''; }
});
refresh();
