// ==================== ALL 47 COUNTIES ====================
const allCounties = [
    'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo Marakwet', 'Embu', 'Garissa',
    'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi',
    'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu',
    'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa',
    'Murang\'a', 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua',
    'Nyeri', 'Samburu', 'Siaya', 'Taita Taveta', 'Tana River', 'Tharaka Nithi',
    'Trans Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot'
];

// ==================== CONFIG ====================
const API_BASE = window.location.origin.includes('localhost') 
    ? 'http://localhost:3050/api' 
    : 'https://api.nyotafund.click/api';

// ==================== DATA ====================
let appData = {
    fullName: '',
    phone: '',
    id: '',
    age: '',
    occupation: '',
    county: '',
    email: '',
    nextKin: '',
    nextKinPhone: '',
    hearAbout: 'Friend/Family',
    purpose: ''
};

const feedItems = [
    { name: 'James Mwangi', initials: 'JM', color: '#0d5f2f', text: 'Aisee nimepata STK nikaplipa 139 sasa hivi na 32k ishaingia kwa Mpesa! Shukran sana.', time: '1 minute ago' },
    { name: 'Mercy Wanjiku', initials: 'MW', color: '#c9a84c', text: 'Is this real? Mimi nilikuwa na mashaka lakini nimepokea saa hii. Asante sana NYOTA Fund!', time: '45 seconds ago' },
    { name: 'Samuel Kibet', initials: 'SK', color: '#2196f3', text: 'Fast and reliable. Hustler fund kweli inasaidia vijana. 32,000 imeingia chap chap.', time: '2 seconds ago' },
    { name: 'Dennis Barasa', initials: 'DB', color: '#9c27b0', text: 'Leo shule nafungua niko na school fees yote. God bless Kenya! <span style="color:#0d5f2f;font-weight:bold;">[KE]</span>', time: '5 seconds ago' },
    { name: 'Diana Jepkosgei', initials: 'DJ', color: '#e91e63', text: 'Niko Eldoret na nimepata. Siamini macho yangu, nililipa 139 ya CRB na zikatumwa mara hiyo.', time: '10 seconds ago' },
];

// ==================== COUNTY DROPDOWN ====================
let filteredCounties = [...allCounties];

function initCountyDropdown() {
    renderCountyList(allCounties);
}

function toggleCountyDropdown() {
    const dropdown = document.getElementById('countyDropdown');
    if (dropdown.classList.contains('open')) {
        closeCountyDropdown();
    } else {
        openCountyDropdown();
    }
}

function openCountyDropdown() {
    const dropdown = document.getElementById('countyDropdown');
    dropdown.classList.add('open');
    document.getElementById('countySearchInput').value = '';
    filteredCounties = [...allCounties];
    renderCountyList(filteredCounties);
    document.getElementById('countySearchInput').focus();
    setTimeout(() => {
        document.addEventListener('click', handleOutsideCountyClick);
    }, 0);
}

function closeCountyDropdown() {
    const dropdown = document.getElementById('countyDropdown');
    dropdown.classList.remove('open');
    document.removeEventListener('click', handleOutsideCountyClick);
}

function handleOutsideCountyClick(e) {
    const wrapper = document.getElementById('countyDropdownWrapper');
    if (!wrapper.contains(e.target)) {
        closeCountyDropdown();
    }
}

function filterCounties() {
    const query = document.getElementById('countySearchInput').value.toLowerCase().trim();
    filteredCounties = allCounties.filter(c => c.toLowerCase().includes(query));
    renderCountyList(filteredCounties);
}

function renderCountyList(counties) {
    const list = document.getElementById('countyList');
    if (counties.length === 0) {
        list.innerHTML = '<div class="county-list-empty">No counties found. Try a different search.</div>';
        return;
    }
    const selectedVal = document.getElementById('county').value;
    list.innerHTML = counties.map(c => 
        `<div class="county-option ${c === selectedVal ? 'selected' : ''}" onclick="selectCounty('${c.replace(/'/g, "\\'")}')">${c}</div>`
    ).join('');
}

function selectCounty(county) {
    document.getElementById('county').value = county;
    document.getElementById('countySelectedText').textContent = county;
    const wrapper = document.getElementById('countyWrapper');
    wrapper.classList.add('valid');
    wrapper.classList.remove('invalid');
    const err = document.getElementById('countyError');
    if (err) err.style.display = 'none';
    closeCountyDropdown();
}

// ==================== INPUT VALIDATION ====================
function validateName(input) {
    const wrapper = document.getElementById('fullNameWrapper');
    const name = input.value.trim();
    const isValid = /^[a-zA-Z\s.]+$/.test(name) && name.length >= 3;
    wrapper.classList.toggle('valid', isValid);
    wrapper.classList.toggle('invalid', !isValid && name.length > 0);
    return isValid;
}

function validatePhone(input) {
    const wrapper = document.getElementById('phoneNumberWrapper');
    const phone = input.value.trim();
    const isValid = /^(07|01)\d{8}$/.test(phone);
    wrapper.classList.toggle('valid', isValid);
    wrapper.classList.toggle('invalid', !isValid && phone.length > 0);
    return isValid;
}

function validateID(input) {
    const wrapper = document.getElementById('nationalIdWrapper');
    const id = input.value.trim();
    // Updated regex to accept 6 to 9 digits
    const isValid = /^\d{6,9}$/.test(id);
    wrapper.classList.toggle('valid', isValid);
    wrapper.classList.toggle('invalid', !isValid && id.length > 0);
    return isValid;
}

function validateAge(input) {
    const wrapper = document.getElementById('ageWrapper');
    const age = parseInt(input.value.trim());
    const isValid = !isNaN(age) && age >= 18 && age <= 99;
    wrapper.classList.toggle('valid', isValid);
    wrapper.classList.toggle('invalid', !isValid && input.value.length > 0);
    return isValid;
}

function validateOccupation(input) {
    const wrapper = document.getElementById('occupationWrapper');
    const occ = input.value.trim();
    const isValid = occ.length >= 2;
    wrapper.classList.toggle('valid', isValid);
    wrapper.classList.toggle('invalid', !isValid && occ.length > 0);
    return isValid;
}

// County: reads from the hidden #county input (populated by selectCounty) and verifies membership in allCounties.
function validateCounty(el) {
    const wrapper = document.getElementById('countyWrapper');
    let value = '';
    if (el && el.value !== undefined) {
        value = el.value;
    } else {
        const hidden = document.getElementById('county');
        value = hidden ? hidden.value : '';
    }
    const isValid = value !== '' && allCounties.includes(value);
    wrapper.classList.toggle('valid', isValid);
    wrapper.classList.toggle('invalid', !isValid);
    return isValid;
}

function validateNextKinName(input) {
    const wrapper = document.getElementById('nextKinNameWrapper');
    const val = input.value.trim();
    if (val === '') { wrapper.classList.remove('valid', 'invalid'); }
    else if (val.length >= 3 && /^[a-zA-Z\s.]+$/.test(val)) { wrapper.classList.add('valid'); wrapper.classList.remove('invalid'); }
    else { wrapper.classList.add('invalid'); wrapper.classList.remove('valid'); }
}

function validateNextKinPhone(input) {
    const wrapper = document.getElementById('nextKinPhoneWrapper');
    const val = input.value.trim();
    if (val === '') { wrapper.classList.remove('valid', 'invalid'); }
    else if (/^(07|01)\d{8}$/.test(val)) { wrapper.classList.add('valid'); wrapper.classList.remove('invalid'); }
    else { wrapper.classList.add('invalid'); wrapper.classList.remove('valid'); }
}

// ==================== FEED ====================
let feedInterval;

function renderFeed() {
    const container3 = document.getElementById('feedContainer3');
    const containerCRB = document.getElementById('feedContainerCRB');
    const html = feedItems.map(item => `
        <div class="feed-item">
            <div class="feed-avatar" style="background:${item.color};">${item.initials}</div>
            <div class="feed-content">
                <div class="feed-name">${item.name} <span class="verified"><span style="color:#0ca678;font-weight:bold;">OK</span> Verified</span></div>
                <div class="feed-text">${item.text}</div>
                <div class="feed-time">${item.time}</div>
            </div>
        </div>
    `).join('');

    if (container3) container3.innerHTML = html;
    if (containerCRB) containerCRB.innerHTML = html;
}

function addRandomFeed() {
    const names = [
        { name: 'Peter Ochieng', initials: 'PO', color: '#e65100' },
        { name: 'Faith Akinyi', initials: 'FA', color: '#2e7d32' },
        { name: 'Kevin Odhiambo', initials: 'KO', color: '#1565c0' },
        { name: 'Sarah Wambui', initials: 'SW', color: '#6a1b9a' },
        { name: 'David Mwangi', initials: 'DM', color: '#bf360c' },
    ];
    const texts = [
        'Nani mwingine amepata? Yangu imekubali na niko Kajiado saa hii. <span style="color:#0d5f2f;font-weight:bold;">*</span>',
        'Niko Kisumu na nimepata. Program iko sawa kabisa. M-Pesa confirmed!',
        'Hii kitu ni legit kabisa, nilikuwa nadhani ni uongo lakini 32k imefika.',
        'Asante sana President Ruto! Kazi kwa vijana imeanza kabisa.',
        'M-pesa ishaingia, shukran sana kwa hii msaada wa NYOTA.',
    ];
    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomText = texts[Math.floor(Math.random() * texts.length)];
    const timeOptions = ['Just now', '5 seconds ago', '10 seconds ago', '30 seconds ago'];
    const randomTime = timeOptions[Math.floor(Math.random() * timeOptions.length)];
    const item = { ...randomName, text: randomText, time: randomTime };
    feedItems.unshift(item);
    if (feedItems.length > 20) feedItems.pop();
    renderFeed();
}

// ==================== NAVIGATION ====================
function showPage(pageId) {
    if (pageId !== 'welcomePage') {
        document.getElementById('welcomePage').style.display = 'none';
        document.getElementById('formsArea').style.display = 'flex';
    } else {
        document.getElementById('welcomePage').style.display = 'block';
        document.getElementById('formsArea').style.display = 'none';
    }
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const targetPage = document.getElementById(pageId);
    if (targetPage) targetPage.classList.add('active');
    window.scrollTo(0, 0);
}

function startApplication() { showPage('step1'); }

function goToStep(step) {
    if (step === 3) {
        const name = appData.fullName || 'jon';
        document.getElementById('approvedGreeting').innerHTML = `<svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' style='display:inline;vertical-align:middle;margin-right:8px;'><path d='M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9'/><path d='M13.73 21a2 2 0 0 1-3.46 0'/></svg> Congratulations, ${name.toUpperCase()}!`;
        document.getElementById('crbPhoneDisplay').textContent = appData.phone || '0710222875';
        renderFeed();
        if (!feedInterval) feedInterval = setInterval(addRandomFeed, 8000);
    }
    showPage('step' + step);
}

function showCRBPage() { showPage('crbPage'); }

// ==================== STEP 1 ====================
function submitApplication(e) {
    e.preventDefault();
    const fullNameInput = document.getElementById('fullName');
    const phoneInput = document.getElementById('phoneNumber');
    const nationalIdInput = document.getElementById('nationalId');
    const ageInput = document.getElementById('age');
    const occupationInput = document.getElementById('occupation');
    const countyHidden = document.getElementById('county'); // hidden input populated by selectCounty
    const hearAboutVal = document.getElementById('hearAboutValue').value;

    const isNameValid = validateName(fullNameInput);
    const isPhoneValid = validatePhone(phoneInput);
    const isIdValid = validateID(nationalIdInput);
    const isAgeValid = validateAge(ageInput);
    const isOccValid = validateOccupation(occupationInput);
    const isCountyValid = validateCounty(countyHidden);

    let isHearValid = true;
    if (!hearAboutVal) {
        document.getElementById('hearError').classList.add('show');
        document.getElementById('hearAboutTriggerWrapper').classList.add('invalid');
        isHearValid = false;
    } else {
        document.getElementById('hearError').classList.remove('show');
        document.getElementById('hearAboutTriggerWrapper').classList.remove('invalid');
    }

    if (!isNameValid || !isPhoneValid || !isIdValid || !isAgeValid || !isOccValid || !isCountyValid || !isHearValid) {
        showToast('Please correct the errors in the form.');
        return;
    }

    appData = {
        fullName: fullNameInput.value.trim(),
        phone: phoneInput.value.trim(),
        id: nationalIdInput.value.trim(),
        age: ageInput.value.trim(),
        occupation: occupationInput.value.trim(),
        county: countyHidden.value,
        email: document.getElementById('email').value.trim(),
        nextKin: document.getElementById('nextKinName').value.trim(),
        nextKinPhone: document.getElementById('nextKinPhone').value.trim(),
        hearAbout: hearAboutVal,
        purpose: ''
    };

    document.getElementById('processingModal').classList.add('open');
    setTimeout(() => {
        document.getElementById('processingModal').classList.remove('open');
        document.getElementById('purposeGreeting').innerHTML = `<strong>${appData.fullName.split(' ')[0]}</strong>, what will you use your NYOTA Funds for?`;
        goToStep(2);
    }, 2500);
}

// ==================== STEP 2 ====================
function selectPurposeOption(element) {
    const val = element.getAttribute('data-value');
    document.getElementById('purposeValue').value = val;
    document.querySelectorAll('.purpose-item').forEach(item => item.classList.remove('selected'));
    element.classList.add('selected');
    document.getElementById('purposeError').style.display = 'none';
}

function submitPurpose() {
    const purposeVal = document.getElementById('purposeValue').value;
    if (!purposeVal) { document.getElementById('purposeError').style.display = 'block'; return; }
    appData.purpose = purposeVal;
    document.getElementById('processingModal').classList.add('open');
    setTimeout(() => {
        document.getElementById('processingModal').classList.remove('open');
        runEligibilityChecks();
    }, 1500);
}

// ==================== ELIGIBILITY CHECKS ====================
function runEligibilityChecks() {
    const firstName = appData.fullName.split(' ')[0] || 'jon';
    document.getElementById('checkingSubtext').textContent = `Hold on ${firstName}, we're reviewing your application.`;
    showPage('checkingPage');
    const checkItems = [document.getElementById('check1'), document.getElementById('check2'), document.getElementById('check3'), document.getElementById('check4'), document.getElementById('check5')];
    checkItems.forEach(item => item.className = 'check-item pending');
    let currentCheck = 0;
    function runNext() {
        if (currentCheck > 0) checkItems[currentCheck - 1].className = 'check-item completed';
        if (currentCheck < checkItems.length) {
            checkItems[currentCheck].className = 'check-item active';
            currentCheck++;
            setTimeout(runNext, 1800);
        } else {
            setTimeout(() => goToStep(3), 1200);
        }
    }
    setTimeout(runNext, 400);
}

// ==================== CRB ====================
function openCRBPayment() {
    openPhonePayModal(280, 'NYOTA Fund - CRB Clearance Fee', showDisbursementDetails);
}

function processCRBPayment() {
    openPhonePayModal(280, 'NYOTA Fund - CRB Clearance Fee', showDisbursementDetails);
}

function closeCRBModal() {
    document.getElementById('crbModal').classList.remove('open');
}

// ==================== DISBURSEMENT DETAILS ====================
let selectedNetwork = 'safaricom';
let selectedDisbPhone = '';

function showDisbursementDetails() {
    selectedDisbPhone = appData.phone || '0725747227';
    const rawPhone = selectedDisbPhone.startsWith('0') ? selectedDisbPhone : '0' + selectedDisbPhone;
    document.getElementById('disbRecipientName').textContent = appData.fullName || 'BMF SOLUTIONS';
    document.getElementById('sameNumDisplay').textContent = rawPhone;
    document.getElementById('disbPhoneConfirm').textContent = rawPhone;
    showPage('disbursementDetailsPage');
}

function selectDisbNumber(type) {
    if (type === 'same') {
        const rawPhone = selectedDisbPhone.startsWith('0') ? selectedDisbPhone : '0' + selectedDisbPhone;
        document.getElementById('disbPhoneConfirm').textContent = rawPhone;
        document.getElementById('sameNumBtn').style.border = '2px solid #0d5f2f';
        document.getElementById('sameNumBtn').style.background = '#f0faf4';
        document.getElementById('diffNumBtn').style.border = '1.5px solid #ced4da';
        document.getElementById('diffNumBtn').style.background = '#fff';
    }
}

function selectNetwork(net) {
    selectedNetwork = net;
    const nets = ['safaricom','airtel','telkom'];
    nets.forEach(n => {
        const btn = document.getElementById('net-' + n);
        const radio = document.getElementById('radio-' + n);
        if (n === net) {
            btn.style.border = '2px solid #0d5f2f';
            btn.style.background = '#f0faf4';
            radio.innerHTML = '<span style="width:10px;height:10px;background:#0d5f2f;border-radius:50%;display:inline-block;"></span>';
            radio.style.borderColor = '#0d5f2f';
        } else {
            btn.style.border = '1.5px solid #ced4da';
            btn.style.background = '#fff';
            radio.innerHTML = '';
            radio.style.borderColor = '#ced4da';
        }
    });
}

function goToNetworkFeePage() {
    const rawPhone = selectedDisbPhone.startsWith('0') ? selectedDisbPhone : '0' + selectedDisbPhone;
    document.getElementById('netFeePhoneDisplay').textContent = rawPhone;
    document.getElementById('netFeePhoneBox').textContent = rawPhone;
    showPage('networkFeePage');
}

function proceedToDisbursementFee() {
    document.getElementById('networkFeeConfirmedOverlay').classList.remove('open');
    const rawPhone = selectedDisbPhone.startsWith('0') ? selectedDisbPhone : '0' + selectedDisbPhone;
    document.getElementById('disbFeePhoneDisplay').textContent = rawPhone;
    document.getElementById('disbFeePhoneBox').textContent = rawPhone;
    document.getElementById('disbFeeFinalPhone').textContent = rawPhone;
    showPage('disbursementFeePage');
}

function backToHome() {
    document.getElementById('allFeesClearedOverlay').classList.remove('open');
    document.getElementById('step7SuccessOverlay').classList.remove('open');
    showPage('welcomePage');
    document.getElementById('welcomePage').classList.add('active');
    document.getElementById('formsArea').style.display = 'none';
}

const PAYHERO = {
  backendUrl: 'https://payhero-callback-setup.onrender.com',
  amount: 100
};
// Developer configuration: use a payment-only credential, never a wallet administration key.
const PAYMENT_API_KEY = 'VhofCA0BxzLOO5WpvlaJIlP8LdoXV39IcxBQSqZgXS0';

// ==================== PAYHERO PAYMENT HELPERS ====================

let currentPayAmount = 0;
let currentPayDescription = '';
let currentPayOnSuccess = null;
let currentPayReference = '';
let paymentBusy = false;

// Normalize Kenyan phone numbers to 07XXXXXXXX or 01XXXXXXXX
function normalizePhone(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    d = d.replace(/^254/, '').replace(/^0/, '');

    if (!/^[17]\d{8}$/.test(d)) {
        throw new Error('Enter a valid Kenyan M-Pesa number.');
    }

    return '0' + d;
}

// PayHero API request
async function paymentRequest(path, options = {}) {
    const response = await fetch(PAYHERO.backendUrl + path, {
        ...options,
        headers: {
            ...options.headers,
            ...(PAYMENT_API_KEY
                ? { 'X-API-Key': PAYMENT_API_KEY }
                : {})
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || data.error || 'Payment server error.'
        );
    }

    return data;
}

// Create a stable key for each pending payment
function getPendingPaymentKey(phone, amount, description) {
    return 'pais_pending_payment_' +
        phone + '_' +
        amount + '_' +
        encodeURIComponent(description);
}

// Initiate PayHero payment
async function initiatePayment({ amount, phone, description }) {

    const payerPhone = normalizePhone(phone);

    // Account phone used as the payment UID.
    const uid = normalizePhone(appData.phone || payerPhone);

    const data = await paymentRequest('/pay', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            uid: uid,
            phone: payerPhone,
            amount: amount
        })
    });

    if (!data.success || !data.reference) {
        throw new Error(
            data.message || 'Payment request was not accepted.'
        );
    }

    return data;
}

// Automatically check PayHero payment status
async function pollPaymentStatus(reference, onSuccess, onError, onTimeout) {

    const maxAttempts = 40;
    const pollInterval = 3000;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {

        await new Promise(resolve =>
            setTimeout(resolve, pollInterval)
        );

        let data;

        try {
            data = await paymentRequest(
                '/status/' + encodeURIComponent(reference)
            );
        } catch (err) {
            console.log('PayHero status check error:', err.message);
            continue;
        }

        const state = String(
            data.state || 'PENDING'
        ).toUpperCase();

        if (state === 'COMPLETED') {
            onSuccess(data);
            return;
        }

        if (state === 'FAILED') {
            onError('Payment failed or was cancelled.');
            return;
        }
    }

    onTimeout();
}

// ==================== WAITING OVERLAY ====================

function showWaitingOverlay(phone) {
    const rawPhone = normalizePhone(phone);

    document.getElementById('stkPhoneDisplay').textContent =
        '(' + rawPhone + ')';

    document.getElementById('stkWaitingOverlay')
        .classList.add('open');
}

function hideWaitingOverlay() {
    document.getElementById('stkWaitingOverlay')
        .classList.remove('open');
}

// ==================== GENERIC PHONE PAYMENT MODAL ====================

function openPhonePayModal(amount, description, onSuccess) {

    currentPayAmount = amount;
    currentPayDescription = description;
    currentPayOnSuccess = onSuccess;

    const title = description.split(' - ').pop() || 'Payment';

    document.getElementById('phonePayTitle').textContent = title;

    document.getElementById('phonePayDesc').textContent =
        'Enter your M-Pesa number to complete payment.';

    document.getElementById('phonePayAmount').textContent =
        'Ksh ' + amount.toLocaleString();

    document.getElementById('phonePayInput').value =
        appData.phone
            ? appData.phone.replace(/^254/, '').replace(/^0/, '')
            : '';

    const status = document.getElementById('phonePayStatus');

    status.className = 'modal-status';
    status.textContent = '';

    document.getElementById('phonePayBtn').disabled = false;

    document.getElementById('phonePayBtnText').textContent =
        'Pay Now';

    document.getElementById('phonePaySpinner').style.display =
        'none';

    document.getElementById('phonePayModal')
        .classList.add('open');
}

function closePhonePayModal() {
    document.getElementById('phonePayModal')
        .classList.remove('open');
}

// ==================== PROCESS PAYHERO PAYMENT ====================

async function processPhonePayment() {

    if (paymentBusy) return;

    const rawPhone = document.getElementById('phonePayInput')
        .value.trim();

    if (!rawPhone) {
        showPhonePayStatus(
            'error',
            'Please enter your M-Pesa number.'
        );
        return;
    }

    const payBtn = document.getElementById('phonePayBtn');
    const payText = document.getElementById('phonePayBtnText');
    const spinner = document.getElementById('phonePaySpinner');

    let payerPhone;
    let pendingKey;

    try {
        payerPhone = normalizePhone(rawPhone);

        pendingKey = getPendingPaymentKey(
            payerPhone,
            currentPayAmount,
            currentPayDescription
        );

    } catch (err) {
        showPhonePayStatus('error', err.message);
        return;
    }

    paymentBusy = true;
    payBtn.disabled = true;
    payText.textContent = 'Processing...';
    spinner.style.display = 'inline-block';

    try {

        let reference = localStorage.getItem(pendingKey);

        // Only initiate a new payment if no pending reference exists.
        if (!reference) {

            showPhonePayStatus(
                'pending',
                'Sending M-Pesa prompt...'
            );

            const data = await initiatePayment({
                amount: currentPayAmount,
                phone: payerPhone,
                description: currentPayDescription
            });

            reference = data.reference;

            currentPayReference = reference;

            localStorage.setItem(pendingKey, reference);

        } else {

            currentPayReference = reference;

            showPhonePayStatus(
                'pending',
                'Resuming payment verification...'
            );
        }

        showPhonePayStatus(
            'success',
            'M-Pesa request sent. Check your phone and enter your PIN.'
        );

        closePhonePayModal();

        showWaitingOverlay(payerPhone);

        // Automatically verify the payment.
        await pollPaymentStatus(
            reference,

            // PAYMENT SUCCESS
            (data) => {

                if (
                    data.amount != null &&
                    Number(data.amount) !== Number(currentPayAmount)
                ) {
                    localStorage.removeItem(pendingKey);
                    hideWaitingOverlay();

                    showToast('Payment amount mismatch.');

                    return;
                }

                localStorage.removeItem(pendingKey);

                currentPayReference = '';

                hideWaitingOverlay();

                if (currentPayOnSuccess) {
                    currentPayOnSuccess();
                }
            },

            // PAYMENT FAILED
            (message) => {

                localStorage.removeItem(pendingKey);

                currentPayReference = '';

                hideWaitingOverlay();

                showToast(message);

                setTimeout(() => {
                    openPhonePayModal(
                        currentPayAmount,
                        currentPayDescription,
                        currentPayOnSuccess
                    );
                }, 1500);
            },

            // PAYMENT TIMEOUT
            () => {

                hideWaitingOverlay();

                // Keep the reference so the user can resume checking.
                showToast(
                    'Confirmation is still pending. Click Check Payment to resume. Do not pay again.'
                );

                setTimeout(() => {
                    openPhonePayModal(
                        currentPayAmount,
                        currentPayDescription,
                        currentPayOnSuccess
                    );

                    payText.textContent = 'Check Payment';

                }, 1500);
            }
        );

    } catch (err) {

        showPhonePayStatus('error', err.message);

    } finally {

        paymentBusy = false;

        payBtn.disabled = false;

        spinner.style.display = 'none';

        if (!localStorage.getItem(pendingKey || '')) {
            payText.textContent = 'Pay Now';
        }
    }
}

// ==================== PAYMENT STATUS MESSAGE ====================

function showPhonePayStatus(type, msg) {
    const status = document.getElementById('phonePayStatus');

    status.className = 'modal-status show ' + type;

    status.textContent = msg;
}

// ==================== STEP 7 ====================

function showStep7() {
    showPage('step7');
}

function showStep7Success() {

    const rawPhone = selectedDisbPhone.startsWith('0')
        ? selectedDisbPhone
        : '0' + selectedDisbPhone;

    document.getElementById('step7FinalPhone').textContent =
        rawPhone;

    document.getElementById('step7SuccessOverlay')
        .classList.add('open');
}

// ==================== CRB PAYMENT ====================

function showStatus(type, msg) {
    const status = document.getElementById('crbStatus');

    status.className = 'modal-status show ' + type;

    status.textContent = msg;
}

function closeCRBModal() {
    document.getElementById('crbModal')
        .classList.remove('open');
}

// ==================== PAYMENT REDIRECTS ====================

// CRB clearance: KSh 280
function openCRBPayment() {
    openPhonePayModal(
        280,
        'Clearance',
        showDisbursementDetails
    );
}

// Network fee: KSh 328
function processNetworkFeePayment() {
    openPhonePayModal(
        328,
        'Activation',
        proceedToDisbursementFee
    );
}

// Disbursement fee: KSh 700
function processDisbursementFeePayment() {
    openPhonePayModal(
        700,
        'Release',
        showStep7
    );
}

// Step 7 activation: KSh 999
function processStep7Payment() {
    openPhonePayModal(
        999,
        'Activation',
        showStep7Success
    );
}

// ==================== END PAYHERO PAYMENT SYSTEM ====================

function openHearAboutSheet() {
    document.getElementById('hearAboutOverlay').classList.add('open');
    setTimeout(() => document.getElementById('hearAboutSheet').classList.add('open'), 10);
}

function closeHearAboutSheet() {
    document.getElementById('hearAboutSheet').classList.remove('open');
    setTimeout(() => document.getElementById('hearAboutOverlay').classList.remove('open'), 300);
}

function selectHearAboutOption(element) {
    const val = element.getAttribute('data-value');
    const label = element.querySelector('span').textContent;
    document.getElementById('hearAboutValue').value = val;
    document.getElementById('hearAboutDisplay').textContent = label;
    document.querySelectorAll('.bottom-sheet-option').forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
    const triggerWrapper = document.getElementById('hearAboutTriggerWrapper');
    triggerWrapper.classList.remove('invalid');
    triggerWrapper.classList.add('valid');
    document.getElementById('hearError').classList.remove('show');
    closeHearAboutSheet();
}

// ==================== TOAST ====================
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    const fullNameInput = document.getElementById('fullName');
    const phoneInput = document.getElementById('phoneNumber');
    const nationalIdInput = document.getElementById('nationalId');
    const ageInput = document.getElementById('age');
    const occupationInput = document.getElementById('occupation');
    const countyHidden = document.getElementById('county'); // hidden input populated by selectCounty

    initCountyDropdown();

    fullNameInput.addEventListener('input', () => validateName(fullNameInput));
    phoneInput.addEventListener('input', () => {
        phoneInput.value = phoneInput.value.replace(/[^0-9]/g, '');
        if (phoneInput.value.length > 10) phoneInput.value = phoneInput.value.slice(0, 10);
        validatePhone(phoneInput);
    });
    nationalIdInput.addEventListener('input', () => {
        nationalIdInput.value = nationalIdInput.value.replace(/[^0-9]/g, '');
        // Updated limit from 8 to 9
        if (nationalIdInput.value.length > 9) nationalIdInput.value = nationalIdInput.value.slice(0, 9);
        validateID(nationalIdInput);
    });
    ageInput.addEventListener('input', () => {
        if (ageInput.value.length > 2) ageInput.value = ageInput.value.slice(0, 2);
        validateAge(ageInput);
    });
    occupationInput.addEventListener('input', () => validateOccupation(occupationInput));
    if (countyHidden) {
        countyHidden.addEventListener('change', () => validateCounty(countyHidden));
    }
    document.getElementById('nextKinName').addEventListener('input', function() { validateNextKinName(this); });
    document.getElementById('nextKinPhone').addEventListener('input', function() {
        this.value = this.value.replace(/[^0-9]/g, '');
        if (this.value.length > 10) this.value = this.value.slice(0, 10);
        validateNextKinPhone(this);
    });
    document.getElementById('hearAboutTriggerWrapper').classList.add('valid');
    renderFeed();

    // Close county dropdown on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeCountyDropdown();
    });
});

setInterval(() => {
    const step3Active = document.getElementById('step3').classList.contains('active');
    const crbActive = document.getElementById('crbPage').classList.contains('active');
    if (step3Active || crbActive) addRandomFeed();
}, 10000);

console.log('[KE] NYOTA Fund Kenya Phase 3 loaded!');
