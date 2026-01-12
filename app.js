/**
 * Main Application Logic
 */

// State
const state = {
    filters: {
        gender: 'all',
        location: 'all',
        type: 'all'
    }
};

// Utils
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Render Functions
function renderApp() {
    const root = $('#root');
    const path = window.location.pathname;

    // Always render Navbar
    let html = Components.Navbar();

    // Simple Router
    if (path.includes('hostel.html')) {
        // Detail Page Logic handled by specific script in hostel.html, 
        // OR we can unify. For simplicity in this static setup, 
        // let's assume this script is loaded everywhere but checks context.
        // We act largely on the elements present.
    } else if (path.includes('profile.html')) {
        // Profile Page
    } else {
        // Home Page
        html += Components.Carousel();
        html += Components.Filters();
        html += `
            <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div id="hostel-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <!-- Cards injected here -->
                </div>
                <div id="no-results" class="hidden text-center py-20">
                    <h3 class="text-xl font-medium text-gray-500">No accommodations found matching your filters.</h3>
                    <button onclick="resetFilters()" class="mt-4 text-blue-600 hover:underline">Clear all filters</button>
                </div>
            </main>
        `;
    }

    html += Components.Footer();
    root.innerHTML = html;

    // specific post-render calls
    if (!path.includes('hostel.html') && !path.includes('profile.html')) {
        renderListings();
        setupFilters();
        setupCarousel();
    }

    setupMobileMenu();
}

function renderListings() {
    const grid = $('#hostel-grid');
    const noResults = $('#no-results');

    if (!grid) return;

    const filtered = HOSTELS.filter(h => {
        const matchGender = state.filters.gender === 'all' || h.gender === state.filters.gender || h.gender === 'Mixed';
        const matchLocation = state.filters.location === 'all' || h.location === state.filters.location;
        const matchType = state.filters.type === 'all' || h.type === state.filters.type;
        return matchGender && matchLocation && matchType;
    });

    if (filtered.length === 0) {
        grid.innerHTML = '';
        noResults.classList.remove('hidden');
    } else {
        noResults.classList.add('hidden');
        grid.innerHTML = filtered.map(h => Components.HostelCard(h)).join('');
    }
}

function setupFilters() {
    $$('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const group = e.target.parentElement;
            // Deactivate siblings
            group.querySelectorAll('.filter-btn').forEach(b => {
                b.classList.remove('active', 'bg-white', 'shadow-sm', 'text-blue-600');
                b.classList.add('text-gray-500');
            });
            // Activate clicked
            e.target.classList.add('active', 'bg-white', 'shadow-sm', 'text-blue-600');
            e.target.classList.remove('text-gray-500');

            // Update state
            state.filters[e.target.dataset.filter] = e.target.dataset.value;

            // Re-render
            renderListings();
        });
    });
}

function resetFilters() {
    state.filters = { gender: 'all', location: 'all', type: 'all' };
    // Reset UI
    $$('.filter-btn').forEach(btn => {
        if (btn.dataset.value === 'all') {
            btn.click();
        }
    });
}

function setupCarousel() {
    const track = $('.carousel-track');
    if (!track) return;

    let currentSlide = 0;
    const slides = track.children.length;

    const moveToSlide = (index) => {
        track.style.transform = `translateX(-${index * 100}%)`;
        $$('.carousel-dot').forEach((dot, i) => {
            if (i === index) {
                dot.classList.add('bg-white', 'scale-125');
                dot.classList.remove('bg-white/50');
            } else {
                dot.classList.remove('bg-white', 'scale-125');
                dot.classList.add('bg-white/50');
            }
        });
        currentSlide = index;
    };

    // Auto play
    setInterval(() => {
        currentSlide = (currentSlide + 1) % slides;
        moveToSlide(currentSlide);
    }, 5000);

    // Dots interaction
    $$('.carousel-dot').forEach((dot, index) => {
        dot.addEventListener('click', () => moveToSlide(index));
    });
}

function setupMobileMenu() {
    const btn = $('#mobile-menu-btn');
    const menu = $('#mobile-menu');

    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });
    }
}

// Global Username Update
function updateUsernameDisplay() {
    const name = localStorage.getItem('sh_username');
    const display = $('#nav-username');
    if (name && display) {
        display.textContent = name.split(' ')[0]; // First name only
    }
}

// Init when DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    // If root exists, we are in SPA-ish mode or just standard page
    if ($('#root')) {
        renderApp();
    }
    updateUsernameDisplay();
});
