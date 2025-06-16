// js/dashboard.js
import { showError, formatDate } from './utils.js';

/**
 * Fetches and displays the total number of users.
 * This function assumes `window.db` (Firestore instance) is globally available from firebase_init.js.
 */
export async function fetchTotalUsers() {
    try {
        if (typeof window.db === 'undefined') {
            console.error('Dashboard Module: Firestore (db) is not available. Ensure firebase_init.js is loaded correctly.');
            showError('خطأ: قاعدة البيانات غير متاحة لجلبالإحصائيات.', 'totalUsers'); // Pass elementId for specific error
            return;
        }
        const totalUsersElement = document.getElementById('totalUsers');
        if (!totalUsersElement) return;

        const statsDoc = await window.db.collection("dashboardStats").doc("counts").get();
        if (statsDoc.exists) {
            const data = statsDoc.data();
            totalUsersElement.textContent = (data.totalUsers || 0).toLocaleString('ar-EG');
        } else {
            totalUsersElement.textContent = 'N/A';
        }
    } catch (error) {
        console.error('Dashboard Module: Error fetching total users:', error);
        const totalUsersElement = document.getElementById('totalUsers');
        if (totalUsersElement) totalUsersElement.textContent = 'خطأ';
    }
}

/**
 * Fetches and displays recent activities.
 * This function assumes `window.db` (Firestore instance) is globally available from firebase_init.js.
 */
export async function fetchRecentActivities() {
    try {
        if (typeof window.db === 'undefined') {
            console.error('Dashboard Module: Firestore (db) is not available. Ensure firebase_init.js is loaded correctly.');
            showError('خطأ: قاعدة البيانات غير متاحة لجلبالأنشطة الأخيرة.', 'recentActivityTable');
            return;
        }
        const tbody = document.querySelector('#recentActivityTable tbody');
        if (!tbody) return;

        const activitiesSnapshot = await window.db.collection("activities")
            .orderBy("timestamp", "desc")
            .limit(5)
            .get();

        tbody.innerHTML = ''; // Clear previous content

        if (activitiesSnapshot.empty) {
            tbody.innerHTML = '<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">لا توجد أنشطة حديثة.</td></tr>';
            return;
        }

        activitiesSnapshot.forEach(doc => {
            const activity = doc.data();
            const date = activity.timestamp ? formatDate(activity.timestamp).split('،')[0] : 'N/A'; // Extract date part
            const time = activity.timestamp ? formatDate(activity.timestamp).split('،')[1]?.trim() : 'N/A'; // Extract time part

            const row = `
                <tr>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-800">${activity.description || 'لا يوجد وصف'}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-800">${activity.user || 'مجهول'}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-800">${date}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-800">${time}</td>
                </tr>
            `;
            tbody.innerHTML += row;
        });

    } catch (error) {
        console.error('Dashboard Module: Error fetching recent activities:', error);
        const tbody = document.querySelector('#recentActivityTable tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="px-6 py-4 text-center text-red-500">خطأ في تحميل الأنشطة.</td></tr>';
    }
}

/**
 * Initializes the dashboard page by fetching and displaying relevant data.
 */
export function initializeDashboardPage() {
    console.log('Dashboard Module: Initializing dashboard page.');
    fetchTotalUsers();
    fetchRecentActivities();
}
