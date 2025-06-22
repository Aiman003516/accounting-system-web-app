// // js/reports.js
// import { getTypeName, formatDate, showError, createReportCard, exportReportAsPdf, exportToExcel } from './utils.js';

// let currentReports = []; // Store fetched reports
// let filteredReports = []; // Initialize filteredReports array
// let selectedReports = new Set(); // Store IDs of selected reports

// /**
//  * Fetches reports from Firestore and renders them.
//  */
// export async function fetchReports() {
//     console.log('Reports Module: Attempting to query Firestore for reports...');
//     try {
//         if (typeof window.db === 'undefined') {
//             console.error('Reports Module: Firestore (window.db) is not available.');
//             showError('خطأ: قاعدة البيانات غير متاحة لجلب التقارير.', 'mainContent');
//             return;
//         }

//         const generalReportsContent = document.getElementById('generalReportsContent');
//         if (!generalReportsContent) {
//             console.error('Reports Module: General reports content DIV not found.');
//             return;
//         }

//         generalReportsContent.innerHTML = '<div class="loading-message">...جاري تحميل التقارير</div>';

//         const querySnapshot = await window.db.collection('reports')
//             .orderBy('createdAt', 'desc')
//             .limit(10)
//             .get();
        
//         currentReports = [];
//         querySnapshot.forEach(doc => {
//             currentReports.push({ id: doc.id, ...doc.data() });
//         });
        
//         filteredReports = [...currentReports]; // Initialize filtered reports with all reports
//         renderReports();
//         console.log('Reports Module: Reports fetched and rendered successfully.');

//     } catch (error) {
//         console.error('Reports Module: Error fetching reports:', error);
//         showError('خطأ فادح أثناء جلب التقارير: ' + error.message, 'mainContent');
//     }
// }

// /**
//  * Renders reports into the general reports section.
//  */
// function renderReports() {
//     const reportsToRender = filteredReports.length > 0 || (document.getElementById('reportSearchBar') && document.getElementById('reportSearchBar').value !== '') ? filteredReports : currentReports;
//     const generalReportsContent = document.getElementById('generalReportsContent');

//     if (!generalReportsContent) return;

//     if (reportsToRender.length > 0) {
//         generalReportsContent.innerHTML = `<h2 class="text-xl font-semibold mb-4">جميع التقارير</h2><div class="space-y-3">${reportsToRender.map(report => createReportCard(report)).join('')}</div>`;
//     } else {
//         generalReportsContent.innerHTML = '<h2 class="text-xl font-semibold mb-4">جميع التقارير</h2><div class="no-reports text-center text-gray-600 p-4">لا توجد تقارير متاحة حاليًا أو تطابق معايير البحث.</div>';
//     }

//     // Re-check selected checkboxes after re-rendering
//     selectedReports.forEach(id => {
//         const checkbox = document.querySelector(`.report-checkbox[data-report-id="${id}"]`);
//         if (checkbox) {
//             checkbox.checked = true;
//         }
//     });
//     updateOptionsButton();
// }

// /**
//  * Saves a new report to Firestore.
//  */
// async function saveNewReport() {
//     const reportName = document.getElementById('reportName').value;
//     const reportType = document.getElementById('reportType').value;
//     const reportContent = document.getElementById('reportContent').value;

//     if (!reportName || !reportType || !reportContent) {
//         showError('الرجاء ملء جميع الحقول المطلوبة.');
//         return;
//     }

//     try {
//         const docRef = await window.db.collection('reports').add({
//             name: reportName,
//             type: reportType,
//             content: reportContent,
//             createdAt: firebase.firestore.FieldValue.serverTimestamp() // Use server timestamp
//         });
//         console.log('Report added with ID: ', docRef.id);
//         // Refresh reports after saving
//         fetchReports();
//         // Close modal and clear form
//         document.getElementById('newReportModal').classList.add('hidden');
//         document.getElementById('newReportForm').reset();
//     } catch (e) {
//         console.error('Error adding document: ', e);
//         showError('خطأ في حفظ التقرير: ' + e.message);
//     }
// }

// /**
//  * Updates the visibility and count of the options button.
//  */
// function updateOptionsButton() {
//     const selectedOptionsContainer = document.getElementById('selectedOptionsContainer');
//     const selectedCount = document.getElementById('selectedCount');
    
//     if (selectedReports.size > 0) {
//         selectedOptionsContainer.classList.remove('hidden');
//         selectedCount.textContent = selectedReports.size;
//     } else {
//         selectedOptionsContainer.classList.add('hidden');
//         document.getElementById('optionsDropdown').classList.add('hidden'); // Hide dropdown if no reports selected
//     }
// }

// /**
//  * Gets the full report objects for the currently selected report IDs.
//  * @returns {Array<object>} An array of selected report objects.
//  */
// function getSelectedReportObjects() {
//     return currentReports.filter(report => selectedReports.has(report.id));
// }

// /**
//  * Exports selected reports to PDF.
//  * @param {Array<object>} selectedReportObjects - Array of report objects to export.
//  */
// function exportSelectedReportsPdf(selectedReportObjects) {
//     if (selectedReportObjects.length === 0) {
//         alert('لا توجد تقارير محددة للتصدير.');
//         return;
//     }

//     console.log('Exporting selected reports to PDF...');

//     const docDefinition = {
//         content: [
//             { text: 'التقارير المحددة', style: 'header' },
//             { text: `تم إنشاء هذا الملف في: ${new Date().toLocaleDateString('ar-AR')}`, style: 'body' },
//             { text: `عدد التقارير: ${selectedReportObjects.length}`, style: 'body' },
//             { text: '\n' }
//         ],
//         styles: {
//             header: {
//                 fontSize: 22,
//                 bold: true,
//                 alignment: 'center',
//                 margin: [0, 0, 0, 20]
//             },
//             subheader: {
//                 fontSize: 16,
//                 bold: true,
//                 alignment: 'right',
//                 margin: [0, 15, 0, 5]
//             },
//             body: {
//                 fontSize: 12,
//                 alignment: 'right',
//                 margin: [0, 0, 0, 5]
//             },
//             reportTitle: {
//                 fontSize: 14,
//                 bold: true,
//                 alignment: 'right',
//                 margin: [0, 10, 0, 5]
//             }
//         },
//         defaultStyle: {
//             font: 'NotoSansArabic',
//             alignment: 'right'
//         }
//     };

//     // Add each selected report to the PDF
//     selectedReportObjects.forEach((report, index) => {
//         docDefinition.content.push(
//             { text: `التقرير ${index + 1}: ${report.name}`, style: 'reportTitle' },
//             { text: `نوع التقرير: ${getTypeName(report.type)}`, style: 'body' },
//             { text: `تاريخ الإنشاء: ${formatDate(report.createdAt)}`, style: 'body' },
//             { text: `المحتوى: ${report.content || 'لا يوجد محتوى.'}`, style: 'body' },
//             { text: '\n' }
//         );
//     });

//     try {
//         pdfMake.createPdf(docDefinition).download('التقارير_المحددة.pdf');
//     } catch (error) {
//         console.error('Error creating PDF for selected reports:', error);
//         alert('حدث خطأ أثناء إنشاء ملف PDF للتقارير المحددة.');
//     }
// }

// /**
//  * Exports selected reports to Excel.
//  * @param {Array<object>} selectedReportObjects - Array of report objects to export.
//  */
// function exportSelectedReportsExcel(selectedReportObjects) {
//     if (selectedReportObjects.length === 0) {
//         alert('لا توجد تقارير محددة للتصدير.');
//         return;
//     }

//     if (typeof window.XLSX === 'undefined') {
//         alert('XLSX library not loaded.');
//         return;
//     }

//     console.log('Exporting selected reports to Excel...');

//     const data = selectedReportObjects.map(report => ({
//         'اسم التقرير': report.name,
//         'نوع التقرير': getTypeName(report.type),
//         'محتوى التقرير': report.content || 'لا يوجد محتوى',
//         'تاريخ الإنشاء': formatDate(report.createdAt)
//     }));

//     exportToExcel(data, 'التقارير_المحددة.xlsx');
// }

// /**
//  * Deletes selected reports.
//  * @param {Array<object>} selectedReportObjects - Array of report objects to delete.
//  */
// async function deleteSelectedReports(selectedReportObjects) {
//     if (selectedReportObjects.length === 0) {
//         alert('لا توجد تقارير محددة للحذف.');
//         return;
//     }

//     if (!confirm(`هل أنت متأكد أنك تريد حذف ${selectedReportObjects.length} تقرير؟`)) {
//         return;
//     }

//     console.log('Deleting selected reports...');

//     try {
//         for (const report of selectedReportObjects) {
//             await window.db.collection('reports').doc(report.id).delete();
//             console.log('Report deleted:', report.id);
//         }
//         selectedReports.clear(); // Clear selection after deletion
//         fetchReports(); // Re-fetch and re-render reports
//         alert('تم حذف التقارير المحددة بنجاح.');
//     } catch (error) {
//         console.error('Error deleting reports:', error);
//         showError('حدث خطأ أثناء حذف التقارير: ' + error.message);
//     }
// }

// /**
//  * Initializes all event listeners for the reports page.
//  */
// export function initializeReportsPage() {
//     console.log('Reports Module: Initializing event listeners...');

//     const mainContent = document.getElementById('mainContent');

//     // Event listener for search bar
//     const reportSearchBar = document.getElementById('reportSearchBar');
//     if (reportSearchBar) {
//         reportSearchBar.addEventListener('input', (event) => {
//             const searchTerm = event.target.value.toLowerCase();
//             filteredReports = currentReports.filter(report => 
//                 report.name.toLowerCase().includes(searchTerm) ||
//                 report.content.toLowerCase().includes(searchTerm)
//             );
//             renderReports();
//         });
//     }

//     // Event listener for 'Create New Report' button
//     const createNewReportBtn = document.getElementById('createNewReportBtn');
//     if (createNewReportBtn) {
//         createNewReportBtn.addEventListener('click', () => {
//             document.getElementById('newReportModal').classList.remove('hidden');
//         });
//     }

//     // Event listener for 'Cancel New Report' button
//     const cancelNewReportBtn = document.getElementById('cancelNewReportBtn');
//     if (cancelNewReportBtn) {
//         cancelNewReportBtn.addEventListener('click', () => {
//             document.getElementById('newReportModal').classList.add('hidden');
//             document.getElementById('newReportForm').reset();
//         });
//     }

//     // Event listener for new report form submission
//     const newReportForm = document.getElementById('newReportForm');
//     if (newReportForm) {
//         newReportForm.addEventListener('submit', (event) => {
//             event.preventDefault();
//             saveNewReport();
//         });
//     }

//     // Handle checkbox changes and card clicks for selection
//     if (mainContent) {
//         mainContent.addEventListener('change', (event) => {
//             if (event.target.classList.contains('report-checkbox')) {
//                 const reportId = event.target.getAttribute('data-report-id');
                
//                 if (event.target.checked) {
//                     selectedReports.add(reportId);
//                 } else {
//                     selectedReports.delete(reportId);
//                 }
                
//                 updateOptionsButton();
//             }
//         });

//         mainContent.addEventListener('click', (event) => {
//             const target = event.target;
            
//             // Handle card click (but not checkbox or other interactive elements)
//             if (target.closest('.report-card') && !target.classList.contains('report-checkbox') && !target.closest('.report-type-badge')) {
//                 const card = target.closest('.report-card');
//                 const checkbox = card.querySelector('.report-checkbox');
//                 const reportId = checkbox.getAttribute('data-report-id');
                
//                 // Toggle checkbox
//                 checkbox.checked = !checkbox.checked;
                
//                 if (checkbox.checked) {
//                     selectedReports.add(reportId);
//                 } else {
//                     selectedReports.delete(reportId);
//                 }
                
//                 updateOptionsButton();
//             }
//         });
//     }

//     // Options button and dropdown functionality
//     const optionsBtn = document.getElementById('optionsBtn');
//     const optionsDropdown = document.getElementById('optionsDropdown');
    
//     if (optionsBtn) {
//         optionsBtn.addEventListener('click', (e) => {
//             e.stopPropagation();
//             optionsDropdown.classList.toggle('hidden');
//         });
//     }

//     // Close dropdown when clicking outside
//     document.addEventListener('click', (e) => {
//         if (optionsDropdown && !e.target.closest('#selectedOptionsContainer')) {
//             optionsDropdown.classList.add('hidden');
//         }
//     });

//     // Dropdown action handlers
//     const exportSelectedPdfBtn = document.getElementById('exportSelectedPdf');
//     const exportSelectedExcelBtn = document.getElementById('exportSelectedExcel');
//     const deleteSelectedBtn = document.getElementById('deleteSelected');

//     if (exportSelectedPdfBtn) {
//         exportSelectedPdfBtn.addEventListener('click', () => {
//             const selectedReportObjects = getSelectedReportObjects();
//             exportSelectedReportsPdf(selectedReportObjects);
//             if (optionsDropdown) optionsDropdown.classList.add('hidden');
//         });
//     }

//     if (exportSelectedExcelBtn) {
//         exportSelectedExcelBtn.addEventListener('click', () => {
//             const selectedReportObjects = getSelectedReportObjects();
//             exportSelectedReportsExcel(selectedReportObjects);
//             if (optionsDropdown) optionsDropdown.classList.add('hidden');
//         });
//     }

//     if (deleteSelectedBtn) {
//         deleteSelectedBtn.addEventListener('click', () => {
//             const selectedReportObjects = getSelectedReportObjects();
//             deleteSelectedReports(selectedReportObjects);
//             if (optionsDropdown) optionsDropdown.classList.add('hidden');
//         });
//     }

//     // Initial fetch and render of reports
//     fetchReports();
// }

// // Ensure initializeReportsPage is called when the DOM is fully loaded
// // This is crucial if reports.js is loaded with defer or async attributes
// document.addEventListener('DOMContentLoaded', initializeReportsPage);


// js/reports.js
import { getTypeName, formatDate, showError, createReportCard, exportReportAsPdf } from './utils.js';

let currentReports = []; // Store fetched reports
let filteredReports = []; // Initialize filteredReports array
let selectedReports = new Set(); // Move selectedReports to module scope

/**
 * Fetches reports from Firestore and renders them.
 */
export async function fetchReports() {
    console.log('Reports Module: Attempting to query Firestore for reports...');
    try {
        if (typeof window.db === 'undefined') {
            console.error('Reports Module: Firestore (window.db) is not available.');
            showError('خطأ: قاعدة البيانات غير متاحة لجلب التقارير.', 'mainContent');
            return;
        }

        const generalReportsContent = document.getElementById('generalReportsContent');
        if (!generalReportsContent) {
            console.error('Reports Module: General reports content DIV not found.');
            return;
        }

        generalReportsContent.innerHTML = '<div class="loading-message">...جاري تحميل التقارير</div>';

        const querySnapshot = await window.db.collection('reports')
            .orderBy('createdAt', 'desc')
            .limit(10)
            .get();
        
        currentReports = [];
        querySnapshot.forEach(doc => {
            currentReports.push({ id: doc.id, ...doc.data() });
        });
        
        filteredReports = [...currentReports];
        renderReports();
        
        console.log('Reports Module: Successfully fetched and rendered reports.');
    } catch (error) {
        console.error('Reports Module: Error fetching reports:', error);
        showError('خطأ في جلب التقارير: ' + error.message, 'generalReportsContent');
    }
}

/**
 * Renders reports into the general reports content area.
 */
function renderReports() {
    const generalReportsContent = document.getElementById('generalReportsContent');
    if (!generalReportsContent) return;

    const reportsToRender = filteredReports.length > 0 || (document.getElementById('reportSearchBar') && document.getElementById('reportSearchBar').value !== '') ? filteredReports : currentReports;

    if (reportsToRender.length > 0) {
        generalReportsContent.innerHTML = `<h2 class="text-xl font-semibold mb-4">جميع التقارير</h2><div class="space-y-3">${reportsToRender.map(report => createReportCard(report)).join('')}</div>`;
    } else {
        generalReportsContent.innerHTML = '<h2 class="text-xl font-semibold mb-4">جميع التقارير</h2><div class="no-reports text-center text-gray-600 p-4">لا توجد تقارير متاحة حاليًا أو تطابق معايير البحث.</div>';
    }

    // Re-check selected checkboxes after re-rendering
    selectedReports.forEach(id => {
        const checkbox = document.querySelector(`.report-checkbox[data-report-id="${id}"]`);
        if (checkbox) {
            checkbox.checked = true;
        }
    });
    updateOptionsButton();
}

/**
 * Updates the visibility and count of the options button and Select All checkbox.
 */
function updateOptionsButton() {
    const selectedOptionsContainer = document.getElementById('selectedOptionsContainer');
    const selectAllContainer = document.getElementById('selectAllContainer');
    const selectedCount = document.getElementById('selectedCount');
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    
    if (selectedReports.size > 0) {
        // Show both Select All and Options when reports are selected
        selectAllContainer.classList.remove('hidden');
        selectedOptionsContainer.classList.remove('hidden');
        selectedCount.textContent = selectedReports.size;
        
        // Update Select All checkbox state
        const totalReports = currentReports.length;
        if (selectedReports.size === totalReports) {
            selectAllCheckbox.checked = true;
            selectAllCheckbox.indeterminate = false;
        } else {
            selectAllCheckbox.checked = false;
            selectAllCheckbox.indeterminate = true; // Show partial selection
        }
    } else {
        // Hide both when no reports are selected
        selectAllContainer.classList.add('hidden');
        selectedOptionsContainer.classList.add('hidden');
        const optionsDropdown = document.getElementById('optionsDropdown');
        if (optionsDropdown) optionsDropdown.classList.add('hidden'); // Hide dropdown if no reports selected
        selectAllCheckbox.checked = false;
        selectAllCheckbox.indeterminate = false;
    }
}

/**
 * Function to get selected report objects
 */
function getSelectedReportObjects() {
    return currentReports.filter(report => selectedReports.has(report.id));
}

/**
 * Searches reports based on the search term.
 * @param {string} searchTerm - The search term to filter reports.
 */
function searchReports(searchTerm) {
    if (!searchTerm.trim()) {
        filteredReports = [...currentReports];
    } else {
        const lowerSearchTerm = searchTerm.toLowerCase();
        filteredReports = currentReports.filter(report => 
            report.name.toLowerCase().includes(lowerSearchTerm) ||
            report.content.toLowerCase().includes(lowerSearchTerm) ||
            getTypeName(report.type).toLowerCase().includes(lowerSearchTerm)
        );
    }
    renderReports();
}

/**
 * Creates a new report and adds it to Firestore.
 * @param {Object} reportData - The report data to create.
 */
async function createReport(reportData) {
    try {
        if (typeof window.db === 'undefined') {
            throw new Error('قاعدة البيانات غير متاحة.');
        }

        const docRef = await window.db.collection('reports').add({
            ...reportData,
            createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
        });

        console.log('Reports Module: Report created with ID:', docRef.id);
        
        // Refresh the reports list
        await fetchReports();
        
        return docRef.id;
    } catch (error) {
        console.error('Reports Module: Error creating report:', error);
        throw error;
    }
}

/**
 * Deletes a report from Firestore.
 * @param {string} reportId - The ID of the report to delete.
 */
async function deleteReport(reportId) {
    try {
        if (typeof window.db === 'undefined') {
            throw new Error('قاعدة البيانات غير متاحة.');
        }

        await window.db.collection('reports').doc(reportId).delete();
        console.log('Reports Module: Report deleted successfully:', reportId);
        
        // Refresh the reports list
        await fetchReports();
    } catch (error) {
        console.error('Reports Module: Error deleting report:', error);
        throw error;
    }
}

/**
 * Exports selected reports to PDF.
 * @param {Array} selectedReportObjects - Array of selected report objects.
 */
function exportSelectedReportsPdf(selectedReportObjects) {
    if (selectedReportObjects.length === 0) {
        alert('لا توجد تقارير محددة للتصدير.');
        return;
    }

    console.log('Reports Module: Exporting selected reports to PDF...');

    const docDefinition = {
        content: [
            { text: 'التقارير المحددة', style: 'header' },
            { text: `تم إنشاء هذا الملف في: ${new Date().toLocaleDateString('ar-AR')}`, style: 'body' },
            { text: `عدد التقارير: ${selectedReportObjects.length}`, style: 'body' },
            { text: '\n' }
        ],
        styles: {
            header: {
                fontSize: 22,
                bold: true,
                alignment: 'center',
                margin: [0, 0, 0, 20]
            },
            subheader: {
                fontSize: 16,
                bold: true,
                alignment: 'right',
                margin: [0, 15, 0, 5]
            },
            body: {
                fontSize: 12,
                alignment: 'right',
                margin: [0, 0, 0, 5]
            },
            reportTitle: {
                fontSize: 14,
                bold: true,
                alignment: 'right',
                margin: [0, 10, 0, 5]
            }
        },
        defaultStyle: {
            font: 'NotoSansArabic',
            alignment: 'right'
        }
    };

    // Add each selected report to the PDF
    selectedReportObjects.forEach((report, index) => {
        docDefinition.content.push(
            { text: `التقرير ${index + 1}: ${report.name}`, style: 'reportTitle' },
            { text: `نوع التقرير: ${getTypeName(report.type)}`, style: 'body' },
            { text: `تاريخ الإنشاء: ${formatDate(report.createdAt)}`, style: 'body' },
            { text: `المحتوى: ${report.content || 'لا يوجد محتوى.'}`, style: 'body' },
            { text: '\n' }
        );
    });

    try {
        pdfMake.createPdf(docDefinition).download('التقارير_المحددة.pdf');
    } catch (error) {
        console.error('Reports Module: Error creating PDF for selected reports:', error);
        showError('حدث خطأ أثناء إنشاء ملف PDF للتقارير المحددة.');
    }
}

/**
 * Exports selected reports to Excel.
 * @param {Array} selectedReportObjects - Array of selected report objects.
 */
function exportSelectedReportsExcel(selectedReportObjects) {
    if (selectedReportObjects.length === 0) {
        alert('لا توجد تقارير محددة للتصدير.');
        return;
    }

    if (typeof window.XLSX === 'undefined') {
        showError('XLSX library not loaded.');
        return;
    }

    console.log('Reports Module: Exporting selected reports to Excel...');

    const data = selectedReportObjects.map(report => ({
        'اسم التقرير': report.name,
        'نوع التقرير': getTypeName(report.type),
        'محتوى التقرير': report.content || 'لا يوجد محتوى',
        'تاريخ الإنشاء': formatDate(report.createdAt)
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "التقارير المحددة");
    XLSX.writeFile(wb, 'التقارير_المحددة.xlsx');
}

/**
 * Deletes selected reports.
 * @param {Array} selectedReportObjects - Array of selected report objects.
 */
async function deleteSelectedReports(selectedReportObjects) {
    if (selectedReportObjects.length === 0) {
        alert('لا توجد تقارير محددة للحذف.');
        return;
    }

    const confirmDelete = confirm(`هل أنت متأكد أنك تريد حذف ${selectedReportObjects.length} تقرير؟ هذا الإجراء لا يمكن التراجع عنه.`);
    
    if (!confirmDelete) return;

    try {
        console.log('Reports Module: Deleting selected reports...');
        
        // Delete each selected report
        for (const report of selectedReportObjects) {
            await deleteReport(report.id);
        }
        
        console.log('Reports Module: Successfully deleted selected reports.');
        
        // Clear selection and refresh
        selectedReports.clear();
        updateOptionsButton();
        
    } catch (error) {
        console.error('Reports Module: Error deleting selected reports:', error);
        showError('حدث خطأ أثناء حذف التقارير المحددة: ' + error.message);
    }
}

/**
 * Initializes all event listeners and functionality for the reports page.
 */
export function initializeReportsPage() {
    console.log('Reports Module: Initializing reports page...');

    const mainContent = document.getElementById('mainContent');
    if (!mainContent) {
        console.error('Reports Module: Main content area not found.');
        return;
    }

    // Search functionality
    const reportSearchBar = document.getElementById('reportSearchBar');
    if (reportSearchBar) {
        reportSearchBar.addEventListener('input', (event) => {
            searchReports(event.target.value);
        });
    }

    // Handle checkbox changes
    mainContent.addEventListener('change', (event) => {
        if (event.target.classList.contains('report-checkbox')) {
            const reportId = event.target.getAttribute('data-report-id');
            
            if (event.target.checked) {
                selectedReports.add(reportId);
            } else {
                selectedReports.delete(reportId);
            }
            
            updateOptionsButton();
        }
    });

    // Handle card clicks
    mainContent.addEventListener('click', (event) => {
        const target = event.target;
        
        // Handle card click (but not checkbox or other interactive elements)
        if (target.closest('.report-card') && !target.classList.contains('report-checkbox')) {
            const card = target.closest('.report-card');
            const checkbox = card.querySelector('.report-checkbox');
            const reportId = checkbox.getAttribute('data-report-id');
            
            // Toggle checkbox
            checkbox.checked = !checkbox.checked;
            
            if (checkbox.checked) {
                selectedReports.add(reportId);
            } else {
                selectedReports.delete(reportId);
            }
            
            updateOptionsButton();
        }
    });

    // Options button and dropdown functionality
    const optionsBtn = document.getElementById('optionsBtn');
    const optionsDropdown = document.getElementById('optionsDropdown');
    
    if (optionsBtn) {
        optionsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            optionsDropdown.classList.toggle('hidden');
        });
    }

    // Select All checkbox functionality
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                // Select all reports
                currentReports.forEach(report => {
                    selectedReports.add(report.id);
                    const checkbox = document.querySelector(`.report-checkbox[data-report-id="${report.id}"]`);
                    if (checkbox) {
                        checkbox.checked = true;
                    }
                });
            } else {
                // Deselect all reports
                selectedReports.clear();
                document.querySelectorAll('.report-checkbox').forEach(checkbox => {
                    checkbox.checked = false;
                });
            }
            updateOptionsButton();
        });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#selectedOptionsContainer')) {
            if (optionsDropdown) optionsDropdown.classList.add('hidden');
        }
    });

    // Dropdown action handlers
    const exportSelectedPdfBtn = document.getElementById('exportSelectedPdf');
    const exportSelectedExcelBtn = document.getElementById('exportSelectedExcel');
    const deleteSelectedBtn = document.getElementById('deleteSelected');

    if (exportSelectedPdfBtn) {
        exportSelectedPdfBtn.addEventListener('click', () => {
            const selectedReportObjects = getSelectedReportObjects();
            exportSelectedReportsPdf(selectedReportObjects);
            if (optionsDropdown) optionsDropdown.classList.add('hidden');
        });
    }

    if (exportSelectedExcelBtn) {
        exportSelectedExcelBtn.addEventListener('click', () => {
            const selectedReportObjects = getSelectedReportObjects();
            exportSelectedReportsExcel(selectedReportObjects);
            if (optionsDropdown) optionsDropdown.classList.add('hidden');
        });
    }

    if (deleteSelectedBtn) {
        deleteSelectedBtn.addEventListener('click', () => {
            const selectedReportObjects = getSelectedReportObjects();
            deleteSelectedReports(selectedReportObjects);
            if (optionsDropdown) optionsDropdown.classList.add('hidden');
        });
    }

    // New report modal functionality
    const createNewReportBtn = document.getElementById('createNewReportBtn');
    const newReportModal = document.getElementById('newReportModal');
    const cancelNewReportBtn = document.getElementById('cancelNewReportBtn');
    const newReportForm = document.getElementById('newReportForm');

    if (createNewReportBtn && newReportModal) {
        createNewReportBtn.addEventListener('click', () => {
            newReportModal.classList.remove('hidden');
        });
    }

    if (cancelNewReportBtn && newReportModal) {
        cancelNewReportBtn.addEventListener('click', () => {
            newReportModal.classList.add('hidden');
            if (newReportForm) newReportForm.reset();
        });
    }

    if (newReportForm) {
        newReportForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(e.target);
            const reportData = {
                name: document.getElementById('reportName').value,
                type: document.getElementById('reportType').value,
                content: document.getElementById('reportContent').value
            };

            try {
                await createReport(reportData);
                newReportModal.classList.add('hidden');
                newReportForm.reset();
                console.log('Reports Module: New report created successfully.');
            } catch (error) {
                showError('خطأ في إنشاء التقرير: ' + error.message);
            }
        });
    }

    // Initial fetch and render of reports
    fetchReports();
}

// Ensure initializeReportsPage is called when the DOM is fully loaded
// This is crucial if reports.js is loaded with defer or async attributes
document.addEventListener('DOMContentLoaded', initializeReportsPage);
