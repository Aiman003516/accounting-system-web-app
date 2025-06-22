// js/pdfmake_fonts.js
(function () {
    function setupFonts() {
        if (typeof pdfMake !== 'undefined') {
            pdfMake.fonts = {
                // Configure your Arabic font with corrected paths
                NotoSansArabic: {
                    normal: 'NotoSansArabic-Regular.ttf',      // Use font name from vfs
                    bold: 'NotoSansArabic-Bold.ttf',          // Use font name from vfs
                    italics: 'NotoSansArabic-Regular.ttf',    // Fallback
                    bolditalics: 'NotoSansArabic-Bold.ttf'    // Fallback
                },
                // Keep the default Roboto font for any non-Arabic text
                Roboto: {
                    normal: 'Roboto-Regular.ttf',
                    bold: 'Roboto-Medium.ttf',
                    italics: 'Roboto-Italic.ttf',
                    bolditalics: 'Roboto-MediumItalic.ttf'
                }
            };
            console.log('pdfMake fonts configured successfully.');
        } else {
            console.warn('pdfMake not available when trying to configure fonts');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupFonts);
    } else {
        // If DOM is already loaded, run the setup
        setupFonts();
    }
})();