// PayVault shared client. Talks only to the API Gateway.
const API = location.port === '8080' ? '' : 'http://localhost:8080';
const S = { get token(){return sessionStorage.getItem('pv_token')}, get uid(){return sessionStorage.getItem('pv_uid')} };
const inr = n => '₹' + Number(n).toLocaleString('en-IN', {minimumFractionDigits:2, maximumFractionDigits:2});

async function api(path, opts = {}, auth = true) {
  const headers = {'Content-Type':'application/json'};
  if (auth && S.token) headers.Authorization = 'Bearer ' + S.token;
  let res;
  try { res = await fetch(API + path, {...opts, headers}); }
  catch { throw new Error('Cannot reach the API Gateway. Check that it is running on port 8080.'); }
  if (auth && (res.status === 401 || res.status === 403)) { sessionStorage.clear(); location.href = 'index.html'; throw new Error('Session expired. Please sign in again.'); }
  const text = await res.text();
  let data; try { data = JSON.parse(text) } catch { data = text }
  if (!res.ok) throw new Error((data && data.message) || (typeof data === 'string' && data) || 'Request failed (' + res.status + ')');
  return data;
}

function toast(msg, ok = true) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role','status'); document.body.appendChild(t); }
  t.className = 'toast ' + (ok ? 'ok' : 'bad'); t.textContent = msg;
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 3800);
}

function shell(active, title, sub) {
  if (!S.token) { location.href = 'index.html'; return document.createElement('div'); }
  const links = [['dashboard.html','Dashboard'],['send.html','Send money'],['transactions.html','Transactions'],['profile.html','Profile']];
  document.body.innerHTML = `<div class="shell"><nav class="side"><div class="brand">Pay<b>Vault</b></div>
    ${links.map(([h,n]) => `<a href="${h}" class="${h===active?'on':''}">${n}</a>`).join('')}
    <div class="sp"></div><button id="out">Sign out</button></nav>
    <main><h1>${title}</h1><p class="sub">${sub}</p><div id="view"></div></main></div>`;
  document.getElementById('out').onclick = () => { sessionStorage.clear(); location.href = 'index.html'; };
  return document.getElementById('view');
}

const getWallet = () => api('/api/wallets/' + S.uid);
const getTxns = () => api('/api/transactions/user/' + S.uid);
const getUser = () => api('/api/users/' + S.uid);
function txRows(list) {
  if (!list.length) return '<p class="empty">No transactions yet. Send money to see it here.</p>';
  const mine = String(S.uid);
  return `<div style="overflow-x:auto"><table><tr><th>ID</th><th>Direction</th><th>Other user</th><th>Amount</th><th>Status</th><th>Time</th></tr>` +
    list.slice().sort((a,b)=>b.id-a.id).map(t => { const out = String(t.senderId) === mine;
      return `<tr><td>#${t.id}</td><td>${out?'Sent':'Received'}</td><td>User ${out?t.receiverId:t.senderId}</td>
      <td class="${out?'out':'in'}">${out?'−':'+'}${inr(t.amount)}</td>
      <td><span class="badge ${t.status==='SUCCESS'?'':'bad'}">${t.status}</span></td>
      <td>${t.timestamp ? new Date(t.timestamp).toLocaleString('en-IN') : '—'}</td></tr>`; }).join('') + '</table></div>';
}
