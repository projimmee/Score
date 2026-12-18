// ============================================================
// Authentication with Firebase Auth
// Fallback to localStorage if Firebase is not configured
// ============================================================

function isFirebaseReady() {
    try {
        return typeof firebase !== 'undefined' &&
               firebase.apps.length > 0 &&
               typeof firebaseConfig !== 'undefined' &&
               firebaseConfig.apiKey !== 'YOUR_API_KEY';
    } catch (e) {
        return false;
    }
}

// Local fallback accounts
const LOCAL_ACCOUNTS = {
    'admin': { password: 'admin123', role: 'ผู้ดูแลระบบ' },
    'staff': { password: 'staff123', role: 'เจ้าหน้าที่' }
};

function checkAuth() {
    if (isFirebaseReady()) {
        auth.onAuthStateChanged(user => {
            updateUI(user ? {
                username: user.email,
                role: 'เจ้าหน้าที่',
                uid: user.uid
            } : null);
        });
    } else {
        const userData = localStorage.getItem('loggedInUser');
        updateUI(userData ? JSON.parse(userData) : null);
    }
}

function updateUI(user) {
    const loginLink = document.getElementById('loginLink');
    const mobileLoginLink = document.getElementById('mobileLoginLink');
    const userInfo = document.getElementById('userInfo');
    const usernameDisplay = document.getElementById('usernameDisplay');
    const adminLink = document.getElementById('adminLink');
    const mobileAdminLink = document.getElementById('mobileAdminLink');

    if (user) {
        if (loginLink) loginLink.classList.add('hidden');
        if (mobileLoginLink) mobileLoginLink.classList.add('hidden');
        if (userInfo) {
            userInfo.classList.remove('hidden');
            userInfo.classList.add('flex');
        }
        if (usernameDisplay) {
            const name = user.username || user.email || 'User';
            usernameDisplay.textContent = name + (user.role ? ' (' + user.role + ')' : '');
        }
        if (adminLink) adminLink.classList.remove('hidden');
        if (mobileAdminLink) mobileAdminLink.classList.remove('hidden');
    } else {
        if (loginLink) loginLink.classList.remove('hidden');
        if (mobileLoginLink) mobileLoginLink.classList.remove('hidden');
        if (userInfo) {
            userInfo.classList.add('hidden');
            userInfo.classList.remove('flex');
        }
        if (adminLink) adminLink.classList.add('hidden');
        if (mobileAdminLink) mobileAdminLink.classList.add('hidden');
    }
}

async function login(email, password) {
    if (isFirebaseReady()) {
        try {
            // Support both email and simple username (append domain)
            let loginEmail = email;
            if (!email.includes('@')) {
                loginEmail = email + '@chatitrakan.local';
            }
            const cred = await auth.signInWithEmailAndPassword(loginEmail, password);
            return { success: true, user: cred.user };
        } catch (err) {
            // Try local fallback if Firebase fails
            if (LOCAL_ACCOUNTS[email] && LOCAL_ACCOUNTS[email].password === password) {
                localStorage.setItem('loggedInUser', JSON.stringify({
                    username: email,
                    role: LOCAL_ACCOUNTS[email].role
                }));
                return { success: true, user: { email: email } };
            }
            return { success: false, error: err.message };
        }
    }

    // Local mode
    if (LOCAL_ACCOUNTS[email] && LOCAL_ACCOUNTS[email].password === password) {
        localStorage.setItem('loggedInUser', JSON.stringify({
            username: email,
            role: LOCAL_ACCOUNTS[email].role
        }));
        return { success: true, user: { email: email } };
    }
    return { success: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
}

async function logout() {
    if (isFirebaseReady()) {
        try {
            await auth.signOut();
        } catch (e) { /* ignore */ }
    }
    localStorage.removeItem('loggedInUser');
    window.location.href = 'index.html';
}

function isLoggedIn() {
    if (isFirebaseReady()) {
        return !!auth.currentUser;
    }
    return !!localStorage.getItem('loggedInUser');
}

function getCurrentUser() {
    if (isFirebaseReady() && auth.currentUser) {
        return {
            username: auth.currentUser.email,
            uid: auth.currentUser.uid,
            role: 'เจ้าหน้าที่'
        };
    }
    const data = localStorage.getItem('loggedInUser');
    return data ? JSON.parse(data) : null;
}
