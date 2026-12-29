const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day = n => new Date(Date.now() - n * 864e5).toDateString();
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const save = () => { try { localStorage.setItem('complaints', JSON.stringify(list)); localStorage.setItem('feedback', JSON.stringify(feedback)); } catch {} };

let list = load('complaints', [
  {id:'C101', name:'Kumar', cat:'Water supply', desc:'No water', status:'Pending', date:day(3)},
  {id:'C102', name:'Priya', cat:'Street light', desc:'Light not working', status:'In Progress', date:day(2)},
  {id:'C103', name:'Arun', cat:'Garbage', desc:'Not collected', status:'Solved', date:day(1)}
]);
let feedback = load('feedback', []);
const states = ['Pending', 'In Progress', 'Solved'];

function render() {
  const avg = feedback.length ? (feedback.reduce((s, f) => s + +f.rate, 0) / feedback.length).toFixed(1) : '-';
  const level = Math.round(list.filter(c => c.status === 'Solved').length / Math.max(1, list.length) * 100);
  $('cards').innerHTML = states.map(s => `<div class="box">${s}<b>${list.filter(c => c.status === s).length}</b></div>`).join('') + `<div class="box">Rating out of 5<b>${avg}</b></div>` + `<div class="box">Solved<div class="ring" style="background:conic-gradient(#12b76a ${level}%,#e3e8f1 0)"><span>${level}%</span></div></div>`;

  const counts = [6,5,4,3,2,1,0].map(n => list.filter(c => c.date === day(n)).length);
  const max = Math.max(1, ...counts);
  const pts = counts.map((v, i) => `${10 + i * 47},${130 - v / max * 110}`);
  $('chart').innerHTML = `<svg viewBox="0 0 300 150"><polyline points="${pts.join(' ')}" fill="none" stroke="#1565c0" stroke-width="3"/>` +
    pts.map((p, i) => { const [x, y] = p.split(','); return `<text x="${x}" y="${y - 7}" font-size="11" text-anchor="middle">${counts[i]}</text><text x="${x}" y="148" font-size="9" text-anchor="middle">${day(6 - i).slice(0, 3)}</text>`; }).join('') + '</svg>';

  const head = '<tr><th>ID</th><th>Name</th><th>Category</th><th>Status</th></tr>';
  const rows = [...list].reverse();
  $('recent').innerHTML = head + rows.slice(0, 5).map(c => `<tr><td>${c.id}</td><td>${esc(c.name)}</td><td>${c.cat}</td><td>${c.status}</td></tr>`).join('');
  $('all').innerHTML = head + rows.map(c => `<tr><td>${c.id}</td><td>${esc(c.name)}<br><small>${esc(c.desc)}</small></td><td>${c.cat}</td><td><select data-id="${c.id}">${states.map(s => `<option ${s === c.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('');

  $('cats').innerHTML = [...$('cat').options].map(o => {
    const n = list.filter(c => c.cat === o.value).length;
    return `${o.value}: ${n}<div class="bar" style="width:${n / Math.max(1, list.length) * 100}%"></div>`;
  }).join('');
  $('feedList').innerHTML = feedback.map(f => `<p>${f.rate}/5: ${esc(f.comment)}</p>`).join('') || 'No feedback yet.';
}

document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button, .view').forEach(e => e.classList.remove('on'));
  b.classList.add('on'); $(b.dataset.v).classList.add('on');
});
$('regForm').onsubmit = e => {
  e.preventDefault();
  const id = 'C' + (101 + list.length);
  list.push({id, name:$('name').value, cat:$('cat').value, desc:$('desc').value, status:'Pending', date:day(0)});
  save(); render(); e.target.reset();
  $('regMsg').textContent = `Registered. Your complaint ID is ${id}.`;
};
$('trackForm').onsubmit = e => {
  e.preventDefault();
  const c = list.find(x => x.id === $('tid').value.trim().toUpperCase());
  $('trackMsg').textContent = c ? `${c.id} (${c.cat}): ${c.status}` : 'No complaint with that ID. Check the ID and try again.';
};
$('all').onchange = e => {
  list.find(c => c.id === e.target.dataset.id).status = e.target.value;
  save(); render();
};
$('feedForm').onsubmit = e => {
  e.preventDefault();
  feedback.push({rate:$('rate').value, comment:$('comment').value});
  save(); render(); e.target.reset();
  $('feedMsg').textContent = 'Thank you for your feedback.';
};
render();
