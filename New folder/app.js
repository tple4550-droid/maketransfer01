// ============================================================
// My Points App - Frontend (Final Full Version with New Receipt)
// ============================================================

const API_URL = 'https://script.google.com/macros/s/AKfycbyDVEQheHYDjDFxojY1kFyRDGSxz4Sw-e-DfypKx8mjaC2vfs6J2kWqzPLFTbEgHv4V1Q/exec';

let currentUser = null;
let pendingTransfer = null;
let currentHistory = [];
let currentLang = localStorage.getItem('mp_lang') || 'my';
let currentFilter = 'all';
let currentSearch = '';
let currentSlide = 0;
let qrCodeInstance = null;
let refreshInterval = null;
let currentFavAddress = null;
let transferNote = ""; // Note သိမ်းရန်

const translations = {
    my: {
        register_sub: "အကောင့်အသစ် ဖွင့်ပါ", name: "နာမည်", phone: "ဖုန်းနံပါတ်", password: "Password (6+)",
        pin: "Transaction PIN (6 လုံး)", auto_address: "📌 သင့် Transfer Address ကို စနစ်က အလိုအလျောက် ထုတ်ပေးပါမယ်။",
        btn_register: "အကောင့်ဖွင့်မယ်", have_acc: "အကောင့်ရှိပြီးသားလား?", login: "ဝင်ရောက်ပါ",
        login_sub: "အကောင့်ထဲ ဝင်ရောက်ပါ", btn_login: "ဝင်ရောက်မယ်", no_acc: "အကောင့်မရှိသေးဘူးလား?",
        register: "အကောင့်ဖွင့်ပါ", hello: "မင်္ဂလာပါ", logout: "ထွက်", balance: "လက်ကျန် Points",
        btn_transfer: "Points လွှဲပြောင်းမယ်", history: "မှတ်တမ်း", no_history: "မှတ်တမ်း မရှိသေးပါ",
        profile: "ကိုယ်ရေးအချက်အလက်", address: "Transfer Address", settings: "ဆက်တင်",
        language: "ဘာသာစကား", change_pw: "Password ပြောင်းမယ်", recipient_addr: "လက်ခံမည့်သူ၏ Transfer Address",
        paste: "Paste", recipient: "လက်ခံမည့်သူ", amount: "ပမာဏ", confirm: "အတည်ပြုပါ",
        confirm_btn: "အတည်ပြုမယ်", cancel: "မလုပ်တော့ပါ", success: "လွှဲပြောင်းမှု အောင်မြင်ပါတယ်",
        txn_id: "လုပ်ငန်းစဉ် ကုဒ်", time: "အချိန်", share: "📤 မျှဝေမယ်", close: "ပိတ်မယ်",
        history_details: "မှတ်တမ်း အသေးစိတ်", type: "အမျိုးအစား", old_pw: "Password အဟောင်း",
        new_pw: "Password အသစ် (6+)", home: "Home", copied: "📋 Copy ကူးပြီးပါပြီ",
        all: "အားလုံး", today: "ဒီနေ့", week: "ဒီတစ်ပတ်", month: "ဒီလ",
        enter_pin: "PIN 6 လုံး ထည့်ပါ", change_pin: "PIN ပြောင်းမယ်", new_pin: "PIN အသစ် (6 လုံး)",
        notifications: "အသိပေးချက်များ", no_notifs: "အသိပေးချက် မရှိပါ", remember_me: "မှတ်ထားမယ်",
        my_qr: "ကျွန်ုပ်၏ QR Code", scan_qr: "Scan to transfer.", download_qr: "📥 QR ကို သိမ်းမယ်",
        export: "Export", export_desc: "မှတ်တမ်းများကို ဖိုင်အဖြစ် ထုတ်ယူပါ။", about: "About & Help",
        cashback_toast: "🎁 Cashback ရရှိပါပြီ", balance_updated: "💰 လက်ကျန်ငွေ အသစ်ဖြစ်သွားပါပြီ",
        recent: "မကြာသေးမီ လွှဲခဲ့သူများ", note: "မှတ်စု (Note)"
    },
    en: {
        register_sub: "Create new account", name: "Name", phone: "Phone", password: "Password (6+)",
        pin: "Transaction PIN (6 digits)", auto_address: "📌 Your Transfer Address will be generated automatically.",
        btn_register: "Register", have_acc: "Already have an account?", login: "Login",
        login_sub: "Login to your account", btn_login: "Login", no_acc: "Don't have an account?",
        register: "Register", hello: "Hello", logout: "Logout", balance: "Balance Points",
        btn_transfer: "Transfer Points", history: "History", no_history: "No history yet",
        profile: "Profile", address: "Transfer Address", settings: "Settings",
        language: "Language", change_pw: "Change Password", recipient_addr: "Recipient Transfer Address",
        paste: "Paste", recipient: "Recipient", amount: "Amount", confirm: "Confirm",
        confirm_btn: "Confirm", cancel: "Cancel", success: "Transfer Successful",
        txn_id: "Transaction ID", time: "Time", share: "📤 Share", close: "Close",
        history_details: "History Details", type: "Type", old_pw: "Old Password",
        new_pw: "New Password (6+)", home: "Home", copied: "📋 Copied successfully",
        all: "All", today: "Today", week: "This Week", month: "This Month",
        enter_pin: "Enter 6-Digit PIN", change_pin: "Change PIN", new_pin: "New PIN (6 digits)",
        notifications: "Notifications", no_notifs: "No notifications", remember_me: "Remember me",
        my_qr: "My QR Code", scan_qr: "Scan to transfer.", download_qr: "📥 Download QR",
        export: "Export", export_desc: "Export history as file.", about: "About & Help",
        cashback_toast: "🎁 Cashback received", balance_updated: "💰 Balance updated",
        recent: "Recent Contacts", note: "Note"
    }
};

function t(key) { return translations[currentLang][key] || key; }

function applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    const langEl = document.getElementById('current-lang');
    if (langEl) langEl.textContent = currentLang === 'my' ? 'မြန်မာ' : 'English';
}

// ---------- UI Helpers ----------

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) target.classList.add('active');
    
    const bottomNav = document.getElementById('bottom-nav');
    if (['screen-dashboard', 'screen-history', 'screen-profile'].includes(screenId)) {
        if (bottomNav) bottomNav.classList.remove('hidden');
        document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.target === screenId));
    } else { if (bottomNav) bottomNav.classList.add('hidden'); }
    
    if (screenId === 'screen-history') loadFullHistory();
    if (screenId === 'screen-profile') loadProfile();
    if (screenId === 'screen-dashboard') { loadDashboard(); }
    if (screenId !== 'screen-dashboard') stopAutoRefresh();
}

function showToast(message, type = 'default') {
    let toast = document.getElementById('toast');
    if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; toast.className = 'toast'; document.body.appendChild(toast); }
    toast.textContent = message;
    toast.style.background = type === 'error' ? '#EF4444' : (type === 'success' ? '#10B981' : '#1F2937');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function showInputError(inputId, message) {
    const input = document.getElementById(inputId); if (!input) return;
    input.classList.add('error');
    let errorText = input.parentElement.querySelector('.error-text');
    if (!errorText) { errorText = document.createElement('p'); errorText.className = 'error-text'; input.parentElement.appendChild(errorText); }
    errorText.textContent = message; errorText.style.display = 'block';
}

function clearInputErrors() {
    document.querySelectorAll('.input-group input').forEach(input => input.classList.remove('error'));
    document.querySelectorAll('.error-text').forEach(el => el.style.display = 'none');
}

async function callAPI(action, data = {}) {
    try {
        const response = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, ...data }) });
        return await response.json();
    } catch (err) {
        return { success: false, message: 'Network error' };
    }
}

function maskPhone(phone) { if (!phone || phone.length < 7) return phone; return phone.substring(0, 3) + '***' + phone.substring(phone.length - 3); }

function formatDateTime(isoString) {
    try {
        const d = new Date(isoString);
        const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
        return date + ' | ' + time;
    } catch (e) { return isoString; }
}

function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(() => showToast(t('copied'), 'success')).catch(() => fallbackCopy(text)); }
    else { fallbackCopy(text); }
}
function fallbackCopy(text) {
    const textarea = document.createElement('textarea'); textarea.value = text; textarea.style.position = 'fixed'; textarea.style.opacity = '0';
    document.body.appendChild(textarea); textarea.select();
    try { document.execCommand('copy'); showToast(t('copied'), 'success'); } catch (err) {}
    document.body.removeChild(textarea);
}

// ---------- Auto Refresh ----------
function startAutoRefresh() {
    if (refreshInterval) clearInterval(refreshInterval);
    refreshInterval = setInterval(async () => {
        if (!currentUser) return;
        try {
            const result = await callAPI('getUser', { address: currentUser.address });
            if (result.success && result.user.points !== currentUser.points) {
                currentUser.points = result.user.points;
                saveSession(currentUser);
                const balEl = document.getElementById('dash-balance');
                if (balEl) balEl.textContent = currentUser.points.toLocaleString();
                showToast(t('balance_updated'), 'success');
                loadDailyLimit();
            }
        } catch (e) {}
    }, 10000);
}
function stopAutoRefresh() {
    if (refreshInterval) { clearInterval(refreshInterval); refreshInterval = null; }
}

// ---------- Daily Limit ----------
async function loadDailyLimit() {
    if (!currentUser) return;
    try {
        const result = await callAPI('getDailyLimit', { address: currentUser.address });
        if (result.success) {
            const usedEl = document.getElementById('daily-used');
            const remEl = document.getElementById('daily-remaining');
            const fillEl = document.getElementById('limit-bar-fill');
            if (usedEl) usedEl.textContent = result.todayTotal.toLocaleString();
            if (remEl) remEl.textContent = result.remaining.toLocaleString();
            if (fillEl) fillEl.style.width = ((result.todayTotal / result.limit) * 100) + '%';
        }
    } catch (e) {}
}

// ---------- Recent Contacts ----------
async function loadRecentContacts() {
    const list = document.getElementById('recent-contacts-list');
    if (!list) return;
    try {
        const result = await callAPI('getHistory', { address: currentUser.address });
        if (!result.success || result.history.length === 0) { list.innerHTML = `<p class="empty-text">မရှိသေးပါ</p>`; return; }
        
        const uniqueContacts = [];
        const seen = new Set();
        result.history.forEach(h => {
            const isSent = h.fromAddress === currentUser.address;
            const name = isSent ? h.toName : h.fromName;
            const addr = isSent ? h.toAddress : h.fromAddress;
            if (!seen.has(addr) && uniqueContacts.length < 5) {
                seen.add(addr);
                uniqueContacts.push({ name, address: addr });
            }
        });

        if (uniqueContacts.length === 0) { list.innerHTML = `<p class="empty-text">မရှိသေးပါ</p>`; return; }

        list.innerHTML = uniqueContacts.map(c => `
            <div class="recent-item" onclick="quickTransfer('${c.address}')">
                <div class="recent-avatar">${c.name.charAt(0).toUpperCase()}</div>
                <span class="recent-name">${c.name}</span>
            </div>
        `).join('');
    } catch (e) { list.innerHTML = `<p class="empty-text">Error</p>`; }
}

window.quickTransfer = function(address) {
    document.getElementById('transfer-form').reset();
    document.getElementById('recipient-info').classList.add('hidden');
    clearInputErrors();
    const input = document.getElementById('transfer-address');
    if (input) { input.value = address; input.dispatchEvent(new Event('input')); }
    showScreen('screen-transfer');
};

// ---------- Promo Slider ----------
function initPromoSlider() {
    const slider = document.querySelector('.promo-slider');
    if (!slider) return;
    let isDown = false, startX, scrollLeft, autoSlideInterval;

    slider.addEventListener('mousedown', (e) => { isDown = true; slider.style.cursor = 'grabbing'; startX = e.pageX - slider.offsetLeft; scrollLeft = slider.scrollLeft; clearInterval(autoSlideInterval); });
    slider.addEventListener('mouseleave', () => { isDown = false; slider.style.cursor = 'grab'; });
    slider.addEventListener('mouseup', () => { isDown = false; slider.style.cursor = 'grab'; startAutoSlide(); });
    slider.addEventListener('mousemove', (e) => { if (!isDown) return; e.preventDefault(); const x = e.pageX - slider.offsetLeft; const walk = (x - startX) * 2; slider.scrollLeft = scrollLeft - walk; });
    slider.addEventListener('touchstart', (e) => { isDown = true; startX = e.touches[0].pageX - slider.offsetLeft; scrollLeft = slider.scrollLeft; clearInterval(autoSlideInterval); }, { passive: true });
    slider.addEventListener('touchend', () => { isDown = false; startAutoSlide(); });
    slider.addEventListener('touchmove', (e) => { if (!isDown) return; const x = e.touches[0].pageX - slider.offsetLeft; const walk = (x - startX) * 2; slider.scrollLeft = scrollLeft - walk; }, { passive: true });

    function startAutoSlide() {
        if (autoSlideInterval) clearInterval(autoSlideInterval);
        autoSlideInterval = setInterval(() => {
            const card = slider.querySelector('.promo-card');
            if (!card) return;
            const cardWidth = card.offsetWidth + 16;
            const maxScroll = slider.scrollWidth - slider.clientWidth;
            if (slider.scrollLeft >= maxScroll - 10) { slider.scrollTo({ left: 0, behavior: 'smooth' }); }
            else { slider.scrollBy({ left: cardWidth, behavior: 'smooth' }); }
        }, 4000);
    }
    startAutoSlide();
    slider.addEventListener('click', () => { clearInterval(autoSlideInterval); setTimeout(startAutoSlide, 5000); });
}

// ---------- Onboarding ----------
function showOnboarding() {
    showScreen('screen-onboarding');
    const slides = document.querySelectorAll('.onboarding-slide');
    const dots = document.querySelectorAll('.dot');
    const btnNext = document.getElementById('btn-onboarding-next');
    if (!btnNext) return;

    function updateSlide(index) {
        slides.forEach((s, i) => s.classList.toggle('active', i === index));
        dots.forEach((d, i) => d.classList.toggle('active', i === index));
        currentSlide = index;
        if (index === slides.length - 1) btnNext.textContent = t('btn_register');
    }
    dots.forEach((dot, i) => dot.addEventListener('click', () => updateSlide(i)));
    btnNext.addEventListener('click', () => {
        if (currentSlide < slides.length - 1) { updateSlide(currentSlide + 1); }
        else { localStorage.setItem('mp_onboarded', 'true'); showScreen('screen-register'); }
    });
    const btnSkip = document.getElementById('btn-onboarding-skip');
    if (btnSkip) btnSkip.addEventListener('click', () => { localStorage.setItem('mp_onboarded', 'true'); showScreen('screen-register'); });
}

// ---------- Register & Login ----------
const regForm = document.getElementById('register-form');
if (regForm) {
    regForm.addEventListener('submit', async function(e) {
        e.preventDefault(); clearInputErrors();
        const name = document.getElementById('reg-name').value.trim();
        const phone = document.getElementById('reg-phone').value.trim();
        const password = document.getElementById('reg-password').value;
        const pin = document.getElementById('reg-pin').value;
        let hasError = false;
        if (name.length < 2) { showInputError('reg-name', 'Name 2+ chars'); hasError = true; }
        if (!/^\d{7,12}$/.test(phone)) { showInputError('reg-phone', 'Invalid phone (7-12 digits)'); hasError = true; }
        if (password.length < 6) { showInputError('reg-password', 'Password 6+ chars'); hasError = true; }
        if (!/^\d{6}$/.test(pin)) { showInputError('reg-pin', 'PIN 6 digits'); hasError = true; }
        if (hasError) return;
        const btn = this.querySelector('button[type="submit"]'); btn.disabled = true; btn.textContent = '...';
        try {
            const result = await callAPI('register', { name, phone, password, pin });
            if (result.success) { currentUser = result.user; saveSession(result.user); showToast(t('success'), 'success'); loadDashboard(); showScreen('screen-dashboard'); }
            else { showToast('❌ ' + result.message, 'error'); }
        } catch (err) { showToast('❌ Connection failed', 'error'); }
        finally { btn.disabled = false; btn.textContent = t('btn_register'); }
    });
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault(); clearInputErrors();
        const phone = document.getElementById('login-phone').value.trim();
        const password = document.getElementById('login-password').value;
        const rememberMe = document.getElementById('remember-me') ? document.getElementById('remember-me').checked : true;
        let hasError = false;
        if (!phone) { showInputError('login-phone', 'Enter phone'); hasError = true; }
        if (!password) { showInputError('login-password', 'Enter password'); hasError = true; }
        if (hasError) return;
        const btn = this.querySelector('button[type="submit"]'); btn.disabled = true; btn.textContent = '...';
        try {
            const result = await callAPI('login', { phone, password });
            if (result.success) {
                currentUser = result.user;
                if (rememberMe) saveSession(result.user); else clearSession();
                showToast(t('success'), 'success');
                loadDashboard(); showScreen('screen-dashboard');
            } else { showToast('❌ ' + result.message, 'error'); }
        } catch (err) { showToast('❌ Connection failed', 'error'); }
        finally { btn.disabled = false; btn.textContent = t('btn_login'); }
    });
}

// ---------- Dashboard ----------
function loadDashboard() {
    if (!currentUser) return;
    const nameEl = document.getElementById('dash-name'); if (nameEl) nameEl.textContent = currentUser.name;
    const addrEl = document.getElementById('dash-address'); if (addrEl) addrEl.textContent = currentUser.address;
    
    const avatarEl = document.getElementById('dash-avatar');
    if (avatarEl) {
        if (currentUser.profilePic) avatarEl.innerHTML = `<img src="${currentUser.profilePic}" alt="avatar">`;
        else avatarEl.textContent = currentUser.name.charAt(0).toUpperCase();
    }

    const balEl = document.getElementById('dash-balance');
    if (balEl) setTimeout(() => { balEl.textContent = currentUser.points.toLocaleString(); }, 300);
    
    checkNotifications();
    loadDailyLimit();
    loadRecentContacts();
    startAutoRefresh();
}

// ---------- Notifications ----------
async function checkNotifications() {
    try {
        const result = await callAPI('getNotifications', { address: currentUser.address });
        const badge = document.getElementById('notif-badge');
        if (badge) {
            if (result.success && result.notifications.length > 0) badge.classList.remove('hidden');
            else badge.classList.add('hidden');
        }
    } catch (e) {}
}

const btnNotif = document.getElementById('btn-notifications');
if (btnNotif) {
    btnNotif.addEventListener('click', async () => {
        const list = document.getElementById('notification-list');
        if (list) list.innerHTML = '<div class="skeleton" style="height:60px;margin-bottom:8px;"></div>';
        const modal = document.getElementById('modal-notifications'); if (modal) modal.classList.remove('hidden');
        try {
            const result = await callAPI('getNotifications', { address: currentUser.address });
            if (!result.success || result.notifications.length === 0) { if (list) list.innerHTML = `<p class="empty-text">${t('no_notifs')}</p>`; return; }
            if (list) {
                list.innerHTML = result.notifications.map(n => `
                    <div class="notification-item">
                        <div class="notif-icon ${n.type}">${n.type === 'sent' ? '↗' : '↙'}</div>
                        <div class="notif-text">
                            <strong>${n.type === 'sent' ? 'Sent to' : 'Received from'} ${n.name}</strong>
                            <span>${n.amount.toLocaleString()} Points</span>
                            <div class="notif-time">${formatDateTime(n.time)}</div>
                        </div>
                    </div>
                `).join('');
            }
            const badge = document.getElementById('notif-badge'); if (badge) badge.classList.add('hidden');
        } catch (err) { if (list) list.innerHTML = `<p class="empty-text">Error</p>`; }
    });
}
const btnCloseNotif = document.getElementById('btn-close-notifications');
if (btnCloseNotif) btnCloseNotif.addEventListener('click', () => { const m = document.getElementById('modal-notifications'); if (m) m.classList.add('hidden'); });

// ---------- Profile ----------
function loadProfile() {
    if (!currentUser) return;
    const avatarEl = document.getElementById('profile-initial');
    const imgEl = document.getElementById('profile-pic-img');
    const initialEl = document.getElementById('profile-initial-text');
    
    if (avatarEl && imgEl && initialEl) {
        if (currentUser.profilePic) { imgEl.src = currentUser.profilePic; imgEl.style.display = 'block'; initialEl.style.display = 'none'; }
        else { imgEl.style.display = 'none'; initialEl.style.display = 'block'; initialEl.textContent = currentUser.name.charAt(0).toUpperCase(); }
    }

    const pName = document.getElementById('profile-name'); if (pName) pName.textContent = currentUser.name;
    const pPhone = document.getElementById('profile-phone'); if (pPhone) pPhone.textContent = maskPhone(currentUser.phone);
    const pAddr = document.getElementById('profile-address'); if (pAddr) pAddr.textContent = currentUser.address;
    const pPhoneList = document.getElementById('profile-phone-list'); if (pPhoneList) pPhoneList.textContent = maskPhone(currentUser.phone);
}

const btnUpload = document.getElementById('btn-upload-pic');
if (btnUpload) btnUpload.addEventListener('click', () => { const input = document.getElementById('profile-pic-input'); if (input) input.click(); });

const picInput = document.getElementById('profile-pic-input');
if (picInput) {
    picInput.addEventListener('change', function(e) {
        const file = e.target.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const maxSize = 200; let w = img.width, h = img.height;
                if (w > h) { if (w > maxSize) { h = h * maxSize / w; w = maxSize; } } else { if (h > maxSize) { w = w * maxSize / h; h = maxSize; } }
                canvas.width = w; canvas.height = h;
                const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                
                currentUser.profilePic = dataUrl; saveSession(currentUser);
                callAPI('updateProfilePic', { address: currentUser.address, profilePic: dataUrl });
                loadProfile(); loadDashboard();
                showToast('✅ Profile picture updated', 'success');
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
}

// Modal Buttons
const btnChangePw = document.getElementById('btn-change-password');
if (btnChangePw) btnChangePw.addEventListener('click', () => { const f = document.getElementById('change-pw-form'); if (f) f.reset(); const m = document.getElementById('modal-change-pw'); if (m) m.classList.remove('hidden'); });
const btnCloseChangePw = document.getElementById('btn-close-change-pw');
if (btnCloseChangePw) btnCloseChangePw.addEventListener('click', () => { const m = document.getElementById('modal-change-pw'); if (m) m.classList.add('hidden'); });

const changePwForm = document.getElementById('change-pw-form');
if (changePwForm) {
    changePwForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const oldPw = document.getElementById('old-pw').value;
        const newPw = document.getElementById('new-pw').value;
        if (newPw.length < 6) { showToast('Password 6+ chars', 'error'); return; }
        const btn = this.querySelector('button[type="submit"]'); btn.disabled = true;
        try {
            const result = await callAPI('changePassword', { address: currentUser.address, oldPassword: oldPw, newPassword: newPw });
            if (result.success) { showToast('✅ ' + result.message, 'success'); const m = document.getElementById('modal-change-pw'); if (m) m.classList.add('hidden'); }
            else { showToast('❌ ' + result.message, 'error'); }
        } catch (err) { showToast('❌ Connection failed', 'error'); }
        finally { btn.disabled = false; }
    });
}

const btnChangePin = document.getElementById('btn-change-pin');
if (btnChangePin) btnChangePin.addEventListener('click', () => { const f = document.getElementById('change-pin-form'); if (f) f.reset(); const m = document.getElementById('modal-change-pin'); if (m) m.classList.remove('hidden'); });
const btnCloseChangePin = document.getElementById('btn-close-change-pin');
if (btnCloseChangePin) btnCloseChangePin.addEventListener('click', () => { const m = document.getElementById('modal-change-pin'); if (m) m.classList.add('hidden'); });

const changePinForm = document.getElementById('change-pin-form');
if (changePinForm) {
    changePinForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const newPin = document.getElementById('new-pin').value;
        if (!/^\d{6}$/.test(newPin)) { showToast('PIN 6 digits', 'error'); return; }
        const btn = this.querySelector('button[type="submit"]'); btn.disabled = true;
        try {
            const result = await callAPI('setPin', { address: currentUser.address, pin: newPin });
            if (result.success) { showToast('✅ ' + result.message, 'success'); const m = document.getElementById('modal-change-pin'); if (m) m.classList.add('hidden'); }
            else { showToast('❌ ' + result.message, 'error'); }
        } catch (err) { showToast('❌ Connection failed', 'error'); }
        finally { btn.disabled = false; }
    });
}

const btnAbout = document.getElementById('btn-about');
if (btnAbout) btnAbout.addEventListener('click', () => { const m = document.getElementById('modal-about'); if (m) m.classList.remove('hidden'); });
const btnCloseAbout = document.getElementById('btn-close-about');
if (btnCloseAbout) btnCloseAbout.addEventListener('click', () => { const m = document.getElementById('modal-about'); if (m) m.classList.add('hidden'); });

// ---------- QR ----------
const btnShowQr = document.getElementById('btn-show-qr');
if (btnShowQr) {
    btnShowQr.addEventListener('click', () => {
        const m = document.getElementById('modal-qr'); if (m) m.classList.remove('hidden');
        const container = document.getElementById('qrcode');
        if (container) {
            container.innerHTML = '';
            qrCodeInstance = new QRCode(container, { text: currentUser.address, width: 220, height: 220, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        }
    });
}
const btnCloseQr = document.getElementById('btn-close-qr');
if (btnCloseQr) btnCloseQr.addEventListener('click', () => { const m = document.getElementById('modal-qr'); if (m) m.classList.add('hidden'); });
const btnDownloadQr = document.getElementById('btn-download-qr');
if (btnDownloadQr) {
    btnDownloadQr.addEventListener('click', () => {
        const container = document.getElementById('qrcode');
        if (!container) return;
        const canvas = container.querySelector('canvas');
        if (canvas) { const link = document.createElement('a'); link.download = 'my-qr-code.png'; link.href = canvas.toDataURL('image/png'); link.click(); showToast('📥 QR Code Downloaded', 'success'); }
    });
}

// ---------- History ----------
async function loadFullHistory() {
    const list = document.getElementById('history-list-full');
    if (!list) return;
    list.innerHTML = `<div class="skeleton" style="height:70px;margin-bottom:8px;"></div><div class="skeleton" style="height:70px;"></div>`;
    try {
        const result = await callAPI('getHistory', { address: currentUser.address });
        if (!result.success || result.history.length === 0) { list.innerHTML = `<p class="empty-text">${t('no_history')}</p>`; currentHistory = []; return; }
        currentHistory = result.history;
        applyHistoryFilter();
    } catch (err) { list.innerHTML = `<p class="empty-text">Error</p>`; }
}

function applyHistoryFilter() {
    const list = document.getElementById('history-list-full');
    if (!list) return;
    let filtered = [...currentHistory];
    if (currentFilter !== 'all') {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);
        const monthAgo = new Date(today); monthAgo.setMonth(monthAgo.getMonth() - 1);
        filtered = filtered.filter(h => {
            const d = new Date(h.timestamp);
            if (currentFilter === 'today') return d >= today;
            if (currentFilter === 'week') return d >= weekAgo;
            if (currentFilter === 'month') return d >= monthAgo;
            return true;
        });
    }
    if (currentSearch) {
        const q = currentSearch.toLowerCase();
        filtered = filtered.filter(h => {
            const name = (h.fromAddress === currentUser.address ? h.toName : h.fromName).toLowerCase();
            return name.includes(q) || String(h.amount).includes(q);
        });
    }
    if (filtered.length === 0) { list.innerHTML = `<p class="empty-text">${t('no_history')}</p>`; return; }
    list.innerHTML = filtered.map((h) => {
        const isSent = h.fromAddress === currentUser.address;
        const cls = isSent ? 'history-out' : 'history-in';
        const name = isSent ? h.toName : h.fromName;
        const originalIndex = currentHistory.indexOf(h);
        return `<div class="history-item ${cls}" onclick="openHistoryReceipt(${originalIndex})"><div><p class="history-name">${name}</p><p class="history-label">${isSent ? 'Sent' : 'Received'}</p></div><p class="history-amount">${isSent ? '-' : '+'}${h.amount}</p></div>`;
    }).join('');
}

const searchInput = document.getElementById('search-input');
if (searchInput) searchInput.addEventListener('input', function() { currentSearch = this.value.trim(); applyHistoryFilter(); });
document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active')); this.classList.add('active');
        currentFilter = this.dataset.filter; applyHistoryFilter();
    });
});

window.openDetails = function(index) {
    const h = currentHistory[index]; if (!h) return;
    const isSent = h.fromAddress === currentUser.address;
    const statusEl = document.getElementById('details-status');
    if (statusEl) {
        statusEl.textContent = isSent ? 'Sent' : 'Received';
        statusEl.className = isSent ? 'details-status sent' : 'details-status';
    }
    const amt = document.getElementById('details-amount'); if (amt) amt.textContent = (isSent ? '-' : '+') + h.amount + ' Points';
    const type = document.getElementById('details-type'); if (type) type.textContent = isSent ? 'Transfer' : 'Received';
    const name = document.getElementById('details-name'); if (name) name.textContent = isSent ? h.toName : h.fromName;
    const txn = document.getElementById('details-txnid'); if (txn) txn.textContent = h.txnId || 'N/A';
    const time = document.getElementById('details-time'); if (time) time.textContent = formatDateTime(h.timestamp);
    const m = document.getElementById('modal-details'); if (m) m.classList.remove('hidden');
};
const btnCloseDetails = document.getElementById('btn-close-details');
if (btnCloseDetails) btnCloseDetails.addEventListener('click', () => { const m = document.getElementById('modal-details'); if (m) m.classList.add('hidden'); });

// ---------- Export ----------
const btnExport = document.getElementById('btn-export');
if (btnExport) btnExport.addEventListener('click', () => { const m = document.getElementById('modal-export'); if (m) m.classList.remove('hidden'); });
const btnCloseExport = document.getElementById('btn-close-export');
if (btnCloseExport) btnCloseExport.addEventListener('click', () => { const m = document.getElementById('modal-export'); if (m) m.classList.add('hidden'); });

const btnExportCsv = document.getElementById('btn-export-csv');
if (btnExportCsv) {
    btnExportCsv.addEventListener('click', () => {
        if (currentHistory.length === 0) { showToast('No history to export', 'error'); return; }
        let csv = 'Date,Type,Name,Amount,TxnID\n';
        currentHistory.forEach(h => {
            const isSent = h.fromAddress === currentUser.address;
            csv += `"${formatDateTime(h.timestamp)}","${isSent ? 'Sent' : 'Received'}","${isSent ? h.toName : h.fromName}",${h.amount},"${h.txnId || 'N/A'}"\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `mypoints-history-${new Date().toISOString().slice(0,10)}.csv`; link.click();
        showToast('📥 CSV Downloaded', 'success');
        const m = document.getElementById('modal-export'); if (m) m.classList.add('hidden');
    });
}

const btnExportPdf = document.getElementById('btn-export-pdf');
if (btnExportPdf) {
    btnExportPdf.addEventListener('click', async () => {
        if (currentHistory.length === 0) { showToast('No history to export', 'error'); return; }
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        doc.setFontSize(18); doc.text('My Points - Transaction History', 14, 20);
        doc.setFontSize(10); doc.text(`User: ${currentUser.name}`, 14, 30); doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 36);
        let y = 50; doc.setFontSize(9);
        doc.text('Date/Time', 14, y); doc.text('Type', 70, y); doc.text('Name', 100, y); doc.text('Amount', 150, y);
        y += 6;
        currentHistory.forEach(h => {
            if (y > 280) { doc.addPage(); y = 20; }
            const isSent = h.fromAddress === currentUser.address;
            doc.text(formatDateTime(h.timestamp).substring(0, 16), 14, y);
            doc.text(isSent ? 'Sent' : 'Received', 70, y);
            doc.text((isSent ? h.toName : h.fromName).substring(0, 20), 100, y);
            doc.text((isSent ? '-' : '+') + h.amount, 150, y);
            y += 6;
        });
        doc.save(`mypoints-history-${new Date().toISOString().slice(0,10)}.pdf`);
        showToast('📥 PDF Downloaded', 'success');
        const m = document.getElementById('modal-export'); if (m) m.classList.add('hidden');
    });
}

// ---------- Transfer ----------
const btnGoTransfer = document.getElementById('btn-go-transfer');
if (btnGoTransfer) {
    btnGoTransfer.addEventListener('click', () => {
        const f = document.getElementById('transfer-form'); if (f) f.reset();
        const info = document.getElementById('recipient-info'); if (info) info.classList.add('hidden');
        clearInputErrors(); showScreen('screen-transfer');
    });
}
const btnBackTransfer = document.getElementById('btn-back-transfer');
if (btnBackTransfer) btnBackTransfer.addEventListener('click', () => showScreen('screen-dashboard'));

let searchTimeout = null;
const transferAddrInput = document.getElementById('transfer-address');
if (transferAddrInput) {
    transferAddrInput.addEventListener('input', function() {
        const address = this.value.trim();
        const infoBox = document.getElementById('recipient-info');
        this.classList.remove('error');
        if (searchTimeout) clearTimeout(searchTimeout);
        if (address.length === 0) { if (infoBox) infoBox.classList.add('hidden'); return; }
        if (address === currentUser.address) {
            const rName = document.getElementById('recipient-name'); if (rName) rName.textContent = '⚠️ Cannot send to yourself';
            const rPhone = document.getElementById('recipient-phone'); if (rPhone) rPhone.textContent = '';
            if (infoBox) infoBox.classList.remove('hidden'); return;
        }
        searchTimeout = setTimeout(async () => {
            try {
                const result = await callAPI('findRecipient', { address });
                if (result.success) {
                    const rName = document.getElementById('recipient-name'); if (rName) rName.textContent = result.recipient.name;
                    const rPhone = document.getElementById('recipient-phone'); if (rPhone) rPhone.textContent = maskPhone(result.recipient.phone);
                    if (infoBox) infoBox.classList.remove('hidden');
                    currentFavAddress = result.recipient.address;
                } else { if (infoBox) infoBox.classList.add('hidden'); }
            } catch (err) { if (infoBox) infoBox.classList.add('hidden'); }
        }, 500);
    });
}

// Save Favorite Button
const btnAddFav = document.getElementById('btn-add-fav');
if (btnAddFav) {
    btnAddFav.addEventListener('click', async () => {
        if (!currentFavAddress) return;
        const rName = document.getElementById('recipient-name').textContent;
        const rPhone = document.getElementById('recipient-phone').textContent;
        try {
            const result = await callAPI('addFavorite', { ownerAddress: currentUser.address, favAddress: currentFavAddress, favName: rName, favPhone: rPhone });
            if (result.success) { showToast('⭐ Added to Favorites', 'success'); btnAddFav.textContent = '✅ Saved'; btnAddFav.classList.add('saved'); }
            else { showToast('❌ ' + result.message, 'error'); }
        } catch (e) {}
    });
}

const btnPaste = document.getElementById('btn-paste');
if (btnPaste) {
    btnPaste.addEventListener('click', async () => {
        try { const text = await navigator.clipboard.readText(); const input = document.getElementById('transfer-address'); if (input) { input.value = text.trim(); input.dispatchEvent(new Event('input')); } }
        catch (err) { showToast('❌ Paste failed', 'error'); }
    });
}

const transferForm = document.getElementById('transfer-form');
if (transferForm) {
    transferForm.addEventListener('submit', async function(e) {
        e.preventDefault(); clearInputErrors();
        const address = document.getElementById('transfer-address').value.trim();
        const amount = parseInt(document.getElementById('transfer-amount').value, 10);
        let hasError = false;
        if (!address) { showInputError('transfer-address', 'Enter address'); hasError = true; }
        if (address === currentUser.address) { showInputError('transfer-address', 'Cannot send to yourself'); hasError = true; }
        if (isNaN(amount) || amount <= 0) { showInputError('transfer-amount', 'Invalid amount'); hasError = true; }
        if (amount > 500000) { showInputError('transfer-amount', 'Max 500,000'); hasError = true; }
        if (amount > currentUser.points) { showInputError('transfer-amount', 'Insufficient balance'); hasError = true; }
        if (hasError) return;
        const btn = this.querySelector('button[type="submit"]'); btn.disabled = true; btn.textContent = '...';
        try {
            const result = await callAPI('findRecipient', { address });
            if (!result.success) { showInputError('transfer-address', 'Recipient not found'); return; }
            pendingTransfer = { recipient: result.recipient, amount };
            const cName = document.getElementById('confirm-name'); if (cName) cName.textContent = result.recipient.name;
            const cAmt = document.getElementById('confirm-amount'); if (cAmt) cAmt.textContent = amount.toLocaleString();
            showScreen('screen-confirm');
        } catch (err) { showToast('❌ Connection failed', 'error'); }
        finally { btn.disabled = false; btn.textContent = t('btn_transfer'); }
    });
}

// ---------- Confirm & PIN ----------
const btnConfirmTransfer = document.getElementById('btn-confirm-transfer');
if (btnConfirmTransfer) {
    btnConfirmTransfer.addEventListener('click', function() {
        if (!pendingTransfer) return;
        const pinInput = document.getElementById('pin-input'); if (pinInput) pinInput.value = '';
        const m = document.getElementById('modal-pin'); if (m) m.classList.remove('hidden');
    });
}
const btnCancelPin = document.getElementById('btn-cancel-pin');
if (btnCancelPin) btnCancelPin.addEventListener('click', () => { const m = document.getElementById('modal-pin'); if (m) m.classList.add('hidden'); });

const btnConfirmPin = document.getElementById('btn-confirm-pin');
if (btnConfirmPin) {
    btnConfirmPin.addEventListener('click', async function() {
        const pin = document.getElementById('pin-input').value;
        if (!/^\d{6}$/.test(pin)) { showToast('PIN 6 digits', 'error'); return; }
        if (!pendingTransfer) return;
        const m = document.getElementById('modal-pin'); if (m) m.classList.add('hidden');
        const btn = this; btn.disabled = true;
        try {
            const result = await callAPI('transfer', {
                fromAddress: currentUser.address,
                toAddress: pendingTransfer.recipient.address,
                amount: pendingTransfer.amount,
                pin: pin
            });
            if (result.success) {
                currentUser.points = result.newBalance; saveSession(currentUser);
                const amount = pendingTransfer.amount;
                const recipientPhone = pendingTransfer.recipient.phone || '';
                
                // Mask Phone (ဥပမာ - 09***183)
                let maskedPhone = '***';
                if (recipientPhone.length >= 4) {
                    maskedPhone = '***' + recipientPhone.slice(-4);
                }

                // ဒေတာများ ထည့်သွင်းခြင်း
                document.getElementById('receipt-amount').textContent = amount.toLocaleString();
                document.getElementById('receipt-recipient').textContent = result.receiverName;
                document.getElementById('receipt-phone').textContent = maskedPhone;
                document.getElementById('receipt-transfer-amount').textContent = amount.toLocaleString() + ' Ks';
                document.getElementById('receipt-txnid').textContent = result.txnId;
                document.getElementById('receipt-date').textContent = formatDateTime(result.timestamp);
                
                // Badge အရောင် သတ်မှတ်ခြင်း
                const badgeEl = document.getElementById('receipt-badge');
                const receiptContainer = document.getElementById('receipt-container');
                receiptContainer.className = 'receipt-fullscreen'; // Reset class

                if (amount < 20000) {
                    receiptContainer.classList.add('receipt-theme-purple');
                    badgeEl.textContent = 'PURPLE';
                } else if (amount < 50000) {
                    receiptContainer.classList.add('receipt-theme-orange');
                    badgeEl.textContent = 'ORANGE';
                } else if (amount < 100000) {
                    receiptContainer.classList.add('receipt-theme-green');
                    badgeEl.textContent = 'GREEN';
                } else if (amount < 200000) {
                    receiptContainer.classList.add('receipt-theme-pink');
                    badgeEl.textContent = 'PINK';
                } else {
                    receiptContainer.classList.add('receipt-theme-gold');
                    badgeEl.textContent = 'GOLD';
                }

                // Cashback ပြသမှု
                const cashbackRow = document.getElementById('receipt-cashback-row');
                if (result.cashback && result.cashback > 0) {
                    cashbackRow.style.display = 'flex';
                    document.getElementById('receipt-cashback').textContent = '+' + result.cashback.toLocaleString() + ' Ks';
                } else {
                    cashbackRow.style.display = 'none';
                }

                // Note ပြသမှု
                const noteRow = document.getElementById('receipt-note-row');
                if (transferNote && transferNote.trim() !== "") {
                    noteRow.style.display = 'flex';
                    document.getElementById('receipt-note').textContent = transferNote;
                } else {
                    noteRow.style.display = 'none';
                }

                pendingTransfer = null;
                document.getElementById('modal-receipt').classList.remove('hidden');
                loadDashboard();
                if (result.cashback > 0) showToast(t('cashback_toast'), 'success');
            } else { showToast('❌ ' + result.message, 'error'); }
        } catch (err) { showToast('❌ Connection failed', 'error'); }
        finally { btn.disabled = false; }
    });
}

// ---------- Receipt ----------
function closeReceipt() { const m = document.getElementById('modal-receipt'); if (m) m.classList.add('hidden'); showScreen('screen-dashboard'); }
const btnCloseReceipt = document.getElementById('btn-close-receipt');
if (btnCloseReceipt) btnCloseReceipt.addEventListener('click', closeReceipt);
const btnCloseReceiptBottom = document.getElementById('btn-close-receipt-bottom');
if (btnCloseReceiptBottom) btnCloseReceiptBottom.addEventListener('click', closeReceipt);

const btnDownloadReceipt = document.getElementById('btn-download-receipt');
if (btnDownloadReceipt) {
    btnDownloadReceipt.addEventListener('click', () => {
        const captureEl = document.getElementById('receipt-capture');
        if (!captureEl) return;
        html2canvas(captureEl, { backgroundColor: null, scale: 2 }).then(canvas => {
            const link = document.createElement('a'); link.download = `receipt-${document.getElementById('receipt-txnid').textContent}.png`; link.href = canvas.toDataURL('image/png'); link.click(); showToast('📥 Receipt Downloaded', 'success');
        }).catch(() => showToast('❌ Download failed', 'error'));
    });
}

const btnShareReceipt = document.getElementById('btn-share-receipt');
if (btnShareReceipt) {
    btnShareReceipt.addEventListener('click', async () => {
        const amount = document.getElementById('receipt-amount').textContent;
        const recipient = document.getElementById('receipt-recipient').textContent;
        const txnId = document.getElementById('receipt-txnid').textContent;
        const shareText = `✅ Receipt\nAmount: ${amount} Ks\nRecipient: ${recipient}\nTxn ID: ${txnId}\n\nSent via My Points App.`;
        if (navigator.share) { try { await navigator.share({ title: 'Receipt', text: shareText }); } catch (e) {} }
        else { copyToClipboard(shareText); }
    });
}

const btnCancelConfirm = document.getElementById('btn-cancel-confirm');
if (btnCancelConfirm) btnCancelConfirm.addEventListener('click', () => { pendingTransfer = null; showScreen('screen-transfer'); });

// ---------- Quick Actions ----------
const qaAddress = document.getElementById('qa-address');
if (qaAddress) {
    qaAddress.addEventListener('click', () => {
        const f = document.getElementById('transfer-form'); if (f) f.reset();
        const info = document.getElementById('recipient-info'); if (info) info.classList.add('hidden');
        clearInputErrors(); showScreen('screen-transfer');
    });
}

const qaPhone = document.getElementById('qa-phone');
if (qaPhone) {
    qaPhone.addEventListener('click', () => {
        const pi = document.getElementById('phone-transfer-input');
        if (pi) pi.value = '';
        const m = document.getElementById('modal-phone-input');
        if (m) m.classList.remove('hidden');
    });
}

const btnClosePhone = document.getElementById('btn-close-phone');
if (btnClosePhone) btnClosePhone.addEventListener('click', () => { const m = document.getElementById('modal-phone-input'); if (m) m.classList.add('hidden'); });

const btnSubmitPhone = document.getElementById('btn-submit-phone');
if (btnSubmitPhone) {
    btnSubmitPhone.addEventListener('click', async function() {
        const phone = document.getElementById('phone-transfer-input').value.trim();
        if (!/^\d{7,12}$/.test(phone)) { showToast('❌ ဖုန်းနံပါတ် ပုံစံ မမှန်ပါ။', 'error'); return; }
        
        const btn = this; btn.disabled = true; btn.textContent = '...';
        try {
            const result = await callAPI('findByPhone', { phone: phone });
            if (!result.success) { showToast('❌ ဒီဖုန်းနံပါတ်နဲ့ အကောင့် မတွေ့ပါ။', 'error'); return; }
            
            const m = document.getElementById('modal-phone-input'); if (m) m.classList.add('hidden');
            const f = document.getElementById('transfer-form'); if (f) f.reset();
            const info = document.getElementById('recipient-info'); if (info) info.classList.add('hidden');
            clearInputErrors();
            const input = document.getElementById('transfer-address');
            if (input) { input.value = result.recipient.address; input.dispatchEvent(new Event('input')); }
            showScreen('screen-transfer');
            showToast('✅ လက်ခံသူကို တွေ့ပါပြီ', 'success');
        } catch (err) { showToast('❌ Connection failed', 'error'); }
        finally { btn.disabled = false; btn.textContent = 'ရှာဖွေမည်'; }
    });
}

const qaScan = document.getElementById('qa-scan');
if (qaScan) {
    qaScan.addEventListener('click', () => {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'modal-scan';
        modal.innerHTML = `
            <div class="modal-content" style="text-align:center;">
                <div class="details-header">
                    <h3>QR Scan ဖတ်ပါ</h3>
                    <button class="btn-close" id="btn-close-scan">✕</button>
                </div>
                <div class="scan-container">
                    <div id="qr-reader"></div>
                </div>
                <p class="scan-hint">လက်ခံသူ၏ QR Code ကို ကင်မရာဖြင့် ဖတ်ပါ။</p>
            </div>
        `;
        document.body.appendChild(modal);
        const scanner = new Html5Qrcode("qr-reader");
        scanner.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            (decodedText) => {
                scanner.stop().then(() => {
                    const m = document.getElementById('modal-scan'); if (m) m.remove();
                    if (decodedText.startsWith('MP') && decodedText.length > 10) {
                        const f = document.getElementById('transfer-form'); if (f) f.reset();
                        const info = document.getElementById('recipient-info'); if (info) info.classList.add('hidden');
                        clearInputErrors();
                        const input = document.getElementById('transfer-address');
                        if (input) { input.value = decodedText; input.dispatchEvent(new Event('input')); }
                        showScreen('screen-transfer');
                        showToast('✅ QR ဖတ်ပြီးပါပြီ', 'success');
                    } else { showToast('❌ မမှန်ကန်သော QR Code ဖြစ်ပါတယ်။', 'error'); }
                });
            },
            (errorMessage) => {}
        ).catch(err => {
            const m = document.getElementById('modal-scan'); if (m) m.remove();
            showToast('❌ ကင်မရာ ဖွင့်လို့ မရပါ။ ခွင့်ပြုချက် ပေးပါ။', 'error');
        });
        const btnCloseScan = document.getElementById('btn-close-scan');
        if (btnCloseScan) {
            btnCloseScan.addEventListener('click', () => {
                scanner.stop().then(() => { const m = document.getElementById('modal-scan'); if (m) m.remove(); }).catch(() => { const m = document.getElementById('modal-scan'); if (m) m.remove(); });
            });
        }
    });
}

const qaMyQr = document.getElementById('qa-myqr');
if (qaMyQr) {
    qaMyQr.addEventListener('click', () => {
        const m = document.getElementById('modal-qr'); if (m) m.classList.remove('hidden');
        const container = document.getElementById('qrcode');
        if (container) {
            container.innerHTML = '';
            qrCodeInstance = new QRCode(container, { text: currentUser.address, width: 220, height: 220, colorDark: "#000000", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
        }
    });
}

// ---------- Logout & Nav ----------
const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        if (confirm('Logout?')) {
            stopAutoRefresh();
            currentUser = null; clearSession();
            const lf = document.getElementById('login-form'); if (lf) lf.reset();
            const nav = document.getElementById('bottom-nav'); if (nav) nav.classList.add('hidden');
            showScreen('screen-login');
        }
    });
}

const btnChangeLang = document.getElementById('btn-change-lang');
if (btnChangeLang) {
    btnChangeLang.addEventListener('click', () => {
        currentLang = currentLang === 'my' ? 'en' : 'my';
        localStorage.setItem('mp_lang', currentLang); applyLanguage();
    });
}

const linkToLogin = document.getElementById('link-to-login');
if (linkToLogin) linkToLogin.addEventListener('click', (e) => { e.preventDefault(); showScreen('screen-login'); });
const linkToRegister = document.getElementById('link-to-register');
if (linkToRegister) linkToRegister.addEventListener('click', (e) => { e.preventDefault(); showScreen('screen-register'); });
document.querySelectorAll('.nav-item').forEach(item => item.addEventListener('click', () => showScreen(item.dataset.target)));

// ---------- Session & Init ----------
function saveSession(user) { try { localStorage.setItem('mp_user', JSON.stringify(user)); } catch (e) {} }
function clearSession() { try { localStorage.removeItem('mp_user'); } catch (e) {} }
function loadSession() {
    try {
        const data = localStorage.getItem('mp_user');
        if (data) { currentUser = JSON.parse(data); loadDashboard(); showScreen('screen-dashboard'); return true; }
    } catch (e) {}
    return false;
}

window.addEventListener('load', () => {
    applyLanguage();
    if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => {}); }
    setTimeout(() => {
        const splash = document.getElementById('splash-screen');
        if (splash) splash.classList.add('hidden');
        if (!localStorage.getItem('mp_onboarded')) { showOnboarding(); }
        else if (!loadSession()) { showScreen('screen-login'); }
        initPromoSlider();
    }, 2000);
});

// ============================================================
// History Receipt (မှတ်တမ်းကနေ ပြေစာပြန်ကြည့်ခြင်း)
// ============================================================

window.openHistoryReceipt = function(index) {
    const h = currentHistory[index]; 
    if (!h) return;

    const isSent = h.fromAddress === currentUser.address;
    const amount = h.amount;
    const recipientPhone = isSent ? h.toPhone : h.fromPhone; // Backend မှာ ဖုန်းနံပါတ် မပါရင် ဖျောက်ထားမယ်
    
    // Mask Phone
    let maskedPhone = '***';
    if (recipientPhone && recipientPhone.length >= 4) {
        maskedPhone = '***' + recipientPhone.slice(-4);
    } else {
        maskedPhone = '*** (Hidden)';
    }

    // ဒေတာများ ထည့်သွင်းခြင်း
    document.getElementById('receipt-amount').textContent = amount.toLocaleString();
    document.getElementById('receipt-recipient').textContent = isSent ? h.toName : h.fromName;
    document.getElementById('receipt-phone').textContent = maskedPhone;
    document.getElementById('receipt-transfer-amount').textContent = amount.toLocaleString() + ' Ks';
    document.getElementById('receipt-txnid').textContent = h.txnId || 'N/A';
    document.getElementById('receipt-date').textContent = formatDateTime(h.timestamp);
    
    // Badge အရောင် သတ်မှတ်ခြင်း
    const badgeEl = document.getElementById('receipt-badge');
    const receiptContainer = document.getElementById('receipt-container');
    receiptContainer.className = 'receipt-fullscreen';

    if (amount < 20000) {
        receiptContainer.classList.add('receipt-theme-purple');
        badgeEl.textContent = isSent ? 'SENT' : 'RECEIVED';
    } else if (amount < 50000) {
        receiptContainer.classList.add('receipt-theme-orange');
        badgeEl.textContent = isSent ? 'SENT' : 'RECEIVED';
    } else if (amount < 100000) {
        receiptContainer.classList.add('receipt-theme-green');
        badgeEl.textContent = isSent ? 'SENT' : 'RECEIVED';
    } else if (amount < 200000) {
        receiptContainer.classList.add('receipt-theme-pink');
        badgeEl.textContent = isSent ? 'SENT' : 'RECEIVED';
    } else {
        receiptContainer.classList.add('receipt-theme-gold');
        badgeEl.textContent = isSent ? 'SENT' : 'RECEIVED';
    }

    // Cashback ကို ဖျောက်မယ် (History မှာ မပါလို့)
    document.getElementById('receipt-cashback-row').style.display = 'none';
    
    // Note ကို ဖျောက်မယ်
    document.getElementById('receipt-note-row').style.display = 'none';

    // Watermark (PAID) ကို ပြမယ်
    document.getElementById('receipt-watermark').classList.remove('hidden');

    // ပြေစာကို ဖွင့်မယ်
                // ငွေလွှဲပြီး ချက်ချင်းပြတဲ့အခါ Watermark မပါစေရဘူး
                document.getElementById('receipt-watermark').classList.add('hidden');
    document.getElementById('modal-receipt').classList.remove('hidden');
};

// ပြေစာ ပိတ်တဲ့အခါ Watermark ကို ပြန်ဖျောက်ရမယ်
function closeReceipt() { 
    const m = document.getElementById('modal-receipt'); 
    if (m) m.classList.add('hidden'); 
    // Watermark ကို ပြန်ဖျောက်မယ်
    document.getElementById('receipt-watermark').classList.add('hidden');
    showScreen('screen-dashboard'); 
}