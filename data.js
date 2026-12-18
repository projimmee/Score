// ============================================================
// Data management - Firebase Firestore + localStorage fallback
// ============================================================

const DEFAULT_SITE_SETTINGS = {
    siteName: 'กีฬาวันค่ายเจ้าพระยาจักรี',
    siteSubtitle: 'กองกำกับการตำรวจตระเวนชายแดนที่ 31',
    siteTagline: 'รายงานผลการแข่งขันกีฬาอย่างเป็นทางการ',
    contactEmail: 'info@bpp31.police.go.th',
    contactPhone: '055-XXX-XXXX',
    footerText: 'กองกำกับการตำรวจตระเวนชายแดนที่ 31',
    logoUrl: 'logo.jpg',
    bannerUrl: 'banner.jpg'
};

const DEFAULT_SPORTS = [
    { key: 'football', name: 'ฟุตบอล', icon: 'fa-futbol' },
    { key: 'petanque', name: 'เปตอง', icon: 'fa-bowling-ball' },
    { key: 'rowing', name: 'พายเรือ', icon: 'fa-ship' },
    { key: 'triathlon', name: 'ไตรกีฬา', icon: 'fa-person-swimming' }
];

// ใช้ cache ชั่วคราว — โหลดจริงด้วย getSports()
let SPORT_LIST = [...DEFAULT_SPORTS];

const DEFAULT_RESULTS = [];
const DEFAULT_SCHEDULE = [];

function isFirebaseReady() {
    try {
        return typeof firebase !== 'undefined' &&
               firebase.apps.length > 0 &&
               typeof firebaseConfig !== 'undefined' &&
               firebaseConfig.apiKey &&
               firebaseConfig.apiKey !== 'YOUR_API_KEY';
    } catch (e) { return false; }
}

// ---------- Settings ----------
async function getSettings() {
    if (isFirebaseReady()) {
        try {
            const doc = await db.collection('settings').doc('site').get();
            if (doc.exists) return { ...DEFAULT_SITE_SETTINGS, ...doc.data() };
            await db.collection('settings').doc('site').set(DEFAULT_SITE_SETTINGS);
            return { ...DEFAULT_SITE_SETTINGS };
        } catch (err) {
            console.warn('Firestore getSettings:', err.message);
            return getSettingsLocal();
        }
    }
    return getSettingsLocal();
}

function getSettingsLocal() {
    const data = localStorage.getItem('siteSettings');
    if (!data) {
        localStorage.setItem('siteSettings', JSON.stringify(DEFAULT_SITE_SETTINGS));
        return { ...DEFAULT_SITE_SETTINGS };
    }
    return { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(data) };
}

async function saveSettings(settings) {
    const merged = { ...DEFAULT_SITE_SETTINGS, ...settings };
    if (isFirebaseReady()) {
        try {
            await db.collection('settings').doc('site').set(merged, { merge: true });
            return merged;
        } catch (err) {
            console.warn('Firestore saveSettings:', err.message);
        }
    }
    localStorage.setItem('siteSettings', JSON.stringify(merged));
    window.dispatchEvent(new Event('storage'));
    return merged;
}

// ---------- Results ----------
async function getResults() {
    if (isFirebaseReady()) {
        try {
            // ไม่ใช้ orderBy เพื่อไม่ต้องสร้าง index และรองรับเอกสารที่ยังไม่มี createdAt
            const snap = await db.collection('results').get();
            const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            // เรียงฝั่ง client
            list.sort((a, b) => {
                const ta = a.createdAt?.toMillis?.() || a.createdAt || 0;
                const tb = b.createdAt?.toMillis?.() || b.createdAt || 0;
                return tb - ta;
            });
            return list;
        } catch (err) {
            console.warn('Firestore getResults:', err.message);
            return getResultsLocal();
        }
    }
    return getResultsLocal();
}

function getResultsLocal() {
    let data = localStorage.getItem('sportsResults');
    if (!data) {
        data = JSON.stringify([]);
        localStorage.setItem('sportsResults', data);
    }
    return JSON.parse(data);
}

async function addResult(result) {
    if (isFirebaseReady()) {
        try {
            const ref = await db.collection('results').add({
                ...result,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return { id: ref.id, ...result };
        } catch (err) {
            console.warn('Firestore addResult:', err.message);
            return addResultLocal(result);
        }
    }
    return addResultLocal(result);
}

function addResultLocal(result) {
    const list = getResultsLocal();
    result.id = Date.now();
    list.unshift(result);
    localStorage.setItem('sportsResults', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return result;
}

async function updateResult(id, updated) {
    if (isFirebaseReady()) {
        try {
            await db.collection('results').doc(String(id)).update({
                ...updated,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return true;
        } catch (err) {
            console.warn('Firestore updateResult:', err.message);
            return updateResultLocal(id, updated);
        }
    }
    return updateResultLocal(id, updated);
}

function updateResultLocal(id, updated) {
    const list = getResultsLocal();
    const i = list.findIndex(r => r.id == id);
    if (i !== -1) {
        list[i] = { ...list[i], ...updated };
        localStorage.setItem('sportsResults', JSON.stringify(list));
        window.dispatchEvent(new Event('storage'));
        return true;
    }
    return false;
}

async function deleteResult(id) {
    if (isFirebaseReady()) {
        try {
            await db.collection('results').doc(String(id)).delete();
            return true;
        } catch (err) {
            console.warn('Firestore deleteResult:', err.message);
            return deleteResultLocal(id);
        }
    }
    return deleteResultLocal(id);
}

function deleteResultLocal(id) {
    const list = getResultsLocal().filter(r => r.id != id);
    localStorage.setItem('sportsResults', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return true;
}

// ---------- Schedule ----------
async function getSchedule() {
    if (isFirebaseReady()) {
        try {
            const snap = await db.collection('schedule').get();
            const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            list.sort((a, b) => {
                const da = (a.date || '') + (a.time || '');
                const db_ = (b.date || '') + (b.time || '');
                return da.localeCompare(db_, 'th');
            });
            return list;
        } catch (err) {
            console.warn('Firestore getSchedule:', err.message);
            return getScheduleLocal();
        }
    }
    return getScheduleLocal();
}

function getScheduleLocal() {
    let data = localStorage.getItem('sportsSchedule');
    if (!data) {
        data = JSON.stringify([]);
        localStorage.setItem('sportsSchedule', data);
    }
    return JSON.parse(data);
}

async function addScheduleItem(item) {
    if (isFirebaseReady()) {
        try {
            const ref = await db.collection('schedule').add({
                ...item,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return { id: ref.id, ...item };
        } catch (err) {
            console.warn('Firestore addScheduleItem:', err.message);
            return addScheduleLocal(item);
        }
    }
    return addScheduleLocal(item);
}

function addScheduleLocal(item) {
    const list = getScheduleLocal();
    item.id = Date.now();
    list.push(item);
    localStorage.setItem('sportsSchedule', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return item;
}

async function updateScheduleItem(id, updated) {
    if (isFirebaseReady()) {
        try {
            await db.collection('schedule').doc(String(id)).update(updated);
            return true;
        } catch (err) {
            console.warn('Firestore updateScheduleItem:', err.message);
            return updateScheduleLocal(id, updated);
        }
    }
    return updateScheduleLocal(id, updated);
}

function updateScheduleLocal(id, updated) {
    const list = getScheduleLocal();
    const i = list.findIndex(r => r.id == id);
    if (i !== -1) {
        list[i] = { ...list[i], ...updated };
        localStorage.setItem('sportsSchedule', JSON.stringify(list));
        window.dispatchEvent(new Event('storage'));
        return true;
    }
    return false;
}

async function deleteScheduleItem(id) {
    if (isFirebaseReady()) {
        try {
            await db.collection('schedule').doc(String(id)).delete();
            return true;
        } catch (err) {
            console.warn('Firestore deleteScheduleItem:', err.message);
            return deleteScheduleLocal(id);
        }
    }
    return deleteScheduleLocal(id);
}

function deleteScheduleLocal(id) {
    const list = getScheduleLocal().filter(r => r.id != id);
    localStorage.setItem('sportsSchedule', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return true;
}



// ---------- Sports ----------
async function getSports() {
    if (isFirebaseReady()) {
        try {
            const doc = await db.collection('settings').doc('sports').get();
            if (doc.exists && Array.isArray(doc.data().list) && doc.data().list.length) {
                SPORT_LIST = doc.data().list;
                return SPORT_LIST;
            }
            // ยังไม่มี — บันทึก default
            await db.collection('settings').doc('sports').set({ list: DEFAULT_SPORTS });
            SPORT_LIST = [...DEFAULT_SPORTS];
            return SPORT_LIST;
        } catch (err) {
            console.warn('Firestore getSports:', err.message);
            return getSportsLocal();
        }
    }
    return getSportsLocal();
}

function getSportsLocal() {
    const data = localStorage.getItem('sportsTypes');
    if (!data) {
        localStorage.setItem('sportsTypes', JSON.stringify(DEFAULT_SPORTS));
        SPORT_LIST = [...DEFAULT_SPORTS];
        return SPORT_LIST;
    }
    SPORT_LIST = JSON.parse(data);
    return SPORT_LIST;
}

async function saveSports(list) {
    SPORT_LIST = list;
    if (isFirebaseReady()) {
        try {
            await db.collection('settings').doc('sports').set({ list });
            return list;
        } catch (err) {
            console.warn('Firestore saveSports:', err.message);
        }
    }
    localStorage.setItem('sportsTypes', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return list;
}

async function addSport(sport) {
    // sport: { key, name, icon }
    const list = await getSports();
    if (list.find(s => s.key === sport.key || s.name === sport.name)) {
        throw new Error('ประเภทกีฬานี้มีอยู่แล้ว');
    }
    list.push(sport);
    return saveSports(list);
}

async function deleteSport(key) {
    let list = await getSports();
    list = list.filter(s => s.key !== key);
    return saveSports(list);
}

function sportName(key) {
    const s = SPORT_LIST.find(x => x.key === key);
    return s ? s.name : key;
}

// ---------- Teams ----------
async function getTeams() {
    if (isFirebaseReady()) {
        try {
            const snap = await db.collection('teams').get();
            const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'th'));
            return list;
        } catch (err) {
            console.warn('Firestore getTeams:', err.message);
            return getTeamsLocal();
        }
    }
    return getTeamsLocal();
}

function getTeamsLocal() {
    let data = localStorage.getItem('sportsTeams');
    if (!data) {
        data = JSON.stringify([]);
        localStorage.setItem('sportsTeams', data);
    }
    return JSON.parse(data);
}

async function addTeam(team) {
    // team: { name, logo (base64) }
    if (isFirebaseReady()) {
        try {
            const ref = await db.collection('teams').add({
                ...team,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return { id: ref.id, ...team };
        } catch (err) {
            console.warn('Firestore addTeam:', err.message);
            return addTeamLocal(team);
        }
    }
    return addTeamLocal(team);
}

function addTeamLocal(team) {
    const list = getTeamsLocal();
    team.id = Date.now();
    list.push(team);
    localStorage.setItem('sportsTeams', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return team;
}

async function updateTeam(id, updated) {
    if (isFirebaseReady()) {
        try {
            await db.collection('teams').doc(String(id)).update(updated);
            return true;
        } catch (err) {
            console.warn('Firestore updateTeam:', err.message);
            return updateTeamLocal(id, updated);
        }
    }
    return updateTeamLocal(id, updated);
}

function updateTeamLocal(id, updated) {
    const list = getTeamsLocal();
    const i = list.findIndex(t => t.id == id);
    if (i !== -1) {
        list[i] = { ...list[i], ...updated };
        localStorage.setItem('sportsTeams', JSON.stringify(list));
        window.dispatchEvent(new Event('storage'));
        return true;
    }
    return false;
}

async function deleteTeam(id) {
    if (isFirebaseReady()) {
        try {
            await db.collection('teams').doc(String(id)).delete();
            return true;
        } catch (err) {
            console.warn('Firestore deleteTeam:', err.message);
            return deleteTeamLocal(id);
        }
    }
    return deleteTeamLocal(id);
}

function deleteTeamLocal(id) {
    const list = getTeamsLocal().filter(t => t.id != id);
    localStorage.setItem('sportsTeams', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return true;
}

function getTeamByName(teams, name) {
    if (!name) return null;
    return teams.find(t => t.name === name) || null;
}

function formatScore(result) {
    if (typeof result.scoreA === 'string' && (result.scoreA.includes(',') || result.scoreA.includes(':'))) {
        if (!result.scoreB) return result.scoreA;
    }
    return result.scoreA + ' - ' + (result.scoreB || '');
}

async function applySiteSettings() {
    const s = await getSettings();
    document.querySelectorAll('[data-site-name]').forEach(el => el.textContent = s.siteName);
    document.querySelectorAll('[data-site-subtitle]').forEach(el => el.textContent = s.siteSubtitle);
    document.querySelectorAll('[data-site-tagline]').forEach(el => el.textContent = s.siteTagline);
    document.querySelectorAll('[data-contact-email]').forEach(el => el.textContent = s.contactEmail);
    document.querySelectorAll('[data-contact-phone]').forEach(el => el.textContent = s.contactPhone);
    document.querySelectorAll('[data-footer-text]').forEach(el => el.textContent = s.footerText);
    document.querySelectorAll('[data-logo]').forEach(el => { if (s.logoUrl) el.src = s.logoUrl; });
    return s;
}

// แสดงสถานะออนไลน์/ออฟไลน์
function getConnectionStatus() {
    return isFirebaseReady() ? 'online' : 'offline';
}
