let services = [];
let reservations = [];
let currentAdmin = null;

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        await loadServices();
        await loadReservations();
        setupEventListeners();
        renderServices();
        updateServiceSelect();
        renderReservations();
        setupUIInteractions();
        console.log('Application initialized successfully');
    } catch (error) {
        console.error('Error initializing application:', error);
        showAlert('Error initializing application', 'danger');
    }
}

async function loadServices() {
    const storedServices = localStorage.getItem('tourismServices');
    if (storedServices) {
        services = JSON.parse(storedServices);
    } else {
        try {
            const response = await fetch('services.json', { cache: 'no-store' });
            if (!response.ok) throw new Error('Failed to load services.json');
            const data = await response.json();
            services = Array.isArray(data) ? data : (data.services || []);
            if (!services || services.length === 0) {
                throw new Error('services.json is empty or invalid');
            }
            await saveServices();
        } catch (error) {
            console.warn('Falling back to default services:', error);
            services = [
                {
                    id: 1,
                    title: 'Tropical Paradise Getaway',
                    description: 'Experience the ultimate tropical vacation with pristine beaches, crystal clear waters, and luxury accommodations.',
                    price: 1299.99,
                    photo: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80'
                },
                {
                    id: 2,
                    title: 'Mountain Adventure Expedition',
                    description: 'Embark on an exciting mountain adventure with hiking, climbing, and breathtaking views.',
                    price: 899.99,
                    photo: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80'
                },
                {
                    id: 3,
                    title: 'Cultural Heritage Tour',
                    description: 'Immerse yourself in rich cultural experiences with guided tours of historical sites and local traditions.',
                    price: 649.99,
                    photo: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2071&q=80'
                }
            ];
            await saveServices();
        }
    }
}

async function loadReservations() {
    const storedReservations = localStorage.getItem('tourismReservations');
    if (storedReservations) {
        reservations = JSON.parse(storedReservations);
    } else {
        reservations = [];
    }
}

async function saveServices() {
    try {
        localStorage.setItem('tourismServices', JSON.stringify(services));
    } catch (error) {
        console.error('Error saving services:', error);
        throw error;
    }
}

async function saveReservations() {
    try {
        localStorage.setItem('tourismReservations', JSON.stringify(reservations));
    } catch (error) {
        console.error('Error saving reservations:', error);
        throw error;
    }
}

function setupEventListeners() {
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    if (adminLoginBtn) {
        adminLoginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showAdminLoginModal();
        });
    }

    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }

    const reservationForm = document.getElementById('reservationForm');
    if (reservationForm) {
        reservationForm.addEventListener('submit', handleReservationSubmit);
    }

    const addServiceForm = document.getElementById('addServiceForm');
    if (addServiceForm) {
        addServiceForm.addEventListener('submit', handleAddService);
    }

    const addServiceBtn = document.getElementById('addServiceBtn');
    if (addServiceBtn) {
        addServiceBtn.addEventListener('click', function() {
            showAddServiceModal();
        });
    }

    const navLinks = document.querySelectorAll('a[href^="#"]');
    for (let i = 0; i < navLinks.length; i++) {
        const link = navLinks[i];
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }

    const socialLinks = document.querySelectorAll('.social-link');
    for (let i = 0; i < socialLinks.length; i++) {
        const link = socialLinks[i];
        link.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.1)';
        });
        link.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    }
}

function showAdminLoginModal() {
    const modal = new bootstrap.Modal(document.getElementById('adminLoginModal'));
    modal.show();
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    if (username === 'admin' && password === 'admin123') {
        currentAdmin = { username: username };
        showAlert('Admin login successful!', 'success');
        const loginModal = bootstrap.Modal.getInstance(document.getElementById('adminLoginModal'));
        loginModal.hide();
        showAdminDashboard();
    } else {
        showAlert('Invalid credentials. Please try again.', 'danger');
    }
}

function showAdminDashboard() {
    const modal = new bootstrap.Modal(document.getElementById('adminDashboardModal'));
    modal.show();
    renderReservations();
}

async function handleReservationSubmit(e) {
    e.preventDefault();
    try {
        const formData = {
            id: Date.now(),
            firstName: document.getElementById('firstName').value,
            lastName: document.getElementById('lastName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            serviceId: parseInt(document.getElementById('serviceSelect').value),
            date: document.getElementById('date').value,
            guests: parseInt(document.getElementById('guests').value),
            specialRequests: document.getElementById('specialRequests').value,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        if (!validateReservationForm(formData)) {
            return;
        }
        reservations.push(formData);
        await saveReservations();
        e.target.reset();
        showAlert('Reservation submitted successfully! We will contact you soon.', 'success');
        if (currentAdmin) {
            renderReservations();
        }
    } catch (error) {
        console.error('Error submitting reservation:', error);
        showAlert('Error submitting reservation. Please try again.', 'danger');
    }
}

function validateReservationForm(data) {
    if (!data.firstName || !data.lastName || !data.email || !data.phone || !data.serviceId || !data.date || !data.guests) {
        showAlert('Please fill in all required fields.', 'warning');
        return false;
    }
    if (data.guests < 1 || data.guests > 10) {
        showAlert('Number of guests must be between 1 and 10.', 'warning');
        return false;
    }
    const selectedDate = new Date(data.date);
    const today = new Date();
    selectedDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
        showAlert('Please select a future date.', 'warning');
        return false;
    }
    return true;
}

async function handleAddService(e) {
    e.preventDefault();
    try {
        const newService = {
            id: Date.now(),
            title: document.getElementById('serviceTitle').value,
            description: document.getElementById('serviceDescription').value,
            price: parseFloat(document.getElementById('servicePrice').value),
            photo: document.getElementById('servicePhoto').value
        };
        if (!validateServiceForm(newService)) {
            return;
        }
        services.push(newService);
        await saveServices();
        e.target.reset();
        const modal = bootstrap.Modal.getInstance(document.getElementById('addServiceModal'));
        modal.hide();
        renderServices();
        updateServiceSelect();
        showAlert('Service added successfully!', 'success');
    } catch (error) {
        console.error('Error adding service:', error);
        showAlert('Error adding service. Please try again.', 'danger');
    }
}

function validateServiceForm(data) {
    if (!data.title || !data.description || !data.price || !data.photo) {
        showAlert('Please fill in all fields.', 'warning');
        return false;
    }
    if (data.price <= 0) {
        showAlert('Price must be greater than 0.', 'warning');
        return false;
    }
    return true;
}

function showAddServiceModal() {
    const modal = new bootstrap.Modal(document.getElementById('addServiceModal'));
    modal.show();
}

function renderServices() {
    const servicesContainer = document.getElementById('servicesContainer');
    if (!servicesContainer) return;
    servicesContainer.innerHTML = '';
    for (let i = 0; i < services.length; i++) {
        const service = services[i];
        const serviceCard = createServiceCard(service);
        servicesContainer.appendChild(serviceCard);
    }
}

function createServiceCard(service) {
    const col = document.createElement('div');
    col.className = 'col-lg-4 col-md-6 mb-4';
    col.innerHTML = `
        <div class="service-card hover-lift">
            <img src="${service.photo}" alt="${service.title}" class="card-img-top">
            <div class="card-body">
                <h5 class="card-title">${service.title}</h5>
                <p class="card-text">${service.description}</p>
                <div class="d-flex justify-content-between align-items-center">
                    <span class="price">$${service.price.toFixed(2)}</span>
                    <button class="btn btn-primary btn-sm" onclick="selectService(${service.id})">
                        Book Now
                    </button>
                </div>
            </div>
        </div>
    `;
    return col;
}

function selectService(serviceId) {
    const serviceSelect = document.getElementById('serviceSelect');
    if (serviceSelect) {
        serviceSelect.value = serviceId;
        document.getElementById('reservation').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function updateServiceSelect() {
    const serviceSelect = document.getElementById('serviceSelect');
    if (!serviceSelect) return;
    serviceSelect.innerHTML = '<option value="">Choose a service...</option>';
    for (let i = 0; i < services.length; i++) {
        const service = services[i];
        const option = document.createElement('option');
        option.value = service.id;
        option.textContent = `${service.title} - $${service.price.toFixed(2)}`;
        serviceSelect.appendChild(option);
    }
}

function renderReservations() {
    const tableBody = document.getElementById('reservationsTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';
    if (reservations.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="text-center">No reservations found</td></tr>';
        return;
    }
    for (let i = 0; i < reservations.length; i++) {
        const reservation = reservations[i];
        const row = createReservationRow(reservation);
        tableBody.appendChild(row);
    }
}

function findServiceById(id) {
    for (let i = 0; i < services.length; i++) {
        if (services[i].id === id) return services[i];
    }
    return null;
}

function findReservationIndexById(id) {
    for (let i = 0; i < reservations.length; i++) {
        if (reservations[i].id === id) return i;
    }
    return -1;
}

function createReservationRow(reservation) {
    const row = document.createElement('tr');
    const service = findServiceById(reservation.serviceId);
    const serviceName = service ? service.title : 'Unknown Service';
    const formattedDate = new Date(reservation.date).toLocaleDateString();
    const status = reservation.status ? reservation.status.toLowerCase() : 'pending';
    const statusBadge = `<span class="status-badge status-${status}">${status}</span>`;
    let actionButtons = '';
    switch(status) {
        case 'pending':
            actionButtons = `
                <button class="btn btn-success btn-sm me-1" onclick="changeReservationStatus(${reservation.id}, 'confirmed')" title="Confirm Reservation">
                    <i class="fas fa-check"></i> Confirm
                </button>
                <button class="btn btn-danger btn-sm" onclick="changeReservationStatus(${reservation.id}, 'cancelled')" title="Cancel Reservation">
                    <i class="fas fa-times"></i> Cancel
                </button>
            `;
            break;
        case 'confirmed':
            actionButtons = `
                <button class="btn btn-danger btn-sm me-1" onclick="changeReservationStatus(${reservation.id}, 'cancelled')" title="Cancel Reservation">
                    <i class="fas fa-times"></i> Cancel
                </button>
                <button class="btn btn-warning btn-sm" onclick="changeReservationStatus(${reservation.id}, 'pending')" title="Reopen to Pending">
                    <i class="fas fa-undo"></i> Reopen
                </button>
            `;
            break;
        case 'cancelled':
            actionButtons = `
                <button class="btn btn-warning btn-sm" onclick="changeReservationStatus(${reservation.id}, 'pending')" title="Reopen to Pending">
                    <i class="fas fa-undo"></i> Reopen
                </button>
            `;
            break;
        default:
            actionButtons = `
                <button class="btn btn-success btn-sm me-1" onclick="changeReservationStatus(${reservation.id}, 'confirmed')" title="Confirm Reservation">
                    <i class="fas fa-check"></i> Confirm
                </button>
                <button class="btn btn-danger btn-sm" onclick="changeReservationStatus(${reservation.id}, 'cancelled')" title="Cancel Reservation">
                    <i class="fas fa-times"></i> Cancel
                </button>
            `;
    }
    row.innerHTML = `
        <td>${reservation.id}</td>
        <td>${reservation.firstName} ${reservation.lastName}</td>
        <td>${reservation.email}</td>
        <td>${serviceName}</td>
        <td>${formattedDate}</td>
        <td>${reservation.guests}</td>
        <td>${statusBadge}</td>
        <td>${actionButtons}</td>
    `;
    return row;
}

async function changeReservationStatus(reservationId, newStatus) {
    try {
        const id = typeof reservationId === 'string' ? parseInt(reservationId) : reservationId;
        const reservationIndex = findReservationIndexById(id);
        if (reservationIndex === -1) {
            showAlert('Reservation not found!', 'danger');
            return;
        }
        const updatedStatus = newStatus.toLowerCase();
        reservations[reservationIndex].status = updatedStatus;
        await saveReservations();
        renderReservations();
        const statusText = updatedStatus.charAt(0).toUpperCase() + updatedStatus.slice(1);
        showAlert(`Reservation ${statusText.toLowerCase()} successfully!`, 'success');
    } catch (error) {
        console.error('Error changing reservation status:', error);
        showAlert('Error updating reservation status. Please try again.', 'danger');
    }
}

function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alertDiv);
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function setupUIInteractions() {
    const buttons = document.querySelectorAll('.btn');
    for (let i = 0; i < buttons.length; i++) {
        const button = buttons[i];
        button.addEventListener('click', function() {
            if (!this.classList.contains('btn-close')) {
                if (!this.getAttribute('data-original-text')) {
                    this.setAttribute('data-original-text', this.innerHTML);
                }
                this.innerHTML = '<span class="loading"></span> Loading...';
                setTimeout(() => {
                    this.innerHTML = this.getAttribute('data-original-text');
                }, 1000);
            }
        });
    }

    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const heroSection = document.querySelector('.hero-section');
        if (heroSection) {
            const rate = scrolled * -0.5;
            heroSection.style.transform = `translateY(${rate}px)`;
        }
    });

    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver(function(entries) {
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        }
    }, observerOptions);

    const serviceCards = document.querySelectorAll('.service-card');
    for (let i = 0; i < serviceCards.length; i++) {
        const card = serviceCards[i];
        observer.observe(card);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        loadServices,
        loadReservations,
        saveServices,
        saveReservations,
        validateReservationForm,
        validateServiceForm,
        formatCurrency,
        formatDate
    };
} 