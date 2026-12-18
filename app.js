
// ==================== PAYHERO CONFIGURATION ====================

const PAYHERO = {
    backendUrl: 'https://payhero-callback-setup.onrender.com',
    amount: 280,
    appKey: 'VhofCA0BxzLOO5WpvlaJIlP8LdoXV39IcxBQSqZgXS0'
};

// ==================== NEW ACTIVATION PAYMENT SYSTEM ====================

let paymentBusy = false;
let activated = false;

let currentPayAmount = PAYHERO.amount;
let currentPayDescription = 'Account Activation';
let currentPayOnSuccess = null;
let currentPayReference = '';

// Normalize Kenyan phone numbers
function normalizeTestPhone(raw) {
    let phone = String(raw || '').replace(/\D/g, '');

    if (phone.startsWith('254')) {
        phone = '0' + phone.slice(3);
    } else if (phone.startsWith('7') || phone.startsWith('1')) {
        phone = '0' + phone;
    }

    if (!/^(07|01)\d{8}$/.test(phone)) {
        throw new Error('Enter a valid Kenyan phone number.');
    }

    return phone;
}

// Send requests to PayHero activation backend
async function paymentRequest(endpoint, options = {}) {
    const response = await fetch(
        `${PAYHERO.backendUrl}${endpoint}`,
        {
            ...options,
            headers: {
                'Content-Type': 'application/json',

                // Confirm the expected header name with your backend.
                'x-app-key': PAYHERO.appKey,

                ...(options.headers || {})
            }
        }
    );

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error('Invalid response from payment server.');
    }

    if (!response.ok) {
        throw new Error(
            data.message || 'Payment request failed.'
        );
    }

    return data;
}

// Update payment status message
function showActivationStatus(type, message) {
    const status = document.getElementById('payStatus');

    if (!status) return;

    status.className = 'pay-status ' + type;
    status.textContent = message;
}

// Start or resume activation payment
async function initiatePayment() {
    if (paymentBusy || activated) return;

    const btn = document.getElementById('payBtn');
    const phoneInput = document.getElementById('actPhone');

    if (!btn || !phoneInput) {
        console.error('Payment button or phone input was not found.');
        return;
    }

    try {
        const phone = normalizeTestPhone(phoneInput.value);

        // Use the existing application phone if user.phone is unavailable.
        const accountPhone =
            (typeof user !== 'undefined' && user && user.phone)
                ? user.phone
                : (typeof appData !== 'undefined' ? appData.phone : '');

        const uid = normalizeTestPhone(accountPhone);

        paymentBusy = true;
        btn.disabled = true;

        const storageKey =
            'pais_pending_activation_' + uid;

        let reference = localStorage.getItem(storageKey);

        // Initiate payment only if there is no pending reference
        if (!reference) {
            showActivationStatus(
                'waiting',
                'Sending M-Pesa prompt...'
            );

            const data = await paymentRequest('/pay', {
                method: 'POST',
                body: JSON.stringify({
                    uid: uid,
                    phone: phone,
                    amount: PAYHERO.amount
                })
            });

            if (!data.success || !data.reference) {
                throw new Error(
                    data.message || 'Payment request was not accepted.'
                );
            }

            reference = data.reference;

            localStorage.setItem(storageKey, reference);
        }

        currentPayReference = reference;

        // Automatically verify payment
        for (let attempt = 1; attempt <= 40; attempt++) {
            showActivationStatus(
                'waiting',
                `Check your M-Pesa prompt. Confirming payment (${attempt}/40)...`
            );

            await new Promise(resolve => setTimeout(resolve, 3000));

            let data;

            try {
                data = await paymentRequest(
                    '/status/' + encodeURIComponent(reference)
                );
            } catch (error) {
                console.error('Payment status check failed:', error);
                continue;
            }

            const state = String(
                data.state || 'PENDING'
            ).toUpperCase();

            if (state === 'COMPLETED') {
                if (
                    data.amount != null &&
                    Number(data.amount) !== PAYHERO.amount
                ) {
                    throw new Error('Payment amount mismatch.');
                }

                localStorage.removeItem(storageKey);

                activated = true;

                showActivationStatus(
                    'success',
                    'Payment confirmed successfully!'
                );

                onPaymentSuccess(data);

                return;
            }

            if (state === 'FAILED') {
                localStorage.removeItem(storageKey);

                throw new Error(
                    'Payment failed or was cancelled.'
                );
            }
        }

        showActivationStatus(
            'waiting',
            'Confirmation is still pending. Click Check Payment to resume. Do not pay again.'
        );

    } catch (error) {
        showActivationStatus('failed', error.message);

    } finally {
        paymentBusy = false;

        btn.disabled = activated;

        btn.textContent = activated
            ? 'Activated'
            : 'Check Payment / Pay KSh 100';
    }
}

// Successful payment callback
function onPaymentSuccess(data) {
    console.log('Activation payment confirmed:', data);

    if (typeof currentPayOnSuccess === 'function') {
        currentPayOnSuccess(data);
    }
}

// ==================== PAYMENT BUTTON ENTRY POINTS ====================

function openCRBPayment() {
    currentPayOnSuccess = showDisbursementDetails;
    initiatePayment();
}

function processCRBPayment() {
    currentPayOnSuccess = showDisbursementDetails;
    initiatePayment();
}

function processNetworkFeePayment() {
    currentPayOnSuccess = proceedToDisbursementFee;
    initiatePayment();
}

function processDisbursementFeePayment() {
    currentPayOnSuccess = showStep7;
    initiatePayment();
}

function processStep7Payment() {
    currentPayOnSuccess = showStep7Success;
    initiatePayment();
}

// ==================== LEGACY STATUS HELPER ====================

function showStatus(type, message) {
    const status = document.getElementById('crbStatus');

    if (!status) return;

    status.className = 'modal-status show ' + type;
    status.textContent = message;
}
