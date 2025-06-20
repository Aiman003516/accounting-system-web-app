// js/reports.js
import { getTypeName, formatDate, showError, createReportCard } from './utils.js';

let currentReports = []; // Store fetched reports
let filteredReports = []; // Initialize filteredReports array, as it's used in the filter function

/**
 * Fetches reports from Firestore and renders them into a single section.
 * This function assumes `window.db` (Firestore instance) is globally available from firebase_init.js.
 */
export async function fetchReports() {
    console.log('Reports Module: Attempting to query Firestore for reports...');
    try {
        if (typeof window.db === 'undefined') {
            console.error('Reports Module: Firestore (window.db) is not available. Cannot fetch reports.');
            showError('خطأ: قاعدة البيانات غير متاحة لجلبالتقارير.', 'mainContent');
            return;
        }

        const generalReportsContent = document.getElementById('generalReportsContent');
        
        if (!generalReportsContent) {
            console.error('Reports Module: General reports content DIV not found in fetchReports. This might indicate a timing issue with HTML loading.');
            return;
        }

        generalReportsContent.innerHTML = '<div class="loading-message">...جاري تحميل التقارير</div>';

        const querySnapshot = await window.db.collection('reports')
            .orderBy('createdAt', 'desc')
            .limit(10)
            .get();
        
        console.log('Reports Module: Firestore query completed. Documents found:', querySnapshot.size);

        currentReports = [];
        querySnapshot.forEach(doc => {
            currentReports.push({ id: doc.id, ...doc.data() });
        });
        
        // After fetching, initialize filteredReports with all currentReports
        filteredReports = [...currentReports]; 
        renderReports();

    } catch (error) {
        console.error("Reports Module: A CRITICAL ERROR occurred during fetch:", error);
        showError('خطأ فادح أثناء جلب التقارير: ' + error.message, 'mainContent');
    }
}

/**
 * Renders the fetched reports into the single general reports section.
 * Renders based on the 'filteredReports' array (or currentReports if no filter is applied).
 */
function renderReports() {
    // Decide which array to render based on whether a filter has been applied
    const reportsToRender = filteredReports.length > 0 || (document.getElementById('reportFilterInput') && document.getElementById('reportFilterInput').value !== '') ? filteredReports : currentReports;

    console.log('Reports Module: Inside renderReports(). Total reports to render:', reportsToRender.length);

    const generalReportsContent = document.getElementById('generalReportsContent');

    if (!generalReportsContent) {
        console.error('Reports Module: General reports content DIV not found in renderReports. This should not happen if HTML is loaded.');
        showError('حدث خطأ في عرض التقارير. لم يتم العثور على مناطق المحتوى.', 'mainContent');
        return;
    }

    if (reportsToRender.length > 0) {
        generalReportsContent.innerHTML = reportsToRender.map(report => createReportCard(report)).join('');
    } else {
        generalReportsContent.innerHTML = '<div class="no-reports text-center text-gray-600 p-4">لا توجد تقارير متاحة حاليًا أو تطابق معايير البحث.</div>';
    }
    console.log('Reports Module: Render complete.');

    // Attach event listeners for individual PDF export buttons
    document.querySelectorAll('.report-card .export-pdf-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const reportId = e.currentTarget.dataset.reportId;
            if (reportId) {
                exportSingleReportPdf(reportId);
            } else {
                console.warn("Reports Module: Could not find reportId for PDF export button.");
            }
        });
    });

    // Attach event listeners for individual Excel export buttons
    document.querySelectorAll('.report-card .export-excel-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const reportId = e.currentTarget.dataset.reportId;
            if (reportId) {
                exportSingleReportExcel(reportId);
            } else {
                console.warn("Reports Module: Could not find reportId for Excel export button.");
            }
        });
    });

    // Attach event listeners for individual delete buttons after rendering
    document.querySelectorAll('.report-card .delete-btn').forEach(button => {
        button.addEventListener('click', async (e) => {
            const reportId = e.target.dataset.reportId;
            if (reportId) {
                if (confirm('هل أنت متأكد أنك تريد حذف هذا التقرير؟')) {
                    await deleteReport(reportId);
                }
            } else {
                console.warn("Reports Module: Could not find reportId for delete button.");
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
        
        reportData.createdAt = firebase.firestore.FieldValue.serverTimestamp();

        await window.db.collection("reports").add(reportData);
        console.log("Reports Module: Report saved successfully!");
        await fetchReports(); 
        return true; 
    } catch (error) {
        console.error("Reports Module: Error saving report:", error);
        showError('فشل حفظ التقرير: ' + error.message, 'mainContent');
        return false; 
    }
}

/**
 * Deletes a report from Firestore.
 * @param {string} reportId - The ID of the report to delete.
 */
export async function deleteReport(reportId) {
    console.log(`Reports Module: Attempting to delete report with ID: ${reportId}`);
    try {
        if (typeof window.db === 'undefined') {
            console.error('Reports Module: Firestore (window.db) is not available. Cannot delete report.');
            showError('خطأ: قاعدة البيانات غير متاحة لحذف التقرير.', 'mainContent');
            return;
        }

        await window.db.collection("reports").doc(reportId).delete();
        console.log(`Reports Module: Report ${reportId} deleted successfully!`);
        await fetchReports();
    } catch (error) {
        console.error(`Reports Module: Error deleting report ${reportId}:`, error);
        showError('فشل حذف التقرير: ' + error.message, 'mainContent');
        if (error.code === 'permission-denied') {
            showError('لا تملك الصلاحيات الكافية لحذف هذا التقرير. يرجى مراجعة مسؤول النظام.', 'mainContent');
        }
    }
}

/**
 * Exports a single report to PDF.
 * @param {string} reportId - The ID of the report to export.
 */
export function exportSingleReportPdf(reportId) {
    console.log(`Reports Module: Exporting single report to PDF with ID: ${reportId}`);
    const reportToExport = currentReports.find(r => r.id === reportId);
    if (!reportToExport) {
        showError(`التقرير رقم ${reportId} لم يتم العثور عليه للتصدير (PDF).`, 'mainContent');
        return;
    }

    if (typeof window.jspdf === 'undefined') {
        console.error('Reports Module: jsPDF library not loaded for exportSingleReportPdf.');
        showError('jsPDF library not loaded.', 'mainContent');
        return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // === START OF ARABIC FONT CONFIGURATION ===
    try {
        // Based on your uploaded file name 'Noto Sans Arabic_Regular.js',
        // the font family name for jsPDF is very likely 'Noto Sans Arabic'.
        doc.setFont('Noto Sans Arabic'); 
        doc.setR2L(true); // Set Right-to-Left for Arabic text
    } catch (e) {
        console.warn("Reports Module: Could not set Arabic font for jsPDF. Ensure font file is loaded correctly and font name is accurate.", e);
        doc.setFont('helvetica'); // Fallback to a default font if custom font fails
        doc.setR2L(false); // Reset to LTR if fallback
    }
    // === END OF ARABIC FONT CONFIGURATION ===
    
    doc.setFontSize(12);
    
    doc.autoTable({
        startY: 20,
        head: [['الخاصية', 'القيمة']],
        body: [
            ['الاسم', reportToExport.name],
            ['النوع', getTypeName(reportToExport.type)],
            ['المحتوى', reportToExport.content],
            ['تاريخ الإنشاء', reportToExport.createdAt ? formatDate(reportToExport.createdAt) : 'N/A']
        ],
        theme: 'grid',
        styles: {
            font: 'Noto Sans Arabic', // Use the Arabic font for table content
            fontSize: 10,
            cellPadding: 3,
            halign: 'right' // Right align for RTL text
        },
        headStyles: { fillColor: [70, 115, 115] },
        columnStyles: {
            0: { cellWidth: 40 },
            1: { cellWidth: 'auto' }
        },
        didDrawPage: function(data) {
            doc.setFontSize(10);
            doc.setTextColor(40);
            doc.text('دفاتر - تقرير فردي (PDF)', data.settings.margin.left, 8, {
                align: 'right', // Align title to right
                lang: 'ar',    // Indicate Arabic language
                font: 'Noto Sans Arabic' // Use the Arabic font for the header text
            });
        }
    });

    doc.save(`report_${reportToExport.id}.pdf`);
    console.log(`Reports Module: Single report ${reportId} exported as PDF successfully!`);
}

/**
 * Exports a single report to Excel.
 * @param {string} reportId - The ID of the report to export.
 */
export function exportSingleReportExcel(reportId) {
    console.log(`Reports Module: Exporting single report to Excel with ID: ${reportId}`);
    const reportToExport = currentReports.find(r => r.id === reportId);
    if (!reportToExport) {
        showError(`التقرير رقم ${reportId} لم يتم العثور عليه للتصدير (Excel).`, 'mainContent');
        return;
    }

    if (typeof window.XLSX === 'undefined') {
        console.error('Reports Module: XLSX library not loaded for exportSingleReportExcel.');
        showError('XLSX library not loaded.', 'mainContent');
        return;
    }

    const data = [{
        'اسم التقرير': reportToExport.name,
        'نوع التقرير': getTypeName(reportToExport.type),
        'محتوى التقرير': reportToExport.content,
        'تاريخ الإنشاء': reportToExport.createdAt ? formatDate(reportToExport.createdAt) : 'N/A'
    }];

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `report_${reportToExport.id}.xlsx`);
    console.log(`Reports Module: Single report ${reportId} exported as Excel successfully!`);
}

// Global export functions - These are retained in case you have a global "Export All" button elsewhere.
// If you don't have a global export button anymore, these functions (and their calls in initializeReportsPage) can be removed.
export function exportPdf() {
    console.log("Reports Module: Exporting all reports to PDF:", currentReports);
    if (typeof window.jspdf === 'undefined') {
        console.error('Reports Module: jsPDF library not loaded for exportPdf.');
        showError('jsPDF library not loaded.', 'mainContent');
        return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // === START OF ARABIC FONT CONFIGURATION ===
    try {
        doc.setFont('Noto Sans Arabic'); // Use the Arabic font for all reports PDF
        doc.setR2L(true); // Set Right-to-Left for Arabic text
    } catch (e) {
        console.warn("Reports Module: Could not set Arabic font for jsPDF in exportPdf. Ensure font file is loaded correctly and font name is accurate.", e);
        doc.setFont('helvetica'); // Fallback
        doc.setR2L(false); // Reset to LTR if fallback
    }
    // === END OF ARABIC FONT CONFIGURATION ===

    doc.setFontSize(12);

    const headers = [['الاسم', 'النوع', 'المحتوى', 'تاريخ الإنشاء']];
    const data = currentReports.map(report => [
        report.name,
        getTypeName(report.type),
        report.content,
        report.createdAt ? formatDate(report.createdAt) : 'N/A'
    ]);

    doc.autoTable({
        head: headers,
        body: data,
        startY: 20,
        theme: 'grid',
        styles: {
            font: 'Noto Sans Arabic', // Use the Arabic font for table content
            fontSize: 10,
            cellPadding: 3,
            halign: 'right' // Right align for RTL text
        },
        headStyles: { fillColor: [70, 115, 115] },
        didDrawPage: function(data) {
            doc.setFontSize(14);
            doc.setTextColor(40);
            doc.text('ملخص جميع التقارير', data.settings.margin.left, 15, {
                align: 'right', // Align title to right
                lang: 'ar',    // Indicate Arabic language
                font: 'Noto Sans Arabic' // Use the Arabic font for the header text
            });
        }
    });

    doc.save('reports_summary.pdf');
    console.log('Reports Module: PDF exported successfully!');
}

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
 * Handles importing an Excel file.
 */
function importExcelFile() {
    console.log('Reports Module: Import Excel button clicked. (Functionality to be implemented)');
    showError('وظيفة استيراد Excel قيد التنفيذ.', 'mainContent'); // Placeholder message
}

/**
 * Filters reports based on search input.
 * Now triggered by a button click.
 * @param {string} filterTerm - The text to search for.
 */
function filterReports(filterTerm) { // Renamed from searchReports to filterReports
    const lowerCaseFilterTerm = filterTerm.toLowerCase();
    filteredReports = currentReports.filter(report => {
        const matchesName = report.name.toLowerCase().includes(lowerCaseFilterTerm);
        const matchesType = getTypeName(report.type).toLowerCase().includes(lowerCaseFilterTerm);
        return matchesName || matchesType; 
    });
    renderReports(); // Re-render reports based on the filtered list
}

/**
 * Initializes all event listeners and fetches data specifically for the reports page.
 * This function should be called ONLY AFTER the reports-content.html is loaded into the DOM.
 */
export function initializeReportsPage() {
    console.log('Reports Module: Initializing reports page functions and event listeners.');
    
    const createNewReportBtn = document.getElementById('createNewReportBtn');
    const importExcelBtn = document.getElementById('importExcelBtn');
    const reportFilterInput = document.getElementById('reportFilterInput');
    const applyFilterBtn = document.getElementById('applyFilterBtn');
    const newReportModal = document.getElementById('newReportModal');
    const cancelNewReportBtn = document.getElementById('cancelNewReportBtn');
    const newReportForm = document.getElementById('newReportForm');
    
    if (createNewReportBtn) {
        createNewReportBtn.onclick = () => {
            newReportModal.classList.remove('hidden');
            if (newReportForm) newReportForm.reset();
            console.log('Reports Module: Create new report button clicked.');
        };
    }

    if (importExcelBtn) {
        importExcelBtn.addEventListener('click', importExcelFile);
    }

    // New: Event listener for Filter button
    if (applyFilterBtn && reportFilterInput) { 
        applyFilterBtn.addEventListener('click', () => {
            filterReports(reportFilterInput.value);
        });
    }

    // Optional: Also allow filtering on 'Enter' key press in the input field
    if (reportFilterInput) {
        reportFilterInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                filterReports(reportFilterInput.value);
            }
        });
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
}