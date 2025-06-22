// js/utils.js

/**
 * Returns the Arabic display name for a given report type.
 * @param {string} type - The report type (e.g., 'sales', 'users', 'financial').
 * @returns {string} The Arabic display name.
 */
export function getTypeName(type) {
    switch(type) {
        case 'sales': return 'مبيعات';
        case 'users': return 'مستخدمين';
        case 'financial': return 'مالي';
        default: return type;
    }
}

/**
 * Formats a Firestore Timestamp or Date object into a readable date string.
 * @param {object} timestamp - The Firestore Timestamp object or a Date object.
 * @returns {string} The formatted date string.
 */
export function formatDate(timestamp) {
    let date;
    if (timestamp && typeof timestamp.toDate === 'function') {
        // It's a Firestore Timestamp
        date = timestamp.toDate();
    } else if (timestamp instanceof Date) {
        // It's already a Date object
        date = timestamp;
    } else {
        return 'تاريخ غير صالح';
    }
    
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('ar-AR', options);
}

/**
 * Displays an error message in a specified container.
 * @param {string} message - The error message to display.
 * @param {string} containerId - The ID of the HTML element where the error should be displayed.
 */
export function showError(message, containerId = 'errorContainer') {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `<div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
            <strong class="font-bold">خطأ!</strong>
            <span class="block sm:inline">${message}</span>
        </div>`;
        console.error('Error:', message);
    } else {
        console.error('Error:', message);
    }
}

/**
 * Creates an HTML string for a report card in list format.
 * @param {object} report - The report object.
 * @returns {string} The HTML string for the report card.
 */
export function createReportCard(report) {
    const typeClass = report.type === 'sales' ? 'sales-badge' : report.type === 'users' ? 'users-badge' : 'financial-badge';
    return `
        <div class="report-card bg-white rounded-lg shadow-sm border border-gray-200 p-4 transition-all duration-200 hover:shadow-md cursor-pointer" data-report-id="${report.id}">
            <div class="flex items-center gap-4">
                <div class="flex-shrink-0">
                    <input type="checkbox" class="report-checkbox w-5 h-5 text-primary-dark bg-gray-100 border-gray-300 rounded focus:ring-primary-medium focus:ring-2" data-report-id="${report.id}">
                </div>
                <div class="flex-grow">
                    <div class="flex justify-between items-center">
                        <div class="flex-grow">
                            <h4 class="text-lg font-semibold text-gray-800 mb-1">${report.name}</h4>
                            <p class="report-date text-sm text-gray-500">تم الإنشاء في: ${formatDate(report.createdAt)}</p>
                        </div>
                        <div class="flex-shrink-0 mr-4">
                            <span class="report-type-badge ${typeClass} text-sm px-3 py-1 rounded-full">${getTypeName(report.type)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Generates and downloads a PDF for a given report with RTL support for Arabic.
 * @param {object} report - The report object to be exported.
 */
export function exportReportAsPdf(report) {
    if (typeof pdfMake === 'undefined') {
        console.error('pdfMake is not loaded.');
        showError('خطأ: مكتبة PDFMake غير محملة.');
        return;
    }

    console.log('Utils: Generating PDF for report:', report.name);

    const docDefinition = {
        content: [
            { text: 'تقرير', style: 'header' },
            { text: `اسم التقرير: ${report.name}`, style: 'body' },
            { text: `نوع التقرير: ${getTypeName(report.type)}`, style: 'body' },
            { text: `تاريخ الإنشاء: ${formatDate(report.createdAt)}`, style: 'body' },
            { text: 'المحتوى:', style: 'subheader' },
            { text: report.content || 'لا يوجد محتوى.', style: 'body' }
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
            }
        },
        defaultStyle: {
            font: 'NotoSansArabic', // Use your custom Arabic font
            alignment: 'right'      // Set default alignment to right
        }
    };

    try {
        pdfMake.createPdf(docDefinition).download(`${report.name}.pdf`);
    } catch (error) {
        console.error('Utils: Error creating PDF:', error);
        showError('حدث خطأ أثناء إنشاء ملف PDF.');
    }
}

/**
 * Exports data to an Excel file.
 * @param {Array<object>} data - The data to export.
 * @param {string} fileName - The name of the Excel file.
 */
export function exportToExcel(data, fileName) {
    if (typeof window.XLSX === 'undefined') {
        showError('خطأ: مكتبة XLSX غير محملة.');
        return;
    }

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, fileName);
}
