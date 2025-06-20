// js/utils.js

/**
 * Helper function to get the localized name of a report type.
 * @param {string} type - The report type (e.g., 'sales', 'users', 'financial').
 * @returns {string} The localized name.
 */
export function getTypeName(type) {
    if (type === 'sales') return 'مبيعات';
    if (type === 'users') return 'مستخدمين';
    if (type === 'financial') return 'مالي';
    return 'غير معروف'; // Default for unknown types
}

/**
 * Helper function to format a Date object into a readable string.
 * @param {Date | firebase.firestore.Timestamp} dateInput - The date object or Firestore Timestamp.
 * @returns {string} The formatted date string.
 */
export function formatDate(dateInput) {
    if (!dateInput) return 'N/A';
    
    let date;
    // Check if it's a Firestore Timestamp and convert if needed
    if (dateInput.toDate && typeof dateInput.toDate === 'function') {
        date = dateInput.toDate();
    } else if (dateInput instanceof Date) {
        date = dateInput;
    } else {
        return 'Invalid Date';
    }

    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('ar-AR', options); // Arabic locale
}

/**
 * Displays an error message in a prominent location, or logs to console if no specific area.
 * @param {string} message - The error message to display.
 * @param {string} [elementId='mainContent'] - The ID of the element where the error should be displayed.
 */
export function showError(message = 'حدث خطأ. يرجى المحاولة لاحقًا.', elementId = 'mainContent') {
    const targetElement = document.getElementById(elementId);
    if (targetElement) {
        targetElement.innerHTML = `<div class="error-message p-4 bg-red-100 text-red-700 border border-red-200 rounded-md text-center">${message}</div>`;
    } else {
        console.error('Error:', message);
    }
}

/**
 * Creates an HTML string for a report card.
 * @param {object} report - The report object.
 * @returns {string} The HTML string for the report card.
 */
export function createReportCard(report) {
    const typeClass = report.type === 'sales' ? 'sales-badge' : report.type === 'users' ? 'users-badge' : 'financial-badge';
    return `
        <div class="report-card flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-200" data-report-id="${report.id}">
            <div>
                <h4 class="text-md font-semibold text-gray-800">${report.name}</h4>
                <p class="report-date text-sm text-gray-500">تم الإنشاء في: ${formatDate(report.createdAt)}</p>
                </div>
            <div class="flex flex-col items-end">
                <span class="report-type-badge ${typeClass} mb-2">${getTypeName(report.type)}</span>
                <div class="flex gap-2">
                    <button data-report-id="${report.id}" data-export-type="pdf" class="export-pdf-btn bg-primary-medium text-white cursor-pointer px-3 py-1 rounded hover:bg-primary-medium-hover transition-colors duration-200">تصدير PDF</button>
                    <button data-report-id="${report.id}" data-export-type="excel" class="export-excel-btn bg-primary-medium text-white px-3 py-1 rounded cursor-pointer hover:bg-primary-medium-hover transition-colors duration-200">تصدير Excel</button>
                    <button data-report-id="${report.id}" class="delete-btn bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition-colors cursor-pointer duration-200">حذف</button>
                </div>
            </div>
        </div>
    `;
}