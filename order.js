/**
 * order.js — Order Form, CAPTCHA, Validation & Confirmation
 * FortunesReach Studios
 */

(function () {
    'use strict';

    /* 
       CAPTCHA (Simple Math)
     */
    let captchaAnswer = 0;

    function generateCaptcha() {
        const ops = ['+', '+', '-', '×'];
        const op = ops[Math.floor(Math.random() * ops.length)];

        let a, b, answer, questionText;

        if (op === '+') {
            a = Math.floor(Math.random() * 20) + 2;
            b = Math.floor(Math.random() * 20) + 2;
            answer = a + b;
            questionText = `${a} + ${b} = ?`;
        } else if (op === '-') {
            b = Math.floor(Math.random() * 15) + 1;
            a = b + Math.floor(Math.random() * 20) + 1;
            answer = a - b;
            questionText = `${a} − ${b} = ?`;
        } else {
            a = Math.floor(Math.random() * 9) + 2;
            b = Math.floor(Math.random() * 9) + 2;
            answer = a * b;
            questionText = `${a} × ${b} = ?`;
        }

        captchaAnswer = answer;
        const qEl = document.getElementById('captcha-question');
        if (qEl) qEl.textContent = questionText;
        const iEl = document.getElementById('captcha-input');
        if (iEl) { iEl.value = ''; iEl.classList.remove('error'); }
    }

    window.refreshCaptcha = function () { generateCaptcha(); };

    /* 
       LOAD ORDER SUMMARY
     */
    function loadSummary() {
        const raw = sessionStorage.getItem('fr_order');
        if (!raw) {
            // No order found — go back
            document.getElementById('no-order-msg')?.classList.remove('hidden');
            return;
        }

        const order = JSON.parse(raw);

        const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

        set('sum-pkg-name', order.name);
        set('sum-pkg-tier', order.tierLabel);
        set('sum-base-price', `$${order.basePrice.toLocaleString()}`);
        set('sum-total', `$${order.total.toLocaleString()}`);
        set('sum-delivery', `${order.delivery} day${order.delivery !== 1 ? 's' : ''} estimated delivery`);

        const extrasList = document.getElementById('sum-extras-list');
        if (extrasList) {
            if (order.extras && order.extras.length > 0) {
                extrasList.innerHTML = order.extras.map(e =>
                    `<div class="sum-extra"><span>${e.label}</span><span>+$${e.price}</span></div>`
                ).join('');
            } else {
                extrasList.innerHTML = '<p style="font-size:0.85rem;color:#6b7280;">No add-ons selected</p>';
            }
        }

        // Store order object for use in submission
        window._currentOrder = order;
    }

    /* 
       VALIDATION HELPERS
     */

    function showError(fieldId, msgId, msg) {
        const field = document.getElementById(fieldId);
        const msgEl = document.getElementById(msgId);
        if (field) field.classList.add('error');
        if (msgEl) { msgEl.textContent = msg; msgEl.classList.add('visible'); }
        return false;
    }

    function clearError(fieldId, msgId) {
        const field = document.getElementById(fieldId);
        const msgEl = document.getElementById(msgId);
        if (field) field.classList.remove('error');
        if (msgEl) msgEl.classList.remove('visible');
    }

    function validateName(val) {
        return val.trim().length >= 2;
    }

    function validatePhone(code, number) {
        const codeOk = /^\+\d{1,4}$/.test(code.trim());
        const numOk = /^\d{6,15}$/.test(number.replace(/[\s\-().]/g, ''));
        return codeOk && numOk;
    }

    function validateEmail(val) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
    }

    /**
     * Message sanitization:
     * - Strip HTML tags
     * - Block URLs (http, https, ftp, www.)
     * - Must be 10–2000 chars after sanitization
     */
    function sanitizeMessage(raw) {
        let s = raw
            .replace(/<[^>]*>/g, '')                  // strip HTML
            .replace(/&[a-z]+;/gi, ' ')               // strip HTML entities
            .trim();
        return s;
    }

    function validateMessage(val) {
        const sanitized = sanitizeMessage(val);
        const hasUrl = /((https?|ftp):\/\/|www\.)\S+/i.test(sanitized);
        if (hasUrl) return { ok: false, reason: 'Links are not allowed in the message.' };
        if (sanitized.length < 10) return { ok: false, reason: 'Message must be at least 10 characters.' };
        if (sanitized.length > 2000) return { ok: false, reason: 'Message is too long (max 2000 characters).' };
        return { ok: true };
    }

    /* 
       ORDER ID GENERATION
     */
    function generateOrderId() {
        const now = new Date();
        const date = now.toISOString().slice(0, 10).replace(/-/g, '');
        const hex = Math.random().toString(16).slice(2, 6).toUpperCase();
        return `FR-${date}-${hex}`;
    }

    /* 
       FORM SUBMIT
     */
    function handleSubmit(e) {
        e.preventDefault();
        let valid = true;

        // Name
        const name = document.getElementById('inp-name')?.value || '';
        clearError('inp-name', 'err-name');
        if (!validateName(name)) {
            showError('inp-name', 'err-name', 'Please enter your full name (at least 2 characters).');
            valid = false;
        }

        // Phone
        const code = document.getElementById('inp-phone-code')?.value || '';
        const number = document.getElementById('inp-phone-number')?.value || '';
        clearError('inp-phone-number', 'err-phone');
        if (!validatePhone(code, number)) {
            showError('inp-phone-number', 'err-phone', 'Enter a valid country code (e.g. +1) and phone number.');
            valid = false;
        }

        // Email
        const email = document.getElementById('inp-email')?.value || '';
        clearError('inp-email', 'err-email');
        if (!validateEmail(email)) {
            showError('inp-email', 'err-email', 'Enter a valid email address containing @.');
            valid = false;
        }

        // Message
        const messageRaw = document.getElementById('inp-message')?.value || '';
        clearError('inp-message', 'err-message');
        const msgResult = validateMessage(messageRaw);
        if (!msgResult.ok) {
            showError('inp-message', 'err-message', msgResult.reason);
            valid = false;
        }

        // CAPTCHA
        const captchaVal = parseInt(document.getElementById('captcha-input')?.value, 10);
        const captchaEl = document.getElementById('captcha-input');
        if (captchaEl) captchaEl.classList.remove('error');
        if (isNaN(captchaVal) || captchaVal !== captchaAnswer) {
            if (captchaEl) captchaEl.classList.add('error');
            const capErr = document.getElementById('err-captcha');
            if (capErr) { capErr.textContent = 'Incorrect answer. Please try again.'; capErr.classList.add('visible'); }
            generateCaptcha();
            valid = false;
        } else {
            const capErr = document.getElementById('err-captcha');
            if (capErr) capErr.classList.remove('visible');
        }

        // T&C
        const tc = document.getElementById('tc-check');
        if (tc) tc.classList.remove('error');
        if (!tc?.checked) {
            if (tc) tc.classList.add('error');
            const tcErr = document.getElementById('err-tc');
            if (tcErr) { tcErr.textContent = 'You must agree to the Terms & Conditions.'; tcErr.classList.add('visible'); }
            valid = false;
        } else {
            const tcErr = document.getElementById('err-tc');
            if (tcErr) tcErr.classList.remove('visible');
        }

        if (!valid) return;

        showConfirmation();
    }

    /* 
       CONFIRMATION + WEB3FORMS
     */
    function showConfirmation() {
        const orderId = generateOrderId();
        const el = document.getElementById('confirm-order-id');
        if (el) el.innerHTML = `Order ID: <span>${orderId}</span>`;

        const name = document.getElementById('inp-name')?.value || '';
        const email = document.getElementById('inp-email')?.value || '';
        const phoneCode = document.getElementById('inp-phone-code')?.value || '';
        const phoneNum = document.getElementById('inp-phone-number')?.value || '';
        const message = document.getElementById('inp-message')?.value || '';
        const order = window._currentOrder || {};

        const extrasText = (order.extras && order.extras.length)
            ? order.extras.map(e => `${e.label} (+${e.price})`).join(', ')
            : 'None';

        const W3F_KEY = window.W3F_KEY || '';
        if (W3F_KEY && W3F_KEY !== 'YOUR_ACCESS_KEY') {
            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({
                    access_key: W3F_KEY,
                    subject:    `New Order ${orderId} - ${order.name || ''} - FortunesReach Studios`,
                    from_name:  name,
                    email:      email,
                    'Order ID':   orderId,
                    'Client':     name,
                    'Phone':      `${phoneCode} ${phoneNum}`,
                    'Package':    `${order.name || ''} (${order.tierLabel || ''})`,
                    'Base price': `$${(order.basePrice || 0).toLocaleString()}`,
                    'Add-ons':    extrasText,
                    'Total':      `$${(order.total || 0).toLocaleString()}`,
                    'Delivery':   `${order.delivery || ''} days`,
                    'Message':    message,
                })
            }).catch(() => {});
        }

        // Brevo: branded confirmation email to customer (free, 300/day, no domain needed)
        // Setup: brevo.com -> Settings -> API Keys -> Create API Key -> verify sender email
        const BREVO_KEY = window.BREVO_KEY || '';
        if (BREVO_KEY && BREVO_KEY !== 'YOUR_BREVO_API_KEY' && email) {
            const htmlBody = [
                '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"></head>',
                '<body style="margin:0;padding:0;background:#f4f4f5;font-family:Helvetica Neue,Arial,sans-serif;">',
                '<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:32px 0;"><tr><td align="center">',
                '<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">',
                '<tr><td style="background:#0a0a0a;border-radius:14px 14px 0 0;padding:28px 40px;text-align:center;">',
                '<div style="font-size:20px;font-weight:900;color:#fff;">FortunesReach<span style="color:#6366f1;">.</span>Studios</div>',
                '<div style="font-size:10px;letter-spacing:0.18em;color:rgba(255,255,255,0.4);margin-top:5px;text-transform:uppercase;">@topdeck0x &middot; Kinetic Web Design</div>',
                '</td></tr>',
                '<tr><td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:2px;"></td></tr>',
                '<tr><td style="background:#fff;padding:40px;border-radius:0 0 14px 14px;">',
                '<div style="text-align:center;margin-bottom:24px;"><div style="display:inline-block;width:56px;height:56px;background:linear-gradient(135deg,#4f46e5,#7c3aed);border-radius:50%;line-height:56px;font-size:24px;color:#fff;">&#10003;</div></div>',
                '<h1 style="margin:0 0 8px;font-size:22px;font-weight:900;color:#0a0a0a;text-align:center;">Order received!</h1>',
                `<p style="margin:0 0 28px;font-size:14px;color:#6b7280;text-align:center;line-height:1.6;">Hey <strong style="color:#0a0a0a;">${name}</strong>, thank you for placing your order.</p>`,
                '<table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f8fb;border-radius:10px;border:1.5px solid #e5e7f0;margin-bottom:28px;"><tr><td style="padding:20px 24px;">',
                '<div style="font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#6366f1;margin-bottom:12px;">Your Order</div>',
                '<table width="100%" cellpadding="0" cellspacing="4">',
                `<tr><td style="font-size:13px;color:#6b7280;padding-bottom:6px;">Package</td><td style="font-size:13px;font-weight:700;color:#0a0a0a;text-align:right;">${order.name || ''}</td></tr>`,
                `<tr><td style="font-size:13px;color:#6b7280;padding-bottom:6px;">Add-ons</td><td style="font-size:13px;text-align:right;">${extrasText}</td></tr>`,
                `<tr><td style="font-size:13px;color:#6b7280;padding-bottom:6px;">Delivery</td><td style="font-size:13px;text-align:right;">${order.delivery || ''} days est.</td></tr>`,
                `<tr><td style="font-size:13px;color:#6b7280;border-top:1px solid #e5e7f0;padding-top:10px;">Order ID</td><td style="font-size:13px;font-weight:700;color:#4f46e5;text-align:right;border-top:1px solid #e5e7f0;padding-top:10px;">${orderId}</td></tr>`,
                `<tr><td style="font-size:15px;font-weight:800;color:#0a0a0a;padding-top:8px;">Total</td><td style="font-size:18px;font-weight:900;color:#4f46e5;text-align:right;padding-top:8px;">$${(order.total||0).toLocaleString()}</td></tr>`,
                '</table></td></tr></table>',
                '<p style="font-size:13px;font-weight:700;text-transform:uppercase;color:#6b7280;margin:0 0 14px;">What happens next</p>',
                '<p style="font-size:14px;color:#3a3a3a;line-height:1.7;margin:0 0 6px;">1. George reviews your order and brief personally.</p>',
                '<p style="font-size:14px;color:#3a3a3a;line-height:1.7;margin:0 0 6px;">2. You will hear back within <strong>24 hours</strong> to confirm scope.</p>',
                '<p style="font-size:14px;color:#3a3a3a;line-height:1.7;margin:0 0 28px;">3. No payment taken until project confirmed with you.</p>',
                '<p style="font-size:12px;color:#9ca3af;text-align:center;margin:0;">Questions? Reply to this email.<br>FortunesReach Studios &middot; George Kositsyn &middot; @topdeck0x</p>',
                '</td></tr><tr><td style="padding:18px 0;text-align:center;"><p style="font-size:11px;color:#9ca3af;margin:0;">fortunesreach0x@proton.me</p></td></tr>',
                '</table></td></tr></table></body></html>'
            ].join('');
            fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'api-key': BREVO_KEY },
                body: JSON.stringify({
                    sender:      { name: 'FortunesReach Studios', email: 'fortunesreach0x@proton.me' },
                    to:          [{ email: email, name: name }],
                    subject:     `Order received - ${orderId} - FortunesReach Studios`,
                    htmlContent: htmlBody,
                })
            }).catch(() => {});
        }

        const overlay = document.getElementById('confirm-overlay');
        if (overlay) {
            overlay.classList.add('visible');
            sessionStorage.removeItem('fr_order');
        }
    }

    /* 
       PHONE CODE SELECT (country codes)
     */
    const TOP_CODES = [
        /* --- Pinned common --- */
        ['+1', 'United States +1'],
        ['+1', 'Canada +1'],
        ['+44', 'United Kingdom +44'],
        /* --- A-Z --- */
        ['+93', 'Afghanistan +93'],
        ['+355', 'Albania +355'],
        ['+213', 'Algeria +213'],
        ['+376', 'Andorra +376'],
        ['+244', 'Angola +244'],
        ['+54', 'Argentina +54'],
        ['+374', 'Armenia +374'],
        ['+61', 'Australia +61'],
        ['+43', 'Austria +43'],
        ['+994', 'Azerbaijan +994'],
        ['+973', 'Bahrain +973'],
        ['+880', 'Bangladesh +880'],
        ['+375', 'Belarus +375'],
        ['+32', 'Belgium +32'],
        ['+501', 'Belize +501'],
        ['+229', 'Benin +229'],
        ['+975', 'Bhutan +975'],
        ['+591', 'Bolivia +591'],
        ['+387', 'Bosnia and Herzegovina +387'],
        ['+267', 'Botswana +267'],
        ['+55', 'Brazil +55'],
        ['+673', 'Brunei +673'],
        ['+359', 'Bulgaria +359'],
        ['+226', 'Burkina Faso +226'],
        ['+257', 'Burundi +257'],
        ['+855', 'Cambodia +855'],
        ['+237', 'Cameroon +237'],
        ['+238', 'Cape Verde +238'],
        ['+236', 'Central African Republic +236'],
        ['+235', 'Chad +235'],
        ['+56', 'Chile +56'],
        ['+86', 'China +86'],
        ['+57', 'Colombia +57'],
        ['+269', 'Comoros +269'],
        ['+242', 'Congo +242'],
        ['+506', 'Costa Rica +506'],
        ['+385', 'Croatia +385'],
        ['+53', 'Cuba +53'],
        ['+357', 'Cyprus +357'],
        ['+420', 'Czech Republic +420'],
        ['+45', 'Denmark +45'],
        ['+253', 'Djibouti +253'],
        ['+593', 'Ecuador +593'],
        ['+20', 'Egypt +20'],
        ['+503', 'El Salvador +503'],
        ['+240', 'Equatorial Guinea +240'],
        ['+291', 'Eritrea +291'],
        ['+372', 'Estonia +372'],
        ['+251', 'Ethiopia +251'],
        ['+679', 'Fiji +679'],
        ['+358', 'Finland +358'],
        ['+33', 'France +33'],
        ['+241', 'Gabon +241'],
        ['+220', 'Gambia +220'],
        ['+995', 'Georgia +995'],
        ['+49', 'Germany +49'],
        ['+233', 'Ghana +233'],
        ['+30', 'Greece +30'],
        ['+502', 'Guatemala +502'],
        ['+224', 'Guinea +224'],
        ['+245', 'Guinea-Bissau +245'],
        ['+592', 'Guyana +592'],
        ['+509', 'Haiti +509'],
        ['+504', 'Honduras +504'],
        ['+852', 'Hong Kong +852'],
        ['+36', 'Hungary +36'],
        ['+354', 'Iceland +354'],
        ['+91', 'India +91'],
        ['+62', 'Indonesia +62'],
        ['+98', 'Iran +98'],
        ['+964', 'Iraq +964'],
        ['+353', 'Ireland +353'],
        ['+972', 'Israel +972'],
        ['+39', 'Italy +39'],
        ['+225', 'Ivory Coast +225'],
        ['+1', 'Jamaica +1-876'],
        ['+81', 'Japan +81'],
        ['+962', 'Jordan +962'],
        ['+7', 'Kazakhstan +7'],
        ['+254', 'Kenya +254'],
        ['+965', 'Kuwait +965'],
        ['+996', 'Kyrgyzstan +996'],
        ['+856', 'Laos +856'],
        ['+371', 'Latvia +371'],
        ['+961', 'Lebanon +961'],
        ['+266', 'Lesotho +266'],
        ['+231', 'Liberia +231'],
        ['+218', 'Libya +218'],
        ['+423', 'Liechtenstein +423'],
        ['+370', 'Lithuania +370'],
        ['+352', 'Luxembourg +352'],
        ['+853', 'Macau +853'],
        ['+389', 'North Macedonia +389'],
        ['+261', 'Madagascar +261'],
        ['+265', 'Malawi +265'],
        ['+60', 'Malaysia +60'],
        ['+960', 'Maldives +960'],
        ['+223', 'Mali +223'],
        ['+356', 'Malta +356'],
        ['+222', 'Mauritania +222'],
        ['+230', 'Mauritius +230'],
        ['+52', 'Mexico +52'],
        ['+373', 'Moldova +373'],
        ['+976', 'Mongolia +976'],
        ['+382', 'Montenegro +382'],
        ['+212', 'Morocco +212'],
        ['+258', 'Mozambique +258'],
        ['+264', 'Namibia +264'],
        ['+977', 'Nepal +977'],
        ['+31', 'Netherlands +31'],
        ['+64', 'New Zealand +64'],
        ['+505', 'Nicaragua +505'],
        ['+227', 'Niger +227'],
        ['+234', 'Nigeria +234'],
        ['+47', 'Norway +47'],
        ['+968', 'Oman +968'],
        ['+92', 'Pakistan +92'],
        ['+970', 'Palestine +970'],
        ['+507', 'Panama +507'],
        ['+675', 'Papua New Guinea +675'],
        ['+595', 'Paraguay +595'],
        ['+51', 'Peru +51'],
        ['+63', 'Philippines +63'],
        ['+48', 'Poland +48'],
        ['+351', 'Portugal +351'],
        ['+974', 'Qatar +974'],
        ['+40', 'Romania +40'],
        ['+7', 'Russia +7'],
        ['+250', 'Rwanda +250'],
        ['+966', 'Saudi Arabia +966'],
        ['+221', 'Senegal +221'],
        ['+381', 'Serbia +381'],
        ['+232', 'Sierra Leone +232'],
        ['+65', 'Singapore +65'],
        ['+421', 'Slovakia +421'],
        ['+386', 'Slovenia +386'],
        ['+252', 'Somalia +252'],
        ['+27', 'South Africa +27'],
        ['+82', 'South Korea +82'],
        ['+211', 'South Sudan +211'],
        ['+34', 'Spain +34'],
        ['+94', 'Sri Lanka +94'],
        ['+249', 'Sudan +249'],
        ['+597', 'Suriname +597'],
        ['+46', 'Sweden +46'],
        ['+41', 'Switzerland +41'],
        ['+963', 'Syria +963'],
        ['+886', 'Taiwan +886'],
        ['+992', 'Tajikistan +992'],
        ['+255', 'Tanzania +255'],
        ['+66', 'Thailand +66'],
        ['+228', 'Togo +228'],
        ['+216', 'Tunisia +216'],
        ['+90', 'Turkey +90'],
        ['+993', 'Turkmenistan +993'],
        ['+256', 'Uganda +256'],
        ['+380', 'Ukraine +380'],
        ['+971', 'United Arab Emirates +971'],
        ['+598', 'Uruguay +598'],
        ['+998', 'Uzbekistan +998'],
        ['+58', 'Venezuela +58'],
        ['+84', 'Vietnam +84'],
        ['+967', 'Yemen +967'],
        ['+260', 'Zambia +260'],
        ['+263', 'Zimbabwe +263'],
    ];

    function populatePhoneCodes() {
        const sel = document.getElementById('inp-phone-code');
        if (!sel) return;
        TOP_CODES.forEach(([val, label]) => {
            const opt = document.createElement('option');
            opt.value = val;
            opt.textContent = label;
            if (val === '+1') opt.selected = true;
            sel.appendChild(opt);
        });
    }

    /* 
       INIT
     */
    function init() {
        loadSummary();
        generateCaptcha();
        populatePhoneCodes();

        const form = document.getElementById('order-form');
        if (form) form.addEventListener('submit', handleSubmit);

        // Back to home
        const backBtn = document.getElementById('confirm-back-btn');
        if (backBtn) backBtn.addEventListener('click', () => { window.location.href = 'index.html'; });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
