const logoSVG = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none">
    <path d="M20 15 H80 V28 H58 V45 L42 58 V28 H20 Z" stroke="#FFF" stroke-width="4.5" fill="#0B1624"/>
    <path d="M20 85 H80 V72 H58 V42 L42 55 V72 H20 Z" stroke="#FFF" stroke-width="4.5" fill="#0B1624"/>
    <path d="M26 21 H48 V48 M74 21 H52 V44 M26 79 H48 V56 M74 79 H52 V52" stroke="#00A8FF" stroke-width="3"/>
    <path d="M55 36 L45 50 L45 64" stroke="#FF6B00" stroke-width="3.5" stroke-linecap="round"/>
    <polygon points="45,68 41,61 49,61" fill="#FF6B00"/><polygon points="55,32 51,39 59,39" fill="#FF6B00"/>
</svg>`;

document.getElementById('auth-logo').innerHTML = logoSVG(64);
document.getElementById('header-logo').innerHTML = logoSVG(36);

document.getElementById('modal-root').innerHTML = `
<div id="profile-modal" class="modal-overlay hidden">
    <div class="modal-card">
        <div class="modal-head">
            <span>Личный кабинет участника ТЕКТОН</span>
            <button onclick="toggleModal('profile-modal', false)" style="background:none;border:none;color:#94a3b8;font-size:20px;cursor:pointer">&times;</button>
        </div>
        <div><label>Имя в контуре</label><input id="profile-name" type="text" value="ГИП-координатор"></div>
        <div><label>Основной раздел</label>
            <select><option>КР / КЖ / КМ (Конструкции)</option><option>АР (Архитектура)</option><option>ОВиК / ВК (Инженерные сети)</option></select>
        </div>
        <div><label>Реквизиты Эскроу-сплит</label><input type="text" value="ИНН 7704519283 • Т-Банк Бизнес" style="color:#38bdf8"></div>
        <div class="modal-foot">
            <button onclick="logout()" style="background:none;border:none;color:#fb7185;font-size:12px;cursor:pointer">← Выйти</button>
            <button onclick="saveProfile()" class="btn-primary" style="width:auto;padding:8px 16px">Сохранить</button>
        </div>
    </div>
</div>

<div id="create-modal" class="modal-overlay hidden">
    <div class="modal-card">
        <div class="modal-head">
            <span>Новый проект и размещение лота</span>
            <button onclick="toggleModal('create-modal', false)" style="background:none;border:none;color:#94a3b8;font-size:20px;cursor:pointer">&times;</button>
        </div>
        <form onsubmit="createNewProject(event)">
            <div><label>Название объекта</label><input id="new-obj-name" type="text" placeholder="Например: ЖК «Horizon» (Казань)" required></div>
            <div><label>Шифр и раздел документации</label><input id="new-doc-name" type="text" placeholder="Например: 410-26-КР1 (Монолитный каркас)" required></div>
            <div><label>Бюджет этапа на Эскроу (₽)</label><input id="new-lot-price" type="number" value="220000" min="10000" step="5000" required></div>
            <div class="modal-foot" style="border:none;padding-top:4px">
                <button type="button" onclick="toggleModal('create-modal', false)" class="btn-secondary" style="width:auto;padding:9px 16px">Отмена</button>
                <button type="submit" class="btn-primary" style="width:auto;padding:9px 18px">Создать и открыть лот</button>
            </div>
        </form>
    </div>
</div>

<div id="preview-modal" class="modal-overlay hidden">
    <div class="modal-card modal-wide">
        <div class="modal-head">
            <span id="prev-header">Карточка документа</span>
            <button onclick="toggleModal('preview-modal', false)" style="background:none;border:none;color:#94a3b8;font-size:20px;cursor:pointer">&times;</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div id="version-tabs" class="ver-tabs"></div>
            <label class="btn-add" style="cursor:pointer;margin:0">
                ⬆ Загрузить новую версию
                <input type="file" accept=".pdf,.dwg,.ifc" onchange="uploadNewVersion(event)" style="display:none">
            </label>
        </div>
        <div class="file-card">
            <div>
                <div id="file-name-label" style="color:#fff;font-weight:600;font-size:13px"></div>
                <div id="file-meta-label" style="color:#94a3b8;font-size:11px;margin-top:4px"></div>
            </div>
            <button onclick="downloadCurrentFile()" class="btn-download">⬇ Скачать файл для просмотра</button>
        </div>
        <div style="font-size:12px;font-weight:600;color:#fff">Замечания к выбранной версии (<span id="remark-ver-title" class="text-sky"></span>):</div>
        <div id="chat-messages" class="chat-box"></div>
        <form onsubmit="sendRemark(event)" class="chat-form">
            <input id="chat-input" type="text" placeholder="Добавить замечание к этой ревизии..." required>
            <button type="submit" class="btn-primary" style="width:auto;padding:8px 14px">Отправить</button>
        </form>
    </div>
</div>`;
const projectsData = {
    gip: [
        { name: 'ЖК «Северный» (Корпус 1–3)', tag: 'Контур А', open: true, docs: [
            { title: '142-26-КР1.2 (Каркас)', status: 'Rev 2', cls: 'text-amber' },
            { title: '142-26-АР2.0 (Фасады)', status: 'Утв.', cls: 'text-emerald' }
        ]},
        { name: 'Логистический хаб «Восток»', tag: 'Контур Б', open: false, docs: [
            { title: '088-26-КМ1.0 (Фермы покрытия)', status: 'На проверке', cls: 'text-sky' },
            { title: '088-26-ГП (Генплан)', status: 'Утв.', cls: 'text-emerald' }
        ]},
        { name: 'БЦ «Высота» (32 этажа)', tag: 'Контур В', open: false, docs: [
            { title: '210-26-КЖ0 (Фундаментная плита)', status: 'Утв.', cls: 'text-emerald' }
        ]},
        { name: 'Школа №14 на 1100 мест', tag: 'Контур Г', open: false, docs: [
            { title: '305-26-ОВиК (Вентиляция)', status: 'Торги', cls: 'text-amber' }
        ]}
    ],
    client: [
        { name: 'ЖК «Северный» (Корпус 1–3)', tag: 'Ваш объект', open: true, docs: [
            { title: '142-26-КР1.2 (Каркас)', status: 'Ожидает приемки', cls: 'text-amber' },
            { title: '142-26-АР2.0 (Фасады)', status: 'Принято', cls: 'text-emerald' }
        ]}
    ],
    worker: [
        { name: 'ЖК «Северный»', tag: 'Лот #89', open: true, docs: [
            { title: '142-26-КР1.2 (Каркас)', status: 'Rev 2 на проверке', cls: 'text-amber' }
        ]},
        { name: 'Логистический хаб «Восток»', tag: 'Лот #74', open: false, docs: [
            { title: '088-26-КМ1.0 (Фермы покрытия)', status: 'Сдано', cls: 'text-emerald' }
        ]}
    ]
};

const lotsData = [
    { id: 89, obj: 'ЖК «Северный»', doc: '142-26-КР1.2 (Каркас)', title: 'Лот #89: Узлы КМ (42 т) — ЖК «Северный»', info: '185 000 ₽ в холде (Сплит Т-Банк)', cls: 'text-emerald', isMain: true, open: false },
    { id: 94, obj: 'Школа №14 на 1100 мест', doc: '305-26-ОВиК (Вентиляция)', title: 'Лот #94: Вентиляция ОВиК — Школа №14', info: '240 000 ₽ • Свободный лот (3 отклика)', cls: 'text-sky', open: true },
    { id: 97, obj: 'БЦ «Высота»', doc: '210-26-АР1 (Фасады)', title: 'Лот #97: Фасадные решения — БЦ «Высота»', info: '310 000 ₽ • В работе у #AR-112', cls: '', open: false }
];

const docVersions = {};
let authMode = 'login', currentRole = 'gip', currentDoc = '', currentObj = '', activeVerIdx = 0, marketFilter = 'all';

function ensureVersions(doc) {
    if (!docVersions[doc]) {
        docVersions[doc] = [
            { ver: 'Rev 1', file: `${doc}_Rev1.pdf`, size: '14.2 МБ', date: '10.12.2026', remarks: [
                { author: 'Исполнитель #KR-408 • 10.12', text: 'Первичная загрузка комплекта чертежей.' },
                { author: 'ГИП-координатор • 11.12', text: 'Замечание: увеличить толщину фасонки в Узле А до 14 мм.' }
            ]},
            { ver: 'Rev 2', file: `${doc}_Rev2.pdf`, size: '15.8 МБ', date: '15.12.2026', remarks: [
                { author: 'Исполнитель #KR-408 • 15.12', text: 'Замечания по Rev 1 устранены, пересчитаны сварные швы.' }
            ]}
        ];
    }
}

function getVisibleLots() {
    if (currentRole === 'gip') return lotsData;
    if (currentRole === 'client') return lotsData.filter(l => l.obj.includes('Северный') || l.isClient);
    return lotsData.filter(l => l.open || l.id === 89 || l.id === 74 || l.workerMine);
}

function renderStats(role) {
    const data = {
        gip: [['Активных объектов', projectsData.gip.length], ['В Эскроу-холде', '735 000 ₽'], ['На согласовании', '2 ревизии'], ['Свободных лотов', '1 лот']],
        client: [['Ваших объектов', projectsData.client.length], ['Зарезервировано', '185 000 ₽'], ['Принято разделов', '1 из 2'], ['Исполнителей в работе', '1 (Blind)']],
        worker: [['Назначенных лотов', projectsData.worker.length], ['Ожидает выплаты', '166 500 ₽'], ['Рейтинг в системе', '4.9 ★'], ['Доступных лотов', '1 лот']]
    }[role];
    document.getElementById('stats-bar').innerHTML = data.map(s => `<div class="stat-card"><span class="stat-label">${s[0]}</span><span class="stat-val">${s[1]}</span></div>`).join('');
}

function toggleFolder(idx) { projectsData[currentRole][idx].open = !projectsData[currentRole][idx].open; renderProjects(currentRole); }

function renderProjects(role) {
    const list = projectsData[role];
    document.getElementById('projects-count').innerText = `${list.length} ${list.length === 1 ? 'объект' : 'объекта'}`;
    document.getElementById('projects-tree').innerHTML = list.map((p, idx) => `
        <div class="project-group">
            <div class="folder" onclick="toggleFolder(${idx})">
                <div>${p.open ? '▼' : '▶'} 📁 ${p.name}</div>
                <span>${p.tag} (${p.docs.length})</span>
            </div>
            ${p.open ? `<div class="doc-list">${p.docs.map(d => `
                <div class="item-box doc-item" onclick="openDocModal('${d.title}', '${p.name}')">
                    <span>📄 ${d.title}</span><span class="${d.cls}">${d.status}</span>
                </div>`).join('')}</div>` : ''}
        </div>
    `).join('');
}
function renderLots() {
    const items = getVisibleLots();
    document.getElementById('lots-list').innerHTML = items.map(l => {
        const realIdx = lotsData.indexOf(l);
        const bid = l.open && currentRole === 'worker' ? `<button onclick="takeLot(${realIdx})" class="btn-bid">⚡ Откликнуться и взять лот в работу</button>` : '';
        return `<div class="item-box">
            <div style="color:#fff;font-weight:600">${l.title}</div>
            <div ${l.isMain ? 'id="escrow-info"' : ''} class="${l.cls}" style="margin-top:4px;${!l.cls ? 'color:#94a3b8' : ''}">${l.info}</div>
            ${bid}
        </div>`;
    }).join('');
}

function renderAllViews() {
    document.getElementById('nav-proj-count').innerText = projectsData[currentRole].length;
    document.getElementById('nav-lots-count').innerText = getVisibleLots().length;

    const list = projectsData[currentRole];
    const addBtn = document.querySelector('#tab-projects .btn-add');
    if (addBtn) addBtn.classList.toggle('hidden', currentRole === 'worker');
    const budgets = { gip: ['1 450 000 ₽', '980 000 ₽', '2 100 000 ₽', '640 000 ₽'], client: ['1 450 000 ₽'], worker: ['166 500 ₽ (Гонорар)', '216 000 ₽ (Выплачено)'] };
    document.getElementById('full-projects-table').innerHTML = list.map((p, idx) => {
        const pct = idx === 0 ? 75 : idx === 1 ? 90 : 40;
        const docsHtml = p.docs.map(d => `<div style="margin:3px 0"><span class="link-btn" onclick="openDocModal('${d.title}', '${p.name}')">📄 ${d.title}</span> — <span class="${d.cls}">${d.status}</span></div>`).join('');
        const money = (budgets[currentRole] && budgets[currentRole][idx]) || '220 000 ₽';
        return `<tr><td><strong style="color:#fff">📁 ${p.name}</strong><div style="font-size:11px;color:#64748b">${p.tag} • ${money}</div></td><td>${docsHtml}</td><td><div style="font-size:12px;color:#fff">${pct}%</div><div class="progress-wrap"><div class="progress-fill" style="width:${pct}%"></div></div></td><td><button class="btn-secondary" style="width:auto;padding:6px 12px" onclick="openDocModal('${p.docs[0].title}', '${p.name}')">Открыть файлы →</button></td></tr>`;
    }).join('');

    let mItems = getVisibleLots();
    if (marketFilter === 'open') mItems = mItems.filter(l => l.open);
    document.getElementById('full-market-grid').innerHTML = mItems.map(l => {
        const realIdx = lotsData.indexOf(l);
        const bidBtn = l.open && currentRole === 'worker' ? `<button onclick="takeLot(${realIdx})" class="btn-bid">⚡ Откликнуться и взять лот в работу</button>` : '';
        return `<div class="item-box" style="padding:16px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between"><span class="pill-status ${l.open ? 'text-sky' : 'text-emerald'}">${l.open ? 'Свободный лот' : 'В работе'}</span><span style="font-size:11px;color:#64748b">ID #${l.id}</span></div><div style="color:#fff;font-weight:700;font-size:14px">${l.title}</div><div style="color:#94a3b8;font-size:12px">Раздел: ${l.doc}</div><div class="${l.cls}" style="font-size:13px">${l.info}</div>${bidBtn}</div>`;
    }).join('');

    const cardsByRole = {
        gip: [['Всего в Эскроу-холде', '735 000 ₽'], ['Выплачено по актам КС-2', '1 240 000 ₽'], ['Доход платформы (10%)', '197 500 ₽'], ['Шлюз Т-Банк Бизнес', 'Активен • 24/7']],
        client: [['Зарезервировано вами', '185 000 ₽'], ['Оплачено по актам КС-2', '420 000 ₽'], ['Активных договоров', '1 объект'], ['Защита сделки', 'Эскроу-гарантия']],
        worker: [['Ожидает выплаты вам', '166 500 ₽'], ['Выплачено на счет ИП', '628 000 ₽'], ['Комиссия сервиса', '10% (учтена)'], ['Реквизиты выплат', 'Т-Банк • Активны']]
    };
    document.getElementById('escrow-summary').innerHTML = cardsByRole[currentRole].map(s => `<div class="stat-card"><span class="stat-label">${s[0]}</span><span class="stat-val">${s[1]}</span></div>`).join('');

    const rowsByRole = {
        gip: [['Лот #89 • ЖК «Северный» (КР1.2)', 'Заказчик А → Иван Петров (#KR-408)', '185 000 ₽', '18 500 ₽', '<span class="pill-status text-amber">В холде (Проверка Rev 2)</span>'], ['Лот #74 • Логистический хаб (КМ1.0)', 'Заказчик Б → Иван Петров (#KR-408)', '240 000 ₽', '24 000 ₽', '<span class="pill-status text-emerald">Выплачено по КС-2</span>'], ['Лот #97 • БЦ «Высота» (АР1)', 'Заказчик В → Студия #AR-112', '310 000 ₽', '31 000 ₽', '<span class="pill-status text-sky">Зарезервировано</span>']],
        client: [['Лот #89 • ЖК «Северный» (КР1.2)', 'Исполнитель Blind #KR-408', '185 000 ₽', 'Включена', '<span class="pill-status text-amber">В холде (Ожидает приемки)</span>'], ['Лот #61 • ЖК «Северный» (АР2.0)', 'Исполнитель Blind #AR-204', '420 000 ₽', 'Включена', '<span class="pill-status text-emerald">Акт КС-2 подписан</span>']],
        worker: [['Лот #89 • ЖК «Северный» (КР1.2)', 'Вы (#KR-408)', '166 500 ₽ (чистыми)', '18 500 ₽ (10%)', '<span class="pill-status text-amber">Ожидает утверждения ГИП</span>'], ['Лот #74 • Логистический хаб (КМ1.0)', 'Вы (#KR-408)', '216 000 ₽ (чистыми)', '24 000 ₽ (10%)', '<span class="pill-status text-emerald">Переведено на р/с</span>']]
    };
    document.getElementById('escrow-table').innerHTML = rowsByRole[currentRole].map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td>${r[2]}</td><td style="color:#94a3b8">${r[3]}</td><td>${r[4]}</td></tr>`).join('');
}
function switchTab(tabName, navBtn) {
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    if (navBtn) navBtn.classList.add('active');
    document.querySelectorAll('.tab-section').forEach(s => s.classList.add('hidden'));
    document.getElementById(`tab-${tabName}`).classList.remove('hidden');
    renderAllViews();
}

function filterMarket(mode) { marketFilter = mode; renderAllViews(); }

function openDocModal(doc, obj) {
    currentDoc = doc; currentObj = obj; ensureVersions(doc); activeVerIdx = docVersions[doc].length - 1;
    document.getElementById('prev-header').innerText = `${obj} • ${doc}`;
    document.getElementById('active-doc-title').innerText = doc;
    document.getElementById('active-doc-obj').innerText = obj;
    renderVersionView(); toggleModal('preview-modal', true);
}

function selectVersion(idx) { activeVerIdx = idx; renderVersionView(); }

function renderVersionView() {
    const versions = docVersions[currentDoc], v = versions[activeVerIdx];
    document.getElementById('version-tabs').innerHTML = versions.map((item, i) => `<button class="ver-btn ${i === activeVerIdx ? 'active' : ''}" onclick="selectVersion(${i})">${item.ver}</button>`).join('');
    document.getElementById('file-name-label').innerText = `📄 ${v.file}`;
    document.getElementById('file-meta-label').innerText = `Версия: ${v.ver} • Размер: ${v.size} • Загружено: ${v.date}`;
    document.getElementById('remark-ver-title').innerText = v.ver;
    const box = document.getElementById('chat-messages');
    box.innerHTML = v.remarks.length ? v.remarks.map(m => `<div class="chat-msg"><span>${m.author}</span>${m.text}</div>`).join('') : '<div style="font-size:12px;color:#64748b">Замечаний к этой версии пока нет.</div>';
    box.scrollTop = box.scrollHeight;
}

function uploadNewVersion(e) {
    const file = e.target.files[0]; if (!file) return;
    const versions = docVersions[currentDoc], mb = (file.size / 1048576).toFixed(1);
    versions.push({ ver: `Rev ${versions.length + 1}`, file: file.name, size: `${mb > 0 ? mb : '4.5'} МБ`, date: '16.12.2026', remarks: [{ author: 'Система • Только что', text: `Загружена новая ревизия (${file.name}).` }] });
    activeVerIdx = versions.length - 1; renderVersionView(); e.target.value = '';
}

function downloadCurrentFile() {
    const v = docVersions[currentDoc][activeVerIdx], blob = new Blob([`ТЕКТОН\nОбъект: ${currentObj}\nДокумент: ${currentDoc}\nВерсия: ${v.ver}`], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = v.file.replace(/\.[^.]+$/, '') + '.txt'; a.click();
}

function sendRemark(e) {
    e.preventDefault(); const inp = document.getElementById('chat-input'), r = currentRole === 'gip' ? 'ГИП-координатор' : currentRole === 'client' ? 'Заказчик А' : 'Исполнитель #KR-408';
    docVersions[currentDoc][activeVerIdx].remarks.push({ author: `${r} • Только что`, text: inp.value.trim() }); inp.value = ''; renderVersionView();
}

function takeLot(idx) {
    const lot = lotsData[idx]; lot.open = false; lot.workerMine = true; lot.info = lot.info.split('•')[0] + '• Взято вами в работу (#KR-408)'; lot.cls = 'text-emerald';
    projectsData.worker.unshift({ name: lot.obj, tag: `Лот #${lot.id}`, open: true, docs: [{ title: lot.doc, status: 'В работе', cls: 'text-sky' }] });
    renderLots(); renderProjects('worker'); renderStats('worker'); renderAllViews();
}

function createNewProject(e) {
    e.preventDefault(); const obj = document.getElementById('new-obj-name').value.trim(), doc = document.getElementById('new-doc-name').value.trim(), price = Number(document.getElementById('new-lot-price').value).toLocaleString('ru-RU'), lotNum = Math.floor(100 + Math.random() * 899);
    projectsData.gip.unshift({ name: obj, tag: 'Новый', open: true, docs: [{ title: doc, status: 'Торги', cls: 'text-amber' }] });
    projectsData.client.unshift({ name: obj, tag: 'Новый', open: true, docs: [{ title: doc, status: 'Поиск исполнителя', cls: 'text-amber' }] });
    lotsData.unshift({ id: lotNum, obj, doc, title: `Лот #${lotNum}: ${doc} — ${obj}`, info: `${price} ₽ • Свободный лот`, cls: 'text-sky', open: true, isClient: true });
    renderProjects(currentRole); renderLots(); renderStats(currentRole); renderAllViews(); e.target.reset(); toggleModal('create-modal', false);
}

function toggleModal(id, show) { document.getElementById(id).classList.toggle('hidden', !show); }
function setAuthMode(mode) { authMode = mode; document.getElementById('register-fields').classList.toggle('hidden', mode !== 'register'); document.getElementById('tab-register').classList.toggle('active', mode === 'register'); document.getElementById('tab-login').classList.toggle('active', mode === 'login'); }
function handleAuth(e) { e.preventDefault(); const n = document.getElementById('user-name').value.trim(), r = document.getElementById('user-role').value; enterApp(authMode === 'register' && n ? n : r); }
function enterApp(u) { document.getElementById('auth-screen').classList.add('hidden'); document.getElementById('header-username').innerText = u; document.getElementById('profile-name').value = u; document.getElementById('header-avatar').innerText = u.slice(0, 2).toUpperCase(); }
function saveProfile() { const v = document.getElementById('profile-name').value.trim(); if (v) enterApp(v); toggleModal('profile-modal', false); }
function logout() { toggleModal('profile-modal', false); document.getElementById('auth-screen').classList.remove('hidden'); }

function switchRole(role, activeBtn) {
    currentRole = role; document.querySelectorAll('.role-btn').forEach(b => b.classList.toggle('active', b === activeBtn));
    renderStats(role); renderProjects(role); renderLots(); renderAllViews();
    const badge = document.getElementById('isolation-badge'), exec = document.getElementById('executor-label'), btn = document.getElementById('action-btn'), esc = document.getElementById('escrow-info');
    document.getElementById('new-project-btn').classList.toggle('hidden', role === 'worker');
    if (role === 'gip') { badge.innerText = `🛡 Доступ: Все проекты (${projectsData.gip.length})`; exec.innerText = 'Иван Петров (#KR-408)'; btn.innerText = '✓ Утвердить и разблокировать Эскроу'; btn.style.background = '#059669'; if (esc) esc.innerText = '185 000 ₽ в холде (Сплит Т-Банк)'; }
    if (role === 'client') { badge.innerText = '🔒 Изоляция: Другие заказчики скрыты'; exec.innerText = 'Blind-профиль #KR-408 (ФИО скрыто)'; btn.innerText = '✓ Принять этап по акту КС-2'; btn.style.background = '#0284c7'; if (esc) esc.innerText = '185 000 ₽ зарезервировано на Эскроу'; }
    if (role === 'worker') { badge.innerText = '🔒 Доступ только к назначенным лотам'; exec.innerText = 'Вы (#KR-408 • Рейтинг 4.9 ★)'; btn.innerText = '⬆ Загрузить новую ревизию (Rev 3)'; btn.style.background = '#ea580c'; if (esc) esc.innerText = 'Ожидает выплаты: 166 500 ₽ (после комиссии)'; }
}

function handleWorkflowAction() {
    if (currentRole === 'gip') alert('ГИП утвердил Rev 2. Команда на сплит-выплату отправлена в Т-Банк!');
    if (currentRole === 'client') alert('Заказчик А подписал приемку раздела КР1.2.');
    if (currentRole === 'worker') openDocModal('142-26-КР1.2 (Каркас)', 'ЖК «Северный»');
}

renderStats('gip'); renderProjects('gip'); renderLots(); renderAllViews();
let wfApproved = false;

function renderWorkflowChain() {
    const isClient = currentRole === 'client';
    const steps = [
        { role: '1. Исполнитель', person: isClient ? 'Blind-профиль #KR-408' : 'Иван Петров (#KR-408)', status: 'Сдано (Rev 2)', state: 'done', icon: '✓' },
        { role: '2. Ведущий инженер', person: 'Смирнов А.В. (КР)', status: 'Согласовано', state: 'done', icon: '✓' },
        { role: '3. Нормоконтроль', person: 'Козлова Е.Н. (Оформление)', status: 'Пройден', state: 'done', icon: '✓' },
        { role: '4. ГИП-координатор', person: 'Главный инженер проекта', status: wfApproved ? 'Утверждено • Эскроу открыт' : 'На утверждении', state: wfApproved ? 'done' : 'active', icon: wfApproved ? '✓' : '4' }
    ];

    const badge = document.getElementById('wf-stage-badge');
    if (badge) badge.innerText = wfApproved ? 'Утверждено ✓' : 'Этап 4 из 4';

    const box = document.getElementById('workflow-steps');
    if (!box) return;
    box.innerHTML = steps.map(s => `
        <div class="wf-step ${s.state}">
            <div class="wf-dot">${s.icon}</div>
            <div class="wf-info">
                <div>
                    <div class="wf-role">${s.role}</div>
                    <div class="wf-sub">${s.person}</div>
                </div>
                <span class="${s.state === 'done' ? 'text-emerald' : 'text-sky'}" style="font-size:11px">${s.status}</span>
            </div>
        </div>
    `).join('');
}

const baseHandleWorkflow = handleWorkflowAction;
handleWorkflowAction = function() {
    if (currentRole === 'gip') {
        wfApproved = true;
        renderWorkflowChain();
    }
    baseHandleWorkflow();
};

const baseSwitchRoleWf = switchRole;
switchRole = function(role, activeBtn) {
    baseSwitchRoleWf(role, activeBtn);
    renderWorkflowChain();
};

renderWorkflowChain();
