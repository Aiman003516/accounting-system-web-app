// js/main.js
import { initializeReportsPage, fetchReports } from './reports.js';
import { initializeDashboardPage } from './dashboard.js';
import { showError } from './utils.js';

// Global state for current page
let currentPage = 'dashboard'; // Default page

// Page titles mapping
const pageTitles = {
    'dashboard': 'لوحة التحكم',
    'reports': 'صفحة التقارير',
    'tasks': 'صفحة المهام',
    'projects': 'صفحة المشاريع',
    'templates': 'صفحة القوالب',
    'clients': 'صفحة العملاء',
    'documents': 'صفحة المستندات',
    'users': 'صفحة المستخدمين',
    'settings': 'صفحة الإعدادات',
    'profile': 'الملف الشخصي',
    'account-settings': 'إعدادات الحساب'
};

/**
 * Loads content into the mainContent div based on the page name.
 * Calls specific initialization functions for each page.
 * @param {string} pageName - The name of the page to load (e.g., 'dashboard', 'reports').
 */
async function loadContent(pageName) {
    try {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) {
            console.error('Main: Main content area not found!');
            return;
        }

        // Show a loader while content is being fetched
        mainContent.innerHTML = '<div class="flex justify-center items-center h-full text-lg text-gray-500">...جاري التحميل</div>';

        const response = await fetch(`${pageName}-content.html`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status} for ${pageName}-content.html`);
        }
        const content = await response.text();
        mainContent.innerHTML = content; // Insert the fetched HTML

        currentPage = pageName; // Update current page state

        // Update the page title based on the loaded content
        const pageTitleElement = document.getElementById('pageTitle');
        if (pageTitleElement) {
            pageTitleElement.textContent = pageTitles[pageName] || 'اللوحة الرئيسية';
        }

        // Call specific initialization functions for the loaded page
        if (pageName === 'dashboard') {
            initializeDashboardPage();
        } else if (pageName === 'reports') {
            // IMPORTANT: Ensure initializeReportsPage() and fetchReports() are called
            // AFTER the reports-content.html has been fully loaded into the DOM.
            initializeReportsPage(); // Initializes event listeners for the new HTML elements
            await fetchReports(); // Fetches and renders reports, awaiting its completion
        } else if (pageName === 'profile') {
            console.log('Main: Profile page loaded. Implement data fetching if necessary.');
        } else if (pageName === 'account-settings') {
            console.log('Main: Account settings page loaded. Implement data fetching if necessary.');
        } else if (pageName === 'settings') {
            console.log('Main: Settings page loaded. Add initialization if required.');
        }
        // Add more conditions for other pages as needed

    } catch (error) {
        console.error('Main: Error loading content for page', pageName, ':', error);
        showError('فشل في تحميل المحتوى. يرجى المحاولة لاحقًا.', 'mainContent');
    }
}

/**
 * Sets the active class on the sidebar link corresponding to the active page.
 * @param {string} activePage - The data-page attribute value of the active link.
 */
function setActiveLink(activePage) {
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('bg-primary-medium');
        link.classList.add('hover:bg-primary-medium-hover');
    });
    const currentActiveLink = document.querySelector(`.sidebar-link[data-page="${activePage}"]`);
    if (currentActiveLink) {
        currentActiveLink.classList.add('bg-primary-medium');
        currentActiveLink.classList.remove('hover:bg-primary-medium-hover');
    }
}

/**
 * Handles user logout.
 */
async function logoutUser() {
    try {
        if (typeof firebase === 'undefined' || typeof firebase.auth === 'undefined') {
            console.error('Main: Firebase Auth is not available. Cannot log out.');
            showError('خطأ في تهيئة Firebase. لا يمكن تسجيل الخروج.', 'mainContent');
            return;
        }
        await firebase.auth().signOut();
        window.location.href = 'login.html'; // Redirect to login page
    } catch (error) {
        console.error('Main: Error logging out:', error);
        showError('فشل تسجيل الخروج. يرجى المحاولة مرة أخرى.', 'mainContent');
    }
}

// --- MAIN APPLICATION INITIALIZATION ---
document.addEventListener('DOMContentLoaded', function() {
    console.log('Main: DOM Content Loaded. Starting overall application.');

    // Firebase Auth State Listener
    firebase.auth().onAuthStateChanged(async user => { // Made the callback async
        if (user) {
            document.body.classList.add('authenticated');
            const userNameDisplay = document.getElementById('userNameDisplay');

            let displayedName = 'مستخدم'; // Default fallback

            if (user.displayName) {
                displayedName = user.displayName;
            } else if (user.email) {
                // Fetch name from Firestore if displayName is not available
                try {
                    // Assuming 'db' is globally available and 'users' is your collection
                    // And document ID matches user.uid, and name field is 'name'
                    const userDoc = await window.db.collection('users').doc(user.uid).get();
                    if (userDoc.exists && userDoc.data().name) {
                        displayedName = userDoc.data().name;
                    } else {
                        // Fallback to email part if Firestore name not found
                        displayedName = user.email.split('@')[0];
                    }
                } catch (firestoreError) {
                    console.error('Main: Error fetching user name from Firestore:', firestoreError);
                    displayedName = user.email.split('@')[0]; // Fallback to email part on error
                }
            }

            if (userNameDisplay) {
                userNameDisplay.textContent = `مرحباً، ${displayedName}`;
            }

            // Load content based on hash or default to dashboard
            const initialRoute = window.location.hash.substring(1) || 'dashboard';
            loadContent(initialRoute); // Loads the initial route or 'dashboard'
            setActiveLink(initialRoute); // Set the sidebar link as active

            // Initialize Weglot after user is authenticated and main content is likely loaded
            if (typeof Weglot !== 'undefined' && !window.weglotInitialized) {
                Weglot.initialize({
                    api_key: 'wg_a912e9603099dd051e0cfc9e289874c7e7'
                });
                window.weglotInitialized = true; // Prevent re-initialization
            }

        } else {
            document.body.classList.remove('authenticated');
            window.location.href = 'login.html'; // Redirect to login
        }
    });

    
    // Sidebar navigation event listeners
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            // Update hash to reflect current page, allowing direct URL access and back/forward navigation
            window.location.hash = page;
            loadContent(page);
            setActiveLink(page);
        });
    });

    // Handle hash change for navigation (allows direct URL URL access to pages)
    window.addEventListener('hashchange', () => {
        const route = window.location.hash.substring(1) || 'dashboard';
        loadContent(route);
        setActiveLink(route);
    });

    // User dropdown functionality
    const userDropdownTrigger = document.getElementById('userDropdownTrigger');
    const userDropdownMenu = document.getElementById('userDropdownMenu');
    if (userDropdownTrigger && userDropdownMenu) {
        userDropdownTrigger.addEventListener('click', function(event) {
            event.stopPropagation(); // Prevent document click from closing it immediately
            userDropdownMenu.classList.toggle('hidden');
        });
        document.addEventListener('click', function(event) {
            if (!userDropdownTrigger.contains(event.target) && !userDropdownMenu.contains(event.target)) {
                userDropdownMenu.classList.add('hidden');
            }
            // Also close export dropdown if open (common pattern)
            const exportDropdown = document.getElementById('exportDropdown');
            if (exportDropdown && !exportDropdown.classList.contains('hidden') && !event.target.closest('#exportReportsBtn')) {
                exportDropdown.classList.add('hidden');
            }
        });
    }

    // Logout buttons
    const logoutButton = document.getElementById('logoutButton');
    const dropdownLogoutButton = document.getElementById('dropdownLogoutButton');

    if (logoutButton) {
        logoutButton.addEventListener('click', async (e) => {
            e.preventDefault();
            await logoutUser();
        });
    }

    if (dropdownLogoutButton) {
        dropdownLogoutButton.addEventListener('click', async (e) => {
            e.preventDefault();
            await logoutUser();
        });
    }
});