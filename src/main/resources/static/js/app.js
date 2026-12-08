
const API = '/api/v1/theatre-bookings';
const $ = id => document.getElementById(id);

let previousPage = 'home';
const pageNames = ['home', 'booking', 'bookings', 'reports'];

function localDateString(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function showAlert(message, type = 'success') {
    const area = $('alertArea');
    area.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${escapeHtml(message)}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function escapeHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function money(v) {
    return '₹' + Number(v || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// PAGE NAVIGATION
function navigate(name) {
    if (!pageNames.includes(name)) name = 'home';

    const active = document.querySelector('.page.active');
    if (active) previousPage = active.id.replace('page-', '');

    document.querySelectorAll('.page').forEach(p =>
        p.classList.toggle('active', p.id === 'page-' + name)
    );

    document.querySelectorAll('.nav-link').forEach(b =>
        b.classList.toggle('active', b.dataset.page === name)
    );

    $('alertArea').innerHTML = '';

    if (name === 'bookings') loadBookings();
    if (name === 'home') loadDashboard();
    if (name === 'booking') prepareDateLimits();
}

document.addEventListener('click', e => {
    const nav = e.target.closest('[data-page]');
    if (nav) {
        e.preventDefault();
        navigate(nav.dataset.page);
    }
});

$('todayLabel').textContent = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
});

// DATE CONVERSION: DD-MM-YYYY TO YYYY-MM-DD
function parseShowDate(value) {
    const raw = String(value || '').trim();

    let year, month, day, match;

    if ((match = raw.match(/^(\d{2})-(\d{2})-(\d{4})$/))) {
        day = Number(match[1]);
        month = Number(match[2]);
        year = Number(match[3]);
    } else if ((match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/))) {
        year = Number(match[1]);
        month = Number(match[2]);
        day = Number(match[3]);
    } else {
        return null;
    }

    const d = new Date(year, month - 1, day);

    if (
        d.getFullYear() !== year ||
        d.getMonth() !== month - 1 ||
        d.getDate() !== day
    ) {
        return null;
    }

    return {
        iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        date: d
    };
}

function prepareDateLimits() {
    if (!$('bookingId').value) {
        $('showDate').value = '';
        $('showTime').value = '';
    }
}

$('showDate').addEventListener('input', validateShowDateTime);
$('showDate').addEventListener('change', validateShowDateTime);
$('showTime').addEventListener('input', validateShowDateTime);
$('showTime').addEventListener('change', validateShowDateTime);

// CUSTOMER NAME VALIDATION
$('customerName').addEventListener('input', validateCustomerName);

function validateCustomerName() {
    const value = $('customerName').value.trim();

    const valid = /^[\p{L}][\p{L} .'-]*$/u.test(value);

    $('customerName').setCustomValidity(
        valid ? '' : 'Use letters only; spaces, dots, apostrophes and hyphens are allowed.'
    );

    return valid;
}

// DATE AND TIME VALIDATION
function validateShowDateTime() {
    const parsed = parseShowDate($('showDate').value);
    const time = $('showTime').value;
    const today = localDateString();

    let dateValid = !!parsed && parsed.iso >= today;

    let timeValid = !!time &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

    if (dateValid && timeValid && parsed.iso === today) {
        const [h, m] = time.split(':').map(Number);
        const picked = new Date();

        picked.setHours(h, m, 0, 0);
        timeValid = picked.getTime() > Date.now();
    }

    $('showDate').setCustomValidity(
        dateValid ? '' : 'Enter a valid date in DD-MM-YYYY format that is not in the past.'
    );

    $('showTime').setCustomValidity(
        timeValid ? '' : 'Choose a valid show time later than now for today.'
    );

    $('dateError').textContent = !parsed
        ? 'Enter date as DD-MM-YYYY.'
        : (!dateValid ? 'Past dates are not allowed.' : 'Date looks good.');

    $('timeError').textContent = !timeValid
        ? (parsed && parsed.iso === today
            ? 'Choose a show time later than the current time.'
            : 'Enter a valid show time (HH:MM).')
        : 'Show time looks good.';

    return dateValid && timeValid;
}

// TOTAL AMOUNT
function updateEstimate() {
    const seats = Number($('seatsBooked').value || 0);
    const price = Number($('unitPrice').value || 0);

    $('estimatedTotal').textContent = money(seats * price);
}

['seatsBooked', 'unitPrice'].forEach(id =>
    $(id).addEventListener('input', updateEstimate)
);

// SAVE BOOKING
$('bookingForm').addEventListener('submit', async e => {
    e.preventDefault();

    const form = e.currentTarget;

    validateCustomerName();
    validateShowDateTime();

    if (!form.checkValidity()) {
        form.classList.add('was-validated');

        const first = form.querySelector(':invalid');
        if (first) first.focus();

        return;
    }

    const seats = Number($('seatsBooked').value);
    const price = Number($('unitPrice').value);

    if (
        !Number.isInteger(seats) ||
        seats < 1 ||
        seats > 20 ||
        !Number.isFinite(price) ||
        price <= 0
    ) {
        showAlert('Enter 1–20 seats and a ticket price greater than zero.', 'danger');
        return;
    }

    const id = $('bookingId').value;

    const payload = {
        customerName: $('customerName').value.trim(),
        movieName: $('movieName').value,
        showDate: parseShowDate($('showDate').value)?.iso,
        showTime: $('showTime').value,
        seatsBooked: seats,
        unitPrice: price
    };

    if (!validateCustomerName()) {
        showAlert('Customer name must contain letters only.', 'danger');
        $('customerName').focus();
        return;
    }

    try {
        const res = await fetch(
            id ? `${API}/${id}` : API,
            {
                method: id ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }
        );

        if (!res.ok) throw new Error(await getError(res));

        showAlert(
            id ? 'Booking updated successfully.' : 'Booking confirmed successfully.'
        );

        resetForm();
        navigate('bookings');

    } catch (err) {
        showAlert(err.message, 'danger');
    }
});

// ERROR HANDLING
async function getError(res) {
    try {
        const data = await res.json();
        return data.detail || data.message ||
            'Unable to complete the request. Please check your inputs.';
    } catch {
        return 'Unable to connect to the server. Make sure Spring Boot is running.';
    }
}

// RESET FORM
function resetForm() {
    $('bookingForm').reset();
    $('bookingForm').classList.remove('was-validated');

    $('bookingId').value = '';
    $('formHeading').textContent = 'Create a booking';
    $('saveButton').textContent = 'Confirm booking →';
    $('estimatedTotal').textContent = '₹0.00';

    $('showDate').setCustomValidity('');
    $('showTime').setCustomValidity('');
    $('customerName').setCustomValidity('');

    prepareDateLimits();
}

$('clearForm').addEventListener('click', resetForm);

// LOAD BOOKINGS
async function loadBookings() {
    const body = $('bookingRows');

    body.innerHTML =
        '<tr><td colspan="9" class="empty-state">Loading bookings…</td></tr>';

    try {
        const res = await fetch(API);

        if (!res.ok) throw new Error(await getError(res));

        const rows = await res.json();

        renderBookings(rows);

        $('bookingCount').textContent =
            `${rows.length} booking record${rows.length === 1 ? '' : 's'}`;

    } catch (err) {
        body.innerHTML =
            `<tr><td colspan="9" class="empty-state text-danger">${escapeHtml(err.message)}</td></tr>`;

        $('bookingCount').textContent = 'Could not load records';
    }
}

// DISPLAY BOOKINGS
function renderBookings(rows) {
    if (!rows.length) {
        $('bookingRows').innerHTML =
            '<tr><td colspan="9" class="empty-state">No bookings found. Create your first booking to get started.</td></tr>';
        return;
    }

    $('bookingRows').innerHTML = rows.map(b => `
        <tr>
            <td>#${b.bookingId}</td>
            <td>${escapeHtml(b.customerName)}</td>
            <td>${escapeHtml(b.movieName)}</td>
            <td>${escapeHtml(b.showDate)}</td>
            <td>${escapeHtml(b.showTime)}</td>
            <td>${b.seatsBooked}</td>
            <td>${money(b.unitPrice)}</td>
            <td><strong>${money(b.totalAmount)}</strong></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-outline-primary" data-edit="${b.bookingId}">Edit</button>
                    <button class="btn btn-outline-danger" data-delete="${b.bookingId}">Cancel</button>
                </div>
            </td>
        </tr>
    `).join('');
}

$('bookingRows').addEventListener('click', e => {
    const edit = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-delete]');

    if (edit) editBooking(edit.dataset.edit);
    if (del) deleteBooking(del.dataset.delete);
});

// EDIT BOOKING
async function editBooking(id) {
    try {
        const res = await fetch(`${API}/${id}`);

        if (!res.ok) throw new Error(await getError(res));

        const b = await res.json();

        resetForm();

        $('bookingId').value = b.bookingId;
        $('customerName').value = b.customerName;
        $('movieName').value = b.movieName;

        $('showDate').value = (() => {
            const d = parseShowDate(b.showDate);

            return d
                ? `${String(d.date.getDate()).padStart(2, '0')}-${String(d.date.getMonth() + 1).padStart(2, '0')}-${d.date.getFullYear()}`
                : b.showDate;
        })();

        $('showTime').value = b.showTime;
        $('seatsBooked').value = b.seatsBooked;
        $('unitPrice').value = b.unitPrice;

        $('formHeading').textContent = `Edit booking #${id}`;
        $('saveButton').textContent = 'Save changes →';

        updateEstimate();
        navigate('booking');

    } catch (err) {
        showAlert(err.message, 'danger');
    }
}

// DELETE BOOKING
async function deleteBooking(id) {
    if (!confirm(`Are you sure you want to cancel booking #${id}?`)) return;

    try {
        const res = await fetch(`${API}/${id}`, { method: 'DELETE' });

        if (!res.ok && res.status !== 204) {
            throw new Error(await getError(res));
        }

        showAlert(`Booking #${id} has been cancelled.`, 'success');
        loadBookings();

    } catch (err) {
        showAlert(err.message, 'danger');
    }
}

// REPORTS
async function runReport(type, value, title) {
    if (!value) {
        showAlert('Please select or enter a value before generating the report.', 'warning');
        return;
    }

    const param = {
        date: 'showDate',
        movie: 'movieName',
        customer: 'customerName'
    }[type];

    try {
        const res = await fetch(
            `${API}/reports/${type}?${param}=${encodeURIComponent(value)}`
        );

        if (!res.ok) throw new Error(await getError(res));

        const rows = await res.json();

        $('reportTitle').textContent = title;
        $('reportCount').textContent =
            `${rows.length} matching booking${rows.length === 1 ? '' : 's'}`;

        $('reportRows').innerHTML = rows.length
            ? rows.map(b => `
                <tr>
                    <td>#${b.bookingId}</td>
                    <td>${escapeHtml(b.customerName)}</td>
                    <td>${escapeHtml(b.movieName)}</td>
                    <td>${escapeHtml(b.showDate)}</td>
                    <td>${escapeHtml(b.showTime)}</td>
                    <td>${b.seatsBooked}</td>
                    <td><strong>${money(b.totalAmount)}</strong></td>
                </tr>
            `).join('')
            : '<tr><td colspan="7" class="empty-state">No matching bookings found.</td></tr>';

    } catch (err) {
        showAlert(err.message, 'danger');
    }
}

$('dateReport').addEventListener('click', () =>
    runReport('date', $('filterDate').value, 'Bookings by show date')
);

$('movieReport').addEventListener('click', () =>
    runReport('movie', $('filterMovie').value, 'Bookings by movie')
);

$('customerReport').addEventListener('click', () =>
    runReport('customer', $('filterCustomer').value.trim(), 'Bookings by customer')
);

// HOME DASHBOARD
async function loadDashboard() {
    try {
        const res = await fetch(API);

        if (!res.ok) throw new Error();

        const rows = await res.json();
        const now = new Date();

        const upcoming = rows.filter(b =>
            new Date(`${b.showDate}T${b.showTime}:00`) > now
        ).length;

        const revenue = rows.reduce(
            (sum, b) => sum + Number(b.totalAmount || 0), 0
        );

        $('statTotal').textContent = rows.length;
        $('statUpcoming').textContent = upcoming;
        $('statRevenue').textContent = money(revenue);

    } catch {
        $('statTotal').textContent = '—';
        $('statUpcoming').textContent = '—';
        $('statRevenue').textContent = '—';
    }
}

// INITIAL LOAD
prepareDateLimits();
loadDashboard();
