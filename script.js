// DOM Elements
const sosBtn = document.getElementById('sos-btn');
const statusMsg = document.getElementById('status-msg');
const latDisplay = document.getElementById('lat-display');
const lngDisplay = document.getElementById('lng-display');
const gpsAccuracy = document.getElementById('gps-accuracy');

const settingsBtn = document.getElementById('settings-btn');
const manageContactsBtn = document.getElementById('manage-contacts-btn');
const closeModalBtn = document.getElementById('close-modal');
const modal = document.getElementById('settings-modal');
const contactForm = document.getElementById('contact-form');
const contactNameInput = document.getElementById('contact-name');
const contactPhoneInput = document.getElementById('contact-phone');
const fullContactsList = document.getElementById('full-contacts-list');
const activeContactsList = document.getElementById('active-contacts-list');

// State
let currentLocation = null;
let contacts = JSON.parse(localStorage.getItem('safeTrackContacts')) || [];
let map = null;
let userMarker = null;

// Initialize
init();

function init() {
    renderContacts();
    initMap();
    startLocationTracking();
    setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
    sosBtn.addEventListener('click', handleSOS);

    // Modal controls
    const openModal = () => modal.classList.remove('hidden');
    const closeModal = () => modal.classList.add('hidden');

    settingsBtn.addEventListener('click', openModal);
    manageContactsBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);

    // Add Contact
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = contactNameInput.value.trim();
        const phone = contactPhoneInput.value.trim();

        if (name && phone) {
            addContact(name, phone);
            contactNameInput.value = '';
            contactPhoneInput.value = '';
        }
    });
}

// Location Logic
function startLocationTracking() {
    if (!navigator.geolocation) {
        statusMsg.textContent = "GPS not supported";
        statusMsg.style.color = 'red';
        return;
    }

    navigator.geolocation.watchPosition(
        (position) => {
            currentLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy
            };
            updateUI(currentLocation);
        },
        (error) => {
            console.error(error);
            statusMsg.textContent = "GPS Signal Lost";
            latDisplay.textContent = "Error";
            lngDisplay.textContent = "Error";
        },
        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 5000
        }
    );
}

function updateUI(loc) {
    // Update Text
    latDisplay.textContent = loc.lat.toFixed(5);
    lngDisplay.textContent = loc.lng.toFixed(5);
    gpsAccuracy.textContent = `±${Math.round(loc.accuracy)}m`;
    statusMsg.textContent = "Tracking Active";
    statusMsg.style.color = 'var(--color-success)';

    // Update Map
    if (map) {
        const latLng = [loc.lat, loc.lng];
        if (userMarker) {
            userMarker.setLatLng(latLng);
        } else {
            userMarker = L.marker(latLng).addTo(map)
                .bindPopup("You are here").openPopup();
        }
        map.setView(latLng);
    }
}

// Map Logic
function initMap() {
    // Default view (0,0) until GPS kicks in
    map = L.map('map').setView([0, 0], 2);

    // Dark mode tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);
}

// Contact Management
function addContact(name, phone) {
    const newContact = { id: Date.now(), name, phone };
    contacts.push(newContact);
    saveContacts();
    renderContacts();
}

function deleteContact(id) {
    contacts = contacts.filter(c => c.id !== id);
    saveContacts();
    renderContacts();
}

function saveContacts() {
    localStorage.setItem('safeTrackContacts', JSON.stringify(contacts));
}

function renderContacts() {
    // Render Mini List (Dashboard)
    if (contacts.length === 0) {
        activeContactsList.innerHTML = '<li class="empty-state">No contacts added</li>';
    } else {
        activeContactsList.innerHTML = contacts.map(c => `
            <li>
                <span>👤</span>
                <strong>${c.name}</strong>
            </li>
        `).join('');
    }

    // Render Full List (Manager)
    fullContactsList.innerHTML = contacts.map(c => `
        <div class="contact-item">
            <div class="contact-info">
                <strong>${c.name}</strong>
                <span>${c.phone}</span>
            </div>
            <button class="delete-btn" onclick="deleteContact(${c.id})">🗑</button>
        </div>
    `).join('');

    // Expose delete to window as onclick attribute searches global scope
    window.deleteContact = deleteContact;
}

// SOS Logic

function handleSOS() {
    // 1. Check Contact
    if (contacts.length === 0) {
        alert("Please add an emergency contact first in Settings!");
        document.getElementById('settings-modal').classList.remove('hidden');
        return;
    }

    // 2. Prepare Data
    const primaryContact = contacts[0];
    // Sanitize phone: remove all non-digits. 
    // WhatsApp usually requires generic format: user inputs "080..." or "+234...", we want "234..." or "080..." 
    // Ideally user inputs full international code. We'll strip special chars.
    let phone = primaryContact.phone.replace(/[^0-9]/g, '');

    // 3. Prepare Message
    let message = "SOS! I need help.";
    if (currentLocation) {
        const mapsLink = `https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`;
        message += ` My location: ${mapsLink} (Acc: ${Math.round(currentLocation.accuracy)}m)`;
    } else {
        // If no GPS, ask user if they want to proceed
        const proceed = confirm("GPS location is not yet available. Send SOS message without location?");
        if (!proceed) return;
        message += " (GPS signal was unavailable, please call me!)";
    }

    const encodedMsg = encodeURIComponent(message);

    // 4. Trigger Action (Prioritize Reliability)
    // We create a temporary link and click it, which is often more reliable than window.open/href
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    let url;
    if (isMobile) {
        // SMS for mobile
        // iOS requires '&', Android '?'
        const separator = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? '&' : '?';
        url = `sms:${phone}${separator}body=${encodedMsg}`;
    } else {
        // WhatsApp Web for desktop
        url = `https://web.whatsapp.com/send?phone=${phone}&text=${encodedMsg}`;
    }

    // Debug feedback
    statusMsg.textContent = `Launching alert to ${primaryContact.name}...`;
    statusMsg.style.color = 'var(--color-accent)';

    // Execution
    setTimeout(() => {
        const link = document.createElement('a');
        link.href = url;
        // On mobile SMS, target _self (default) works best. 
        // On Desktop WA, target _blank is standard but _self avoids popup blockers.
        if (!isMobile) link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Reset status
        setTimeout(() => {
            statusMsg.textContent = "Ready to track";
            statusMsg.style.color = 'var(--color-text-muted)';
        }, 3000);
    }, 500); // Slight delay for visual feedback
}
