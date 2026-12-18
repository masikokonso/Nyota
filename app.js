
// ==================== NEW ACTIVATION PAYMENT SYSTEM ====================

let paymentBusy = false;
let activated = false;

let currentPayAmount = 100;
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

// Send requests to the activation payment backend
async function paymentRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Payment request failed.');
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

    if (!btn) {
        console.error('Payment button #payBtn was not found.');
        return;
    }

    try {
        const phone = normalizeTestPhone(
            document.getElementById('actPhone').value
        );

        const uid = normalizeTestPhone(user.phone);

        paymentBusy = true;
        btn.disabled = true;

        const key = 'pais_pending_activation_' + uid;

        let reference = localStorage.getItem(key);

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
                    amount: 100
                })
            });

            if (!data.success || !data.reference) {
                throw new Error(
                    data.message || 'Payment request was not accepted.'
                );
            }

            reference = data.reference;

            localStorage.setItem(key, reference);
        }

        currentPayReference = reference;

        // Check payment status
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
                    Number(data.amount) !== 100
                ) {
                    throw new Error('Payment amount mismatch.');
                }

                localStorage.removeItem(key);

                activated = true;

                showActivationStatus(
                    'success',
                    'Payment confirmed successfully!'
                );

                onPaymentSuccess(data);

                return;
            }

            if (state === 'FAILED') {
                localStorage.removeItem(key);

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

    // Connect your actual account activation logic here.
    // Do not activate an account without server-side verification.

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
