const PAGES = ['cover', 'menu', 'story', 'pillars', 'committees', 'socials', 'fees', 'register', 'status', 'coming-soon'];

const COMMITTEES = [
  { id: 'UNSC', category: 'un', tag: 'UN Body · Security', name: 'United Nations Security Council', agenda: 'Addressing covert maritime chokepoints, autonomous naval warfare, and regional deterrence frameworks.', format: 'Single / Double', level: 'Advanced' },
  { id: 'UNHRC', category: 'un', tag: 'UN Body · Rights', name: 'UN Human Rights Council', agenda: 'Regulating algorithmic surveillance, biometric borders, and digital privacy protections for asylum seekers.', format: 'Single Delegation', level: 'Intermediate' },
  { id: 'DISEC', category: 'un', tag: 'UN Body · Disarmament', name: 'Disarmament & International Security', agenda: 'Preventing the weaponization of low-Earth orbit satellites and dual-use orbital infrastructure.', format: 'Single Delegation', level: 'Beginner–Intermediate' },
  { id: 'AIPPM', category: 'indian', tag: 'Indian · Parliamentary', name: 'All India Political Parties Meet', agenda: 'Reforming urban heritage conservation laws, federal fiscal transfers, and municipal governance.', format: 'Single Delegation', level: 'Intermediate' },
  { id: 'JCC', category: 'indian', tag: 'Crisis · Classified', name: 'Joint Crisis: Silk & Shadow (1757)', agenda: 'A continuous-crisis historical cabinet balancing trade treaties, espionage, and shifting alliances.', format: 'Single Delegation', level: 'Advanced' },
  { id: 'IP', category: 'press', tag: 'Creative & Press', name: 'The Veil Dispatch (International Press)', agenda: 'Investigative journalism, photojournalism, and satirical caricature covering all five chambers.', format: 'Single (Reporter / Photo)', level: 'All Levels' }
];

const FAQS = [
  { q: 'When and where is VEIL MUN 2027 taking place?', a: 'The inaugural edition is scheduled for October 16–18, 2027 in New Delhi. Exact courtyard hall directions are shared with confirmed delegates.' },
  { q: 'Does submitting the registration form confirm my allotment?', a: 'Submitting creates a pending Application ID immediately. Allotments are finalized within 5–7 working days after portfolio review and fee confirmation.' },
  { q: 'I am under 18. Can I still participate?', a: 'Yes. High school delegates (Grades 9–12) are welcome with a signed parent or school faculty advisor consent form.' },
  { q: 'Is Shab-e-Ghazal included in the delegate fee?', a: 'Yes, every registered delegate receives entry to Night II cultural socials. Additional guest passes can be added during registration.' }
];

const DEFAULT_APPLICATIONS = [
  { id: 'VM-2027-1042', name: 'Ananya Sharma', role: 'Delegate', committee: 'UNSC', institution: 'Modern School, Barakhamba', status: 'Allotted · France' },
  { id: 'VM-2027-1089', name: 'Kabir Verma', role: 'EB / Press', committee: 'JCC', institution: 'Hindu College, DU', status: 'Under Secretariat Review' }
];

let applications = [...DEFAULT_APPLICATIONS];
try {
  const saved = localStorage.getItem('veil_mun_apps_v1');
  if (saved) {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.length) applications = parsed;
  }
} catch (e) {}

function saveApplications() {
  try {
    localStorage.setItem('veil_mun_apps_v1', JSON.stringify(applications));
  } catch (e) {}
}

function showToast(title, msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastTitle').textContent = title;
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add('hidden'), 4500);
}

// Multi-Page Hash Router
function navigateTo(route) {
  const target = PAGES.includes(route) ? route : 'cover';
  PAGES.forEach(p => {
    const el = document.getElementById(`page-${p}`);
    if (!el) return;
    const isActive = p === target;
    el.classList.toggle('hidden', !isActive);
    if (p === 'cover' || p === 'menu') {
      el.classList.toggle('flex', isActive);
    }
  });
  const header = document.getElementById('subpageHeader');
  header.classList.toggle('hidden', target === 'cover' || target === 'menu');
  if (window.location.hash !== `#/${target}`) {
    window.location.hash = `#/${target}`;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function syncRouteFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  navigateTo(hash || 'cover');
}

document.querySelectorAll('.nav-route-btn').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-route')));
});
window.addEventListener('hashchange', syncRouteFromHash);

// Render Committees
let activeFilter = 'all';
function renderCommittees() {
  const grid = document.getElementById('committeeGrid');
  const filtered = activeFilter === 'all' ? COMMITTEES : COMMITTEES.filter(c => c.category === activeFilter);
  grid.innerHTML = filtered.map(c => `
    <article class="velvet-card flex flex-col justify-between rounded-2xl p-6 transition">
      <div>
        <div class="flex items-center justify-between gap-2">
          <span class="font-display text-xs font-bold tracking-[0.18em] text-gold-400">${c.id}</span>
          <span class="rounded-full border border-gold-400/25 bg-velvet-800/70 px-2.5 py-0.5 text-[10px] text-gold-200">${c.level}</span>
        </div>
        <h3 class="mt-3 font-display text-lg font-semibold text-stone-100">${c.name}</h3>
        <p class="mt-2 text-xs leading-relaxed text-stone-400">${c.agenda}</p>
      </div>
      <div class="mt-5 flex items-center justify-between border-t border-gold-400/15 pt-4">
        <span class="text-[11px] text-stone-400">${c.format}</span>
        <button type="button" data-committee-id="${c.id}" class="view-committee-btn text-xs font-semibold text-gold-300 hover:text-gold-200">
          View Details →
        </button>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.view-committee-btn').forEach(btn => {
    btn.addEventListener('click', () => openCommitteeModal(btn.getAttribute('data-committee-id')));
  });
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    activeFilter = btn.getAttribute('data-filter');
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.className = 'filter-btn rounded-lg border border-gold-400/25 bg-velvet-900/60 px-3.5 py-1.5 text-xs font-medium text-stone-300 hover:border-gold-400/60';
    });
    btn.className = 'filter-btn rounded-lg border border-gold-400 bg-gold-400/20 px-3.5 py-1.5 text-xs font-medium text-gold-200';
    renderCommittees();
  });
});

// Committee Modal
let selectedCommitteeId = 'UNSC';
function openCommitteeModal(id) {
  const c = COMMITTEES.find(item => item.id === id);
  if (!c) return;
  selectedCommitteeId = c.id;
  document.getElementById('modalCommitteeTag').textContent = c.tag;
  document.getElementById('modalCommitteeName').textContent = `${c.id} — ${c.name}`;
  document.getElementById('modalCommitteeAgenda').textContent = c.agenda;
  document.getElementById('modalCommitteeFormat').textContent = c.format;
  document.getElementById('modalCommitteeLevel').textContent = c.level;
  const modal = document.getElementById('committeeModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

document.getElementById('closeCommitteeModal').addEventListener('click', () => {
  document.getElementById('committeeModal').classList.add('hidden');
  document.getElementById('committeeModal').classList.remove('flex');
});

document.getElementById('modalRegisterCommitteeBtn').addEventListener('click', () => {
  document.getElementById('committeeModal').classList.add('hidden');
  document.getElementById('committeeModal').classList.remove('flex');
  document.getElementById('regCommittee').value = selectedCommitteeId;
  navigateTo('register');
});

// Render FAQs
function renderFaqs() {
  const list = document.getElementById('faqList');
  list.innerHTML = FAQS.map((item, idx) => `
    <div class="velvet-card rounded-xl">
      <button type="button" data-faq="${idx}" class="faq-toggle flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
        <span class="text-sm font-medium text-stone-100">${item.q}</span>
        <span class="faq-icon text-gold-400">+</span>
      </button>
      <div class="faq-body hidden border-t border-gold-400/15 px-5 py-3.5 text-xs leading-relaxed text-stone-300">
        ${item.a}
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.faq-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      const icon = btn.querySelector('.faq-icon');
      const isOpen = !body.classList.contains('hidden');
      body.classList.toggle('hidden', isOpen);
      icon.textContent = isOpen ? '+' : '−';
    });
  });
}

// Fee Estimator
function updateFeeCalculator() {
  const tier = document.getElementById('calcTier').value;
  const rawCount = parseInt(document.getElementById('calcCount').value, 10);
  const count = isNaN(rawCount) || rawCount < 1 ? 1 : Math.min(rawCount, 30);
  const guest = document.getElementById('calcSocialGuest').checked;
  const rates = { single: 2000, double: 3800, school: 1750 };
  const total = count * rates[tier] + (guest ? 600 : 0);
  document.getElementById('calcTotal').textContent = `₹${total.toLocaleString('en-IN')}`;
}
document.getElementById('calcTier').addEventListener('change', updateFeeCalculator);
document.getElementById('calcCount').addEventListener('input', updateFeeCalculator);
document.getElementById('calcSocialGuest').addEventListener('change', updateFeeCalculator);

// Registration Form
const regSelect = document.getElementById('regCommittee');
regSelect.innerHTML = COMMITTEES.map(c => `<option value="${c.id}">${c.id} — ${c.name}</option>`).join('');

function setRegRole(role) {
  document.getElementById('regRole').value = role;
  const dBtn = document.getElementById('tabDelegate');
  const eBtn = document.getElementById('tabEb');
  if (role === 'Delegate') {
    dBtn.className = 'flex-1 rounded-lg bg-gold-400/20 py-2 text-xs font-semibold text-gold-200';
    eBtn.className = 'flex-1 rounded-lg py-2 text-xs font-semibold text-stone-400';
  } else {
    eBtn.className = 'flex-1 rounded-lg bg-gold-400/20 py-2 text-xs font-semibold text-gold-200';
    dBtn.className = 'flex-1 rounded-lg py-2 text-xs font-semibold text-stone-400';
  }
}

document.getElementById('tabDelegate').addEventListener('click', () => setRegRole('Delegate'));
document.getElementById('tabEb').addEventListener('click', () => setRegRole('EB / Press'));

document.getElementById('registrationForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = `VM-2027-${Math.floor(1100 + Math.random() * 8800)}`;
  const entry = {
    id,
    name: document.getElementById('regName').value.trim(),
    role: document.getElementById('regRole').value,
    committee: document.getElementById('regCommittee').value,
    institution: document.getElementById('regInstitution').value.trim(),
    status: 'Submitted · Pending Allotment'
  };
  applications.unshift(entry);
  saveApplications();
  e.target.reset();
  document.getElementById('statusInput').value = id;
  renderStatusResult(entry);
  navigateTo('status');
  showToast('Application Recorded', `Your tracking ID is ${id}.`);
});

// Status Checker
function renderStatusResult(match) {
  const box = document.getElementById('statusResult');
  box.classList.remove('hidden');
  if (!match) {
    box.innerHTML = `<p class="text-sm text-rose-300">No application found for that ID. Try <code class="text-gold-300">VM-2027-1042</code> or submit a registration first.</p>`;
    return;
  }
  box.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gold-400/20 pb-3">
      <span class="font-display text-sm font-bold tracking-wider text-gold-300">${match.id}</span>
      <span class="rounded-full border border-gold-400/40 bg-velvet-800 px-3 py-0.5 text-[11px] font-medium text-gold-200">${match.status}</span>
    </div>
    <div class="mt-3 grid gap-2 text-xs text-stone-300 sm:grid-cols-3">
      <div><span class="text-stone-500">Applicant:</span> ${match.name}</div>
      <div><span class="text-stone-500">Track:</span> ${match.role}</div>
      <div><span class="text-stone-500">Committee:</span> ${match.committee}</div>
    </div>
  `;
}

document.getElementById('statusForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const query = document.getElementById('statusInput').value.trim().toUpperCase();
  const match = applications.find(a => a.id.toUpperCase() === query);
  renderStatusResult(match);
});

// Socials & Secretariat Modals
document.getElementById('openSocialModalBtn').addEventListener('click', () => {
  document.getElementById('socialModal').classList.remove('hidden');
  document.getElementById('socialModal').classList.add('flex');
});
document.getElementById('closeSocialModal').addEventListener('click', () => {
  document.getElementById('socialModal').classList.add('hidden');
  document.getElementById('socialModal').classList.remove('flex');
});

function openSecretariatModal() {
  const m = document.getElementById('secretariatModal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}
document.getElementById('openSecretariatBtn').addEventListener('click', openSecretariatModal);
document.getElementById('menuSecretariatBtn').addEventListener('click', openSecretariatModal);
document.getElementById('closeSecretariatModal').addEventListener('click', () => {
  document.getElementById('secretariatModal').classList.add('hidden');
  document.getElementById('secretariatModal').classList.remove('flex');
});
document.getElementById('secretariatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('secEmail').value.trim().toLowerCase();
  const pass = document.getElementById('secPass').value;
  if (email === 'secretariat@veilmun.org' && pass === 'veil2027') {
    document.getElementById('secretariatForm').classList.add('hidden');
    document.getElementById('secretariatDashboard').classList.remove('hidden');
    document.getElementById('secCountText').textContent = `${applications.length} Total Applications`;
    document.getElementById('secRecentList').innerHTML = applications.map(a => `
      <div class="flex items-center justify-between rounded-lg border border-gold-400/20 bg-obsidian/70 px-3 py-2">
        <div>
          <p class="font-medium text-gold-200">${a.name} · ${a.committee}</p>
          <p class="text-[11px] text-stone-400">${a.id} · ${a.institution}</p>
        </div>
        <span class="text-[10px] text-gold-300">${a.role}</span>
      </div>
    `).join('');
  } else {
    showToast('Invalid Credentials', 'Use secretariat@veilmun.org and veil2027 for the demo portal.');
  }
});

// Init
renderCommittees();
renderFaqs();
updateFeeCalculator();
syncRouteFromHash();
