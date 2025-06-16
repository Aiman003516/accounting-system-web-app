// js/reports.js
import { getTypeName, formatDate, showError, createReportCard } from './utils.js';

let currentReports = []; // Store fetched reports

/**
 * Fetches reports from Firestore and renders them.
 * This function assumes `window.db` (Firestore instance) is globally available from firebase_init.js.
 */
export async function fetchReports() {
    console.log('Reports Module: Attempting to query Firestore for reports...');
    try {
        if (typeof window.db === 'undefined') {
            console.error('Reports Module: Firestore (window.db) is not available. Cannot fetch reports.');
            showError('خطأ: قاعدة البيانات غير متاحة لجلبالتقارير.', 'mainContent'); // Pass elementId
            return;
        }

        const salesReportsContent = document.getElementById('salesReportsContent');
        const userReportsContent = document.getElementById('userReportsContent');

        // IMPORTANT: Check if elements exist before attempting to manipulate them
        if (!salesReportsContent || !userReportsContent) {
            console.error('Reports Module: Reports content DIVs not found in fetchReports. This might indicate a timing issue with HTML loading.');
            // Re-throw or handle as critical error if this happens frequently
            return; // Exit if elements are not ready
        }

        salesReportsContent.innerHTML = '<div class="loading-message">...جاري تحميل تقارير المبيعات</div>';
        userReportsContent.innerHTML = '<div class="loading-message">...جاري تحميل تقارير المستخدمين</div>';

        const querySnapshot = await window.db.collection('reports')
            .orderBy('createdAt', 'desc')
            .limit(10)
            .get();
        
        console.log('Reports Module: Firestore query completed. Documents found:', querySnapshot.size);

        currentReports = [];
        querySnapshot.forEach(doc => {
            currentReports.push({ id: doc.id, ...doc.data() });
        });
        
        renderReports();

    } catch (error) {
        console.error("Reports Module: A CRITICAL ERROR occurred during fetch:", error);
        showError('خطأ فادح أثناء جلب التقارير: ' + error.message, 'mainContent');
    }
}

/**
 * Renders the fetched reports into their respective sections.
 */
function renderReports() {
    console.log('Reports Module: Inside renderReports(). Total reports in array:', currentReports.length);

    const salesReportsContent = document.getElementById('salesReportsContent');
    const userReportsContent = document.getElementById('userReportsContent');

    // IMPORTANT: Double-check if elements exist here too (redundant but safe)
    if (!salesReportsContent || !userReportsContent) {
        console.error('Reports Module: Reports content DIVs not found in renderReports. This should not happen if HTML is loaded.');
        showError('حدث خطأ في عرض التقارير. لم يتم العثور على مناطق المحتوى.', 'mainContent');
        return;
    }

    const salesReports = currentReports.filter(report => report.type === 'sales');
    const userReports = currentReports.filter(report => report.type === 'users');

    if (salesReports.length > 0) {
        salesReportsContent.innerHTML = salesReports.map(report => createReportCard(report)).join('');
    } else {
        salesReportsContent.innerHTML = '<div class="no-reports">لا توجد تقارير مبيعات متاحة</div>';
    }
    
    if (userReports.length > 0) {
        userReportsContent.innerHTML = userReports.map(report => createReportCard(report)).join('');
    } else {
        userReportsContent.innerHTML = '<div class="no-reports">لا توجد تقارير مستخدمين متاحة</div>';
    }
    console.log('Reports Module: Render complete.');

    // Attach event listeners for individual export buttons after rendering
    document.querySelectorAll('.report-card .export-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            // Updated to get reportId more robustly
            const reportId = e.target.closest('.report-card').dataset.reportId; // Assuming you'll add data-report-id to the card
            if (reportId) {
                exportSingleReport(reportId);
            } else {
                console.warn("Reports Module: Could not find reportId for export button.");
            }
        });
    });
}

/**
 * Handles saving a new report to Firestore.
 * @param {object} reportData - The data for the new report.
 * @returns {Promise<boolean>} True if successful, false otherwise.
 */
export async function saveReport(reportData) {
    console.log("Reports Module: Attempting to save report:", reportData);
    try {
        if (typeof window.db === 'undefined') {
            console.error('Reports Module: Firestore (window.db) is not available. Cannot save report.');
            showError('خطأ: قاعدة البيانات غير متاحة لحفظ التقرير.', 'mainContent');
            return false;
        }
        
        // Add a timestamp
        reportData.createdAt = firebase.firestore.FieldValue.serverTimestamp();

        await window.db.collection("reports").add(reportData);
        console.log("Reports Module: Report saved successfully!");
        // Re-fetch and render reports after saving
        await fetchReports(); // Ensure this is awaited so rendering happens after data fetch
        return true; // Indicate success
    } catch (error) {
        console.error("Reports Module: Error saving report:", error);
        showError('فشل حفظ التقرير: ' + error.message, 'mainContent');
        return false; // Indicate failure
    }
}

/**
 * Placeholder for exporting a single report.
 * @param {string} reportId - The ID of the report to export.
 */
export function exportSingleReport(reportId) {
    console.log(`Reports Module: Exporting single report with ID: ${reportId}`);
    const reportToExport = currentReports.find(r => r.id === reportId);
    if (reportToExport) {
        // Example: Export to text file or show details
        alert(`تصدير تقرير: ${reportToExport.name}\nالنوع: ${getTypeName(reportToExport.type)}\nالمحتوى: ${reportToExport.content}`);
    } else {
        showError(`التقرير رقم ${reportId} لم يتم العثور عليه للتصدير.`, 'mainContent');
    }
}

/**
 * Exports all currently displayed reports to PDF.
 */
export function exportPdf() {
    console.log("Reports Module: Exporting all reports to PDF:", currentReports);
    if (typeof window.jspdf === 'undefined') {
        console.error('Reports Module: jsPDF library not loaded for exportPdf.');
        showError('jsPDF library not loaded.', 'mainContent');
        return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(12);
    // For Arabic support in jsPDF, you generally need to embed fonts and use a bidi plugin.
    // This is a basic example and might not render Arabic perfectly without those.
    doc.text("Reports Summary", 10, 10);
    let y = 20;
    currentReports.forEach(report => {
        doc.text(`Name: ${report.name}`, 10, y);
        doc.text(`Type: ${getTypeName(report.type)}`, 10, y + 5);
        doc.text(`Content: ${report.content}`, 10, y + 10);
        doc.text(`Date: ${report.createdAt ? formatDate(report.createdAt) : 'N/A'}`, 10, y + 15);
        y += 25;
        if (y > 280) { // New page if content overflows
            doc.addPage();
            y = 10;
        }
    });
    doc.save('reports.pdf');
    console.log('Reports Module: PDF exported successfully!');
}

/**
 * Exports all currently displayed reports to Excel.
 */
export function exportExcel() {
    console.log("Reports Module: Exporting all reports to Excel:", currentReports);
    if (typeof window.XLSX === 'undefined') {
        console.error('Reports Module: XLSX library not loaded for exportExcel.');
        showError('XLSX library not loaded.', 'mainContent');
        return;
    }
    const data = currentReports.map(report => ({
        Name: report.name,
        Type: getTypeName(report.type),
        Content: report.content,
        Date: report.createdAt ? formatDate(report.createdAt) : 'N/A'
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Reports");
    XLSX.writeFile(wb, "reports.xlsx");
    console.log('Reports Module: Excel exported successfully!');
}

/**
 * Initializes all event listeners and fetches data specifically for the reports page.
 * This function should be called ONLY AFTER the reports-content.html is loaded into the DOM.
 */
export function initializeReportsPage() {
    console.log('Reports Module: Initializing reports page functions and event listeners.');
    
    const createNewReportBtn = document.getElementById('createNewReportBtn');
    const newReportModal = document.getElementById('newReportModal');
    const cancelNewReportBtn = document.getElementById('cancelNewReportBtn');
    const newReportForm = document.getElementById('newReportForm');
    const exportReportsBtn = document.getElementById('exportReportsBtn');
    const exportDropdown = document.getElementById('exportDropdown');
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    const exportExcelBtn = document.getElementById('exportExcelBtn');

    if (createNewReportBtn) {
        createNewReportBtn.onclick = () => {
            newReportModal.classList.remove('hidden');
            if (newReportForm) newReportForm.reset();
            console.log('Reports Module: Create new report button clicked.');
        };
    }
    if (cancelNewReportBtn) {
        cancelNewReportBtn.onclick = () => {
            newReportModal.classList.add('hidden');
            if (newReportForm) newReportForm.reset();
            console.log('Reports Module: Cancel new report button clicked.');
        };
    }
    if (newReportModal) {
        newReportModal.addEventListener('click', (event) => {
            if (event.target === newReportModal) {
                newReportModal.classList.add('hidden');
            }
        });
    }

    if (exportReportsBtn) {
        exportReportsBtn.onclick = (event) => {
            event.stopPropagation();
            exportDropdown.classList.toggle('hidden');
            console.log('Reports Module: Export reports button clicked. Dropdown toggled.');
        };
    }

    if (exportPdfBtn) {
        exportPdfBtn.onclick = (e) => { e.preventDefault(); exportPdf(); if(exportDropdown) exportDropdown.classList.add('hidden'); };
    }
    if (exportExcelBtn) {
        exportExcelBtn.onclick = (e) => { e.preventDefault(); exportExcel(); if(exportDropdown) exportDropdown.classList.add('hidden'); };
    }

    if (newReportForm) {
        newReportForm.onsubmit = async (e) => {
            e.preventDefault();
            console.log('Reports Module: New report form submitted.');
            const reportName = document.getElementById('reportName').value;
            const reportType = document.getElementById('reportType').value;
            const reportContent = document.getElementById('reportContent').value;

            const newReport = {
                name: reportName,
                type: reportType,
                content: reportContent
            };

            const success = await saveReport(newReport);
            if (success) {
                newReportModal.classList.add('hidden');
                newReportForm.reset();
                console.log('Reports Module: Report saved and modal closed.');
            } else {
                // Error message handled by saveReport's showError
            }
        };
    }
    // No longer calling fetchReports() here. main.js will call it after HTML is loaded.
}