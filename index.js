// DOM Elements
const form = document.getElementById('certificateForm');
const studentNameInput = document.getElementById('studentName');
const collegeNameInput = document.getElementById('collegeName');
const workshopNameInput = document.getElementById('workshopName');
const completionDateInput = document.getElementById('completionDate');
const templateSelect = document.getElementById('certificateTemplate');

const certStudentName = document.getElementById('certStudentName');
const certCollegeName = document.getElementById('certCollegeName');
const certWorkshopName = document.getElementById('certWorkshopName');
const certCompletionDate = document.getElementById('certCompletionDate');

const certificate = document.getElementById('certificate');
const btnDownload = document.getElementById('btnDownload');
const btnPrint = document.getElementById('btnPrint');

// Event Listeners
form.addEventListener('submit', (e) => {
    e.preventDefault();
    generateCertificate();
});

studentNameInput.addEventListener('input', updateCertificate);
collegeNameInput.addEventListener('input', updateCertificate);
workshopNameInput.addEventListener('input', updateCertificate);
completionDateInput.addEventListener('input', updateCertificate);
templateSelect.addEventListener('change', changeTemplate);

btnDownload.addEventListener('click', downloadPDF);
btnPrint.addEventListener('click', printCertificate);

// Generate Certificate
function generateCertificate() {
    const studentName = studentNameInput.value.trim();
    const collegeName = collegeNameInput.value.trim();
    const workshopName = workshopNameInput.value.trim();
    const completionDate = completionDateInput.value;

    if (!studentName || !collegeName || !workshopName || !completionDate) {
        alert('Please fill in all required fields');
        return;
    }

    updateCertificate();
    enableActionButtons();
}

// Update Certificate Content
function updateCertificate() {
    const studentName = studentNameInput.value || 'Student Name';
    const collegeName = collegeNameInput.value || 'College Name';
    const workshopName = workshopNameInput.value || 'Workshop Name';
    const completionDate = completionDateInput.value
        ? formatDate(completionDateInput.value)
        : 'Date';

    certStudentName.textContent = studentName;
    certCollegeName.textContent = collegeName;
    certWorkshopName.textContent = workshopName;
    certCompletionDate.textContent = completionDate;
}

// Format Date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', options);
}

// Change Certificate Template
function changeTemplate() {
    const selectedTemplate = templateSelect.value;
    
    certificate.classList.remove('modern', 'gold', 'sunset', 'forest');
    certificate.classList.add(selectedTemplate);
}

// Enable Action Buttons
function enableActionButtons() {
    btnDownload.disabled = false;
    btnPrint.disabled = false;
}

// Download as PDF using HTML2Canvas and jsPDF
async function downloadPDF() {
    try {
        btnDownload.disabled = true;
        btnDownload.textContent = '⏳ Generating...';

        // Load external libraries
        const script1 = await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
        const script2 = await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');

        const canvas = await html2canvas(certificate, {
            backgroundColor: null,
            scale: 2,
            useCORS: true,
        });

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4',
        });

        const imgWidth = pdf.internal.pageSize.getWidth();
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

        const fileName = `${studentNameInput.value || 'Certificate'}.pdf`;
        pdf.save(fileName);

        btnDownload.textContent = '📥 Download PDF';
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Failed to generate PDF. Please try again.');
        btnDownload.textContent = '📥 Download PDF';
    } finally {
        btnDownload.disabled = false;
    }
}

// Load External Script
function loadScript(src) {
    return new Promise((resolve, reject) => {
        if (window[getScriptName(src)]) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Get Script Name from URL
function getScriptName(src) {
    if (src.includes('html2canvas')) return 'html2canvas';
    if (src.includes('jspdf')) return 'jsPDF';
    return '';
}

// Print Certificate
function printCertificate() {
    const studentName = studentNameInput.value;
    if (!studentName) {
        alert('Please generate a certificate first');
        return;
    }

    window.print();
}

// Set today's date as default
const today = new Date().toISOString().split('T')[0];
completionDateInput.value = today;