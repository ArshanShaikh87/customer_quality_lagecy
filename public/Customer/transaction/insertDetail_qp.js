var root_cause = [];
var CalTarget_data = [];
var tab_cnt = [];
var rootVals = '';
var keepActiveCaType = null;
var keepActiveCaSeq = null;
// Backward-compatible URL parameter parsing
// Supports both old format: ?status=2&ncp=NCP001:view
// and new email format: ?status=2&ncp=NCP001&view=assigned_user&tab=5
var x = window.location.href.split('&');
var xx = x[0].split('=')[1];
// Check for new-style &view= param first, then fall back to old colon format
var _urlParams = new URLSearchParams(window.location.search);
var sss = _urlParams.get('view') || (x[1] && x[1].split(':')[1] != undefined ? x[1].split(':')[1] : 'undefined');

var RCN_RECORD = '';
let mainUserName = '';      // Creator of form (dms2)
let currentUserName = '';   // Logged-in user (besadmin)
let currentUserType = '';   // Will be 'main_user' or 'assigned_user'
window.isMailTriggeredGlobal = false;


// Helper function to handle "data too long" errors
function handleDataTooLongError(error) {
    let errorMessage = 'An error occurred while saving data.';
    let fieldName = '';

    // Try to extract error details from response
    if (error.responseText) {
        errorMessage = error.responseText;
        // Look for MySQL "Data too long for column 'x'" pattern
        const columnMatch = errorMessage.match(/Data too long for column '([^']+)'/i);
        if (columnMatch) {
            fieldName = columnMatch[1];
            errorMessage = `Data too long for field: <strong>${fieldName}</strong>. Please reduce the length of your input.`;
        }
    } else if (error.statusText) {
        errorMessage = error.statusText;
    }

    // Show user-friendly message
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            icon: 'error',
            title: 'Data Too Long',
            html: errorMessage,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 5000,
            timerProgressBar: true,
            background: '#fff',
            customClass: {
                title: 'swal2-title-custom',
                htmlContainer: 'swal2-html-custom'
            }
        });
    } else {
        // Create custom styled toast if Swal isn't available
        showCustomToast(errorMessage);
    }

    console.error('Data too long error:', error);
}

// Custom toast function with CSS styling
function showCustomToast(message) {
    // Remove existing toast if present
    const existingToast = document.getElementById('custom-toast');
    if (existingToast) existingToast.remove();

    // Create toast container
    const toast = document.createElement('div');
    toast.id = 'custom-toast';
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 15px 20px;
        border-left: 5px solid #dc3545;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        max-width: 400px;
        z-index: 9999;
        font-family: Arial, sans-serif;
        animation: slideIn 0.3s ease-out;
    `;

    // Create toast title
    const toastTitle = document.createElement('div');
    toastTitle.textContent = 'Data Too Long';
    toastTitle.style.cssText = `
        color: #dc3545;
        font-weight: bold;
        margin-bottom: 5px;
        font-size: 14px;
    `;

    // Create toast message
    const toastMessage = document.createElement('div');
    toastMessage.innerHTML = message;
    toastMessage.style.cssText = `
        color: #333;
        font-size: 13px;
        line-height: 1.4;
    `;

    // Create close button
    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '�';
    closeBtn.style.cssText = `
        position: absolute;
        top: 8px;
        right: 12px;
        color: #999;
        font-size: 20px;
        cursor: pointer;
        line-height: 1;
    `;
    closeBtn.onclick = () => toast.remove();

    // Append elements
    toast.appendChild(closeBtn);
    toast.appendChild(toastTitle);
    toast.appendChild(toastMessage);
    document.body.appendChild(toast);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }
    }, 5000);
}

// Add animation styles and custom Swal styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .swal2-title-lg {
        font-size: 26px !important;
        font-weight: bold !important;
        color: #333 !important;
    }
    
    .swal2-content-lg {
        font-size: 18px !important;
        font-weight: bold !important;
        color: #555 !important;
        line-height: 1.6 !important;
    }
    
    .swal2-confirm-lg, .swal2-cancel-lg {
        font-size: 18px !important;
        padding: 10px 30px !important;
        font-weight: bold !important;
    }
`;
document.head.appendChild(style);

// Helper function to check if a cause has why-why analysis
function hasWhyWhyAnalysis(causeText, section) {
    if (!rootVals || !Array.isArray(rootVals)) {
        return false;
    }

    // Normalize inputs to ignore case
    const normalizedCauseText = (causeText || '').trim().toLowerCase();
    const normalizedSection = (section || '').trim().toLowerCase();

    for (let i = 0; i < rootVals.length; i++) {
        const record = rootVals[i];
        const recordCauseText = (record.s_col_1 || '').trim().toLowerCase();
        const recordSection = (record.s_type_seq_no || '').trim().toLowerCase();

        if (record.s_type === 'RC' &&
            recordSection === normalizedSection &&
            recordCauseText === normalizedCauseText) {
            // Check if any why-why field is filled
            const hasOccurrence = (record.s_col_2 && record.s_col_2.trim()) ||
                (record.s_col_3 && record.s_col_3.trim()) ||
                (record.s_col_4 && record.s_col_4.trim()) ||
                (record.s_col_5 && record.s_col_5.trim()) ||
                (record.s_col_6 && record.s_col_6.trim()) ||
                (record.s_col_7 && record.s_col_7.trim()) ||
                (record.s_col_8 && record.s_col_8.trim()) ||
                (record.s_col_9 && record.s_col_9.trim()) ||
                (record.s_col_10 && record.s_col_10.trim()) ||
                (record.s_col_11 && record.s_col_11.trim());

            const hasNonDetection = (record.s_col_16 && record.s_col_16.trim()) ||
                (record.s_col_17 && record.s_col_17.trim()) ||
                (record.s_col_18 && record.s_col_18.trim()) ||
                (record.s_col_19 && record.s_col_19.trim()) ||
                (record.s_col_20 && record.s_col_20.trim()) ||
                (record.s_col_21 && record.s_col_21.trim()) ||
                (record.s_col_26 && record.s_col_26.trim()) ||
                (record.s_col_27 && record.s_col_27.trim()) ||
                (record.s_col_28 && record.s_col_28.trim()) ||
                (record.s_col_29 && record.s_col_29.trim());

            return hasOccurrence || hasNonDetection;
        }
    }
    return false;
}

// Helper function to check if a cause has been marked as Root Cause (entered RCA workflow)
function isCauseInRCAWorkflow(causeText, section) {
    if (!rootVals || !Array.isArray(rootVals)) {
        return false;
    }

    // Normalize inputs to ignore case
    const normalizedCauseText = (causeText || '').trim().toLowerCase();
    const normalizedSection = (section || '').trim().toLowerCase();

    for (let i = 0; i < rootVals.length; i++) {
        const record = rootVals[i];
        const recordCauseText = (record.s_col_1 || '').trim().toLowerCase();
        const recordSection = (record.s_type_seq_no || '').trim().toLowerCase();

        if (record.s_type === 'RC' &&
            recordSection === normalizedSection &&
            recordCauseText === normalizedCauseText) {
            // Check if status is "Occurrence;Non-Detection" or s_col_25 is 1
            const status = (record.s_status || '').trim();
            return status === 'Occurrence;Non-Detection' || record.s_col_25 == '1';
        }
    }
    return false;
}

// Helper function to check if any cause has why-why analysis
function hasAnyCauseWhyWhyAnalysis() {
    if (!rootVals || !Array.isArray(rootVals)) {
        return false;
    }

    for (let i = 0; i < rootVals.length; i++) {
        const record = rootVals[i];
        if (record.s_type === 'RC') {
            const hasOccurrence = (record.s_col_2 && record.s_col_2.trim()) ||
                (record.s_col_3 && record.s_col_3.trim()) ||
                (record.s_col_4 && record.s_col_4.trim()) ||
                (record.s_col_5 && record.s_col_5.trim()) ||
                (record.s_col_6 && record.s_col_6.trim()) ||
                (record.s_col_7 && record.s_col_7.trim()) ||
                (record.s_col_8 && record.s_col_8.trim()) ||
                (record.s_col_9 && record.s_col_9.trim()) ||
                (record.s_col_10 && record.s_col_10.trim()) ||
                (record.s_col_11 && record.s_col_11.trim());

            const hasNonDetection = (record.s_col_16 && record.s_col_16.trim()) ||
                (record.s_col_17 && record.s_col_17.trim()) ||
                (record.s_col_18 && record.s_col_18.trim()) ||
                (record.s_col_19 && record.s_col_19.trim()) ||
                (record.s_col_20 && record.s_col_20.trim()) ||
                (record.s_col_21 && record.s_col_21.trim()) ||
                (record.s_col_26 && record.s_col_26.trim()) ||
                (record.s_col_27 && record.s_col_27.trim()) ||
                (record.s_col_28 && record.s_col_28.trim()) ||
                (record.s_col_29 && record.s_col_29.trim());

            if (hasOccurrence || hasNonDetection) {
                return true;
            }
        }
    }
    return false;
}









// var validat_D3 = false;
function validateCauseLibrary() {
    // Arshan
    let isValid = true;
    let emptyFields = [];

    // Remove previous error highlights
    $('.error-highlight').removeClass('error-highlight');

    // Define your types array
    const types = ['mat', 'mac', 'man', 'meth', 'meas', 'mnat'];

    // Loop through k from 1 to 13
    for (let k = 1; k <= 13; k++) {
        // Loop through each type
        for (let i = 0; i < types.length; i++) {
            const type = types[i];

            // Check if the field elements exist first
            if ($(`#cause_cause${k}_${type}`).length > 0) {

                // Get checkbox checked status
                const causeTickField = $(`#causetick${k}_${type}`).is(':checked');

                // Get field values
                const causeField = $(`#cause_cause${k}_${type}`).val();
                const validatingResField = $(`#validating_res${k}_${type}`).val();
                const statusField = $(`#status_${k}_${type}`).val();

                // If checkbox is NOT checked OR cause field is empty, skip validation
                if (!causeTickField || !causeField || causeField.trim() === '') {
                    continue; // Skip to next iteration
                }

                // If checkbox IS checked AND cause field has value, validate other 2 fields
                if (!validatingResField || validatingResField.trim() === '') {
                    isValid = false;
                    emptyFields.push(`Validating Result ${k} (${type})`);
                    $(`#validating_res${k}_${type}`).addClass('error-highlight');
                }

                if (!statusField || statusField.trim() === '' || statusField === 'Select Type') {
                    isValid = false;
                    emptyFields.push(`Status ${k} (${type})`);
                    $(`#status_${k}_${type}`).addClass('error-highlight');
                }
            }
        }
    }

    // If validation failed, show alert and return false
    if (!isValid) {
        alert('Please fill all required Cause Library fields...');

        // Scroll to first error
        if ($('.error-highlight').length > 0) {
            $('.error-highlight').first()[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        return false;
    }

    return true;
}

// Navigation function for tab4 Next button
function validateAndNavigateToTab5(event) {
    // Validate Cause Library fields
    if (validateCauseLibrary()) {
        // If validation passes, proceed to next tab (SFA, then RCA)
        getDetailTable($("#Ncp_ref").text());
        openCity(event, 'SFA');
        getTab('tab4a', 34.97);

    } else {
        // Validation failed, stay on current tab
        event.preventDefault();
        return false;
    }
}
// Navigation function for tab3 Next button
function validat_D3(event) {
    if (event === 'true') {
        getDetailTable($("#Ncp_ref").text());

        // Redirect based on current active tab
        const activeTab = document.querySelector('.tablinks.active');
        const activeTabId = activeTab ? activeTab.id : '';

        if (activeTabId === 'tab9') {
            // Problem Awareness (Tab 9) -> Review - Documents / Systems (Tab 10 / ID: 7B)
            const targetTab = document.getElementById('tab10');
            openCity({ currentTarget: targetTab }, '7B');
            getTab('tab10', 89.91);
        } else {
            // Default: Proceed to Containment (Tab 3)
            const targetTab = document.getElementById('tab3');
            openCity({ currentTarget: targetTab }, '3');
            getTab('tab3', 19.98);
        }
    } else {
        if (event && event.preventDefault) event.preventDefault();
        return false;
    }
}

function validat_onclik_D3_before_goto_next(event) {
    // Strictly block for Main User until mail is triggered
    if (currentUserType === 'main_user' && !window.isMailTriggeredGlobal) {

        // Use Swal if available, otherwise fallback to standard alert
        const msg = 'Please click on the "Trigger Mail" button to notify the assigned users before proceeding to the next page.';

        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'Notification Pending',
                text: msg,
                icon: 'info',
                confirmButtonText: 'OK'
            });
        } else {
            alert(msg);
        }

        if (event) event.preventDefault();
        return false;
    }

    getDetailTable($("#Ncp_ref").text());
    openCity(event, '9'); getTab('tab4', 29.97);
}

// NITESH
// ??????????????????????????????????????????????

function updateWhyDropdownOptions(selectElement) {

    // Get all saved Whys

    let allSavedWhys = [];
    let tableRows = document.querySelectorAll('#tbodyData_2 table thead tr');

    tableRows.forEach(function (row) {
        let firstTd = row.querySelector('td:first-child');
        if (firstTd) {
            let whyText = firstTd.textContent.trim();
            let whyMatch = whyText.match(/Why\s+(\d+)/);
            if (whyMatch) {
                allSavedWhys.push(parseInt(whyMatch[1]));
            }
        }
    });

    allSavedWhys.sort((a, b) => a - b);

    // Determine next valid Why
    let nextValidWhy = allSavedWhys.length === 0 ? 1 : Math.max(...allSavedWhys) + 1;

    // Enable/disable options in the select dropdown
    let options = selectElement.querySelectorAll('option');

    options.forEach(function (option) {
        let whyMatch = option.value.match(/Why\s+(\d+)/);

        if (whyMatch) {
            let whyNumber = parseInt(whyMatch[1]);

            // Disable if not in sequence and not already saved
            if (whyNumber > nextValidWhy && !allSavedWhys.includes(whyNumber)) {
                option.disabled = true;
                option.style.color = '#ccc';
            } else {
                option.disabled = false;
                option.style.color = '#000';
            }
        }
    });
}

// Also call after page load to set initial state
document.addEventListener('DOMContentLoaded', function () {
    let allSelects = document.querySelectorAll("select[name='rc_1']");
    allSelects.forEach(select => updateWhyDropdownOptions(select));
});
//?????????????????????????????????????????????????? Arshan Update the function logic 3-3 why mandetory in occ and non detection.
function validateWhyAnalysis() {

    let allValid = true;
    let validationMessages = [];

    // Make sure getDetailTable() has already loaded data
    if (!Array.isArray(datas) || datas.length === 0) {
        alert("Why-Why analysis data is not available. Please refresh and try again.");
        return false;
    }

    // Occurrence Why pairs
    const occurrencePairs = [
        ['s_col_2', 's_col_3'],   // Why 1
        ['s_col_4', 's_col_5'],   // Why 2
        ['s_col_6', 's_col_7'],   // Why 3
        ['s_col_8', 's_col_9'],   // Why 4
        ['s_col_10', 's_col_11']  // Why 5
    ];

    // Non-Detection Why pairs
    const nonDetectionPairs = [
        ['s_col_16', 's_col_17'], // Why 1
        ['s_col_18', 's_col_19'], // Why 2
        ['s_col_20', 's_col_21'], // Why 3
        ['s_col_26', 's_col_27'], // Why 4
        ['s_col_28', 's_col_29']  // Why 5
    ];

    // --------------------------------------------------
    // Check every Primary / Secondary Root Cause row
    // --------------------------------------------------

    datas.forEach(function (row) {

        if (row.s_type !== 'RC') {
            return;
        }

        const classification =
            (row.s_root_cause_type || '').trim().toUpperCase();

        // Only Primary and Secondary require Why-Why
        if (
            classification !== 'PRIMARY' &&
            classification !== 'SECONDARY'
        ) {
            return;
        }

        const causeName =
            classification === 'PRIMARY'
                ? 'Primary Root Cause'
                : 'Secondary Root Cause';

        const causeText =
            (row.s_col_1 || '').trim();

        // --------------------------------------------------
        // Count completed Occurrence Why
        // --------------------------------------------------

        let occurrenceCount = 0;

        occurrencePairs.forEach(function (pair) {

            const whyValue = (row[pair[0]] || '').trim();
            const descValue = (row[pair[1]] || '').trim();

            if (whyValue !== '' && descValue !== '') {
                occurrenceCount++;
            }
        });

        // --------------------------------------------------
        // Count completed Non-Detection Why
        // --------------------------------------------------

        let nonDetectionCount = 0;

        nonDetectionPairs.forEach(function (pair) {

            const whyValue = (row[pair[0]] || '').trim();
            const descValue = (row[pair[1]] || '').trim();

            if (whyValue !== '' && descValue !== '') {
                nonDetectionCount++;
            }
        });

        // --------------------------------------------------
        // Validation
        // --------------------------------------------------

        if (occurrenceCount < 3) {

            allValid = false;

            validationMessages.push(
                causeName +
                ': Occurrence has ' +
                occurrenceCount +
                ' Why(s) completed; Minimum 3 required.\n' +
                'Cause: ' +
                causeText
            );
        }

        if (nonDetectionCount < 3) {

            allValid = false;

            validationMessages.push(
                causeName +
                ': Non-Detection has ' +
                nonDetectionCount +
                ' Why(s) completed; Minimum 3 required.\n' +
                'Cause: ' +
                causeText
            );
        }
    });

    // --------------------------------------------------
    // Final Validation Result
    // --------------------------------------------------

    if (!allValid) {

        let message =
            "Please complete the minimum Why-Why analysis before proceeding.\n\n";

        message += validationMessages.join("\n\n");

        alert(message);

        return false;
    }

    return true;
}

// Updated validation function
function validateAndNavigateToTab6(event) {
    // Validate Cause Library fields AND Why Analysis
    if (validateWhyAnalysis()) {
        // If validation passes, proceed to next tab
        getDetailTable($("#Ncp_ref").text());
        openCity(event, '5');
        getTab('tab6', 49.95);
    } else {
        // Validation failed, stay on current tab
        event.preventDefault();
        return false;
    }
}
// NITESH
window.formatdateDDMMYY = function (date) {
    var dd = String(date.getDate());
    var mm = String(date.getMonth() + 1);
    var yr = String(date.getFullYear());
    if (dd.length == 1)
        dd = "0" + dd;
    if (mm.length == 1)
        mm = "0" + mm;
    console.log(dd + '-' + mm + '-' + yr)
    return dd + '-' + mm + '-' + yr;

};

window.get_empoyee = function () {
    $.ajax({
        type: "GET",
        url: "/global/getEmail",
        success: function (results) {
            tab_cnt = JSON.stringify(results);
        }
    });
}


$('#rds_2').autocomplete({
    minLength: 3,
    source: function (request, response) {
        response($.map(JSON.parse(tab_cnt), function (obj, key) {
            var name = obj.S_EMAIL_ID.toUpperCase();
            if (name.indexOf(request.term.toUpperCase()) != -1) {
                return {
                    label: obj.S_EMAIL_ID  // Label for Display
                }
            } else {
                return null;
            }
        }));
    },
    focus: function (event, ui) {
        event.preventDefault();
    },
    // Once a value in the drop down list is selected, do the following:
    select: function (event, ui) {
        event.preventDefault();
        // place the person.given_name value into the textfield called 'select_origin'...
        $('#rds_2').val(ui.item.label);
        // ... any other tasks (like setting Hidden Fields) go here...
    }
});

window.checkcount = function () {
    var ncp_no = $("#Ncp_ref").text();
    $.ajax({
        type: "POST",
        url: "/qlPro/checkcount",
        data: { 'id': ncp_no },
        dataType: 'json',
        success: function (results) {
            if (xx == 0) {
                if (results.length == 0) {
                    getNotiFicationDet(xx)
                } else {
                    return alert("You have to add atleast 1 why against each causes in ROOT CAUSE ANALYSIS TAB!!!!");
                }
            } else {
                getNotiFicationDet(xx);
            }
        }
    });
};
// --- Auto-fill logic for similar reports ---
window.manualTriggerAutoFill = function () {
    // When manually clicked, always show the popup
    checkAndAutoFill(true);
};

window.checkAndAutoFill = function (showPopup = true) {
    var matCode = $('#s_compl_on_mat_code').text().trim();
    var matDesc = $('#s_compl_on_mat_desc').text().trim();
    var defectText = $('#complt_descri').text().trim();
    var currentNcpNo = $('#ncp_no').val() || $('#Ncp_ref').text().trim();
    var currentDate = $('#NCP_ref_date').text().trim();

    console.log("=== checkAndAutoFill called ===");
    console.log("matCode:", matCode);
    console.log("matDesc:", matDesc);
    console.log("defectText:", defectText);
    console.log("currentNcpNo:", currentNcpNo);
    console.log("currentDate:", currentDate);
    console.log("showPopup:", showPopup);

    if (!matCode || !matDesc || !defectText) {
        console.log("Auto-fill skipped: Missing required parameters.");
        return;
    }

    // Logic: We don't skip here anymore because the backend handles granular merging (Type-by-Type).
    // This allows missing sections to be filled even if some parts (like D2) are already present.

    $.ajax({
        type: "GET",
        url: "/qlPro/checkAutoFill",
        data: {
            matCode: matCode,
            matDesc: matDesc,
            defectText: defectText,
            currentNcpNo: currentNcpNo,
            currentDate: currentDate
        },
        success: function (res) {
            console.log("checkAutoFill AJAX Success:", res);
            if (res.found && res.data) {
                var data = res.data;
                var oldNcpNo = data.s_ncp_no;

                console.log("Match found! oldNcpNo:", oldNcpNo);
                // We found a match! ALWAYS show the manual trigger button in the navbar.
                $('#manualSmartSyncLi').show();

                // Only show the modal automatically if requested (e.g. for brand new reports or manual click)
                if (showPopup) {
                    $('#matchNotiNo').text(data.s_ncp_no);
                    $('#matchDate').text(data.d_cmplt_rcv_date || "-");
                    console.log("Showing autoFillModal, element exists?", $('#autoFillModal').length > 0);
                    $('#autoFillModal').fadeIn();
                }

                // Button: Manual Fill
                $('#btnManualFill').off('click').on('click', function () {
                    $('#autoFillModal').fadeOut();
                    console.log("User chose Manual Fill.");
                });

                // Button: Use Auto-fill
                $('#btnAutoFill').off('click').on('click', function () {
                    $('#autoFillModal').fadeOut();

                    // 1. Fill D2 Fields immediately in UI
                    if (data.s_problem_defination) {
                        var parts = data.s_problem_defination.split("__________");
                        if (parts[0]) {
                            if (document.getElementById("editorDesc")) {
                                document.getElementById("editorDesc").innerHTML = parts[0];
                            }
                        }
                        if (parts.length > 1) {
                            try {
                                var breakdown = JSON.parse(parts[1]);
                                if (breakdown.problem_text) $('#problem_text').val(breakdown.problem_text);
                                if (breakdown.when_text) $('#when_text').val(breakdown.when_text);
                                if (breakdown.where_text) $('#where_text').val(breakdown.where_text);
                                if (breakdown.impact_text) $('#impact_text').val(breakdown.impact_text);
                                if (breakdown.how_detected) $('#how_detected').val(breakdown.how_detected);
                                if (breakdown.who_detected) $('#who_detected').val(breakdown.who_detected);
                            } catch (e) { console.error("JSON parse error:", e); }
                        }
                    }

                    // Fill top-level fields
                    if (data.s_problem_scope) $('#problemScope').val(data.s_problem_scope);
                    if (data.s_problem_severity) $('#problemSeverity').val(data.s_problem_severity);
                    if (data.s_problem_in_house) $('#Inhouse').val(data.s_problem_in_house);
                    if (data.s_problem_by_customer) $('#customer').val(data.s_problem_by_customer);
                    if (data.s_problem_by_other) $('#other').val(data.s_problem_by_other);

                    // 2. Trigger Backend Clone (D1, D3-D8)
                    $.ajax({
                        type: "POST",
                        url: "/qlPro/cloneHistoricalData",
                        contentType: "application/json",
                        data: JSON.stringify({
                            oldNcp: oldNcpNo,
                            newNcp: currentNcpNo,
                            uid: localStorage.getItem("uid") // Added UID for ownership
                        }),
                        success: function (cloneRes) {
                            console.log("Cloning status:", cloneRes.message);
                            if (typeof getDetailTable === "function") getDetailTable(currentNcpNo);
                            if (typeof get_member_dataT === "function") get_member_dataT();

                            // Premium Success Message (Engagement Boost)
                            if (typeof Swal !== "undefined") {
                                Swal.fire({
                                    title: 'Data Recovered!',
                                    text: 'Historical data has been successfully synced to this report.',
                                    icon: 'success',
                                    timer: 3000,
                                    showConfirmButton: false,
                                    toast: true,
                                    position: 'top-end',
                                    background: '#f8f9fa',
                                    color: '#28a745'
                                });
                            } else {
                                alert("Smart Sync Successful! Data has been seamlessly integrated.");
                            }
                        }
                    });
                });
            }
        },
        error: function (err) {
            console.log("checkAutoFill AJAX Error:", err);
        }
    });
};


window.getNotiFicationDet = function (xx_) {
    // Arshan
    try {
        let btn = ''
        let originalHtml = ''
        if (xx_ === '' || xx_ === null || xx_ === undefined) {
            btn = event.target.closest('button');
            originalHtml = btn.innerHTML;

            btn.disabled = true;
            btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Sending...';
        }

        if (xx_ == 0) {
            sss = 0;
            xx = 0;
        }

        // Requirement: Partial Report Generation
        if (xx_ === 'partial') {
            // We don't want to change global xx or sss here
        }
        if (xx_ === 'partial') {
            // Skip validations for partial report
        } else {
            if (xx == 0 && ($('#problemScope').val() == null || $('#problemScope').val() == '')) {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
                return alert("Problem Scope Should not be Blank....!!!!");
            }
            if (xx == 0 && ($('#problemSeverity').val() == null || $('#problemSeverity').val() == '')) {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
                return alert("Problem Severity Should not be Blank....!!!!");
            }
            if ($('#problem_text').val() == null || $('#problem_text').val() == '') {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
                return alert("What is the problem Should not be Blank....!!!!");
            }
            if ($('#when_text').val() == null || $('#when_text').val() == '') {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
                return alert("When it has happened Should not be Blank....!!!!");
            }
            if ($('#where_text').val() == null || $('#where_text').val() == '') {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
                return alert("Where it has happened Should not be Blank....!!!!");
            }
            if ($('#impact_text').val() == null || $('#impact_text').val() == '') {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
                return alert("How much? Impact Should not be Blank....!!!!");
            }
            if ($('#how_detected').val() == null || $('#how_detected').val() == '') {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
                return alert("How it was detected Should not be Blank....!!!!");
            }
            if ($('#who_detected').val() == null || $('#who_detected').val() == '') {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
                return alert("Who has detected Should not be Blank....!!!!");
            }
        }

        var ncp_ref = $('#Ncp_ref').text();

        const jsonData = {
            problem_text: $("#problem_text").val().trim() || "",
            when_text: $("#when_text").val().trim(),
            where_text: $("#where_text").val().trim(),
            impact_text: $("#impact_text").val().trim(),
            how_detected: $("#how_detected").val().trim(),
            who_detected: $("#who_detected").val().trim()
        };

        const jsonString = JSON.stringify(jsonData) || "-";


        // const editorHTML = document.getElementById("editorDesc").innerHTML
        let editorHTML = document.getElementById("editorDesc").innerHTML;
        // let editorHTML = document.querySelector("#editorDesc .ql-editor").innerHTML;
        // Convert undefined or null to an empty string
        editorHTML = (editorHTML || "").replaceAll("undefined", "").trim();

        // Optional: Remove empty HTML tags or extra spaces
        if (!editorHTML || editorHTML === "<p><br></p>") {
            editorHTML = "";
            btn.disabled = false;
            btn.innerHTML = originalHtml;
        }
        //         let editorHTML = window.quillEditors["editorDesc"].root.innerHTML;

        // editorHTML = (editorHTML || "").replaceAll("undefined", "").trim();

        // if (!editorHTML || editorHTML === "<p><br></p>") {
        //     editorHTML = "";
        //     btn.disabled = false;
        //     btn.innerHTML = originalHtml;
        // }

        if ($("#tym").val() === ' ' || $("#tym").val() === '' || $("#tym").val() === undefined || $("#tym").val() === null) {
            var d = new Date();
            var day = ("0" + d.getDate()).slice(-2);
            var mnth = ("0" + (d.getMonth() + 1)).slice(-2);
            var yr = d.getFullYear();
            $("#tym").val(yr + "-" + mnth + "-" + day);

        } else {
            $("#tym").val();
        }
        const two_in_one = editorHTML + "__________" + jsonString // bind two elemnt and seprate it with __________ so hat can split an bind easily
        console.log("two_in_one", two_in_one)
        var dataR = {
            NCP_ref: $('#Ncp_ref').text(),
            NCP_ref_date: $('#NCP_ref_date').text(),
            problemScope: $('#problemScope').val(),
            problemSeverity: $('#problemSeverity').val(),
            //Inhouse: $('input[name=Inhouse]:checked').val(), //  this ios radoio button
            Inhouse: $('#Inhouse').val(),
            customer: $('#customer').val(),
            cp: $('#n_cp').val(),
            cpk: $('#n_cpk').val(),
            ppm: $('#ppm').val(),
            pars: $('#pars').val(),
            other: $('#other').val(),

            // editorDesc: document.getElementById("editorDesc").innerHTML, //$('#editorDesc').val();
            editorDesc: two_in_one,
            step: '',
            status: xx,
            uid: localStorage.getItem("uid"),
            tym: $("#tym").val(),
            s_closure_date: $("#s_closure_date").val()
        };
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/insertQlNoti",
            data: JSON.stringify(dataR),
            dataType: 'json',
            beforeSend: function () {
                if (btn) {
                    setTimeout(() => {
                        btn.disabled = false;
                        btn.innerHTML = originalHtml;
                    }, 3000);
                }
            },
            success: function (results) {


                console.log("========== SUCCESS ==========");
                console.log("results :", results);
                console.log("typeof :", typeof results);

                console.log("results[0] :", results?.[0]);
                console.log("results[0][0] :", results?.[0]?.[0]);

                const record = (results && results[0] && results[0][0]) ? results[0][0] : null;

                console.log("record :", record);

                if (record) {
                    console.log("s_dms_cmplt_no :", record.s_dms_cmplt_no);
                    console.log("s_ncp_no :", record.s_ncp_no);
                }




                $("#tym").val('');
                if (xx_ === 'partial') {
                    const ncpRefNo = $('#Ncp_ref').text();
                    window.open(`/pro_report_display?status=0_${ncpRefNo}`, '_blank');
                    return;
                }
                if (sss != 'view' && sss != 'undefined') {
                    const record = (results && results[0] && results[0][0]) ? results[0][0] : null;
                    console.log("compl no: ", record.s_dms_cmplt_no);
                    console.log("compl no: ", record.s_ncp_no);
                    const no = record ? (record.s_dms_cmplt_no || "DMS_" + record.s_ncp_no) : "ID_PENDING";
                    console.log("no :", no);
                    console.log("Raw =", JSON.stringify(record.s_dms_cmplt_no));
                    console.log("Length =", record.s_dms_cmplt_no.length);
                    const ncpRefNo = record ? record.s_ncp_no : $('#Ncp_ref').text();

                    alert("Your unique DMS code to process this notification in SAP is " + no);
                    location.replace(`/pro_report_display?status=0_${ncpRefNo}`);
                } else {
                    validat_D3('true');
                    alert("Record Saved Successfully");
                    // location.replace('/quality_process/' + window.location.href);
                    location.replace(window.location.href);
                    setTimeout(() => {
                    }, 3000);
                }
            },
            error: function (xhr, status, error) {
                // Handle data too long error
                handleDataTooLongError(xhr);
                // Restore button state
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = originalHtml;
                }
            }
        });
    } catch (error) {
        console.log(error);
    }
};

$(document).on('change', '#showInReportCauseLib', function () {
    try {
        var checked = $(this).is(':checked');
        var ncpRef = $("#s_ncp_no_id").val() || $("#Ncp_ref").text();
        if (!ncpRef) {
            console.log("showInReportCauseLib: ncp_ref missing, skipping save.");
            return;
        }
        var payload = {
            ncp_ref: ncpRef,
            n_show_in_report: checked ? 1 : 0
        };
        // Also update RCN_RECORD cache immediately for consistency with any subsequent saves
        if (window.RCN_RECORD && typeof window.RCN_RECORD === 'object') {
            window.RCN_RECORD.n_show_in_report = payload.n_show_in_report;
        } else if (typeof RCN_RECORD !== 'undefined' && RCN_RECORD && typeof RCN_RECORD === 'object') {
            RCN_RECORD.n_show_in_report = payload.n_show_in_report;
        }
        $.ajax({
            type: "POST",
            url: "/qlPro/update_cause_lib_show_report",
            data: JSON.stringify(payload),
            contentType: 'application/json',
            dataType: 'json',
            success: function (result) {
                if (result && result.success === true) {
                    console.log("showInReportCauseLib saved.");
                } else {
                    console.log("showInReportCauseLib save failed:", result);
                    alert("Cause Library Report setting could not be saved. Please try again.");
                    // Revert on failure
                    $('#showInReportCauseLib').prop('checked', !checked);
                }
            },
            error: function (xhr, st, err) {
                console.log("showInReportCauseLib AJAX error:", err);
                alert("Network error while saving Cause Library Report setting.");
                $('#showInReportCauseLib').prop('checked', !checked);
            }
        });
    } catch (e) {
        console.log("showInReportCauseLib exception:", e);
    }
});

window.SFA_RECORD = null;
window.SFA_WHY_DATA = [];
window.SFA_CAL_PK = '';

window.applySfaVisibility = function () {
    try {
        var q1 = '';
        if ($('input[name="sfa_q1"]:checked').length) q1 = $('input[name="sfa_q1"]:checked').val();
        var q2 = '';
        if ($('input[name="sfa_q2"]:checked').length) q2 = $('input[name="sfa_q2"]:checked').val();

        $('#sfa_q2_block').hide();
        $('#sfa_why_block').hide();

        if (q1 === 'Yes') {
            $('#sfa_q2_block').show();
            if (q2 === 'No') {
                $('#sfa_why_block').show();
                $('#sfa_why_heading').html('Why-Why Analysis &nbsp;<small>(Why standard is NOT being followed)</small>');
            }
        } else if (q1 === 'No') {
            $('#sfa_why_block').show();
            $('#sfa_why_heading').html('Why-Why Analysis &nbsp;<small>(Why NO standard exists)</small>');
        }
    } catch (e) {
        console.log('applySfaVisibility error', e);
    }
};

window.getSfaContext = function () {
    var q1 = '';
    if ($('input[name="sfa_q1"]:checked').length) q1 = $('input[name="sfa_q1"]:checked').val();
    var q2 = '';
    if ($('input[name="sfa_q2"]:checked').length) q2 = $('input[name="sfa_q2"]:checked').val();
    if (q1 === 'No') return 'Q1_NO_STANDARD_MISSING';
    if (q1 === 'Yes' && q2 === 'No') return 'Q2_NO_STANDARD_NOT_FOLLOWED';
    return 'ASSESSMENT_NO_ACTION_REQUIRED';
};

// SFA min 3 why validation (reusable for Next button + tab-bar forward navigation)
window.validateSfaMinWhys = function (showMsg) {
    try {
        var q1 = '';
        if ($('input[name="sfa_q1"]:checked').length) q1 = $('input[name="sfa_q1"]:checked').val();
        var q2 = '';
        if ($('input[name="sfa_q2"]:checked').length) q2 = $('input[name="sfa_q2"]:checked').val();

        var whyApplicable = (q1 === 'No') || (q1 === 'Yes' && q2 === 'No');
        if (!whyApplicable) return true;

        var savedWhys = (window.SFA_WHY_DATA || []).filter(function (r) {
            return r && (r.s_col_2 || '').toString().trim() !== '';
        });

        if (savedWhys.length < 3) {
            if (showMsg !== false) {
                var msg = 'Complete minimum 3 why for Systematic Failure Assessment';
                if (typeof Swal !== 'undefined') {
                    Swal.fire({ title: 'Validation', text: msg, icon: 'warning', confirmButtonText: 'OK' });
                } else {
                    alert(msg);
                }
            }
            return false;
        }
        return true;
    } catch (e) {
        console.log('validateSfaMinWhys error', e);
        return true;
    }
};

function resetSfaWhyInputForm() {
    $('#sfa_why_desc').val('');
    $('#sfa_why_pk_id').val('');
    $('#sfa_why_save_btn').html('<i class="fas fa-save"></i>&nbsp;Save');
    window.setNextSfaWhyDropdown();
}

window.setNextSfaWhyDropdown = function () {
    var usedLevels = {};
    (window.SFA_WHY_DATA || []).forEach(function (r) {
        if (r && r.s_col_1) usedLevels[r.s_col_1] = true;
    });
    var ordered = ['Why 1', 'Why 2', 'Why 3', 'Why 4', 'Why 5'];
    var chosen = ordered[0];
    for (var i = 0; i < ordered.length; i++) {
        if (!usedLevels[ordered[i]]) {
            chosen = ordered[i];
            break;
        }
    }
    $('#sfa_why_level').val(chosen);
};

window.renderSfaWhyList = function () {
    try {
        var list = (window.SFA_WHY_DATA || []).slice();
        list.sort(function (a, b) {
            var sa = parseInt((a.s_type_seq_no || 0));
            var sb = parseInt((b.s_type_seq_no || 0));
            if (sa && sb) return sa - sb;
            function lvl(x) {
                var m = /Why\s+(\d+)/i.exec(x.s_col_1 || '');
                return m ? parseInt(m[1]) : 99;
            }
            return lvl(a) - lvl(b);
        });
        var html = '';
        if (list.length === 0) {
            html = '<tr><td colspan="3" style="text-align:center; color:#888; padding:15px;">No Why records yet. Enter description above and click Save.</td></tr>';
        } else {
            for (var i = 0; i < list.length; i++) {
                var row = list[i];
                var level = row.s_col_1 || '';
                var desc = row.s_col_2 || '';
                var pk = row.n_qly_details_no;
                var safeDesc = String(desc).replace(/</g, '&lt;').replace(/>/g, '&gt;');
                html += '<tr>';
                html += '<td style="vertical-align:middle; font-weight:bold;">' + level + '</td>';
                html += '<td style="vertical-align:middle;">' + safeDesc + '</td>';
                html += '<td style="text-align:center; vertical-align:middle;">';
                html += '<button type="button" class="btn btn-primary btn-sm" style="margin-right:6px;" onclick="editSfaWhy(' + pk + ')" title="Edit">';
                html += '<i class="glyphicon glyphicon-edit" aria-hidden="true"></i>';
                html += '</button>';
                html += '<button type="button" class="btn btn-danger btn-sm" onclick="deleteSfaWhyRow(' + pk + ')" title="Delete">';
                html += '<i class="glyphicon glyphicon-trash" aria-hidden="true"></i>';
                html += '</button>';
                html += '</td>';
                html += '</tr>';
            }
        }
        $('#sfa_why_list').html(html);
    } catch (e) {
        console.log('renderSfaWhyList error', e);
    }
};

window.saveSfaWhyRow = function () {
    try {
        var level = $('#sfa_why_level').val();
        var desc = $.trim($('#sfa_why_desc').val() || '');
        if (!desc) {
            alert('Please enter a description for the Why.');
            return;
        }
        var context = window.getSfaContext();
        if (context !== 'Q1_NO_STANDARD_MISSING' && context !== 'Q2_NO_STANDARD_NOT_FOLLOWED') {
            alert('Cannot save Why: assessment does not require Why-Why right now.');
            return;
        }
        var pkId = $('#sfa_why_pk_id').val() || '';
        var seqNo = 0;
        var m = /Why\s+(\d+)/i.exec(level || '');
        if (m) seqNo = parseInt(m[1]);
        var ncpRef = $('#Ncp_ref').text() || $('#s_ncp_no_id').val();
        var payload = {
            ncp_ref: ncpRef,
            pk_id: pkId,
            why_level: level,
            why_desc: desc,
            context: context,
            seq_no: seqNo
        };
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/saveSfaWhy",
            data: JSON.stringify(payload),
            dataType: 'json',
            success: function (res) {
                if (res && res.success === true) {
                    resetSfaWhyInputForm();
                    getDetailTable($('#Ncp_ref').text());
                } else {
                    alert("Failed to save SFA Why. " + (res && res.message ? res.message : ''));
                }
            },
            error: function () {
                alert("Network error while saving SFA Why.");
            }
        });
    } catch (e) {
        console.log('saveSfaWhyRow error', e);
    }
};

window.editSfaWhy = function (pkId) {
    try {
        var list = window.SFA_WHY_DATA || [];
        var found = null;
        for (var i = 0; i < list.length; i++) {
            if (String(list[i].n_qly_details_no) === String(pkId)) {
                found = list[i];
                break;
            }
        }
        if (!found) return;
        $('#sfa_why_level').val(found.s_col_1 || 'Why 1');
        $('#sfa_why_desc').val(found.s_col_2 || '');
        $('#sfa_why_pk_id').val(pkId);
        $('#sfa_why_save_btn').html('<i class="fas fa-save"></i>&nbsp;Update');
        $('#sfa_why_desc').focus();
    } catch (e) {
        console.log('editSfaWhy error', e);
    }
};

window.deleteSfaWhyRow = function (pkId) {
    try {
        var proceed = confirm('Delete this Why record?');
        if (!proceed) return;
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/deleteSfaWhy",
            data: JSON.stringify({ pk_id: pkId }),
            dataType: 'json',
            success: function (res) {
                if (res && res.success === true) {
                    getDetailTable($('#Ncp_ref').text());
                } else {
                    alert("Failed to delete SFA Why. " + (res && res.message ? res.message : ''));
                }
            },
            error: function () {
                alert("Network error while deleting SFA Why.");
            }
        });
    } catch (e) {
        console.log('deleteSfaWhyRow error', e);
    }
};

window.deleteAllSfaWhyRowsDb = function (thenCb) {
    try {
        var ncpRef = $('#Ncp_ref').text() || $('#s_ncp_no_id').val();
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/deleteAllSfaWhys",
            data: JSON.stringify({ ncp_ref: ncpRef }),
            dataType: 'json',
            success: function () {
                if (typeof thenCb === 'function') thenCb();
            },
            error: function () {
                console.log('deleteAllSfaWhyRowsDb network error');
                if (typeof thenCb === 'function') thenCb();
            }
        });
    } catch (e) {
        console.log('deleteAllSfaWhyRowsDb error', e);
        if (typeof thenCb === 'function') thenCb();
    }
};

function clearSfaWhyFields(silent, thenCb) {
    try {
        resetSfaWhyInputForm();
        window.SFA_WHY_DATA = [];
        window.renderSfaWhyList();
        if (!silent) {
            var ncpRef = $('#Ncp_ref').text() || $('#s_ncp_no_id').val();
            $.ajax({
                type: "POST",
                contentType: "application/json",
                url: "/qlPro/deleteAllSfaWhys",
                data: JSON.stringify({ ncp_ref: ncpRef }),
                dataType: 'json',
                success: function () {
                    saveSystematicFailureAssessment(true);
                    window.upsertOrCleanSfaCalEntry();
                    if (typeof thenCb === 'function') thenCb();
                },
                error: function () {
                    saveSystematicFailureAssessment(true);
                    window.upsertOrCleanSfaCalEntry();
                    if (typeof thenCb === 'function') thenCb();
                }
            });
        } else {
            if (typeof thenCb === 'function') thenCb();
        }
    } catch (e) {
        console.log('clearSfaWhyFields error', e);
        if (typeof thenCb === 'function') thenCb();
    }
}

window.saveSystematicFailureAssessment = function (isSilent) {
    try {
        var q1 = '';
        if ($('input[name="sfa_q1"]:checked').length) q1 = $('input[name="sfa_q1"]:checked').val();
        var q2 = '';
        if ($('input[name="sfa_q2"]:checked').length) q2 = $('input[name="sfa_q2"]:checked').val();

        if (q1 === 'No') {
            q2 = '';
            $('input[name="sfa_q2"]').prop('checked', false);
        }

        var context = window.getSfaContext();

        var payload = {
            ncp_ref: $('#Ncp_ref').text() || $('#s_ncp_no_id').val(),
            q1_standard_exists: q1,
            q2_standard_followed: q2,
            sfa_context: context
        };

        window.SFA_RECORD = $.extend({}, window.SFA_RECORD || {}, {
            s_type: 'SFA',
            s_col_1: q1,
            s_col_2: q2,
            s_col_13: context
        });

        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/saveSystematicFailureAssessment",
            data: JSON.stringify(payload),
            dataType: 'json',
            success: function (res) {
                if (res && res.success === true) {
                    if (!isSilent) alert("Systematic Failure Assessment saved successfully.");
                    console.log("SFA saved.");
                    window.upsertOrCleanSfaCalEntry();
                } else {
                    if (!isSilent) alert("Failed to save SFA. " + (res.message || ''));
                }
            },
            error: function () {
                if (!isSilent) alert("Network error while saving SFA.");
            }
        });
    } catch (e) {
        console.log('saveSystematicFailureAssessment error', e);
    }
};

$(document).on('change', 'input[name="sfa_q1"]', function () {
    var newVal = $(this).val();
    var hasWhyData = (window.SFA_WHY_DATA && window.SFA_WHY_DATA.length > 0);
    var hasQ2 = $('input[name="sfa_q2"]:checked').length > 0;
    var oldQ1 = (window.SFA_RECORD && window.SFA_RECORD.s_col_1) ? window.SFA_RECORD.s_col_1 : '';
    var revert = function () {
        $('input[name="sfa_q1"]').prop('checked', false);
        if (oldQ1) $('input[name="sfa_q1"][value="' + oldQ1 + '"]').prop('checked', true);
        applySfaVisibility();
    };

    if (newVal === 'Yes') {
        if (hasWhyData || hasQ2) {
            var proceed = confirm("Existing Q1=NO branch Why-Why data and/or Q2 selection will be cleared. Continue?");
            if (!proceed) { revert(); return; }
        }
        $('input[name="sfa_q2"]').prop('checked', false);
        clearSfaWhyFields(false);
    } else if (newVal === 'No') {
        if (hasWhyData || hasQ2) {
            var proceed2 = confirm("Existing Q2 selection and Why-Why data will be cleared. Continue?");
            if (!proceed2) { revert(); return; }
        }
        $('input[name="sfa_q2"]').prop('checked', false);
        clearSfaWhyFields(false);
    }
    applySfaVisibility();
    saveSystematicFailureAssessment(true);
});

$(document).on('change', 'input[name="sfa_q2"]', function () {
    var q2Val = $(this).val();
    var hasWhyData = (window.SFA_WHY_DATA && window.SFA_WHY_DATA.length > 0);
    var oldQ2 = (window.SFA_RECORD && window.SFA_RECORD.s_col_2) ? window.SFA_RECORD.s_col_2 : '';
    var revert = function () {
        $('input[name="sfa_q2"]').prop('checked', false);
        if (oldQ2) $('input[name="sfa_q2"][value="' + oldQ2 + '"]').prop('checked', true);
        applySfaVisibility();
    };

    if (q2Val === 'Yes' && hasWhyData) {
        var proceed = confirm("Existing Why-Why data (Standard Not Followed) will be cleared. Continue?");
        if (!proceed) { revert(); return; }
        clearSfaWhyFields(false);
    }
    applySfaVisibility();
    saveSystematicFailureAssessment(true);
});

window.restoreSfaFromLoad = function () {
    try {
        if (!window.SFA_RECORD) return;
        var q1 = window.SFA_RECORD.s_col_1 || '';
        var q2 = window.SFA_RECORD.s_col_2 || '';
        if (q1) $('input[name="sfa_q1"][value="' + q1 + '"]').prop('checked', true);
        if (q2) $('input[name="sfa_q2"][value="' + q2 + '"]').prop('checked', true);
        applySfaVisibility();
        window.renderSfaWhyList();
        window.setNextSfaWhyDropdown();
    } catch (e) {
        console.log('restoreSfaFromLoad error', e);
    }
};

window.upsertOrCleanSfaCalEntry = function () {
    // DISABLED: SFA corrective action is now user-entered in D5 SFA tab.
    // Auto-creating/updating the CAL row here would produce duplicate entries.
    return;
    try {
        if (window._sfa_cal_syncing) return;
        window._sfa_cal_syncing = true;
        setTimeout(function () { window._sfa_cal_syncing = false; }, 500);

        var context = window.getSfaContext();
        var lastDesc = '';
        var list = (window.SFA_WHY_DATA || []).slice();
        list.sort(function (a, b) {
            function lvl(x) {
                var m = /Why\s+(\d+)/i.exec(x.s_col_1 || '');
                return m ? parseInt(m[1]) : 99;
            }
            return lvl(a) - lvl(b);
        });
        if (list.length > 0) {
            var last = list[list.length - 1];
            lastDesc = (last.s_col_2 || '').trim();
        }
        var shouldHaveCal = (context === 'Q1_NO_STANDARD_MISSING' || context === 'Q2_NO_STANDARD_NOT_FOLLOWED') && lastDesc !== '';

        var existingPk = '';
        if (window.SFA_CAL_PK) existingPk = String(window.SFA_CAL_PK);

        var ncpRef = $('#Ncp_ref').text() || $('#s_ncp_no_id').val();
        if (!ncpRef) return;

        if (!shouldHaveCal) {
            if (existingPk) {
                $.ajax({
                    type: "POST",
                    contentType: "application/json",
                    url: "/qlPro/deleteRawTable",
                    data: JSON.stringify({ id: existingPk }),
                    dataType: 'json',
                    success: function () {
                        window.SFA_CAL_PK = '';
                    },
                    error: function () {
                        console.log('upsertOrCleanSfaCalEntry delete network error');
                    }
                });
            }
            return;
        }

        var contextLabel = context === 'Q1_NO_STANDARD_MISSING'
            ? 'Standard Missing'
            : 'Standard Not Followed';

        var whatText = '[Systematic Failure Assessment - ' + contextLabel + '] ' + lastDesc;
        var refText = 'Systematic Failure Assessment';

        var uid = localStorage.getItem('uid') || '';
        var todayStr = new Date().toISOString().slice(0, 10);

        var step = existingPk ? 2 : 1;

        var payload = {
            s_ncp_no: ncpRef,
            s_type: 'CAL',
            step: step,
            col1: whatText,
            col2: 'Auto-generated from Systematic Failure Assessment (' + contextLabel + ')',
            col3: uid || '',
            col4: todayStr,
            col5: 'SFA_AUTO',
            col6: '',
            s_reviw_detail: refText,
            sts: 'Occurrence',
            typeSeq: 'SFA_AUTO',
            idd: existingPk,
            refid: refText,
            is_assigned_user: uid ? '1' : ''
        };

        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/addActionCA_qp",
            data: JSON.stringify(payload),
            dataType: 'json',
            success: function (res) {
                if (res && step === 1 && res.insertId) {
                    window.SFA_CAL_PK = res.insertId;
                } else if (step === 2 && existingPk) {
                    window.SFA_CAL_PK = existingPk;
                }
            },
            error: function () {
                console.log('upsertOrCleanSfaCalEntry save network error');
            }
        });

    } catch (e) {
        console.log('upsertOrCleanSfaCalEntry error', e);
    }
};

window.getDetailTable = function (id) {
    root_cause = [];
    var noti_no = id.s_ncp_no;
    data = {
        id: id
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/getDetailTable",
        data: JSON.stringify(data),
        dataType: 'json',
        beforeSend: function () {
        },
        success: function (results) {

            datas = results || [];

            // Ensure Primary always appears before Secondary
            datas.sort((a, b) => {
                const getRCType = (item) => {
                    let type = (item.s_root_cause_type || '').trim().toUpperCase();
                    if (!type && item.s_col_25 == '1') type = 'PRIMARY';
                    if (!type && item.s_col_25 == '2') type = 'SECONDARY';

                    if (item.s_type === 'CAL') {
                        let heading = item.s_col_7 || item.s_col_1;
                        if (heading) {
                            let rcName = heading.split(' - ')[0];
                            let matchingRC = datas.find(d => d.s_type == 'RC' && d.s_col_1 == rcName);
                            if (matchingRC) {
                                type = (matchingRC.s_root_cause_type || '').trim().toUpperCase();
                                if (!type && matchingRC.s_col_25 == '1') type = 'PRIMARY';
                                if (!type && matchingRC.s_col_25 == '2') type = 'SECONDARY';
                            }
                        }
                    }
                    return type;
                };

                let aType = getRCType(a);
                let bType = getRCType(b);

                if (aType === 'PRIMARY' && bType !== 'PRIMARY') return -1;
                if (aType !== 'PRIMARY' && bType === 'PRIMARY') return 1;
                if (aType === 'SECONDARY' && bType !== 'SECONDARY') return -1;
                if (aType !== 'SECONDARY' && bType === 'SECONDARY') return 1;

                return 0;
            });
            rootVals = datas;
            var currentUid = (localStorage.getItem('uid') || '').trim().toLowerCase();
            var reportMainUser = ($('#MainUser').val() || '').trim().toLowerCase();
            var tbody = '';
            var tbody_2 = '';
            var tbody_20 = '';
            var tbody_2_ul = '';
            var tbody_3_ul = '';
            var tbody_9_ul = '';
            var tbody_3 = '';
            var tbody_9 = '';
            var tbody_3_o = '';
            var tbody_4 = '';
            var tbody_5 = '';
            var tbody_15 = '';
            var tbody_6 = '';
            var tbody_7 = '';
            var j = 0;
            var o = 0;
            var ids_ = '';
            var lastwhy = '';
            var rootdatahead = '<option label="Select Root Cause"></option>';
            // FIX #2: Separate lastwhy variables for Occurrence and Non-Detection
            var lastwhy_occ = '';
            var lastwhy_nd = '';

            $("#cal_1").append(rootdatahead);
            $("#cal_o_1").append(rootdatahead);
            var chekHead = [];
            var chekHead_action = [];
            var n = 0;
            //var correct_data='<option label="Select Corrective Action"></option>';
            var tbody_3_data_ = [];
            var tbody_o_3_data_ = []
            var tbody_9_data_ = [];
            var tbody_o_9_data_ = []
            var tbody_3_data = '';
            var tbody_o_3_data = '';
            tbody_2 += '<div id="tabs">';
            tbody_2 += '<ul id="tbodyData_2_ul"></ul>';

            // tbody_3 += '<div id="tabsAction">';
            // tbody_3 += '<ul id="tbodyData_3_ul"></ul>';
            // tbody_3 += '<div id="tbodyData_3_tab"></div>';
            // //tbody_3 += '<div id="tbodyData_9"></div>';
            // // tbody_9 += '<div id="tabsAction_o">';
            // //tbody_3 += '<div id="tbodyData_9_tab"></div>';
            // tbody_3 += '</div>';

            tbody_3 = '';
            tbody_3 += '<div id="tabsAction">';
            tbody_3 += '<ul id="tbodyData_3_ul"></ul>';
            tbody_3 += '<div id="tbodyData_3_tab"></div>';
            tbody_3 += '</div>';

            document.getElementById("tbodyData_3").innerHTML = tbody_3;

            // Reset D3 buttons to default state (Blue showing, Green hidden)
            for (let k = 1; k <= 8; k++) {
                let b1 = document.getElementById('btn' + k);
                let b2 = document.getElementById('btn' + k + '_');
                if (b1) b1.style.display = 'inline-block';
                if (b2) b2.style.display = 'none';
            }

            // Reset SFA globals for fresh load
            window.SFA_RECORD = null;
            window.SFA_WHY_DATA = [];
            window.SFA_CAL_PK = '';

            j = 1;
            o = 1;

            for (i = 0; i < datas.length; i++) {

                var rootdata = '';
                var ref_rc = '';

                let stsAdd_RCA = null;

                if (datas[i].s_type === 'SFA') {
                    window.SFA_RECORD = datas[i];
                    continue;
                }
                if (datas[i].s_type === 'SFA_WHY') {
                    window.SFA_WHY_DATA.push(datas[i]);
                    continue;
                }

                if (datas[i].s_type == 'CA') {
                    document.getElementById('D3_report_link').style.display = 'block';
                    var ddate = formatdateDDMMYY(new Date(datas[i].s_col_2));//.toLocaleDateString();
                    var ddate2 = formatdateDDMMYY(new Date(datas[i].s_col_4));//.toLocaleDateString();

                    switch (datas[i].s_reviw_detail) {
                        case 'Tubes -':
                            $("#COM1txt").val(datas[i].s_col_1);
                            $("#COM1").val(datas[i].s_col_2);
                            $("#RES1").val(datas[i].s_col_3).select2();
                            $("#RES1_dept").val(datas[i].s_col_9 || '');
                            $("#SRTDATE1").val(datas[i].s_col_4);
                            $("#AddAction1").val(datas[i].s_col_5);
                            $("#pid1").val(datas[i].n_qly_details_no);
                            document.getElementById('btn1').style.display = 'none';
                            document.getElementById('btn1_').style.display = 'block';
                            break;
                        case 'WIP -':
                            $("#COM2txt").val(datas[i].s_col_1);
                            // $("#SELCT_2").val(datas[i].s_selct_1);
                            $("#COM2").val(datas[i].s_col_2);
                            $("#RES2").val(datas[i].s_col_3);
                            $("#RES2_dept").val(datas[i].s_col_9 || '');
                            $("#SRTDATE2").val(datas[i].s_col_4);
                            $("#AddAction2").val(datas[i].s_col_5);
                            $("#pid2").val(datas[i].n_qly_details_no);
                            // document.getElementById('btn2').style.display = 'none';
                            // document.getElementById('btn2_').style.display = 'block';
                            break;
                        case 'Checked stock on shop floor':
                            $("#COM3txt").val(datas[i].s_col_1);
                            $("#COM3").val(datas[i].s_col_2);
                            $("#RES3").val(datas[i].s_col_3).select2();
                            $("#RES3_dept").val(datas[i].s_col_9 || '');
                            $("#SRTDATE3").val(datas[i].s_col_4);
                            $("#AddAction3").val(datas[i].s_col_5);
                            $("#pid3").val(datas[i].n_qly_details_no);
                            document.getElementById('btn3').style.display = 'none';
                            document.getElementById('btn3_').style.display = 'block';
                            break;
                        case 'Checked stock on transit':
                            $("#COM4txt").val(datas[i].s_col_1);
                            $("#COM4").val(datas[i].s_col_2);
                            $("#RES4").val(datas[i].s_col_3).select2();
                            $("#RES4_dept").val(datas[i].s_col_9 || '');
                            $("#SRTDATE4").val(datas[i].s_col_4);
                            $("#AddAction4").val(datas[i].s_col_5);
                            $("#pid4").val(datas[i].n_qly_details_no);
                            document.getElementById('btn4').style.display = 'none';
                            document.getElementById('btn4_').style.display = 'block';
                            break;
                        case 'Quality Alert number':
                            $("#COM5txt").val(datas[i].s_col_1);
                            $("#COM5").val(datas[i].s_col_2);
                            $("#RES5").val(datas[i].s_col_3).select2();
                            $("#RES5_dept").val(datas[i].s_col_9 || '');
                            $("#SRTDATE5").val(datas[i].s_col_4);
                            $("#AddAction5").val(datas[i].s_col_5);
                            $("#pid5").val(datas[i].n_qly_details_no);
                            document.getElementById('btn5').style.display = 'none';
                            document.getElementById('btn5_').style.display = 'block';
                            break;
                        case 'SAP Update':
                            $("#COM6txt").val(datas[i].s_col_1);
                            $("#COM6").val(datas[i].s_col_2);
                            $("#RES6").val(datas[i].s_col_3).select2();
                            $("#RES6_dept").val(datas[i].s_col_9 || '');
                            $("#SRTDATE6").val(datas[i].s_col_4);
                            $("#AddAction6").val(datas[i].s_col_5);
                            $("#pid6").val(datas[i].n_qly_details_no);
                            document.getElementById('btn6').style.display = 'none';
                            document.getElementById('btn6_').style.display = 'block';
                            break;
                        case 'History Folder Update':
                            $("#COM7txt").val(datas[i].s_col_1);
                            $("#COM7").val(datas[i].s_col_2);
                            $("#RES7").val(datas[i].s_col_3).select2();
                            $("#RES7_dept").val(datas[i].s_col_9 || '');
                            $("#SRTDATE7").val(datas[i].s_col_4);
                            $("#AddAction7").val(datas[i].s_col_5);
                            $("#pid7").val(datas[i].n_qly_details_no);
                            document.getElementById('btn7').style.display = 'none';
                            document.getElementById('btn7_').style.display = 'block';
                            break;
                        case 'Additional action':
                            $("#COM8txt").val(datas[i].s_col_1);
                            $("#COM8").val(datas[i].s_col_2);
                            $("#RES8").val(datas[i].s_col_3).select2();
                            $("#RES8_dept").val(datas[i].s_col_9 || '');
                            $("#SRTDATE8").val(datas[i].s_col_4);
                            $("#AddAction8").val(datas[i].s_col_5);
                            $("#pid8").val(datas[i].n_qly_details_no);
                            document.getElementById('btn8').style.display = 'none';
                            document.getElementById('btn8_').style.display = 'block';
                            break;
                    }
                    manageRemarksFields();
                    updateTriggerMailButton();

                } else if (datas[i].s_type == 'RC') {

                    // ============================================================
                    // NEW ROOT CAUSE CLASSIFICATION
                    // ============================================================

                    const classification =
                        (datas[i].s_root_cause_type || '').trim().toUpperCase();

                    // New system
                    const isPrimary = classification === 'PRIMARY';
                    const isSecondary = classification === 'SECONDARY';

                    // Only Primary and Secondary participate in Why-Why
                    let isRootCause = isPrimary || isSecondary;

                    // ------------------------------------------------------------
                    // BACKWARD COMPATIBILITY FOR OLD RECORDS
                    // ------------------------------------------------------------
                    // Old records may not have s_root_cause_type.
                    // In that case, s_col_25 = 1 means old Root Cause.
                    //
                    // This allows existing records to keep working.
                    // ------------------------------------------------------------

                    if (!classification && (datas[i].s_col_25 == '1' || datas[i].s_col_25 == '2')) {
                        isRootCause = true;
                    }

                    if (!isRootCause) {
                        // NOT_ROOT_CAUSE or unclassified record
                        continue;
                    }

                    // Both Primary and Secondary have both Why-Why analyses
                    const isOccurrence = true;
                    const isNonDetect = true;

                    // Display label
                    const causeTypeLabel =
                        isPrimary
                            ? 'PRIMARY ROOT CAUSE'
                            : isSecondary
                                ? 'SECONDARY ROOT CAUSE'
                                : 'ROOT CAUSE';

                    root_cause.push(datas[i].s_col_1);

                    // Arshan: Calculate Last Why for Occurrence to show in Corrective Action header
                    let lastWhy_occurrence = '';
                    const whyPairsOcc = [['s_col_2', 's_col_3'], ['s_col_4', 's_col_5'], ['s_col_6', 's_col_7'], ['s_col_8', 's_col_9'], ['s_col_10', 's_col_11']];
                    whyPairsOcc.forEach(pair => {
                        if (datas[i][pair[0]] && (datas[i][pair[1]] && datas[i][pair[1]].trim() !== "")) {
                            lastWhy_occurrence = `${datas[i][pair[0]]}: ${datas[i][pair[1]]}`;
                        }
                    });

                    // Arshan: Calculate Last Why for Non-Detection to show in Corrective Action header
                    let lastWhy_nonDetection = '';
                    const whyPairsND = [['s_col_16', 's_col_17'], ['s_col_18', 's_col_19'], ['s_col_20', 's_col_21'], ['s_col_26', 's_col_27'], ['s_col_28', 's_col_29']];
                    whyPairsND.forEach(pair => {
                        if (datas[i][pair[0]] && (datas[i][pair[1]] && datas[i][pair[1]].trim() !== "")) {
                            let dWhy = datas[i][pair[0]];
                            if (typeof dWhy === 'string' && dWhy.startsWith('Why ')) {
                                let num = parseInt(dWhy.split(' ')[1]);
                                if (num >= 8) dWhy = 'Why ' + (num - 7);
                            }
                            lastWhy_nonDetection = `${dWhy}: ${datas[i][pair[1]]}`;
                        }
                    });

                    // --- TRACKING TAB HEADERS (Group by Section) ---
                    //                     if (datas[i].s_type_seq_no && chekHead_action.indexOf(datas[i].s_type_seq_no) === -1) {
                    //                         chekHead_action.push(datas[i].s_type_seq_no);

                    //                         if (isOccurrence) {
                    //                             //ody_3_ul += `<li><a href="#cal_1${j}">${datas[i].s_type_seq_no}</a></li>`;
                    //                             tbody_3_ul += `<li>
                    //     <a href="#ca_tab_${i}">
                    //         ${causeTypeLabel} - ${datas[i].s_type_seq_no}
                    //     </a>
                    // </li>`;
                    //                         }
                    //                         if (isNonDetect) {
                    //                             //tbody_9_ul += `<li><a href="#cal_o_1${o}">${datas[i].s_type_seq_no}</a></li>`;
                    //                         }

                    //                     //  if (chekHead_action.length > 1) {   
                    //                     //         if (isOccurrence && tbody_3) {
                    //                     //             tbody_3 += `</div>`; // close previous tab-pane
                    //                     //             $("#tbodyData_3_tab").append(tbody_3);
                    //                     //             $("#cal_1" + (j - 1)).append(lastwhy_occ);
                    //                     //             lastwhy_occ = ''; tbody_3 = ''; j++;
                    //                     //         }
                    //                     //         if (isNonDetect && tbody_9) {
                    //                     //             tbody_9 += `</div>`; // close previous tab-pane
                    //                     //             $("#tbodyData_9_tab").append(tbody_9);
                    //                     //             $("#cal_o_1" + (o - 1)).append(lastwhy_nd);
                    //                     //             lastwhy_nd = ''; tbody_9 = ''; o++;
                    //                     //         }
                    //                     //     }
                    //                     if (chekHead_action.length > 1) {
                    //                         tbody_3 += `</div>`;
                    //                         }
                    //                     }

                    // --- CORRECTIVE ACTION SECTION ---
                    //                     if (isOccurrence) {
                    //                         tbody_3 += '<div class="table-responsive">';
                    //                         tbody_3 += "<table class='table table-sm occurrenceTbl' data-actiontype='Occurrence'>";
                    //                         //tbody_3 += `<thead><tr><td colspan="5" style="color:#b5152b;"><b>Corrective Action Occurrence - ${datas[i].s_col_1} ${lastWhy_occurrence ? ' - ' + lastWhy_occurrence : ''}</b></td></tr>`; // Arshan: Added last Why to header

                    //                         const rcTypeLabel =
                    //                             classification === 'PRIMARY'
                    //                                 ? 'PRIMARY ROOT CAUSE'
                    //                                 : classification === 'SECONDARY'
                    //                                     ? 'SECONDARY ROOT CAUSE'
                    //                                     : 'ROOT CAUSE';

                    //                         tbody_3 += `<thead><tr>
                    //     <td colspan="5" style="color:#b5152b;">
                    //         <b>
                    //             Corrective Action Occurrence -
                    //             ${rcTypeLabel} -
                    //             ${datas[i].s_col_1}
                    //             ${lastWhy_occurrence ? ' - ' + lastWhy_occurrence : ''}
                    //         </b>
                    //     </td>
                    // </tr>`;
                    //                         tbody_3 += '<tr><td>What</td><td>Who</td><td>When</td><td>Remarks</td><td>Save</td></tr></thead>';

                    //                         tbody_3 += "<tbody>";   //  tbody must start here

                    //                         tbody_3 += '<tr>';
                    //                         tbody_3 += '<td><textarea class="form-control input-sm" name="cal_1' + j + '" id="cal_1' + j + '" rows="3"></textarea></td>';
                    //                         tbody_3 += '<td><select class="searchInput form-control-sm" id="cal_4' + j + '" name="cal_4' + j + '"></select></td>';
                    //                         tbody_3 += '<td><input type="date" class="form-control input-sm" id="cal_5' + j + '" name="cal_5' + j + '">' +
                    //                             '<input type="hidden" id="calid' + j + '">' +
                    //                             '<input type="hidden" id="refrensid' + j + '" value="' + (datas[i].s_col_1 + (lastWhy_occurrence ? ' - ' + lastWhy_occurrence : '')) + '"></td>';

                    //                         tbody_3 += '<td><textarea class="form-control input-sm" id="cal_2' + j + '" name="cal_2' + j + '" rows="3" ></textarea></td>';
                    //                         tbody_3 += '<td><button onclick="AddCAAction_typeSeq(\'cal_1' + j + '\', \'cal_2' + j + '\', \'cal_4' + j + '\', \'cal_5' + j + '\', \'cal_6' + j + '\', \'-\',\'-\',\'-\',\'-\',\'-\',\'-\',\'-\', \'CAL\', \'calid' + j + '\', \'' +
                    //                             encodeURIComponent(datas[i].s_type_seq_no) +
                    //                             '\', \'refrensid' + j + '\', \'Occurrence\')" class="premium-icon-btn icon-pending" title="Save Record" style="background: transparent; border: none; font-size: 27px; color: #31708f; cursor: pointer;">' +
                    //                             '<i class="fas fa-save"></i></button></td>';
                    //                         tbody_3 += '</tr>';

                    //                         tbody_3 += "</tbody>";   //  close tbody

                    //                         tbody_3 += "<tbody id='tbodydata_cal" + j + "'></tbody>"; // your dynamic rows

                    //                         tbody_3 += "</table></div>";

                    //                         tbody_3_data_.push({
                    //                             id: 'tbodydata_cal' + j,
                    //                             seq: datas[i].s_type_seq_no,
                    //                             data: []
                    //                         });
                    //                     }

                    // ============================================================
                    // TABLE 2: NON-DETECTION — tbody_9
                    // ============================================================
                    //                     if (isNonDetect) {
                    //                         tbody_3 += '<div class="table-responsive">';
                    //                         tbody_3 += "<table class='table table-sm occurrenceTbl' data-actiontype='Non-Detection'>";
                    //                         //tbody_9 += `<thead><tr><td colspan="5" style="color:#2b5797;"><b>Corrective Action Non-Detection - ${datas[i].s_col_1} ${lastWhy_nonDetection ? ' - ' + lastWhy_nonDetection : ''}</b></td></tr>`; // Arshan: Added last Why to header
                    //                         const rcTypeLabel =
                    //                             classification === 'PRIMARY'
                    //                                 ? 'PRIMARY ROOT CAUSE'
                    //                                 : classification === 'SECONDARY'
                    //                                     ? 'SECONDARY ROOT CAUSE'
                    //                                     : 'ROOT CAUSE';

                    //                         tbody_3 += `<thead><tr>
                    //     <td colspan="5" style="color:#2b5797;">
                    //         <b>
                    //             Corrective Action Non-Detection -
                    //             ${rcTypeLabel} -
                    //             ${datas[i].s_col_1}
                    //             ${lastWhy_nonDetection ? ' - ' + lastWhy_nonDetection : ''}
                    //         </b>
                    //     </td>
                    // </tr>`;
                    //                         tbody_3 += '<tr><td>What</td><td>Who</td><td>When</td><td>Remarks</td><td>Save</td></tr></thead>';
                    //                         tbody_3 += `<tbody><tr>
                    //                             <td><textarea class="form-control input-sm" id="cal_o_1${o}" rows="3"></textarea></td>
                    //                             <td><select class="searchInput form-control-sm" id="cal_o_4${o}"></select></td>
                    //                             <td><input type="date" class="form-control input-sm" id="cal_o_5${o}"><input type="hidden" id="calid_o${o}"><input type="hidden" id="refrensid${o}" value="${datas[i].s_col_1}${lastWhy_nonDetection ? ' - ' + lastWhy_nonDetection : ''}"></td>
                    //                             <td><textarea class="form-control input-sm" id="cal_o_2${o}" rows="3"></textarea></td>
                    //                             <td><button onclick="AddCAAction_typeSeq('-', '-', '-', '-', '-', '-', 'cal_o_1${o}', 'cal_o_2${o}', 'cal_o_4${o}', 'cal_o_5${o}', 'cal_o_6${o}', '-', 'CAL', 'calid_o${o}', '${encodeURIComponent(datas[i].s_type_seq_no)}', 'refrensid${o}', 'Non-Detection')" class="premium-icon-btn icon-pending" title="Save Record" style="background: transparent; border: none; font-size: 27px; color: #31708f; cursor: pointer;"><i class="fas fa-save"></i></button></td>
                    //                         </tr></tbody><tbody id='tbodydata_cal_o${o}'></tbody></table></div></div>`;

                    //                         tbody_9_data_.push({ id: 'tbodydata_cal_o' + o, seq: datas[i].s_type_seq_no, data: [] });
                    //                     }
                    // ============================================================
                    // CORRECTIVE ACTION TABS
                    // ONE TAB PER ROOT-CAUSE SECTION
                    // EACH TAB CONTAINS:
                    //   1. OCCURRENCE CORRECTIVE ACTION
                    //   2. NON-DETECTION CORRECTIVE ACTION
                    // ============================================================

                    if (
                        datas[i].s_type_seq_no &&
                        chekHead_action.indexOf(datas[i].s_type_seq_no) === -1
                    ) {

                        chekHead_action.push(datas[i].s_type_seq_no);

                        // --------------------------------------------------------
                        // Create ONE tab for this Root Cause section
                        // --------------------------------------------------------

                        tbody_3_ul += `
        <li>
            <a href="#ca_tab_${i}">
                ${causeTypeLabel} - ${datas[i].s_type_seq_no}
            </a>
        </li>
    `;

                        // --------------------------------------------------------
                        // Close previous section
                        // --------------------------------------------------------

                        if (chekHead_action.length > 1) {
                            tbody_3 += `</div>`;
                        }

                        // --------------------------------------------------------
                        // Start NEW section/tab
                        // --------------------------------------------------------

                        tbody_3 += `
        <div id="ca_tab_${i}">
    `;

                        tbody_3 += `
        <div style="
            background:#f9f9f9;
            padding:10px 15px;
            border-left:5px solid #b5152b;
            margin-bottom:20px;
        ">
            <h4 style="
                margin:0;
                color:#333;
                font-weight:bold;
            ">
                ${causeTypeLabel}
                -
                Section ${datas[i].s_type_seq_no}
            </h4>

            <div style="
                margin-top:5px;
                color:#555;
                font-size:14px;
            ">
                Cause: ${datas[i].s_col_1}
            </div>
        </div>
    `;
                    }


                    // ============================================================
                    // OCCURRENCE CORRECTIVE ACTION
                    // ============================================================

                    if (isOccurrence) {

                        tbody_3 += `
        <div class="table-responsive"
             style="margin-bottom:25px;">

            <table
                class="table table-sm occurrenceTbl"
                data-actiontype="Occurrence">

                <thead>

                    <tr>
                        <td colspan="5"
                            style="
                                color:#b5152b;
                                font-weight:bold;
                            ">

                            <b>
                                Corrective Action Occurrence
                                -
                                ${causeTypeLabel}
                                -
                                ${datas[i].s_col_1}

                                ${lastWhy_occurrence
                                ? ' - ' + lastWhy_occurrence
                                : ''
                            }
                            </b>

                        </td>
                    </tr>

                    <tr>
                        <td>What</td>
                        <td>Who</td>
                        <td>Department</td>
                        <td>When</td>
                        <td>Remarks</td>
                        <td>Save</td>
                    </tr>

                </thead>

                <tbody>

                    <tr>

                        <!-- WHAT -->
                        <td>
                            <textarea
                                class="form-control input-sm"
                                name="cal_1${j}"
                                id="cal_1${j}"
                                rows="3"></textarea>
                        </td>

                        <!-- WHO -->
                        <td>
                            <select
                                class="searchInput form-control-sm"
                                id="cal_4${j}"
                                name="cal_4${j}">
                            </select>
                        </td>

                        <!-- DEPARTMENT -->
                        <td>
                            <input
                                type="text"
                                class="form-control input-sm"
                                id="cal_4${j}_dept"
                                placeholder="Department">
                        </td>

                        <!-- WHEN -->
                        <td>

                            <input
                                type="date"
                                class="form-control input-sm"
                                id="cal_5${j}"
                                name="cal_5${j}">

                            <input
                                type="hidden"
                                id="calid${j}">

                            <input
                                type="hidden"
                                id="refrensid${j}"
                                value="${datas[i].s_col_1}${lastWhy_occurrence
                                ? ' - ' + lastWhy_occurrence
                                : ''
                            }">

                        </td>

                        <!-- REMARKS -->
                        <td>
                            <textarea
                                class="form-control input-sm"
                                id="cal_2${j}"
                                name="cal_2${j}"
                                rows="3"></textarea>
                        </td>

                        <!-- SAVE -->
                        <td>

                            <button
                                type="button"
                                onclick="AddCAAction_typeSeq(
                                    'cal_1${j}',
                                    'cal_2${j}',
                                    'cal_4${j}',
                                    'cal_5${j}',
                                    'cal_6${j}',
                                    '-',
                                    '-',
                                    '-',
                                    '-',
                                    '-',
                                    '-',
                                    '-',
                                    'CAL',
                                    'calid${j}',
                                    '${encodeURIComponent(datas[i].s_type_seq_no)}',
                                    'refrensid${j}',
                                    'Occurrence'
                                )"
                                class="premium-icon-btn icon-pending"
                                title="Save Record"
                                style="
                                    background:transparent;
                                    border:none;
                                    font-size:27px;
                                    color:#31708f;
                                    cursor:pointer;
                                ">

                                <i class="fas fa-save"></i>

                            </button>

                        </td>

                    </tr>

                </tbody>

                <!-- EXISTING OCCURRENCE CA RECORDS -->
                <tbody id="tbodydata_cal${j}">
                </tbody>

            </table>

        </div>
    `;

                        // --------------------------------------------------------
                        // Keep existing data-row tracking
                        // --------------------------------------------------------

                        tbody_3_data_.push({
                            id: 'tbodydata_cal' + j,
                            seq: datas[i].s_type_seq_no,
                            data: []
                        });
                        j++;
                    }


                    // ============================================================
                    // NON-DETECTION CORRECTIVE ACTION
                    // IMPORTANT:
                    // This is now INSIDE THE SAME ROOT-CAUSE TAB.
                    // It is NOT a separate tabs container.
                    // ============================================================

                    if (isNonDetect) {

                        tbody_3 += `
        <div style="
            margin-top:25px;
            margin-bottom:25px;
            border-top:2px solid #e5e5e5;
            padding-top:20px;
        ">
    `;

                        tbody_3 += `
        <div class="table-responsive">

            <table
                class="table table-sm occurrenceTbl"
                data-actiontype="Non-Detection">

                <thead>

                    <tr>
                        <td colspan="6"
                            style="
                                color:#2b5797;
                                font-weight:bold;
                            ">

                            <b>
                                Corrective Action Non-Detection
                                -
                                ${causeTypeLabel}
                                -
                                ${datas[i].s_col_1}

                                ${lastWhy_nonDetection
                                ? ' - ' + lastWhy_nonDetection
                                : ''
                            }
                            </b>

                        </td>
                    </tr>

                    <tr>
                        <td>What</td>
                        <td>Who</td>
                        <td>Department</td>
                        <td>When</td>
                        <td>Remarks</td>
                        <td>Save</td>
                    </tr>

                </thead>

                <tbody>

                    <tr>

                        <!-- WHAT -->
                        <td>

                            <textarea
                                class="form-control input-sm"
                                id="cal_o_1${o}"
                                rows="3"></textarea>

                        </td>

                        <!-- WHO -->
                        <td>

                            <select
                                class="searchInput form-control-sm"
                                id="cal_o_4${o}">
                            </select>

                        </td>

                        <!-- DEPARTMENT -->
                        <td>

                            <input
                                type="text"
                                class="form-control input-sm"
                                id="cal_o_4${o}_dept"
                                placeholder="Department">

                        </td>

                        <!-- WHEN -->
                        <td>

                            <input
                                type="date"
                                class="form-control input-sm"
                                id="cal_o_5${o}">

                            <input
                                type="hidden"
                                id="calid_o${o}">

                            <input
                                type="hidden"
                                id="refrensid${o}"
                                value="${datas[i].s_col_1}${lastWhy_nonDetection
                                ? ' - ' + lastWhy_nonDetection
                                : ''
                            }">

                        </td>

                        <!-- REMARKS -->
                        <td>

                            <textarea
                                class="form-control input-sm"
                                id="cal_o_2${o}"
                                rows="3"></textarea>

                        </td>

                        <!-- SAVE -->
                        <td>

                            <button
                                type="button"
                                onclick="AddCAAction_typeSeq(
                                    '-',
                                    '-',
                                    '-',
                                    '-',
                                    '-',
                                    '-',
                                    'cal_o_1${o}',
                                    'cal_o_2${o}',
                                    'cal_o_4${o}',
                                    'cal_o_5${o}',
                                    'cal_o_6${o}',
                                    '-',
                                    'CAL',
                                    'calid_o${o}',
                                    '${encodeURIComponent(datas[i].s_type_seq_no)}',
                                    'refrensid${o}',
                                    'Non-Detection'
                                )"
                                class="premium-icon-btn icon-pending"
                                title="Save Record"
                                style="
                                    background:transparent;
                                    border:none;
                                    font-size:27px;
                                    color:#31708f;
                                    cursor:pointer;
                                ">

                                <i class="fas fa-save"></i>

                            </button>

                        </td>

                    </tr>

                </tbody>

                <!-- EXISTING NON-DETECTION CA RECORDS -->
                <tbody id="tbodydata_cal_o${o}">
                </tbody>

            </table>

        </div>

    </div>
    `;

                        // --------------------------------------------------------
                        // Keep existing Non-Detection data-row tracking
                        // IMPORTANT: tbody_9_data_ is still used later
                        // to inject already-saved CAL records.
                        // --------------------------------------------------------

                        tbody_9_data_.push({
                            id: 'tbodydata_cal_o' + o,
                            seq: datas[i].s_type_seq_no,
                            data: []
                        });
                        o++;
                    }

                    // --- WHY-WHY ANALYSIS (STEP 3) ---
                    if (
                        datas[i].s_type_seq_no &&
                        chekHead.indexOf(datas[i].s_type_seq_no) === -1
                    ) {
                        chekHead.push(datas[i].s_type_seq_no);

                        tbody_2_ul += `
        <li>
            <a href="#tab-${i}" onclick='getTabs("#tab-${i}")'>
                ${datas[i].s_type_seq_no}
            </a>
        </li>`;

                        // Close previous section
                        if (chekHead.length > 1) {
                            tbody_2 += "</div>";
                        }

                        // Create ONLY ONE section container
                        tbody_2 += `<div id="tab-${i}">`;

                        let sectionHeading = `
        <div style="
            background:#f9f9f9;
            padding:10px;
            border-left:5px solid #b5152b;
            margin-bottom:15px;
        ">
            <h4 style="margin:0; color:#333;">
                Section: ${datas[i].s_type_seq_no}
            </h4>
        </div>`;

                        tbody_2 += sectionHeading;
                    }

                    // Tree headers
                    let problemBlockHeader =
                        `<div style="margin-bottom:20px; border:1px solid #ddd; border-radius:4px; overflow:hidden;">`;

                    problemBlockHeader +=
                        `<div style="background:#eee; padding:8px 15px; border-bottom:1px solid #ddd;">
        <b style="color:#b5152b">${causeTypeLabel}:</b>
        ${datas[i].s_col_1}
    </div>`;

                    if (isOccurrence) {

                        console.log("Occ is running");

                        // Arshan: Logic to automatically select next Why in sequence
                        let nextWhyOcc = 'Why 1';

                        if (datas[i].s_col_3 && datas[i].s_col_3.trim() !== "") {
                            nextWhyOcc = 'Why 2';
                            if (datas[i].s_col_5 && datas[i].s_col_5.trim() !== "") {
                                nextWhyOcc = 'Why 3';
                                if (datas[i].s_col_7 && datas[i].s_col_7.trim() !== "") {
                                    nextWhyOcc = 'Why 4';
                                    if (datas[i].s_col_9 && datas[i].s_col_9.trim() !== "") {
                                        nextWhyOcc = 'Why 5';
                                        if (datas[i].s_col_11 && datas[i].s_col_11.trim() !== "") {
                                            nextWhyOcc = ''; // All 5 filled
                                        }
                                    }
                                }
                            }
                        }
                        tbody_2 += problemBlockHeader + '<div style="padding:15px;"><h5 style="color:#b5152b; font-weight:bold; border-bottom:1px solid #ffcccc; padding-bottom:5px;">OCCURRENCE WHY-WHY ANALYSIS</h5>';
                        tbody_2 += "<table class='table table-sm table-bordered'><thead><tr style='background:#fff5f5'><th>Why Analysis</th><th>Description</th><th style='width:100px'>Save</th></tr></thead><tbody>";
                        //tbody_2 += `<tr><td><select class='form-control input-sm' id='rc_1${i}'><option>Select Why ?</option><option value='Why 1'>Why 1</option><option value='Why 2'>Why 2</option><option value='Why 3'>Why 3</option><option value='Why 4'>Why 4</option><option value='Why 5'>Why 5</option></select></td>`;
                        tbody_2 += `<tr><td><select class='form-control input-sm' id='rc_1${i}'><option>Select Why ?</option>
                            <option value='Why 1' ${nextWhyOcc == 'Why 1' ? 'selected' : ''}>Why 1</option>
                            <option value='Why 2' ${nextWhyOcc == 'Why 2' ? 'selected' : ''}>Why 2</option>
                            <option value='Why 3' ${nextWhyOcc == 'Why 3' ? 'selected' : ''}>Why 3</option>
                            <option value='Why 4' ${nextWhyOcc == 'Why 4' ? 'selected' : ''}>Why 4</option>
                            <option value='Why 5' ${nextWhyOcc == 'Why 5' ? 'selected' : ''}>Why 5</option></select></td>`;
                        tbody_2 += `<td><textarea class='form-control input-sm' id='rc_2${i}' placeholder='Enter why description...'></textarea></td>`;
                        tbody_2 += `<td><button type='button' class='btn btn-warning btn-sm btn-block' onclick='updateRow(${i},${datas[i].n_qly_details_no},"updateRow_occ")'>Save</button></td></tr>`;

                        const whyPairsOcc = [['s_col_2', 's_col_3'], ['s_col_4', 's_col_5'], ['s_col_6', 's_col_7'], ['s_col_8', 's_col_9'], ['s_col_10', 's_col_11']];
                        whyPairsOcc.forEach(pair => {
                            if (datas[i][pair[0]] && datas[i][pair[1]]) {
                                tbody_2 += `<tr><td style='background:#fcfcfc'><b>${datas[i][pair[0]]}</b></td><td>${datas[i][pair[1]]}</td><td><button type='button' class='btn btn-primary btn-sm' onclick='EditWhyRow(${i},${datas[i].n_qly_details_no},"${datas[i][pair[0]]}","${encodeURIComponent(datas[i][pair[1]])}","updateRow_occ")'><i class='glyphicon glyphicon-edit'></i></button> &nbsp;<button type='button' class='btn btn-danger btn-sm' onclick='DeleteWhyRow(${i},${datas[i].n_qly_details_no},"${datas[i][pair[0]]}","updateRow_occ")'><i class='glyphicon glyphicon-trash'></i></button></td></tr>`;
                            }
                        });

                        if (datas[i].s_col_22 == 'Contribution') {
                            tbody_2 += `<tr><td style='background:#fcfcfc'><b>Contribution</b></td><td>${datas[i].s_col_23}</td><td></td></tr>`;
                        }
                        tbody_2 += "</tbody></table></div></div>";
                    }

                    if (isNonDetect) {

                        let nextWhyND = 'Why 8';

                        if (datas[i].s_col_17 && datas[i].s_col_17.trim() !== "") {
                            nextWhyND = 'Why 9';

                            if (datas[i].s_col_19 && datas[i].s_col_19.trim() !== "") {
                                nextWhyND = 'Why 10';

                                if (datas[i].s_col_21 && datas[i].s_col_21.trim() !== "") {
                                    nextWhyND = 'Why 11';

                                    if (datas[i].s_col_27 && datas[i].s_col_27.trim() !== "") {
                                        nextWhyND = 'Why 12';

                                        if (datas[i].s_col_29 && datas[i].s_col_29.trim() !== "") {
                                            nextWhyND = '';
                                        }
                                    }
                                }
                            }
                        }

                        // IMPORTANT:
                        // Non-Detection is now rendered inside the SAME section
                        // as its corresponding Root Cause.

                        tbody_2 += problemBlockHeader +
                            '<div style="padding:15px;">' +
                            '<h5 style="color:#2b5797; font-weight:bold; border-bottom:1px solid #cceeff; padding-bottom:5px;">NON-DETECTION WHY-WHY ANALYSIS</h5>';

                        tbody_2 += `
        <table class='table table-sm table-bordered'>
            <thead>
                <tr style='background:#f5faff'>
                    <th>Why Analysis</th>
                    <th>Description</th>
                    <th style='width:100px'>Save</th>
                </tr>
            </thead>
            <tbody>
    `;

                        tbody_2 += `<tr>
        <td>
            <select class='form-control input-sm' id='rc_11${i}'>
                <option>Select Why ?</option>
                <option value='Why 8' ${nextWhyND == 'Why 8' ? 'selected' : ''}>Why 1</option>
                <option value='Why 9' ${nextWhyND == 'Why 9' ? 'selected' : ''}>Why 2</option>
                <option value='Why 10' ${nextWhyND == 'Why 10' ? 'selected' : ''}>Why 3</option>
                <option value='Why 11' ${nextWhyND == 'Why 11' ? 'selected' : ''}>Why 4</option>
                <option value='Why 12' ${nextWhyND == 'Why 12' ? 'selected' : ''}>Why 5</option>
            </select>
        </td>
        <td>
            <textarea
                class='form-control input-sm'
                id='rc_21${i}'
                placeholder='Enter non-detection why description...'>
            </textarea>
        </td>
        <td>
            <button
                type='button'
                class='btn btn-primary btn-sm btn-block'
                onclick='updateRow(${i},${datas[i].n_qly_details_no},"updateRow_noD")'>
                Save
            </button>
        </td>
    </tr>`;

                        const whyPairsND = [
                            ['s_col_16', 's_col_17'],
                            ['s_col_18', 's_col_19'],
                            ['s_col_20', 's_col_21'],
                            ['s_col_26', 's_col_27'],
                            ['s_col_28', 's_col_29']
                        ];

                        whyPairsND.forEach(pair => {

                            if (datas[i][pair[0]] && datas[i][pair[1]]) {

                                let dWhy = datas[i][pair[0]];

                                if (
                                    typeof dWhy === 'string' &&
                                    dWhy.startsWith('Why ')
                                ) {
                                    let num = parseInt(dWhy.split(' ')[1]);

                                    if (num >= 8) {
                                        dWhy = 'Why ' + (num - 7);
                                    }
                                }

                                tbody_2 += `
                <tr>
                    <td style='background:#fcfcfc'>
                        <b>${dWhy}</b>
                    </td>

                    <td>
                        ${datas[i][pair[1]]}
                    </td>

                    <td>
                        <button
                            type='button'
                            class='btn btn-primary btn-sm'
                            onclick='EditWhyRow(
                                ${i},
                                ${datas[i].n_qly_details_no},
                                "${datas[i][pair[0]]}",
                                "${encodeURIComponent(datas[i][pair[1]])}",
                                "updateRow_noD"
                            )'>
                            <i class='glyphicon glyphicon-edit'></i>
                        </button>

                        &nbsp;

                        <button
                            type='button'
                            class='btn btn-danger btn-sm'
                            onclick='DeleteWhyRow(
                                ${i},
                                ${datas[i].n_qly_details_no},
                                "${datas[i][pair[0]]}",
                                "updateRow_noD"
                            )'>
                            <i class='glyphicon glyphicon-trash'></i>
                        </button>
                    </td>
                </tr>`;
                            }
                        });

                        tbody_2 += "</tbody></table></div></div>";
                    }

                    //tbody_2 += "</ul>";
                    // } else if (datas[i].s_type == 'CAL') {
                    //     var actionType = (datas[i].s_status || '').trim();

                    //     // Corrective Action logic for Occurrence                    if (actionType === 'Occurrence') {
                    //     if (actionType === 'Occurrence') {
                    //         for (var m = 0; m < tbody_3_data_.length; m++) {
                    //             if (tbody_3_data_[m].seq === datas[i].s_col_5) {
                    //                 var ddate = formatdateDDMMYY(new Date(datas[i].s_col_4));
                    //                 var ids_val = tbody_3_data_[m].id.substring(13);
                    //                 var assignedUser = (datas[i].s_col_3 || '').trim().toLowerCase();
                    //                 var isMain = (currentUid && reportMainUser && currentUid === reportMainUser);
                    //                 var isAssigned = (currentUid && assignedUser && currentUid === assignedUser);

                    //                 var actionButtons = '';
                    //                 if (isMain) {
                    //                     actionButtons = "<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash'></i></button> &nbsp;" +
                    //                         "<button type='button' class='btn btn-primary btn-sm' onclick=\"EditRow('" + datas[i].n_qly_details_no + "','" + datas[i].s_type + "','" + ids_val + "')\"><i class='glyphicon glyphicon-edit'></i></button>";
                    //                 } else if (isAssigned) {
                    //                     actionButtons = "<button type='button' class='btn btn-primary btn-sm' onclick=\"EditRow('" + datas[i].n_qly_details_no + "','" + datas[i].s_type + "','" + ids_val + "')\"><i class='glyphicon glyphicon-edit'></i></button>";
                    //                 }

                    //                 var row = "<tr>" +
                    //                     "<td>" + datas[i].s_col_1 + "</td>" +
                    //                     "<td>" + datas[i].s_col_3 + "</td>" +
                    //                     "<td>" + ddate + "</td>" +
                    //                     "<td>" + datas[i].s_col_2 + "</td>" +
                    //                     "<td>" + actionButtons + "</td>" +
                    //                     "</tr>";
                    //                 tbody_3_data_[m].data.push(row);
                    //                 break;
                    //             }
                    //         }
                    //     }
                    //     // Corrective Action logic for Non-Detection
                    //     else if (actionType === 'Non-Detection') {
                    //         for (var m = 0; m < tbody_9_data_.length; m++) {
                    //             if (tbody_9_data_[m].seq === datas[i].s_col_5) {
                    //                 var ddate = formatdateDDMMYY(new Date(datas[i].s_col_4));
                    //                 var ids_val = tbody_9_data_[m].id.substring(13);
                    //                 var assignedUser = (datas[i].s_col_3 || '').trim().toLowerCase();
                    //                 var isMain = (currentUid && reportMainUser && currentUid === reportMainUser);
                    //                 var isAssigned = (currentUid && assignedUser && currentUid === assignedUser);

                    //                 var actionButtons = '';
                    //                 if (isMain) {
                    //                     actionButtons = "<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash'></i></button> &nbsp;" +
                    //                         "<button type='button' class='btn btn-primary btn-sm' onclick=\"EditRow('" + datas[i].n_qly_details_no + "','" + datas[i].s_type + "','" + ids_val + "')\"><i class='glyphicon glyphicon-edit'></i></button>";
                    //                 } else if (isAssigned) {
                    //                     actionButtons = "<button type='button' class='btn btn-primary btn-sm' onclick=\"EditRow('" + datas[i].n_qly_details_no + "','" + datas[i].s_type + "','" + ids_val + "')\"><i class='glyphicon glyphicon-edit'></i></button>";
                    //                 }

                    //                 var row = "<tr>" +
                    //                     "<td>" + datas[i].s_col_1 + "</td>" +
                    //                     "<td>" + datas[i].s_col_3 + "</td>" +
                    //                     "<td>" + ddate + "</td>" +
                    //                     "<td>" + datas[i].s_col_2 + "</td>" +
                    //                     "<td>" + actionButtons + "</td>" +
                    //                     "</tr>";
                    //                 tbody_9_data_[m].data.push(row);
                    //                 break;
                    //             }
                    //         }
                    //     }
                    //     // }
                    //     // for (var m = 0; m < tbody_3_data_.length; m++) {
                    //     //     if (tbody_3_data_[m].seq === datas[i].s_col_5) {

                    //     //         var index = tbody_3_data_.findIndex(x => x.seq === datas[i].s_col_5);
                    //     //         ids_ = tbody_3_data_[m].id.substring(13);

                    //     //         var ddate = formatdateDDMMYY(new Date(datas[i].s_col_4));
                    //     //         let tbody_3_data = "";
                    //     //         tbody_3_data += "<tr>";
                    //     //         tbody_3_data += "<td>" + datas[i].s_col_1 + "</td>";
                    //     //         tbody_3_data += "<td>" + datas[i].s_col_3 + "</td>";
                    //     //         // tbody_3_data += "<td>" + datas[i].s_col_4 + "</td>";
                    //     //         tbody_3_data += "<td>" + ddate + "</td>";
                    //     //         tbody_3_data += "<td>" + datas[i].s_col_2 + "</td>";
                    //     //         tbody_3_data += "<td>";
                    //     //         tbody_3_data += "<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;";
                    //     //         tbody_3_data += '<button type="button" class="btn btn-primary btn-sm" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\',\'' + ids_ + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></button>';
                    //     //         tbody_3_data += "</td></tr>";


                    //     //         tbody_3_data_[index].data.push(tbody_3_data);
                    //     //         //k++;
                    //     //         tbody_3_data = '';
                    //     //     }
                    //     // }
                    //     // for (var m = 0; m < tbody_9_data_.length; m++) {
                    //     //     if (tbody_9_data_[m].seq === datas[i].s_col_5) {

                    //     //         var index = tbody_9_data_.findIndex(x => x.seq === datas[i].s_col_5);
                    //     //          
                    //     //         ids_ = tbody_9_data_[m].id.substring(13);

                    //     //         var ddate = formatdateDDMMYY(new Date(datas[i].s_col_4));

                    //     //         let tbody_9_data = "";
                    //     //         tbody_9_data += "<tr>";
                    //     //         tbody_9_data += "<td>" + datas[i].s_col_1 + "</td>";
                    //     //         tbody_9_data += "<td>" + datas[i].s_col_3 + "</td>";
                    //     //         tbody_9_data += "<td>" + ddate + "</td>";
                    //     //         tbody_9_data += "<td>" + datas[i].s_col_2 + "</td>";
                    //     //         tbody_9_data += "<td>";
                    //     //         tbody_9_data += "<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;";
                    //     //         tbody_9_data += '<button type="button" class="btn btn-primary btn-sm" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\',\'' + ids_ + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></button>';
                    //     //         tbody_9_data += "</td></tr>";

                    //     //         // ? Append the row to the correct tbody element in DOM
                    //     //         // $("#tbodydata_cal_nd_" + ids_).append(tbody_9_data);

                    //     //         // // Keep data structure tracking (optional)
                    //     //         // tbody_9_data_[index].data.push(tbody_9_data);
                    //     //         tbody_9_data_[index].data.push(tbody_9_data);
                    //     //         //k++;
                    //     //         tbody_9_data = '';
                    //     //     }
                    //     // }
                    //     // }
                    //     // else if (datas[i].s_status === 'Non-Detection') {

                    //     //     for (var m = 0; m < tbody_9_data_.length; m++) {
                    //     //         if (tbody_9_data_[m].seq === datas[i].s_col_5) {

                    //     //             var index = tbody_9_data_.findIndex(x => x.seq === datas[i].s_col_5);
                    //     //              
                    //     //             ids_ = tbody_9_data_[m].id.substring(13);

                    //     //             var ddate = formatdateDDMMYY(new Date(datas[i].s_col_4));

                    //     //             let tbody_9_data = "";
                    //     //             tbody_9_data += "<tr>";
                    //     //             tbody_9_data += "<td>" + datas[i].s_col_1 + "</td>";
                    //     //             tbody_9_data += "<td>" + datas[i].s_col_3 + "</td>";
                    //     //             tbody_9_data += "<td>" + ddate + "</td>";
                    //     //             tbody_9_data += "<td>" + datas[i].s_col_2 + "</td>";
                    //     //             tbody_9_data += "<td>";
                    //     //             tbody_9_data += "<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;";
                    //     //             tbody_9_data += '<button type="button" class="btn btn-primary btn-sm" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\',\'' + ids_ + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></button>';
                    //     //             tbody_9_data += "</td></tr>";

                    //     //             // ? Append the row to the correct tbody element in DOM
                    //     //             // $("#tbodydata_cal_nd_" + ids_).append(tbody_9_data);

                    //     //             // // Keep data structure tracking (optional)
                    //     //             // tbody_9_data_[index].data.push(tbody_9_data);
                    //     //             tbody_9_data_[index].data.push(tbody_9_data);
                    //     //             //k++;
                    //     //             tbody_9_data = '';
                    //     //         }
                    //     //     }
                    //     // }
                    //     //}

                    //temparary added
                } else if (datas[i].s_type == 'CAL') {

                    // ============================================================
                    // CAL RECORD
                    // Do NOT render here.
                    //
                    // RC sections/containers may not have been created yet
                    // depending on DB result ordering.
                    //
                    // We will render all CAL records in a SECOND PASS
                    // after all RC sections are created.
                    // ============================================================

                    continue;
                } else if (datas[i].s_type == 'MEOC') {
                    var ddate = formatdateDDMMYY(new Date(datas[i].s_col_2));
                    ddate = (ddate == "NaN-NaN-NaN" ? "" : ddate);
                    var ddate2 = formatdateDDMMYY(new Date(datas[i].s_col_3));//.toLocaleDateString();
                    ddate2 = (ddate2 == "NaN-NaN-NaN" ? "" : ddate2);
                    var ddate3 = formatdateDDMMYY(new Date(datas[i].s_col_5));//.toLocaleDateString();
                    ddate3 = (ddate3 == "NaN-NaN-NaN" ? "" : ddate3);

                    tbody_4 += "<tr>";
                    tbody_4 += "<td>" + datas[i].s_col_1 + "</td>";
                    tbody_4 += "<td>" + ddate + "</td>";
                    tbody_4 += "<td>" + ddate2 + "</td>";
                    tbody_4 += "<td>" + datas[i].s_col_4 + "</td>";
                    tbody_4 += "<td>" + ddate3 + "</td>";
                    tbody_4 += "<td>" + datas[i].s_col_6 + "</td>";
                    tbody_4 += "<td><button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;"
                    tbody_4 += '<button type="button" class="btn btn-primary btn-sm" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></td>'
                    tbody_4 += "</tr>";
                } else if (datas[i].s_type == 'PRE') {

                    var ddate3 = formatdateDDMMYY(new Date(datas[i].s_col_4));//.toLocaleDateString();
                    tbody_5 += "<tr>";
                    // tbody_5 += "<td>" + datas[i].s_col_1 + "</td>";
                    tbody_5 += "<td>" + datas[i].s_col_2 + "</td>";
                    tbody_5 += "<td>" + datas[i].s_col_3 + "</td>";
                    tbody_5 += "<td>" + (datas[i].s_col_9 || '') + "</td>";
                    tbody_5 += "<td>" + ddate3 + "</td>";
                    tbody_5 += "<td>" + datas[i].s_col_5 + "</td>";
                    tbody_5 += "<td><button type='button' class='btn btn-danger btn-sm DeleteRow' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;"
                    tbody_5 += '<button type="button" class="btn btn-primary btn-sm EditRow" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></td>'
                    tbody_5 += "</tr>";
                } else if (datas[i].s_type == 'RDS') {
                    var ddate3 = formatdateDDMMYY(new Date(datas[i].s_col_3));//.toLocaleDateString();
                    var ddate4 = formatdateDDMMYY(new Date(datas[i].s_col_4));//.toLocaleDateString();

                    tbody_6 += "<tr>";
                    tbody_6 += "<td>" + datas[i].s_col_1 + "</td>";
                    tbody_6 += "<td>" + datas[i].s_reviw_detail + "</td>";
                    tbody_6 += "<td>" + datas[i].s_col_2 + "</td>";
                    tbody_6 += "<td>" + ddate3 + "</td>";
                    tbody_6 += "<td>" + ddate4 + "</td>";
                    tbody_6 += "<td>" + datas[i].s_col_5 + "</td>";
                    tbody_6 += "<td><button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;"
                    tbody_6 += '<button type="button" class="btn btn-primary btn-sm" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></td>'
                    tbody_6 += "</tr>";
                } else if (datas[i].s_type == 'PCSO') {

                    var ddate3 = formatdateDDMMYY(new Date(datas[i].s_col_2));//.toLocaleDateString();
                    var ddate4 = formatdateDDMMYY(new Date(datas[i].s_col_3));//.toLocaleDateString();

                    // Helper: convert any date string to YYYY-MM-DD for <input type="date">
                    function toInputDate(str) {
                        if (!str || str === '' || str === 'NaN-NaN-NaN') return '';
                        var d = new Date(str);
                        if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
                        // Fallback: DD-MM-YYYY -> YYYY-MM-DD
                        var parts = str.split('-');
                        if (parts.length === 3 && parts[0].length <= 2) return parts[2] + '-' + parts[1] + '-' + parts[0];
                        return str;
                    }

                    switch (datas[i].s_col_1) {
                        case 'Problem Defination':
                            $("#pcso_11").val(datas[i].s_col_1);
                            if (datas[i].s_col_2) $("#pcso_21").val(toInputDate(datas[i].s_col_2));
                            let p_def_date = toInputDate(datas[i].s_col_3);
                            // Removed overwrite to preserve Notification Creation Date
                            // if (p_def_date) $("#pcso_31").val(p_def_date);
                            $("#pcs_id41").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso1').style.display = 'none';
                            document.getElementById('btnpcso1_').style.display = 'none'; // Hide edit button too
                            break;
                        case 'Containment Action':
                            $("#pcso_12").val(datas[i].s_col_1);
                            if (datas[i].s_col_2) $("#pcso_22").val(toInputDate(datas[i].s_col_2));
                            let ca_date = toInputDate(datas[i].s_col_3);
                            if (ca_date) $("#pcso_32").val(ca_date);
                            $("#pcs_id42").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso2').style.display = 'none';
                            document.getElementById('btnpcso2_').style.display = 'none'; // Hide edit button too
                            break;
                        case 'Root Cause Analysis':
                            $("#pcso_13").val(datas[i].s_col_1);
                            if (datas[i].s_col_2) $("#pcso_23").val(toInputDate(datas[i].s_col_2));
                            let rc_date = toInputDate(datas[i].s_col_3);
                            if (rc_date) $("#pcso_33").val(rc_date);
                            $("#pcs_id43").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso3').style.display = 'none';
                            document.getElementById('btnpcso3_').style.display = 'none'; // Hide edit button too
                            break;
                        case 'Corrective Action':
                            $("#pcso_14").val(datas[i].s_col_1);
                            if (datas[i].s_col_2) $("#pcso_24").val(toInputDate(datas[i].s_col_2));
                            let cor_date = toInputDate(datas[i].s_col_3);
                            if (cor_date) $("#pcso_34").val(cor_date);
                            $("#pcs_id44").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso4').style.display = 'none';
                            document.getElementById('btnpcso4_').style.display = 'none'; // Hide edit button too
                            break;
                        case 'Solution Confirmation':
                            $("#pcso_15").val(datas[i].s_col_1);
                            if (datas[i].s_col_2) $("#pcso_25").val(toInputDate(datas[i].s_col_2));
                            let sol_date = toInputDate(datas[i].s_col_3);
                            if (sol_date) $("#pcso_35").val(sol_date);
                            $("#pcs_id45").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso5').style.display = 'none';
                            document.getElementById('btnpcso5_').style.display = 'none'; // Hide edit button too
                            break;
                        case 'Clousure':
                            $("#pcso_16").val(datas[i].s_col_1);
                            if (datas[i].s_col_2) $("#pcso_26").val(toInputDate(datas[i].s_col_2));
                            let clo_date = toInputDate(datas[i].s_col_3);
                            if (clo_date) $("#pcso_36").val(clo_date);
                            $("#pcs_id46").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso6').style.display = 'none';
                            document.getElementById('btnpcso6_').style.display = 'block';
                            break;
                    }

                } else if (datas[i].s_type == 'RCN') {
                    $('#n_qly_details_no_id').val(datas[i].n_qly_details_no)
                    $('#s_ncp_no_id').val(datas[i].s_ncp_no)
                    RCN_RECORD = datas[i];
                    var showFlag = (datas[i].n_show_in_report == 1 || datas[i].n_show_in_report === true || datas[i].n_show_in_report === '1') ? true : false;
                    if ($('#showInReportCauseLib').length) {
                        $('#showInReportCauseLib').prop('checked', showFlag);
                    }
                    document.getElementById("cause1").value = datas[i].s_col_2.split(";")[0];
                    if (datas[i].s_col_2.split(";")[1] == 1) {
                        $("#causetick1").prop("checked", true);
                        $("#cause1").prop("disabled", true);
                        $(".causetick1_d").show();
                        $("#causetick1").hide();
                    } else {
                        $("#cause1").prop("disabled", false);
                        $(".causetick1_d").hide();
                        $("#causetick1").show();
                    }
                    document.getElementById("cause2").value = datas[i].s_col_3.split(";")[0];

                    if (datas[i].s_col_3.split(";")[1] == 1) {
                        $("#causetick2").prop("checked", true);
                        $("#cause2").prop("disabled", true);
                        $(".causetick2_d").show();
                        $("#causetick2").hide();
                    } else {
                        $("#cause2").prop("disabled", false);
                        $(".causetick2_d").hide();
                        $("#causetick2").show();
                    }

                    document.getElementById("cause3").value = datas[i].s_col_4.split(";")[0];
                    if (datas[i].s_col_4.split(";")[1] == 1) {
                        $("#causetick3").prop("checked", true);
                        $("#cause3").prop("disabled", true);
                        $(".causetick3_d").show();
                        $("#causetick3").hide();
                    } else {
                        $("#cause3").prop("disabled", false);
                        $(".causetick3_d").hide();
                        $("#causetick3").show();
                    }

                    /* if(datas[i].s_col_2.split(";")[0] == '' || datas[i].s_col_3.split(";")[0] == '' || datas[i].s_col_4.split(";")[0] == ''){
                        $("#btn_material").hide();
                    }else{
                        $("#btn_material").show();
                    } */

                    document.getElementById("cause4").value = datas[i].s_col_6.split(";")[0];
                    if (datas[i].s_col_6.split(";")[1] == 1) {
                        $("#causetick4").prop("checked", true);
                        $("#cause4").prop("disabled", true);
                        $(".causetick4_d").show();
                        $("#causetick4").hide();
                    } else {
                        $("#cause4").prop("disabled", false);
                        $(".causetick4_d").hide();
                        $("#causetick4").show();
                    }

                    document.getElementById("cause5").value = datas[i].s_col_7.split(";")[0];
                    if (datas[i].s_col_7.split(";")[1] == 1) {
                        $("#causetick5").prop("checked", true);
                        $("#cause5").prop("disabled", true);
                        $(".causetick5_d").show();
                        $("#causetick5").hide();
                    } else {
                        $("#cause5").prop("disabled", false);
                        $(".causetick5_d").hide();
                        $("#causetick5").show();
                    }

                    document.getElementById("cause6").value = datas[i].s_col_8.split(";")[0];
                    if (datas[i].s_col_8.split(";")[1] == 1) {
                        $("#causetick6").prop("checked", true);
                        $("#cause6").prop("disabled", true);

                        $(".causetick6_d").show();
                        $("#causetick6").hide();
                    } else {
                        $("#cause6").prop("disabled", false);
                        $(".causetick6_d").hide();
                        $("#causetick6").show();
                    }

                    /* if(datas[i].s_col_6.split(";")[0] == '' || datas[i].s_col_7.split(";")[0] == '' || datas[i].s_col_8.split(";")[0] == ''){
                        $("#btn_machine").show();
                    }else{
                        $("#btn_machine").hide();
                    } */

                    document.getElementById("cause7").value = datas[i].s_col_10.split(";")[0];
                    if (datas[i].s_col_10.split(";")[1] == 1) {
                        $("#causetick7").prop("checked", true);
                        $("#cause7").prop("disabled", true);

                        $(".causetick7_d").show();
                        $("#causetick7").hide();
                    } else {
                        $("#cause7").prop("disabled", false);
                        $(".causetick7_d").hide();
                        $("#causetick7").show();
                    }

                    document.getElementById("cause8").value = datas[i].s_col_11.split(";")[0];
                    if (datas[i].s_col_11.split(";")[1] == 1) {
                        $("#causetick8").prop("checked", true);
                        $("#cause8").prop("disabled", true);

                        $(".causetick8_d").show();
                        $("#causetick8").hide();
                    } else {
                        $("#cause8").prop("disabled", false);
                        $(".causetick8_d").hide();
                        $("#causetick8").show();
                    }

                    document.getElementById("cause9").value = datas[i].s_col_12.split(";")[0];
                    if (datas[i].s_col_12.split(";")[1] == 1) {
                        $("#causetick9").prop("checked", true);
                        $("#cause9").prop("disabled", true);

                        $(".causetick9_d").show();
                        $("#causetick9").hide();
                    } else {
                        $("#cause9").prop("disabled", false);
                        $(".causetick9_d").hide();
                        $("#causetick9").show();
                    }

                    /* if(datas[i].s_col_10.split(";")[0] == '' || datas[i].s_col_11.split(";")[0] == '' || datas[i].s_col_12.split(";")[0] == ''){
                        $("#btn_man").hide();
                    }else{
                        $("#btn_man").show();
                    } */

                    document.getElementById("cause10").value = datas[i].s_col_14.split(";")[0];
                    if (datas[i].s_col_14.split(";")[1] == 1) {
                        $("#causetick10").prop("checked", true);
                        $("#cause10").prop("disabled", true);

                        $(".causetick10_d").show();
                        $("#causetick10").hide();
                    } else {
                        $("#cause10").prop("disabled", false);
                        $(".causetick10_d").hide();
                        $("#causetick10").show();
                    }

                    document.getElementById("cause11").value = datas[i].s_col_15.split(";")[0];
                    if (datas[i].s_col_15.split(";")[1] == 1) {
                        $("#causetick11").prop("checked", true);
                        $("#cause11").prop("disabled", true);

                        $(".causetick11_d").show();
                        $("#causetick11").hide();
                    } else {
                        $("#cause11").prop("disabled", false);
                        $(".causetick11_d").hide();
                        $("#causetick11").show();
                    }

                    document.getElementById("cause12").value = datas[i].s_col_16.split(";")[0];
                    if (datas[i].s_col_16.split(";")[1] == 1) {
                        $("#causetick12").prop("checked", true);
                        $("#cause12").prop("disabled", true);

                        $(".causetick12_d").show();
                        $("#causetick12").hide();
                    } else {
                        $("#cause12").prop("disabled", false);
                        $(".causetick12_d").hide();
                        $("#causetick12").show();
                    }

                    /* if(datas[i].s_col_14.split(";")[0] == '' || datas[i].s_col_15.split(";")[0] == '' || datas[i].s_col_16.split(";")[0] == ''){
                        $("#btn_method").hide();
                    }else{
                        $("#btn_method").show();
                    } */

                    document.getElementById("cause13").value = datas[i].s_col_18.split(";")[0];
                    if (datas[i].s_col_18.split(";")[1] == 1) {
                        $("#causetick13").prop("checked", true);
                        $("#cause13").prop("disabled", true);

                        $(".causetick13_d").show();
                        $("#causetick13").hide();
                    } else {
                        $("#cause13").prop("disabled", false);
                        $(".causetick13_d").hide();
                        $("#causetick13").show();
                    }

                    document.getElementById("cause14").value = datas[i].s_col_19.split(";")[0];
                    if (datas[i].s_col_19.split(";")[1] == 1) {
                        $("#causetick14").prop("checked", true);
                        $("#cause14").prop("disabled", true);

                        $(".causetick14_d").show();
                        $("#causetick14").hide();
                    } else {
                        $("#cause14").prop("disabled", false);
                        $(".causetick14_d").hide();
                        $("#causetick14").show();
                    }

                    document.getElementById("cause15").value = datas[i].s_col_20.split(";")[0];
                    if (datas[i].s_col_20.split(";")[1] == 1) {
                        $("#causetick15").prop("checked", true);
                        $("#cause15").prop("disabled", true);

                        $(".causetick15_d").show();
                        $("#causetick15").hide();
                    } else {
                        $("#cause15").prop("disabled", false);
                        $(".causetick15_d").hide();
                        $("#causetick15").show();
                    }

                    if (datas[i].s_col_18.split(";")[0] == '' || datas[i].s_col_19.split(";")[0] == '' || datas[i].s_col_20.split(";")[0] == '') {
                        $("#btn_measurement").hide();
                    } else {
                        $("#btn_measurement").show();
                    }

                    document.getElementById("cause16").value = datas[i].s_col_22.split(";")[0];
                    if (datas[i].s_col_22.split(";")[1] == 1) {
                        $("#causetick16").prop("checked", true);
                        $("#cause16").prop("disabled", true);

                        $(".causetick16_d").show();
                        $("#causetick16").hide();
                    } else {
                        $("#cause16").prop("disabled", false);
                        $(".causetick16_d").hide();
                        $("#causetick16").show();
                    }

                    document.getElementById("cause17").value = datas[i].s_col_23.split(";")[0];
                    if (datas[i].s_col_23.split(";")[1] == 1) {
                        $("#causetick17").prop("checked", true);
                        $("#cause17").prop("disabled", true);

                        $(".causetick17_d").show();
                        $("#causetick17").hide();
                    } else {
                        $("#cause17").prop("disabled", false);
                        $(".causetick17_d").hide();
                        $("#causetick17").show();
                    }

                    document.getElementById("cause18").value = datas[i].s_col_24.split(";")[0];
                    if (datas[i].s_col_24.split(";")[1] == 1) {
                        $("#causetick18").prop("checked", true);
                        $("#cause18").prop("disabled", true);

                        $(".causetick18_d").show();
                        $("#causetick18").hide();
                    } else {
                        $("#cause18").prop("disabled", false);
                        $(".causetick18_d").hide();
                        $("#causetick18").show();
                    }

                    if (datas[i].s_col_22.split(";")[0] == '' || datas[i].s_col_23.split(";")[0] == '' || datas[i].s_col_24.split(";")[0] == '') {
                        $("#btn_mother_nature").hide();
                    } else {
                        $("#btn_mother_nature").show();
                    }

                    document.getElementById("cause19").value = datas[i].s_col_25;
                    get_root_cause_fishbone_modal($(".model_type").text(), $(".model_extension").text());
                }
            }
            // if (tbody_2) {
            //     tbody_2 += "</div></div>"; // Close tab-i and main tabs div
            // }
            // if (tbody_20) {
            //     tbody_20 += "</div>"; // Close tab-i
            // }
            if (tbody_2) {
                tbody_2 += "</div></div>";
            }

            // Arshan Added SEPARATOR BEFORE NON-DETECTION IN RCA UI
            // let separator = '<div style="margin-top:30px; margin-bottom:15px; border-bottom:3px double #2b5797; text-align:center;">';
            // separator += '<h4 style="color:#2b5797; font-weight:bold; background:white; display:inline-block; padding:0 15px; transform:translateY(12px)">NON-DETECTION ROOT CAUSE</h4>';
            // separator += '</div>';

            // document.getElementById("tbodyData_2").innerHTML = tbody_2 + separator + tbody_20;
            document.getElementById("tbodyData_2").innerHTML = tbody_2;
            // tbody_2 += '</div>';

            // document.getElementById("tbodyData_2").innerHTML = tbody_2 + tbody_20;
            console.log(lastwhy + "," + j);

            // ============================================================
            // INJECT: SYSTEMATIC FAILURE ASSESSMENT CAL SECTION
            // Creates a dedicated tab-pane + list-table so auto-generated
            // SFA CAL rows (s_col_5='SFA_AUTO') become visible in D5 UI
            // with standard EditRow/DeleteRow action buttons.
            // ============================================================
            if (chekHead_action.length >= 1) {
                tbody_3 += `</div>`;
            }
            const sfaSeq = 'SFA_AUTO';
            const sfaTabId = 'ca_tab_sfa';
            tbody_3_ul += `
        <li>
            <a href="#${sfaTabId}">
                SYSTEMATIC FAILURE ASSESSMENT
            </a>
        </li>
    `;
            tbody_3 += `
        <div id="${sfaTabId}">
    `;

            // Compute SFA last why (highest saved level with non-empty description)
            var sfaLastWhy = '';
            var sfaWhyList = (window.SFA_WHY_DATA || []).slice().filter(function (r) {
                return r && (r.s_col_2 || '').toString().trim() !== '';
            });
            sfaWhyList.sort(function (a, b) {
                function lvl(x) { var m = /Why\s+(\d+)/i.exec(x.s_col_1 || ''); return m ? parseInt(m[1]) : 0; }
                return lvl(a) - lvl(b);
            });
            if (sfaWhyList.length > 0) {
                var lw = sfaWhyList[sfaWhyList.length - 1];
                sfaLastWhy = (lw.s_col_1 || '') + ' - ' + (lw.s_col_2 || '');
            }

            tbody_3 += `
        <div style="
            background:#f9f9f9;
            padding:10px 15px;
            border-left:5px solid #2b5797;
            margin-bottom:20px;
        ">
            <h4 style="margin:0;color:#333;font-weight:bold;">
                SYSTEMATIC FAILURE ASSESSMENT
            </h4>
            <div style="margin-top:5px;color:#555;font-size:14px;" id="sfa_last_why_display">
                ${sfaLastWhy ? 'Last Why: ' + sfaLastWhy : 'No Why-Why analysis available.'}
            </div>
        </div>
    `;
            tbody_3 += `
        <div class="table-responsive" style="margin-bottom:25px;">
            <table class="table table-sm occurrenceTbl" data-actiontype="Occurrence">
                <thead>
                    <tr>
                        <td colspan="6" style="color:#2b5797;font-weight:bold;background:#eef3f9;padding:8px 12px;">
                            CORRECTIVE ACTION (OCCURRENCE)${sfaLastWhy ? ' - ' + sfaLastWhy : ''}
                        </td>
                    </tr>
                    <tr style="background:#f7f7f7;">
                        <th style="width:22%;">WHAT</th>
                        <th style="width:12%;">WHO</th>
                        <th style="width:12%;">DEPARTMENT</th>
                        <th style="width:12%;">WHEN</th>
                        <th style="width:27%;">REMARKS</th>
                        <th style="width:15%;">ACTION</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><textarea class="form-control input-sm" id="cal_1${j}" rows="3"></textarea></td>
                        <td><select class="searchInput form-control-sm" id="cal_4${j}" name="cal_4${j}"></select></td>
                        <td><input type="text" class="form-control input-sm" id="cal_4${j}_dept" placeholder="Department"></td>
                        <td>
                            <input type="date" class="form-control input-sm" id="cal_5${j}">
                            <input type="hidden" id="calid${j}">
                            <input type="hidden" id="refrensid${j}" value="${sfaLastWhy}">
                        </td>
                        <td><textarea class="form-control input-sm" id="cal_2${j}" rows="3"></textarea></td>
                        <td>
                            <button type="button"
                                onclick="AddCAAction_typeSeq('cal_1${j}','cal_2${j}','cal_4${j}','cal_5${j}','-','-','-','-','-','-','-','-','CAL','calid${j}','${encodeURIComponent('SFA_AUTO')}','refrensid${j}','Occurrence')"
                                class="premium-icon-btn icon-pending" title="Save Record"
                                style="background:transparent;border:none;font-size:27px;color:#31708f;cursor:pointer;">
                                <i class="fas fa-save"></i>
                            </button>
                        </td>
                    </tr>
                </tbody>
                <tbody id="tbodydata_cal${j}"></tbody>
            </table>
        </div>
    `;
            tbody_3_data_.push({
                id: 'tbodydata_cal' + j,
                seq: sfaSeq,
                data: []
            });
            chekHead_action.push(sfaSeq);
            j++;

            // ============================================================
            // SECOND PASS: RENDER CORRECTIVE ACTIONS (CAL)
            // ============================================================
            for (let idx = 0; idx < datas.length; idx++) {
                if (datas[idx].s_type === 'CAL') {
                    if (String(datas[idx].s_col_5 || '').trim() === 'SFA_AUTO') {
                        window.SFA_CAL_PK = datas[idx].n_qly_details_no;
                    }
                    let actionType = (datas[idx].s_status || '').trim();
                    let ddate = formatdateDDMMYY(new Date(datas[idx].s_col_4));
                    let assignedUser = (datas[idx].s_col_3 || '').trim().toLowerCase();
                    let isMain = (currentUid && reportMainUser && currentUid === reportMainUser);
                    let isAssigned = (currentUid && assignedUser && currentUid === assignedUser);
                    // console.log(
                    //     "CAL RECORD =>",
                    //     datas[c].n_qly_details_no,
                    //     "STATUS =>",
                    //     datas[c].s_status,
                    //     "SEQ =>",
                    //     datas[c].s_col_5
                    // );
                    if (actionType === 'Occurrence') {
                        for (let m = 0; m < tbody_3_data_.length; m++) {
                            if (tbody_3_data_[m].seq === datas[idx].s_col_5) {
                                let ids_val = tbody_3_data_[m].id.substring(13); // removing 'tbodydata_cal'
                                let actionButtons = '';
                                if (isMain) {
                                    actionButtons = `<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(${datas[idx].n_qly_details_no})'><i class='glyphicon glyphicon-trash'></i></button> &nbsp;` +
                                        `<button type='button' class='btn btn-primary btn-sm' onclick="EditRow('${datas[idx].n_qly_details_no}','${datas[idx].s_type}','${ids_val}')"><i class='glyphicon glyphicon-edit'></i></button>`;
                                } else if (isAssigned) {
                                    actionButtons = `<button type='button' class='btn btn-primary btn-sm' onclick="EditRow('${datas[idx].n_qly_details_no}','${datas[idx].s_type}','${ids_val}')"><i class='glyphicon glyphicon-edit'></i></button>`;
                                }
                                let row = `<tr><td>${datas[idx].s_col_1}</td><td>${datas[idx].s_col_3}</td><td>${datas[idx].s_col_9 || ''}</td><td>${ddate}</td><td>${datas[idx].s_col_2}</td><td>${actionButtons}</td></tr>`;
                                tbody_3_data_[m].data.push(row);
                                break;
                            }
                        }
                    } else if (actionType === 'Non-Detection') {
                        for (let m = 0; m < tbody_9_data_.length; m++) {
                            if (tbody_9_data_[m].seq === datas[idx].s_col_5) {
                                let ids_val = tbody_9_data_[m].id.substring(15); // removing 'tbodydata_cal_o'
                                let actionButtons = '';
                                if (isMain) {
                                    actionButtons = `<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(${datas[idx].n_qly_details_no})'><i class='glyphicon glyphicon-trash'></i></button> &nbsp;` +
                                        `<button type='button' class='btn btn-primary btn-sm' onclick="EditRow('${datas[idx].n_qly_details_no}','${datas[idx].s_type}','${ids_val}')"><i class='glyphicon glyphicon-edit'></i></button>`;
                                } else if (isAssigned) {
                                    actionButtons = `<button type='button' class='btn btn-primary btn-sm' onclick="EditRow('${datas[idx].n_qly_details_no}','${datas[idx].s_type}','${ids_val}')"><i class='glyphicon glyphicon-edit'></i></button>`;
                                }
                                let row = `<tr><td>${datas[idx].s_col_1}</td><td>${datas[idx].s_col_3}</td><td>${datas[idx].s_col_9 || ''}</td><td>${ddate}</td><td>${datas[idx].s_col_2}</td><td>${actionButtons}</td></tr>`;
                                tbody_9_data_[m].data.push(row);
                                break;
                            }
                        }
                    }
                }
            }

            $("#cal_1" + j).append(lastwhy);
            setTimeout(function () {

                initOccurrenceTabFeatures(
                    $('#MainUser').val(),
                    localStorage.getItem("uid"),
                    id
                );
            }, 300);

            // ============================================================
            // FIX #3: Flush remaining tbody_3 and tbody_9 after loop
            // ============================================================
            // if (tbody_3) {
            //     tbody_3 += `</div>`; // close last tab-pane
            //     $("#tbodyData_3_tab").append(tbody_3);
            //     $("#cal_1" + j).append(lastwhy_occ);
            // }
            // if (tbody_9) {
            //     tbody_9 += `</div>`; // close last tab-pane
            //     $("#tbodyData_9_tab").append(tbody_9);
            //     $("#cal_o_1" + o).append(lastwhy_nd);
            // }
            // =======================================================
            //  FLUSH FINAL CORRECTIVE ACTION TAB
            // ============================================================

            if (tbody_3) {
                tbody_3 += `</div>`; // close final ca_tab_X
                $("#tbodyData_3_tab").append(tbody_3);
            }
            setTimeout(function () {
                loadUserDropdown();
            }, 200);
            // Arshan added the this for resolving the problem of D5 corrective actions WHo field Dropdown not not fetching the data
            $('[id^="cal_4"]').not('[id$="_dept"]').each(function () {
                bindUserSelect2Dynamic(this.id);
            });
            $('[id^="cal_o_4"]').not('[id$="_dept"]').each(function () {
                bindUserSelect2Dynamic(this.id);
            });


            // ============================================================
            // FIX #3: Only inject data rows AFTER all HTML is in DOM
            // ============================================================
            tbody_3_data_.forEach(function (el) {
                $("#" + el.id).html(el.data.join(''));
            });
            tbody_9_data_.forEach(function (el) {
                $("#" + el.id).html(el.data.join(''));
            });


            console.log("tbody 3 : ", tbody_3_data_);
            console.log("tbody 9 : ", tbody_9_data_);

            //document.getElementById("tbodyData_3").innerHTML = tbody_3;
            document.getElementById("tbodyData_2_ul").innerHTML = tbody_2_ul;
            document.getElementById("tbodyData_3_ul").innerHTML = tbody_3_ul;
            document.getElementById("tbodyData_4").innerHTML = tbody_4;
            document.getElementById("tbodyData_5").innerHTML = tbody_5;
            document.getElementById("tbodyData_6").innerHTML = tbody_6;
            $('#tbodyData_15').html(tbody_15)
            //document.getElementById("tbodyData_7").innerHTML = tbody_7;
            /*for(var x=0;x<tbody_3_data_.length;x++){
                 for(var j=0;j<tbody_3_data_[x].data.length;j++){
                     #$("#" + tbody_3_data_[x].id).append(data_ele);
                 }
             }*/
            // tbody_3_data_.forEach(function (el) {
            //     $("#" + el.id).html(el.data.join(''));
            // });

            // tbody_9_data_.forEach(function (el) {
            //     $("#" + el.id).html(el.data.join(''));
            // });

            // tbody_3_data_.forEach((element, i) => {
            //     element.data.forEach((data_ele, j) => {
            //         $("#" + element.id).append(data_ele);
            //     });
            // });
            // tbody_9_data_.forEach((element, i) => {
            //     element.data.forEach((data_ele, j) => {
            //         $("#" + element.id).append(data_ele);
            //     });
            // });
            // setTimeout(function () {

            //     for (let k = 0; k < tbody_3_data_.length; k++) {
            //         $("#" + tbody_3_data_[k].id)
            //             .html(tbody_3_data_[k].data.join(''));
            //     }

            //     for (let k = 0; k < tbody_9_data_.length; k++) {
            //         $("#" + tbody_9_data_[k].id)
            //             .html(tbody_9_data_[k].data.join(''));
            //     }

            // }, 200);

            //             tbody_3_data_.forEach((element) => {

            //    element.data.forEach((data_ele) => {

            //       $("#" + element.tab)
            //          .find("#" + element.id)
            //          .append(data_ele);

            //    });

            // });
            // tbody_9_data_.forEach((element) => {

            //    element.data.forEach((data_ele) => {

            //       $("#" + element.tab)
            //          .find("#" + element.id)
            //          .append(data_ele);

            //    });

            // });

            $("#tabs").tabs();
            $("#tabsAction").tabs();
            $("#tabs").tabs();
            $("#tabsAction").tabs();

            if (keepActiveCaType && keepActiveCaSeq) {

                let targetTabIndex = -1;

                $("#tabsAction > ul li a").each(function (index) {

                    let tabText = $(this).text().trim();

                    let typeMatched =
                        (keepActiveCaType === "PRIMARY" &&
                            tabText.includes("PRIMARY ROOT CAUSE")) ||

                        (keepActiveCaType === "SECONDARY" &&
                            tabText.includes("SECONDARY ROOT CAUSE"));

                    let seqMatched = tabText.endsWith("- " + keepActiveCaSeq);

                    if (typeMatched && seqMatched) {
                        targetTabIndex = index;
                        return false;
                    }
                });

                if (targetTabIndex !== -1) {
                    $("#tabsAction").tabs("option", "active", targetTabIndex);
                }

                keepActiveCaType = null;
                keepActiveCaSeq = null;
            }
            // setTimeout(function () {
            //     applyRowWiseRemarkPermission(
            //         $('#MainUser').val(),
            //         localStorage.getItem("uid")
            //     );

            //     applyPreTablePermission(
            //         $('#MainUser').val(),
            //         localStorage.getItem("uid")
            //     );

            // }, 1000);

            // Restore SFA (Systematic Failure Assessment) data after load
            if (typeof window.restoreSfaFromLoad === 'function') {
                window.restoreSfaFromLoad();
            }
            // Sync SFA auto Corrective-Action entry after every data load
            if (typeof window.upsertOrCleanSfaCalEntry === 'function') {
                setTimeout(function () {
                    window.upsertOrCleanSfaCalEntry();
                }, 50);
            }

            chek_data_RC($('#Ncp_ref').text());
            //getEmail();
        },
        complete: function () {
            getCalData('CAL', $('#Ncp_ref').text());
        }
    });
};

window.get_D6_filedataID = function () {
    try {
        var framedata = $("#frame1").contents().find("pre").html();
        if (framedata != undefined) {
            var jsondata = JSON.parse(framedata);
            framedata = '';
            get_D6_filedata(jsondata[0].s_ncp_no);
        } else {
            get_D6_filedata();
        }
    } catch (err) {
        console.log(err);
    }
}

window.get_D6_filedata = function (ncp_id) {
    try {
        var ss = window.location.href.split("&")[1];
        var ss_ = ss.split("=")[1];
        let ids = ss_.includes(':') == true ? ss_.split(':')[0] : ss_;
        var x = (ncp_id == undefined ? ids : ncp_id);
        $.ajax({
            type: "POST",
            url: "/qlPro/get_D6_filedata",
            data: { id: x },
            success: function (results) {
                var htmls = '';
                results.forEach(element => {

                    var filetype = element.s_file_name;
                    var ftype = filetype.split(".")[1];
                    if (ftype == "xlsx" || ftype == "pdf" || ftype == "csv" || ftype == "docx") {

                        htmls += "<tr><td><span>" + element.s_file_name + "</span><a href='   " + element.s_file_path + "/" + element.s_new_name + "'>Download<span class='glyphicon glyphicon-download-alt'></span></a></td>";

                        htmls += "<td>" + element.s_file_desc + " </td>";
                        htmls += "<td><button type='button' onClick=deletefile(" + element.n_tbl_qlt_upld_no + ");><span class='glyphicon glyphicon-trash' style='color:red'></span></button></td></tr>";
                    }
                    else {
                        htmls += "<tr><td><img src='" + element.s_file_path + "/" + element.s_new_name + "' alt='' width='70' height='80'></td>";
                        htmls += "<td>" + element.s_file_desc + " </td>";
                        htmls += "<td><button type='button' class='btn btn-sm' onClick=deletefile(" + element.n_tbl_qlt_upld_no + ");><span class='glyphicon glyphicon-trash' style='color:red'></span></button></td></tr>";
                    }
                })
                $("#datas").html(htmls);
                $("#d6_file").val('');
                $("#d6_description").val('');
            }
        });
    } catch (error) {
        console.log(error);
        alert(error_handling(error))
    }
};

window.createUploadedTbl = function (data) {
    try {
        var htmls = '';

        data.forEach(element => {

            var filetype = element.s_file_name;
            var ftype = filetype.split(".")[1];

            if (ftype == "xlsx" || ftype == "pdf" || ftype == "csv" || ftype == "docx") {

                htmls += "<tr><td><span>" + element.s_file_name + "</span><a href='   " + element.s_file_path + "/" + element.s_new_name + "'>Download<span class='glyphicon glyphicon-download-alt'></span></a></td>";
                htmls += "<td>" + element.s_file_desc + " </td>";
                htmls += "<td><button type='button' onClick=deletefile(" + element.n_tbl_qlt_upld_no + ");><span class='glyphicon glyphicon-trash' style='color:red'></span></button></td></tr>";
            }
            else {
                htmls += "<tr><td><img src='" + element.s_file_path + "/" + element.s_new_name + "' alt='Girl in a jacket' width='70' height='80'></td>";
                htmls += "<td>" + element.s_file_desc + " </td>";
                htmls += "<td><button type='button' onClick=deletefile(" + element.n_tbl_qlt_upld_no + ");><span class='glyphicon glyphicon-trash' style='color:red'></span></button></td></tr>";
            }
        });
        $("#datas").html(htmls);
        $("#d6_file").val('');
        $("#d6_description").val('');
    } catch (err) {
        console.log(err);
    }

};

window.deletefile = function (id) {
    try {
        $.ajax({
            type: "POST",
            url: "/qlPro/delete_D6_file",
            data: { id: id },
            dataType: "json",
            success: function (result) {
                if (result.message == "Success") {
                    get_D6_filedata(data.id);
                }
            },
            error: function (error) {
                console.log(error);
            }

        });
    } catch (error) {
        console.log(error);
    }
};

window.getTabs = function (urlTab) {
    //loc=window.location.hash==""?"#tab-1":window.location.hash;
    try {
        if (window.location.hash == "") {
            window.location = window.location.href + '#tab-1';
        } else {
            window.location = window.location.href.replace(window.location.hash, urlTab);
        }
        //alert("HIIIII.....")
    } catch (error) {
        console.log(error);
    }
};

// window.AddCAAction_typeSeq = function (col1, col2, col3, col4, col5, col6, cal_o_1, cal_o_2, cal_o_3, cal_o_4, cal_o_5, cal_o_6, type, id, typeSeq, refid, sts) {
//     try {
//         // Validation Logic for Corrective Actions (Occurrence/Non-Detection)
//         // Correct Mapping based on HTML structure:
//         // Occurrence: col1=What, col3=Who, col4=When, col2=Remarks
//         // Non-Detection: cal_o_1=What, cal_o_3=Who, cal_o_4=When, cal_o_2=Remarks

//         let whatVal = '';
//         let whoVal = '';
//         let whenVal = '';
//         let remarkVal = '';
// if (type === 'CAL') {
//     keepActiveCaSeq = decodeURIComponent(typeSeq);

//     // Current active CA tab identify karo
//     let activeIndex = $("#tabsAction").tabs("option", "active");
//     let activeLink = $("#tabsAction > ul li a").eq(activeIndex);
//     let activeText = activeLink.text().trim();

//     if (activeText.includes("SECONDARY ROOT CAUSE")) {
//         keepActiveCaType = "SECONDARY";
//     } else if (activeText.includes("PRIMARY ROOT CAUSE")) {
//         keepActiveCaType = "PRIMARY";
//     }
// }

//         if (sts === 'Occurrence') {
//             whatVal = $("#" + col1).val();
//             whoVal = $("#" + col3).val();
//             whenVal = $("#" + col4).val();
//             remarkVal = $("#" + col2).val();
//         } else if (sts === 'Non-Detection') {
//             whatVal = $("#" + cal_o_1).val();
//             whoVal = $("#" + cal_o_3).val();
//             whenVal = $("#" + cal_o_4).val();
//             remarkVal = $("#" + cal_o_2).val();
//         }

//         // Mandatory checks for D5: What, Who, When must be filled
//         if (!whatVal || whatVal.trim() === "") {
//             alert("Please fill 'What' (Action Description)!");
//             return;
//         }
//         if (!whoVal || whoVal === "" || whoVal === null) {
//             alert("Please select 'Who' (Responsible Person)!");
//             return;
//         }
//         if (!whenVal || whenVal === "") {
//             alert("Please fill 'When' (Target Date)!");
//             return;
//         }

//         // Allow initiator to add remark but track who added it
//         let currentUserUid = (localStorage.getItem("uid") || "").trim().toLowerCase();
//         let targetUserUid = (whoVal || "").trim().toLowerCase();

//         let isAssignedUser = (currentUserUid === targetUserUid) ? '1' : '0';

//         var action_type = sts;
//         var type_seq_no = decodeURIComponent(typeSeq);

//         let dataActionCA = {

//             // ?? OCCURRENCE VALUES
//             col1: sts === 'Occurrence' ? $("#" + col1).val() : '',
//             col2: sts === 'Occurrence' ? $("#" + col2).val() : '',
//             col3: sts === 'Occurrence' ? $("#" + col3).val() : '',
//             col4: sts === 'Occurrence' ? $("#" + col4).val() : '',
//             col5: sts === 'Occurrence' ? $("#" + col5).val() : '',
//             col6: sts === 'Occurrence' ? $("#" + col6).val() : '',

//             // ?? NON-DETECTION VALUES
//             cal_o_1: sts === 'Non-Detection' ? $("#" + cal_o_1).val() : '',
//             cal_o_2: sts === 'Non-Detection' ? $("#" + cal_o_2).val() : '',
//             cal_o_3: sts === 'Non-Detection' ? $("#" + cal_o_3).val() : '',
//             cal_o_4: sts === 'Non-Detection' ? $("#" + cal_o_4).val() : '',
//             cal_o_5: sts === 'Non-Detection' ? $("#" + cal_o_5).val() : '',
//             cal_o_6: sts === 'Non-Detection' ? $("#" + cal_o_6).val() : '',


//             s_action_type: action_type,
//             typeSeq: type_seq_no,

//             s_ncp_no: $("#Ncp_ref").text(),
//             s_type: type,
//             idd: $("#" + id).val(),
//             refid: $("#" + refid).val(),
//             sts: action_type,
//             is_assigned_user: type === 'CAL' ? isAssignedUser : undefined
//         };
//         console.log(dataActionCA);
//         if (type === 'CAL') {
//             triggerMailAjax($('#MainUser').val(),
//                 localStorage.getItem("uid"), sts === 'Occurrence' ? $("#" + col3).val() : $("#" + cal_o_3).val(), '5'); // Tab 5 for Corrective Actions
//         }
//         $.ajax({
//             type: "POST",
//             contentType: "application/json",
//             url: "/qlPro/addActionCA_qp",
//             data: JSON.stringify(dataActionCA),
//             dataType: 'json',
//             success: function (results) {
//                 //getCalData('CAL', $("#Ncp_ref").text());
//                 getDetailTable($("#Ncp_ref").text());
//                 //alert("Record added successfully");
//                 $("#" + col1).val('');
//                 $("#" + col2).val('');
//                 $("#" + col3).val('');
//                 $("#" + col4).val('');
//                 $("#" + col5).val('');
//                 $("#" + col6).val('');
//                 $("#" + id).val('');
//                 // applyOccurrenceRules();

//                 // STEP 1 ? build BOTH tables
//                 getDetailTable($("#Ncp_ref").text());   // Changed res to $("#Ncp_ref").text()

//                 // STEP 2 ? bind DB data AFTER tables exist
//                 bindTables($("#Ncp_ref").text()); // Changed res to $("#Ncp_ref").text()

//                 // STEP 3 ? apply permission
//                 applyCAPermissions(
//                     $('#MainUser').val(),
//                     localStorage.getItem("uid")
//                 );

//             }
//         });
//     } catch (error) {
//         console.log(error);
//         alert(error);
//     }
// };
window.AddCAAction_typeSeq = function (
    col1, col2, col3, col4, col5, col6,
    cal_o_1, cal_o_2, cal_o_3, cal_o_4, cal_o_5, cal_o_6,
    type, id, typeSeq, refid, sts
) {
    try {

        // Remember current CA tab
        if (type === 'CAL') {

            keepActiveCaSeq = decodeURIComponent(typeSeq);

            let activeIndex = $("#tabsAction").tabs("option", "active");
            let activeLink = $("#tabsAction > ul li a").eq(activeIndex);
            let activeText = activeLink.text().trim();

            if (activeText.includes("SECONDARY ROOT CAUSE")) {
                keepActiveCaType = "SECONDARY";
            } else if (activeText.includes("PRIMARY ROOT CAUSE")) {
                keepActiveCaType = "PRIMARY";
            }
        }

        let whatVal = '';
        let whoVal = '';
        let whenVal = '';
        let remarkVal = '';

        if (sts === 'Occurrence') {

            whatVal = $("#" + col1).val();
            whoVal = $("#" + col3).val();
            whenVal = $("#" + col4).val();
            remarkVal = $("#" + col2).val();

        } else if (sts === 'Non-Detection') {

            whatVal = $("#" + cal_o_1).val();
            whoVal = $("#" + cal_o_3).val();
            whenVal = $("#" + cal_o_4).val();
            remarkVal = $("#" + cal_o_2).val();
        }

        // Validation
        if (!whatVal || whatVal.trim() === "") {
            alert("Please fill 'What' (Action Description)!");
            return;
        }

        if (!whoVal || whoVal === "" || whoVal === null) {
            alert("Please select 'Who' (Responsible Person)!");
            return;
        }

        if (!whenVal || whenVal === "") {
            alert("Please fill 'When' (Target Date)!");
            return;
        }

        let currentUserUid =
            (localStorage.getItem("uid") || "").trim().toLowerCase();

        let targetUserUid =
            (whoVal || "").trim().toLowerCase();

        let isAssignedUser =
            (currentUserUid === targetUserUid) ? '1' : '0';

        var action_type = sts;
        var type_seq_no = decodeURIComponent(typeSeq);

        let deptVal = '';
        if (sts === 'Occurrence') {
            deptVal = ($("#" + col3 + "_dept").length ? $("#" + col3 + "_dept").val() : '') || '';
        } else if (sts === 'Non-Detection') {
            deptVal = ($("#" + cal_o_3 + "_dept").length ? $("#" + cal_o_3 + "_dept").val() : '') || '';
        }

        let dataActionCA = {

            // OCCURRENCE
            col1: sts === 'Occurrence' ? $("#" + col1).val() : '',
            col2: sts === 'Occurrence' ? $("#" + col2).val() : '',
            col3: sts === 'Occurrence' ? $("#" + col3).val() : '',
            col4: sts === 'Occurrence' ? $("#" + col4).val() : '',
            col5: sts === 'Occurrence' ? $("#" + col5).val() : '',
            col6: sts === 'Occurrence' ? $("#" + col6).val() : '',

            // NON-DETECTION
            cal_o_1: sts === 'Non-Detection' ? $("#" + cal_o_1).val() : '',
            cal_o_2: sts === 'Non-Detection' ? $("#" + cal_o_2).val() : '',
            cal_o_3: sts === 'Non-Detection' ? $("#" + cal_o_3).val() : '',
            cal_o_4: sts === 'Non-Detection' ? $("#" + cal_o_4).val() : '',
            cal_o_5: sts === 'Non-Detection' ? $("#" + cal_o_5).val() : '',
            cal_o_6: sts === 'Non-Detection' ? $("#" + cal_o_6).val() : '',

            s_action_type: action_type,
            typeSeq: type_seq_no,

            s_ncp_no: $("#Ncp_ref").text(),
            s_type: type,
            idd: $("#" + id).val(),
            refid: $("#" + refid).val(),
            sts: action_type,

            dept_col: deptVal,

            is_assigned_user:
                type === 'CAL' ? isAssignedUser : undefined
        };

        console.log(dataActionCA);

        if (type === 'CAL') {

            triggerMailAjax(
                $('#MainUser').val(),
                localStorage.getItem("uid"),
                sts === 'Occurrence'
                    ? $("#" + col3).val()
                    : $("#" + cal_o_3).val(),
                '5'
            );
        }

        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/addActionCA_qp",
            data: JSON.stringify(dataActionCA),
            dataType: 'json',

            success: function (results) {

                // Clear fields
                $("#" + col1).val('');
                $("#" + col2).val('');
                $("#" + col3).val('');
                $("#" + col4).val('');
                $("#" + col5).val('');
                $("#" + col6).val('');
                $("#" + id).val('');

                // Clear department fields
                if ($("#" + col3 + "_dept").length) $("#" + col3 + "_dept").val('');
                if ($("#" + cal_o_3 + "_dept").length) $("#" + cal_o_3 + "_dept").val('');

                // IMPORTANT:
                // getDetailTable() ONLY ONCE
                getDetailTable($("#Ncp_ref").text());

                // Bind DB data after table is built
                bindTables($("#Ncp_ref").text());

                // Apply permissions
                applyCAPermissions(
                    $('#MainUser').val(),
                    localStorage.getItem("uid")
                );
            }
        });

    } catch (error) {
        console.log(error);
        alert(error);
    }
};
$('#btnDeleteGroups').click(function () {
    $('.btnDelete').each(function () {
        $(this).removeClass("hideDeleteBtn");
    });
});

function showToast(message, type = 'success') {
    var toast = $('<div class="custom-toast custom-toast-' + type + '">' + message + '</div>');
    $('body').append(toast);
    toast.fadeIn(100).delay(750).fadeOut(100, function () {
        $(this).remove();
    });
}

window.AddCAAction = function (col1, col2, col3, col4, col5, col6, type, id, rdsid, ref_id) {
    //alert('te');
    try {
        if ($("#" + col6).val() == undefined && col6 != '-') {
            var IMA = col6;
        } else {
            var IMA = $("#s_reviw_detail").val();
        } // || $("#" + col4).val() == ""
        // Comprehensive Validation Logic
        if (type === 'RDS' || type === 'PCSO' || type === 'PRE') {
            // General validation for RDS, PCSO, PRE
            const fieldsToCheck = [col1, col2, col3, col4, col5, col6];
            for (let fieldId of fieldsToCheck) {
                if (fieldId && fieldId !== '-' && $("#" + fieldId).val() === "") {
                    alert('Field Cannot be Empty!');
                    return;
                }
            }
            // Date Validation for Clousure
            if (type === 'PCSO' && $("#" + col1).val() === "Clousure") {
                const closureDateVal = $("#" + col3).val();
                if (closureDateVal) {
                    const closureDate = new Date(closureDateVal);
                    // Compare with IDs: pcso_31 (D1), pcso_32 (D3), pcso_33 (D4), pcso_34 (D5), pcso_35 (D7)
                    const stagesToCompare = ['pcso_31', 'pcso_32', 'pcso_33', 'pcso_34', 'pcso_35'];
                    for (let dateId of stagesToCompare) {
                        const otherDateVal = $("#" + dateId).val();
                        if (otherDateVal) {
                            const otherDate = new Date(otherDateVal);
                            if (closureDate < otherDate) {
                                const stageName = $("#" + dateId.replace('3', '1')).val() || "previous stages";
                                alert("Closure Date cannot be earlier than " + stageName + " (" + otherDateVal + ")!");
                                return;
                            }
                        }
                    }
                }
            }

        } else if (type === 'CA') {
            // Updated Validation for D3 (Containment Action)
            // When and Who are mandatory, Remarks is optional
            const whenVal = $("#" + col2).val();
            const whoVal = $("#" + col3).val();

            if (!whenVal || whenVal === "" || !whoVal || whoVal === "") {
                alert('Please fill mandatory fields (When and Who)!');
                return;
            }
        } else if (type === 'MEOC') {
            var selectedCA = $("#" + col1).val();
            var index = CalTarget_data.findIndex(x => x.corrective_action == selectedCA);
            if (index !== -1 && CalTarget_data[index].remark_status === 'Pending') {
                var assignedUserName = CalTarget_data[index].assigned_user || "Assigned User";
                alert("Assigned user '" + assignedUserName + "' Corrective action remark is pending. Please wait for them to add a remark before adding D6 records.");
                return;
            }
        }
        var deptWhoId = col3;
        var deptValue = '';
        if (deptWhoId && deptWhoId !== '-' && $("#" + deptWhoId + "_dept").length) {
            deptValue = $("#" + deptWhoId + "_dept").val() || '';
        }
        dataActionCA = {
            col1: $("#" + col1).val(),
            s_reviw_detail: IMA,
            col2: $("#" + col2).val(),
            col3: $("#" + col3).val(),
            col4: $("#" + col4).val(),
            col5: $("#" + col5).val(),
            col6: $("#" + col6).val(),
            s_ncp_no: $("#Ncp_ref").text(),
            s_type: type,
            idd: $("#" + id).val(),
            // refid: $("#" + ref_id).val(), 
            rdsid: $("#" + rdsid).val(),
            SELCT_1: "", // Action Type column removed
            dept_col: deptValue,
        };

        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/addActionCA_qp",
            data: JSON.stringify(dataActionCA),
            dataType: 'json',
            success: function (results) {
                //getCalData('CAL', $("#Ncp_ref").text());
                getDetailTable($("#Ncp_ref").text());
                showToast("Record added successfully");
                if (type === 'MEOC') {
                    var savedStatus = String($("#" + col6).val() || '').trim();
                    if (savedStatus.toLowerCase() === 'pending') {
                        var pendingMsg = "Important: This record is now marked as Pending. Pending records must not be left open. Please complete this record and update its status to “Completed” or “Completed but not effective” at the earliest. Until then, you will receive a reminder email every 48 hours.";
                        if (typeof Swal !== 'undefined') {
                            Swal.fire({ title: 'Important', text: pendingMsg, icon: 'warning', confirmButtonText: 'OK' });
                        } else {
                            alert(pendingMsg);
                        }
                    }
                }
                if (type === 'PRE') {
                    triggerMailAjax($('#MainUser').val(),
                        localStorage.getItem("uid"), $("#" + col3).val(), '7A'); // Tab 7A for Prevention
                }

                // Only clear fields for types other than PCSO (Problem Closure/Effectiveness)
                // because PCSO uses persistent static fields that shouldn't be emptied after save.
                if (type !== 'PCSO') {
                    $("#" + col1).val('');
                    $("#s_reviw_detail").val('');
                    $("#" + col2).val('');
                    $("#" + col3).val('');
                    $("#" + col3).val('').trigger('change');
                    if (deptWhoId && deptWhoId !== '-' && $("#" + deptWhoId + "_dept").length) {
                        $("#" + deptWhoId + "_dept").val('');
                    }
                    if (type !== 'CA') {
                        $("#" + col4).val('');
                    }
                    $("#" + col5).val('');
                    $("#" + col6).val('');
                    $("#" + id).val('');
                    $("#" + rdsid).val('');
                    $('#refid_meoc').val('');
                }
            }
        });
    } catch (error) {
        console.log(error);
        alert(error);
    }
};
window.EditRow = function (id, type, tabname) {
    try {
        var data = { id: id };
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/getEditData",
            data: JSON.stringify(data),
            dataType: 'json',
            success: function (results) {
                var datas = results[0];
                if (type == 'CA') {
                    $('#IMA').val(datas.s_col_1);
                    $('#COM').val(datas.s_col_2);
                    $('#RES').val(datas.s_col_3);
                    $('#SRTDATE').val(datas.s_col_4);
                    $('#pid').val(id);

                }
                if (type == 'CAL') {


                    if (datas.s_status == 'Occurrence;Non-Detection') {
                        $('#cal_1' + tabname).val(datas.s_col_1);
                        $('#cal_2' + tabname).val(datas.s_col_2);
                        $('#cal_4' + tabname).val(datas.s_col_3).select2();
                        $('#cal_5' + tabname).val(datas.s_col_4);
                        if ($('#cal_4' + tabname + '_dept').length) $('#cal_4' + tabname + '_dept').val(datas.s_col_9 || '');
                        // $('#cal_5').val(datas.s_col_5)
                        $('#calid' + tabname).val(id);
                    }
                    if (datas.s_status == 'Occurrence') {
                        $('#cal_1' + tabname).val(datas.s_col_1);
                        $('#cal_2' + tabname).val(datas.s_col_2);
                        $('#cal_4' + tabname).val(datas.s_col_3).select2();
                        $('#cal_5' + tabname).val(datas.s_col_4);
                        if ($('#cal_4' + tabname + '_dept').length) $('#cal_4' + tabname + '_dept').val(datas.s_col_9 || '');
                        // $('#cal_5').val(datas.s_col_5)
                        $('#calid' + tabname).val(id);
                    }
                    // if (datas.s_status == 'Non-Detection') {
                    //     let output = tabname.substring(2);
                    //     $('#cal_o_1' + output).val(datas.s_col_1);
                    //     $('#cal_o_2' + output).val(datas.s_col_2);
                    //     $('#cal_o_4' + output).val(datas.s_col_3).select2();
                    //     $('#cal_o_5' + output).val(datas.s_col_4);
                    //     // $('#cal_5').val(datas.s_col_5)
                    //     $('#calid_o' + output).val(id);
                    // }
                    if (datas.s_status == 'Non-Detection') {
                        let output = tabname;

                        $('#cal_o_1' + output).val(datas.s_col_1);
                        $('#cal_o_2' + output).val(datas.s_col_2);
                        $('#cal_o_4' + output).val(datas.s_col_3).trigger('change');
                        $('#cal_o_5' + output).val(datas.s_col_4);
                        if ($('#cal_o_4' + output + '_dept').length) $('#cal_o_4' + output + '_dept').val(datas.s_col_9 || '');
                        $('#calid_o' + output).val(id);
                    }
                    setTimeout(function () {
                        applyRowWiseRemarkPermission(
                            $('#MainUser').val(),
                            localStorage.getItem("uid")
                        );

                    }, 300);

                }
                if (type == 'MEOC') {
                    $('#meoc_1').val(datas.s_col_1);
                    $('#meoc_2').val(datas.s_col_2);
                    $('#meoc_3').val(datas.s_col_3);
                    $('#meoc_4').val(datas.s_col_4);
                    $('#meoc_5').val(datas.s_col_5);
                    $("#meoc_6").val(datas.s_col_6);
                    if ($('#meoc_3_dept').length) $('#meoc_3_dept').val(datas.s_col_9 || '');
                    $('#meoid').val(id);
                    $('#refid_meoc').val(id);
                }
                if (type == 'PRE') {
                    $('#pre_1').val(datas.s_col_1);
                    $('#pre_2').val(datas.s_col_2);
                    $('#pre_3').val(datas.s_col_3).select2();
                    $('#pre_4').val(datas.s_col_4);
                    $('#pre_5').val(datas.s_col_5);
                    if ($('#pre_3_dept').length) $('#pre_3_dept').val(datas.s_col_9 || '');
                    $('#preid').val(id);
                    // setTimeout(function () {
                    //     applyPreTablePermission(
                    //         $('#MainUser').val(),
                    //         localStorage.getItem("uid")
                    //     );

                    // }, 300);
                }
                if (type == 'RDS') {
                    $('#rds_1').val(datas.s_col_1);
                    $('#s_reviw_detail').val(datas.s_reviw_detail);
                    $('#rds_2').val(datas.s_col_2);
                    $('#rds_3').val(datas.s_col_3);
                    $('#rds_4').val(datas.s_col_4);
                    $('#rds_5').val(datas.s_col_5);
                    if ($('#rds_3_dept').length) $('#rds_3_dept').val(datas.s_col_9 || '');
                    $('#rdsid').val(data.id);

                }
                if (type == 'PCSO') {
                    $('#pcso_1').val(datas.s_col_1);
                    $('#pcso_2').val(datas.s_col_2);
                    $('#pcso_3').val(datas.s_col_3);
                }

            }
        })
    } catch (error) {
        console.log(error);
    }

};

window.autoFillDepartmentForWho = function (whoId) {
    try {
        if (!whoId) return;
        var whoVal = $('#' + whoId).val();
        var deptId = whoId + '_dept';
        if (!$('#' + deptId).length) return;
        if (!whoVal || whoVal === '') {
            $('#' + deptId).val('');
            return;
        }
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/getUserDept",
            data: JSON.stringify({ user_name: whoVal }),
            dataType: 'json',
            success: function (resp) {
                if (resp && resp.success) {
                    $('#' + deptId).val(resp.s_dept || '');
                } else {
                    $('#' + deptId).val('');
                }
            },
            error: function () {
                $('#' + deptId).val('');
            }
        });
    } catch (e) { console.log(e); }
};

$(document).on('change',
    '#meoc_3, #rds_3, #col2_1, #col2_2, #col2_3, #col2_4, #col2_5, #col2_6,' +
    '[id^="pcso_3"]',
    function () {
        window.autoFillDepartmentForWho(this.id);
    }
);

window.getCalData = function (type, id) {
    var correct_data = '';

    document.getElementById('meoc_1').innerHTML = '';
    $("#meoc_1").append("<option label='Select Corrective Actions'>Select Corrective Actions</option>")//n_cust_id
    //$("#meoc_1").append("<option value='' selected>Select Corrective Actions</option>");
    data = {
        id: id,
        type: type
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/getCalData",
        data: JSON.stringify(data),
        dataType: 'json',
        success: function (results) {
            console.log(results);
            CalTarget_data = results;
            // Clear the dropdown inside success callback to avoid async race condition duplicates
            document.getElementById('meoc_1').innerHTML = '';
            if (results.length > 0) {
                $("#meoc_1").append("<option label='Select Corrective Actions' value=''>Select Corrective Actions</option>");
                //$("#meoc_1").append("<option value='' selected>Select Corrective Actions</option>");
                $.each(results, function (i, attribute) {
                    var isInitiator = $('#MainUser').val() == localStorage.getItem("uid");
                    var dataHtml = '';
                    if (isInitiator && attribute.remark_status) {
                        dataHtml = `data-status="${attribute.remark_status}"`;
                    }
                    $("#meoc_1").append(`<option value="${attribute.corrective_action}" ${dataHtml}>${attribute.corrective_action}</option>`);
                });

                if ($.fn.select2) {
                    function formatStatus(opt) {
                        if (!opt.id) {
                            return opt.text;
                        }
                        var status = $(opt.element).attr('data-status');
                        if (!status) {
                            return opt.text;
                        }
                        var bgColor = status === 'Completed' ? '#28a745' : '#dc3545';
                        var $opt = $(
                            '<span>' + opt.text + ' <span style="margin-left: 8px; font-size: 11px; padding: 2px 8px; border-radius: 12px; color: #fff; background-color: ' + bgColor + ';">' + status + '</span></span>'
                        );
                        return $opt;
                    }

                    if ($("#meoc_1").data('select2')) {
                        $("#meoc_1").select2('destroy');
                    }
                    $("#meoc_1").select2({
                        templateResult: formatStatus,
                        templateSelection: formatStatus,
                        escapeMarkup: function (m) { return m; }
                    });
                }
            }
            else {
                //$('#meoc_1').html("");
                $('#meoc_1').append('<option selected="selected" disabled>NA</option>')
            }
            //correct_data +='<option value="'+datas[i].s_col_2+'">'+datas[i].s_col_2+'</option>';
        }
    })
};

window.getTargetDate = function (data) {
    try {

        var a = $('#meoc_1').val();
        //  var index = CalTarget_data.findIndex(x => x.corrective_action == data.value);

        var index = CalTarget_data.findIndex(x => x.corrective_action == a);
        var tdate = CalTarget_data[index].tdate;
        $("#meoc_2").val(tdate);
        $("#refid_meoc").val(CalTarget_data[index].s_col_7);
    } catch (error) {
        alert(error);
    }
};

// window.DeleteRow = function (id) {
//     data = {
//         id: id
//     };
//     function rememberActiveCaTab() {
//     if (!$("#tabsAction").hasClass("ui-tabs")) {
//         return;
//     }

//     let activeIndex = $("#tabsAction").tabs("option", "active");

//     let activeLink = $("#tabsAction > ul li a").eq(activeIndex);

//     if (!activeLink.length) {
//         return;
//     }

//     let activeText = activeLink.text().trim();

//     // Example:
//     // PRIMARY ROOT CAUSE - MACHINE
//     // SECONDARY ROOT CAUSE - MACHINE

//     if (activeText.includes("SECONDARY ROOT CAUSE")) {
//         keepActiveCaType = "SECONDARY";
//     }
//     else if (activeText.includes("PRIMARY ROOT CAUSE")) {
//         keepActiveCaType = "PRIMARY";
//     }
//     else {
//         return;
//     }

//     let separatorIndex = activeText.lastIndexOf(" - ");

//     if (separatorIndex !== -1) {
//         keepActiveCaSeq =
//             activeText.substring(separatorIndex + 3).trim();
//     }
// }
// rememberActiveCaTab();
//     $.ajax({
//         type: "POST",
//         contentType: "application/json",
//         url: "/qlPro/deleteRawTable",
//         data: JSON.stringify(data),
//         dataType: 'json',
//         success: function (results) {
//             getDetailTable($("#Ncp_ref").text());
//         }
//     });
// };

window.DeleteRow = function (id) {
    try {

        // -----------------------------------------
        // 1. Remember currently active CA tab
        // -----------------------------------------
        if ($("#tabsAction").hasClass("ui-tabs")) {

            let activeIndex = $("#tabsAction").tabs("option", "active");
            let activeLink = $("#tabsAction > ul > li > a").eq(activeIndex);

            if (activeLink.length) {

                let activeText = activeLink.text().trim();

                console.log("Active CA Tab Before Delete:", activeText);

                if (activeText.includes("SECONDARY ROOT CAUSE")) {
                    keepActiveCaType = "SECONDARY";
                }
                else if (activeText.includes("PRIMARY ROOT CAUSE")) {
                    keepActiveCaType = "PRIMARY";
                }
                else {
                    keepActiveCaType = null;
                    keepActiveCaSeq = null;
                }

                // Example:
                // SECONDARY ROOT CAUSE - MACHINE
                // PRIMARY ROOT CAUSE - MAN

                let separatorIndex = activeText.lastIndexOf(" - ");

                if (separatorIndex !== -1) {

                    keepActiveCaSeq =
                        activeText.substring(separatorIndex + 3).trim();

                }

                console.log("Saved CA Tab Type:", keepActiveCaType);
                console.log("Saved CA Tab Seq:", keepActiveCaSeq);
            }
        }

        // -----------------------------------------
        // 2. Delete request
        // -----------------------------------------
        let data = {
            id: id
        };

        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/deleteRawTable",
            data: JSON.stringify(data),
            dataType: "json",

            success: function (results) {

                console.log("Delete successful:", results);

                // -----------------------------------------
                // 3. Refresh table only once
                // -----------------------------------------
                getDetailTable($("#Ncp_ref").text());
            },

            error: function (xhr, status, error) {

                console.log("Delete Error:", error);
                console.log("Response:", xhr.responseText);

                // Optional:
                // clear remembered tab if delete failed
                keepActiveCaType = null;
                keepActiveCaSeq = null;

                alert("Unable to delete the record.");
            }
        });

    } catch (error) {

        console.log("DeleteRow Error:", error);
    }
};
function findExistingClassification(classification, currentCause, currentSection) {
    if (!Array.isArray(rootVals)) {
        return null;
    }

    const normalizedCause = (currentCause || '').trim().toLowerCase();
    const normalizedSection = (currentSection || '').trim().toLowerCase();

    return rootVals.find(record => {
        if (record.s_type !== 'RC') {
            return false;
        }

        const recordClassification = (record.s_root_cause_type || '').trim().toUpperCase();

        const recordCause = (record.s_col_1 || '').trim().toLowerCase();
        const recordSection = (record.s_type_seq_no || '').trim().toLowerCase();

        // Ignore current cause while editing it
        if (
            recordCause === normalizedCause &&
            recordSection === normalizedSection
        ) {
            return false;
        }

        return recordClassification === classification;
    }) || null;
}


window.Add = function (type, k) {

    // First check if this cause is locked (has why-why analysis)
    const causeText = $(`#cause_cause${k}_${type}`).val();
    const typeMap = { 'mat': 'MATERIAL', 'mac': 'MACHINE', 'man': 'MAN', 'meth': 'METHOD', 'meas': 'MEASUREMENT', 'mnat': 'MOTHER NATURE' };
    const section = typeMap[type];

    if (hasWhyWhyAnalysis(causeText, section)) {
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'error',
                title: 'Cannot Modify',
                html: 'Why-why analysis has been started for this cause. You cannot modify it now.',
                confirmButtonText: 'OK',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 5000,
                timerProgressBar: true
            });
        } else {
            alert('Why-why analysis has been started for this cause. You cannot modify it now.');
        }
        return;
    }

    if ($(`#cause_cause${k}_${type}`).val() === '' || $(`#cause_causetick${k}_${type}`).is(':checked') === false || $(`#validating_res${k}_${type}`).val() === '' || $(`#status_${k}_${type} option:selected`).val() === 'Select Type') {
        return alert('checkBox & Fields cannot be empty...');
    }
    const cause1 = $(`#cause_causetick${k}_${type}`).is(':checked') == true ? 1 : 0;
    const val1 = $(`#cause_cause${k}_${type}`).val();
    const val2 = $(`#validating_res${k}_${type}`).val();
    const classification = $(`#status_${k}_${type} option:selected`).val();

    if (!['PRIMARY', 'SECONDARY', 'NOT_ROOT_CAUSE'].includes(classification)) {
        return alert('Please select a valid cause type.');
    }

    const sts = classification;

    const currentCause = val1.trim().toLowerCase();
    const currentSection = section.trim().toLowerCase();

    const existingRecord = (rootVals || []).find(record => {
        const recordCause = (record.s_col_1 || '').trim().toLowerCase();
        const recordSection = (record.s_type_seq_no || '').trim().toLowerCase();

        return (
            record.s_type === 'RC' &&
            recordCause === currentCause &&
            recordSection === currentSection
        );
    });

    // Function to actually save the data
    const saveData = () => {
        const tab_name = $('#tab_name_').val();
        var formData = {
            val1: val1,
            val2: val2,
            sts: sts,
            k: k,
            tab_name: tab_name,
            type: type,
            uid: localStorage.getItem("uid"),
            id: $("#n_qly_details_no_id").val(),
            ncp_ref: $("#s_ncp_no_id").val() || $("#Ncp_ref").text(),
            concate_val: cause1 + ';' + val1 + ';' + val2 + ';' + sts
        };

        console.log("ADD REACHED AJAX", {
            type,
            k,
            cause: $(`#cause_cause${k}_${type}`).val(),
            checked: $(`#cause_causetick${k}_${type}`).is(':checked'),
            remark: $(`#validating_res${k}_${type}`).val(),
            classification: $(`#status_${k}_${type}`).val()
        });
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/update_cause_validation",
            data: JSON.stringify(formData),
            dataType: 'json',
            success: function (results) {
                if (results.success === false) {
                    if (typeof Swal !== 'undefined') {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            html: `<strong>${results.message}</strong>`,
                            confirmButtonText: 'OK',
                            toast: true,
                            position: 'top-end',
                            timer: 8000,
                            timerProgressBar: true
                        });
                    } else {
                        alert(results.message);
                    }
                } else if (results.success === true) {
                    if (typeof Swal !== 'undefined') {
                        Swal.fire({
                            icon: 'success',
                            title: 'Success',
                            html: '<strong>Data Added Successfully</strong>',
                            confirmButtonText: 'OK',
                            toast: true,
                            position: 'top-end',
                            timer: 3000,
                            timerProgressBar: true
                        });
                    } else {
                        alert("Data Added Successfully");
                    }
                    getDetailTable($("#Ncp_ref").text());
                    get_5_last_cause_libarary();
                } else if (results.message !== undefined) {
                    alert(results.message);
                }
                console.log(results);
            },
            error: function (xhr, status, error) {
                handleDataTooLongError(xhr);
            }
        });
    };

    // Check if there's already a Root Cause selected
    // if (sts === "Occurrence;Non-Detection") {
    //     let existingRootCause = null;
    //     if (rootVals && Array.isArray(rootVals)) {
    //         for (let i = 0; i < rootVals.length; i++) {
    //             const record = rootVals[i];
    //             if (record.s_type === 'RC' && record.s_col_25 === '1') {
    //                 // Found an existing Root Cause
    //                 // Check if this is the same cause we're editing
    //                 const existingCauseText = (record.s_col_1 || '').trim().toLowerCase();
    //                 const existingSection = (record.s_type_seq_no || '').trim().toLowerCase();
    //                 if (existingCauseText !== val1.trim().toLowerCase() || existingSection !== section.toLowerCase()) {
    //                     existingRootCause = record;
    //                     break;
    //                 }
    //             }
    //         }
    //     }

    //     if (existingRootCause) {
    //         // Already a Root Cause exists, show error
    //         const errorMessage = `A Root Cause is already selected as "${existingRootCause.s_col_1}" (${existingRootCause.s_type_seq_no}). Please change the previous selection to "Not a root cause" before selecting a new one.`;
    //         if (typeof Swal !== 'undefined') {
    //             Swal.fire({
    //                 icon: 'error',
    //                 title: 'Cannot Save Root Cause',
    //                 html: `<strong>${errorMessage}</strong>`,
    //                 confirmButtonText: 'OK',
    //                 toast: true,
    //                 position: 'top-end',
    //                 timer: 8000,
    //                 timerProgressBar: true
    //             });
    //         } else {
    //             alert(errorMessage);
    //         }
    //         return;
    //     }

    //     // If no existing Root Cause, show confirmation popup
    //     if (typeof Swal !== 'undefined') {
    //         Swal.fire({
    //             icon: 'warning',
    //             title: '<strong>Confirm Root Cause</strong>',
    //             html: '<strong style="font-size: 18px;">Once the Why-Why Analysis has been started, you cannot change the Root Cause. Do you want to save this cause as the Root Cause?</strong>',
    //             showCancelButton: true,
    //             confirmButtonText: '<strong>Yes</strong>',
    //             cancelButtonText: '<strong>No</strong>',
    //             confirmButtonColor: '#3085d6',
    //             cancelButtonColor: '#d33',
    //             width: '550px',
    //             padding: '2.5rem',
    //             buttonsStyling: true,
    //             customClass: {
    //                 title: 'swal2-title-lg',
    //                 content: 'swal2-content-lg',
    //                 confirmButton: 'swal2-confirm-lg',
    //                 cancelButton: 'swal2-cancel-lg'
    //             }
    //         }).then((result) => {
    //             if (result.isConfirmed) {
    //                 saveData();
    //             }
    //         });
    //     } else {
    //         if (confirm("Once the Why-Why Analysis has been started, you cannot change the Root Cause. Do you want to save this cause as the Root Cause?")) {
    //             saveData();
    //         }
    //     }
    // } else {
    //     // If not saving as Root Cause, just save directly
    //     saveData();
    // }

    if (classification === 'PRIMARY' || classification === 'SECONDARY') {

        const existing = findExistingClassification(
            classification,
            val1,
            section
        );

        if (existing) {
            const label =
                classification === 'PRIMARY'
                    ? 'Primary Root Cause'
                    : 'Secondary Root Cause';

            const message =
                `${label} is already selected as "${existing.s_col_1}" ` +
                `(${existing.s_type_seq_no}). ` +
                `Please change the existing selection before selecting another ${label}.`;

            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'error',
                    title: 'Cannot Save',
                    html: `<strong>${message}</strong>`,
                    confirmButtonText: 'OK',
                    toast: true,
                    position: 'top-end',
                    timer: 8000,
                    timerProgressBar: true
                });
            }
            else {
                alert(message);
            }

            return;
        }
    }
    saveData();
}

window.addmember = function () {
    var formData = {
        usr: $('#TM_1').val(),
        area: $('#TM_2').val(),
        ncp_no: $("#Ncp_ref").text(),
        uid: localStorage.getItem("uid"),
        id: $("#tmid").val()
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/addmember",
        data: JSON.stringify(formData),
        dataType: 'json',
        success: function (results) {
            if (results.message == "Success") {
                $("#Tname").val('');
                var data = results.data;
                $('#TM_1').val('');
                $('#TM_2').val('');
                $("#tmid").val('');
                get_member_dataT();
            }
            else {
                alert("Unsucessful");
            }
        },
        error: function (xhr, status, error) {
            handleDataTooLongError(xhr);
        }
    });
};

window.get_member_dataT = function () {
    $.ajax({
        type: "GET",
        contentType: "application/json",
        data: { 'id': $("#Ncp_ref").text() },
        dataType: 'json',
        url: "/qlPro/get_member_data",
        beforeSend: function () {

            document.getElementById("tbody_create_team").innerHTML = '';
            document.getElementById("mem_tbl").innerHTML = '';
        },
        success: function (result) {
            var data = result;
            var tbody_sign_off = "";
            var tbody_create_team_ = "";
            for (i = 0; i < data.length; i++) {

                if (data[i].s_type === "CREAETEAM") {
                    // $('#col5_').val(data?.[i]?.s_date)
                    tbody_create_team_ += "<tr>";
                    tbody_create_team_ += "<td>" + data[i].s_user_name + "</td>";
                    tbody_create_team_ += "<td>" + data[i].s_dept + "</td>";
                    tbody_create_team_ += "<td>" + data[i].s_area + "</td>";
                    // tbody_create_team_ += "<td>" + data?.[i]?.s_date + "</td>";
                    tbody_create_team_ += "<td><button type='button' class='btn btn-danger btn-sm' onclick='rm_user(" + data[i].n_user_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;";
                    tbody_create_team_ += '<button type="button" class="btn btn-primary btn-sm" onclick="get_user(' + data[i].n_user_no + ')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></td>';
                    tbody_create_team_ += "</tr>";
                    // Populate D8 Closure/Sign-Off table with D1 team members
                    tbody_sign_off += "<tr>";
                    tbody_sign_off += "<td>" + data[i].s_user_name + "</td>";
                    tbody_sign_off += "<td>" + data[i].s_dept + "</td>"; // Map D1 department to D8 area
                    tbody_sign_off += "<td><button type='button' class='btn btn-danger btn-sm' disabled><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;";
                    tbody_sign_off += '<button type="button" class="btn btn-primary btn-sm" disabled><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></td>';
                    tbody_sign_off += "</tr>";

                }
            }

            document.getElementById("tbody_create_team").innerHTML = tbody_create_team_;
            document.getElementById("mem_tbl").innerHTML = tbody_sign_off;

            // Disable D8 inputs
            $('#TM_1').prop('disabled', true);
            $('#TM_2').prop('disabled', true);
            $('#TM_3').prop('disabled', true);
        }
    });

};

window.rm_user = function (nm) {
    formData = {
        'id': nm
    };
    if (confirm("Do You want to remove " + nm)) {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/rm_user",
            data: JSON.stringify(formData),
            dataType: 'json',
            success: function (results) {
                if (results.message == "Success") {
                    get_member_dataT();
                }
                else {
                    alert("Unsucessful");
                }
            }
        });
    }
};

// create team
window.add_member = function (col1, col2, col3, col4, col5, user_no) {
    try {
        var d = new Date();
        var formatted = d.toISOString().split('T')[0];
        $('#col5_').val(formatted);
        $('#' + col5).val(formatted);

        var formData = {
            col1: $('#' + col1).val(), // username/
            col2: $('#' + col2).val(),// depart
            col3: $('#' + col3).val(),//plant
            col4: $('#' + col4).val(),//plant
            col5: $('#col5').val(),//plant
            n_user_no: $('#' + user_no).val(), //userid
            s_ncp_no: $("#Ncp_ref").text(),// ncpid
            uid: localStorage.getItem("uid"),
        }
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/add_qlty_user",
            data: JSON.stringify(formData),
            dataType: 'json',
            beforeSend: function () {
                $('#' + col1).val("").trigger('change');
                $('#' + col2).val("");
                $('#' + col3).val("");
                // $('#' + col5).val("");
                // $('#' + user_no).val("");
            },
            success: function (results) {
                if (results.message == "Success") {

                    get_member_dataT();
                } else {
                    alert("Unsucessful");
                }
            }
        });
    } catch (error) {
        console.log(error);
    }
};

window.get_user = function (nm) {
    formData = {
        'id': nm
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/get_user",
        data: JSON.stringify(formData),
        dataType: 'json',
        success: function (results) {
            var datas = results[0];
            if (datas.s_type === "CREAETEAM") {
                $("#col1").val(datas.s_user_name).trigger('change');
                $("#col2").val(datas.s_dept);
                $("#col3").val(datas.s_area);
                $("#col4").val(datas.s_type);
                $("#col5").val(datas.s_date);
                $("#user_no").val(datas.n_user_no);
            } else {
                $("#TM_1").val(datas.s_user_name);
                $("#TM_2").val(datas.s_area);
                $("#tmid").val(datas.n_user_no);
            }
        }
    });
};
// function updateRow_noD(sqnId, upDateId) {
//     updateRow(sqnId, upDateId);
// }

// window.updateRow = function (sqnId, upDateId, idx) {
//     if (idx !== 'updateRow_noD') {
//         var why = $("#rc_1" + sqnId).val();
//         var desc = $("#rc_2" + sqnId).val();
//     } else {
//         var why = $("#rc_11" + sqnId).val();
//         var desc = $("#rc_21" + sqnId).val();
//     }

//     if ((why == "Why 1" || why == "Why 8") && desc == "") {
//         return alert("Please fill up description..");
//     }
//     if ((why == "Why 2" || why == "Why 9") && desc == "") {
//         return alert("Please fill up description..");
//     }
//     if ((why == "Why 3" || why == "Why 10") && desc == "") {
//         return alert("Please fill up description..");
//     }
//     if ((why == "Why 4" || why == "Why 11") && desc == "") {
//         return alert("Please fill up description..");
//     }
//     if ((why == "Why 5" || why == "Why 12") && desc == "") {
//         return alert("Please fill up description..");
//     }


//     // Generate current date for RCA completion
//     var d = new Date();
//     var day = ("0" + d.getDate()).slice(-2);
//     var mnth = ("0" + (d.getMonth() + 1)).slice(-2);
//     var yr = d.getFullYear();
//     var todayDate = yr + "-" + mnth + "-" + day;

//     data = {
//         why: why,
//         desc: desc,
//         upDateId: upDateId,
//         id: window.location.href.split('=')[2],
//         s_tym: todayDate
//     };
//     $.ajax({
//         type: "POST",
//         contentType: "application/json",
//         url: "/qlPro/updateRawTable",
//         data: JSON.stringify(data),
//         dataType: 'json',
//         success: function (results) {
//             getDetailTable($("#Ncp_ref").text());
//             get_5_last_cause_libarary();
//             chek_data_RC($("#n_qly_details_no_id").val());
//             //alert("Record added successfully####");
//         },
//         error: function (xhr, status, error) {
//             handleDataTooLongError(xhr);
//         }
//     })
// };
window.updateRow = function (sqnId, upDateId, idx) {

    let why = '';
    let desc = '';

    // ------------------------------------------
    // Get values based on Occurrence / ND
    // ------------------------------------------

    if (idx !== 'updateRow_noD') {

        why = $("#rc_1" + sqnId).val();
        desc = $("#rc_2" + sqnId).val();

    } else {

        why = $("#rc_11" + sqnId).val();
        desc = $("#rc_21" + sqnId).val();
    }

    // ------------------------------------------
    // Normalize values
    // ------------------------------------------

    why = (why || '').trim();
    desc = (desc || '').trim();

    // ------------------------------------------
    // Validation 1: Why selection
    // ------------------------------------------

    if (
        why === '' ||
        why === 'Select Why ?' ||
        why === 'Select Why'
    ) {

        alert('Please select a Why analysis before saving.');
        return false;
    }

    // ------------------------------------------
    // Validation 2: Description
    // ------------------------------------------

    if (desc === '') {

        alert('Please enter the Why description before saving.');
        return false;
    }

    // ------------------------------------------
    // Existing validation continues here
    // ------------------------------------------

    // Generate current date for RCA completion 
    var d = new Date();
    var day = ("0" + d.getDate()).slice(-2);
    var mnth = ("0" + (d.getMonth() + 1)).slice(-2);
    var yr = d.getFullYear();
    var todayDate = yr + "-" + mnth + "-" + day;

    const data = {
        why: why,
        desc: desc,
        upDateId: upDateId,
        id: window.location.href.split('=')[2],
        s_tym: todayDate
    };

    $.ajax({
        url: "/qlPro/updateRawTable",
        type: "POST",
        contentType: "application/json",
        data: JSON.stringify(data),
        success: function (data) {

            // Existing success logic
            getDetailTable($("#Ncp_ref").text());

        },
        error: function (xhr) {

            console.error("Why-Why save failed:", xhr);

            let message = "Unable to save Why-Why analysis.";

            if (
                xhr.responseJSON &&
                xhr.responseJSON.message
            ) {
                message = xhr.responseJSON.message;
            }

            alert(message);
        }
    });

    return false;
};

window.EditWhyRow = function (sqnId, upDateId, whyText, descText, idx) {
    if (idx !== 'updateRow_noD') {
        $("#rc_1" + sqnId).val(whyText);
        $("#rc_2" + sqnId).val(decodeURIComponent(descText));
    } else {
        $("#rc_11" + sqnId).val(whyText);
        $("#rc_21" + sqnId).val(decodeURIComponent(descText));
    }
};

window.DeleteWhyRow = function (sqnId, upDateId, whyText, idx) {
    if (confirm("Are you sure you want to delete this why?")) {
        data = {
            why: whyText,
            upDateId: upDateId,
            id: window.location.href.split('=')[2]
        };
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/deleteWhyRow",
            data: JSON.stringify(data),
            dataType: 'json',
            success: function (results) {
                getDetailTable($("#Ncp_ref").text());
                get_5_last_cause_libarary();
                chek_data_RC($("#n_qly_details_no_id").val());
            },
            error: function (xhr, status, error) {
                handleDataTooLongError(xhr);
            }
        })
    }
};

window.saveCause = function () {
    if (root_cause.length >= 3) {
        alert("You Can not Add more then 3 cause........")
    } else {
        data = {
            col1: $("#addCause").val(),
            id: id[1]
        };
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/saveRootDetInTable",
            data: JSON.stringify(data),
            dataType: 'json',
            success: function (results) {
                getDetailTable(id[1]);
                //getCalData('CAL', id[1]);
                $("#addCause").val('');
            },
            error: function (xhr, status, error) {
                handleDataTooLongError(xhr);
            }
        })
    }

};

window.saveRootCause = function (textareaid, field_id, id, datas, validation_data = [], skipValidation = false) {
    console.log("skipValidation:", skipValidation);
    console.trace("Called from:");
    console.log(id)

    var k = true;

    // --- Handle Delete case FIRST ---
    if (id == 1) {
        // Mapping from cause number to section name
        const causeNumberToSection = {
            1: 'MATERIAL', 2: 'MATERIAL', 3: 'MATERIAL',
            4: 'MACHINE', 5: 'MACHINE', 6: 'MACHINE',
            7: 'MAN', 8: 'MAN', 9: 'MAN',
            10: 'METHOD', 11: 'METHOD', 12: 'METHOD',
            13: 'MEASUREMENT', 14: 'MEASUREMENT', 15: 'MEASUREMENT',
            16: 'MOTHER NATURE', 17: 'MOTHER NATURE', 18: 'MOTHER NATURE'
        };

        // Extract cause number from textareaid (e.g., "cause1" ? 1)
        const causeMatch = textareaid.match(/cause(\d+)/);
        const causeNumber = causeMatch ? parseInt(causeMatch[1]) : null;
        const section = causeNumber ? causeNumberToSection[causeNumber] : null;

        // Get current cause text
        const causeText = $("#" + textareaid).val().trim();

        // Check if this cause has why-why analysis
        if (causeText && section && hasWhyWhyAnalysis(causeText, section)) {
            // Show error message
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'error',
                    title: 'Cannot Delete',
                    html: 'Why-why analysis has been started for this cause. You cannot delete it now.',
                    confirmButtonText: 'OK',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 5000,
                    timerProgressBar: true
                });
            } else {
                alert('Why-why analysis has been started for this cause. You cannot delete it now.');
            }
            return;
        }

        // Now proceed with confirm dialog
        if (confirm("Please note: All the data related to this cause will be removed. Click OK to continue.")) {
            k = true;
            // Save original values in data attributes for restore if needed
            $("#" + textareaid).data('original-value', $("#" + textareaid).val());
            $("#" + textareaid).data('original-checked', $('#' + field_id).prop('checked'));

            // Clear the fields
            $("#" + textareaid).val("");
            $('#' + field_id).prop("checked", false);
        } else {
            k = false;
            return;
        }
    }
    // --- End Delete case handling ---
    else if (skipValidation === true) {
        // Step 1 Save: User identifies causes in fishbone
        // BUG 2: Check if at least one cause is added
        let hasContent = false;
        for (let i = 1; i <= 18; i++) {
            let val = $("#cause" + i).val();
            if (val && val.trim() !== "") {
                hasContent = true;
                break;
            }
        }
        if (!hasContent) {
            return alert("Please add at least one problem text in any section (Material, Machine, Man, etc.) before saving.");
        }
    } else if (id != 1) {
        // Step 2 Save or from Library
        var valss = [];
        $('input[name="RC_chbox"]:checked').each(function (i) {
            valss.push($(this).val());
        });
        if (valss.length == 0) {
            return alert("Please select atleast 1 root cause...");
        }
    } else {
        // Fallback for unexpected cases
        return alert("Validation process encountered an issue. Please try again.");
    }

    if (k === true) {
        try {
            var causes = [];

            if (skipValidation === true || id == 1) {
                // STEP 1: Fishbone Save OR Delete (treat delete as save with one less cause)
                for (let i = 1; i <= 18; i++) {
                    let val = $("#cause" + i).val();
                    if (val && val.trim() !== "") {
                        // Finding the related head label
                        let groupIdx = Math.ceil(i / 3);
                        let headLabel = $("#head" + groupIdx).text();
                        causes.push(`${val.trim()}+:+${headLabel}+:+PENDING_VALIDATION`);
                    }
                }
            } else if (id != 1) {
                // STEP 2: Cause Library selection
                // Capture ALL problems from the library and their checked status
                // We use the checkboxes to determine status
                $('input[name="RC_chbox"]').each(function () {
                    let problemText = $(this).parent().text().split('|')[0].trim();
                    let sectionName = $(this).parent().text().split('|')[1].trim();
                    let isChecked = $(this).is(':checked');
                    let status = isChecked ? 'Occurrence;Non-Detection' : 'Not a Root Cause';
                    causes.push(`${problemText}+:+${sectionName}+:+${status}`);
                });
            }

            var data = {
                results: [], // We pass info via causes array now
                head1: $("#head1").text(),
                head2: $("#head2").text(),
                head3: $("#head3").text(),
                head4: $("#head4").text(),
                head5: $("#head5").text(),
                head6: $("#head6").text(),
                cause1: $("#cause1").val() + ";" + ($("#causetick1").is(':checked') ? 1 : 0),
                cause2: $("#cause2").val() + ";" + ($("#causetick2").is(':checked') ? 1 : 0),
                cause3: $("#cause3").val() + ";" + ($("#causetick3").is(':checked') ? 1 : 0),
                cause4: $("#cause4").val() + ";" + ($("#causetick4").is(':checked') ? 1 : 0),
                cause5: $("#cause5").val() + ";" + ($("#causetick5").is(':checked') ? 1 : 0),
                cause6: $("#cause6").val() + ";" + ($("#causetick6").is(':checked') ? 1 : 0),
                cause7: $("#cause7").val() + ";" + ($("#causetick7").is(':checked') ? 1 : 0),
                cause8: $("#cause8").val() + ";" + ($("#causetick8").is(':checked') ? 1 : 0),
                cause9: $("#cause9").val() + ";" + ($("#causetick9").is(':checked') ? 1 : 0),
                cause10: $("#cause10").val() + ";" + ($("#causetick10").is(':checked') ? 1 : 0),
                cause11: $("#cause11").val() + ";" + ($("#causetick11").is(':checked') ? 1 : 0),
                cause12: $("#cause12").val() + ";" + ($("#causetick12").is(':checked') ? 1 : 0),
                cause13: $("#cause13").val() + ";" + ($("#causetick13").is(':checked') ? 1 : 0),
                cause14: $("#cause14").val() + ";" + ($("#causetick14").is(':checked') ? 1 : 0),
                cause15: $("#cause15").val() + ";" + ($("#causetick15").is(':checked') ? 1 : 0),
                cause16: $("#cause16").val() + ";" + ($("#causetick16").is(':checked') ? 1 : 0),
                cause17: $("#cause17").val() + ";" + ($("#causetick17").is(':checked') ? 1 : 0),
                cause18: $("#cause18").val() + ";" + ($("#causetick18").is(':checked') ? 1 : 0),
                cause19: $("#cause19").val(),
                causes: causes,
                s_type: "RCN",
                ncp_ref: $('#Ncp_ref').text(),
                validation_data: validation_data
            };

            // Merge dynamic modal data (datas) into the main data object
            if (datas && typeof datas === 'object') {
                for (var key in datas) {
                    if (key === 'causes') {
                        // Concat both main fishbone causes and extra modal causes so neither is lost
                        data.causes = data.causes.concat(datas.causes);
                    } else if (key !== 'validation_data') {
                        data[key] = datas[key];
                    }
                }
            }

            // BUG 1 FIX: Send step flag so backend knows how to process (Step 1 Fishbone vs Step 2 Library)
            if (skipValidation === true || id == 1) {
                data.step = 1;
            } else if (id != 1) {
                data.step = 2;
            }
            $.ajax({
                type: "POST",
                contentType: "application/json",
                url: "/qlPro/saveRootCause",
                data: JSON.stringify(data),
                dataType: 'json',
                success: function (results) {
                    // save_validation_data(validation_data);
                    if (results.msg == "success") {
                        alert("Record save successfully!!!!");
                        $("#li_3").removeClass('disabled');
                        getDetailTable($('#Ncp_ref').text());
                        get_5_last_cause_libarary(); // Nitesh for referesh the cause lib
                    } else {
                        if (typeof Swal !== 'undefined') {
                            Swal.fire({
                                icon: 'error',
                                title: 'Cannot Delete',
                                html: 'Why-why analysis has been started for this cause. You cannot delete it now.',
                                confirmButtonText: 'OK',
                                toast: true,
                                position: 'top-end',
                                showConfirmButton: false,
                                timer: 5000,
                                timerProgressBar: true
                            });
                        } else {
                            alert('Why-why analysis has been started for this cause. You cannot delete it now.');
                        }

                        //alert("Cannot Delete Record Because Why-Why Analysis Started For This Root Cause");
                        // If delete failed, restore original values
                        if (id == 1) {
                            const originalValue = $("#" + textareaid).data('original-value');
                            const originalChecked = $("#" + textareaid).data('original-checked');
                            if (originalValue !== undefined) {
                                $("#" + textareaid).val(originalValue);
                                $('#' + field_id).prop("checked", originalChecked);
                            }
                        }
                    }
                },
                error: function (xhr, status, error) {
                    handleDataTooLongError(xhr);
                    // If delete failed due to error, restore original values or refresh
                    if (id == 1) {
                        const originalValue = $("#" + textareaid).data('original-value');
                        const originalChecked = $("#" + textareaid).data('original-checked');
                        if (originalValue !== undefined) {
                            $("#" + textareaid).val(originalValue);
                            $('#' + field_id).prop("checked", originalChecked);
                        } else {
                            getDetailTable($('#Ncp_ref').text());
                        }
                    }
                },
                complete: function (res) {
                    remove_spinner(".spiner");
                    btn_enable('.prepare_btn');
                    get_validation_data();
                }
            });
        } catch (error) {
            console.log(error);//change by arshan
        }
    } else {
        return;
    }
};

window.chek_data_RC = function (id) {

    $.ajax({
        type: "post",
        url: "/qlPro/chek_data_RC",
        data: { "id": id },
        success: function (results) {
            var htmls = '', arrIds = [], obj = {};
            if (results.length > 0) {

                document.getElementById("chk_RC").innerHTML = "";
                htmls += '<ul class="list-group">';
                for (var i = 0; i < results.length; i++) {

                    let ids = results[i].n_qly_details_no
                    const isLocked = hasWhyWhyAnalysis(
                        results[i].s_col_1,
                        results[i].s_type_seq_no
                    );

                    const disabledAttr = isLocked ? ' disabled' : '';
                    let chk = arrIds.map(function (e) { return e.s_col_25; }).indexOf(ids);

                    if (results[i].s_col_25 && chk == -1) {

                        obj.s_col_25 = ids;
                        obj.vall = results[i].s_col_25;
                        arrIds.push(obj);
                        obj = {};
                    }

                    htmls += '<li class="list-group-item"><label class="checkbox-inline"><input type="checkbox" name="RC_chbox" id="' + ids + '" value="' + results[i].n_qly_details_no + '" checked' + disabledAttr + '>' + results[i].s_col_1 + '|' + results[i].s_type_seq_no + '</label></li>';// onclick=makeArrayFinalRC(' + ids + ',this)
                }
                htmls += '</ul>';


                document.getElementById("chk_RC").innerHTML = htmls;
                getBindCall_(arrIds);
            }

        },
        error: function (xhr, status, error) {
            console.error(
                "chek_data_RC error:",
                status,
                error
            );
        }
    });
};

window.getBindCall_ = function (arrIds) {
    try {

        for (let i = 0; i < arrIds.length; i++) {
            checkboxSelected(arrIds[i].s_col_25, arrIds[i].vall)
        }
    } catch (error) {
        alert(error);
    }
};

window.check_RC_count = function (sts) {
    if (sts == 0) {
        var ncpRefNo = $('#Ncp_ref').text();
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/check_d6_completion",
            data: JSON.stringify({ ncp_ref: ncpRefNo }),
            dataType: 'json',
            success: function (res) {
                var expectedCount = res[0] ? res[0].expectedCount : 0;
                // Get the updated addedDistinctCount, fallback to old key just in case
                var addedDistinctCount = res[0] ? (res[0].addedDistinctCount || res[0].completedDistinctCount || 0) : 0;

                // Ensure all expected corrective actions (from D5) have at least an entry in D6 (ignoring status)
                if (expectedCount > 0 && expectedCount > addedDistinctCount) {
                    alert("Not all corrective actions have been added to D6. Please add the remaining actions to D6 before completing the report.");
                    return false;
                }
                proceedWithRCCount(sts);
            },
            error: function (err) {
                console.error("Error checking D6 completion", err);
                proceedWithRCCount(sts);
            }
        });
    } else {
        proceedWithRCCount(sts);
    }
};

window.proceedWithRCCount = function (sts) {
    var valss = [];
    $('input[name="RC_chbox"]').each(function (i) {
        var foundIndex = valss.findIndex(a => a.n_id == $(this).val());
        if (foundIndex === -1) {
            valss.push({
                "RC_chbox": $('#' + $(this).val())[0].checked,
                "n_id": $(this).val()
            });
        } else {
            valss[foundIndex]["RC_chbox"] = $('#' + $(this).val())[0].checked;
        }
    });

    if (sts == 0 && ($('#problemScope').val() == null || $('#problemScope').val() == '')) {
        return alert("Problem Scope Should not be Blank....!!!!");
    }
    if (sts == 0 && ($('#problemSeverity').val() == null || $('#problemSeverity').val() == '')) {
        return alert("Problem Severity Should not be Blank....!!!!");
    }

    // Check if any cause has why-why analysis
    const hasAnyWhyWhyAnalysis = hasAnyCauseWhyWhyAnalysis();

    if (!hasAnyWhyWhyAnalysis) {
        // No why-why analysis entered yet - just proceed without confirmation
        chk_Cause(valss);
    } else {
        // Has why-why analysis - show confirmation
        if (confirm("Once you clicked OK, then can't change it any more.")) {
            chk_Cause(valss);
        }
    }
};

window.chk_Cause = function (idss) {

    $.ajax({
        type: "post",
        url: "/qlPro/chk_Cause",
        data: { "chek": idss },
        success: function (results) {
            if (results.message == "Success") {
                getNotiFicationDet(0);
            }
        }
    })
};

//// This is for Edit Mode 
if (window.location.href) {
    $('#MainUser').val('');
    var ids = window.location.href.split('&');
    var id = '';
    // var id = ids[1].split("=");
    let value;

    if (ids[1].split("=")[1].includes('#')) {
        id += ids[1].split("=")[1].split('#')[0];
    } else {
        id += ids[1].split("=")[1];
    }

    var dataEd = {
        id: id
    };

    $.ajax({
        type: "POST",//GET
        contentType: "application/json",
        url: "/qlPro/getByIDQlNoti",//noti_data
        data: JSON.stringify(dataEd), //{'id':id[1]}
        dataType: 'json',
        success: function (results) {

            //  Fix � s_created_by empty ho toh current logged in user ko mainUser maano
            let createdBy = results[0][0].s_created_by;
            let currentUid = localStorage.getItem("uid");

            // $('#MainUser').val(createdBy ? createdBy : currentUid);
            //  Ab � sirf actual creator set karo (Restoring fallback for empty cases)
            $('#MainUser').val(createdBy ? createdBy : currentUid);

            // $('#MainUser').val(results[0][0].s_created_by);
            $('#s_loc_no').text(results[0][0].s_loc_no);
            $('#s_region').text(results[0][0].s_region);
            $('#complt_descri').text(results[0][0].s_damage_code + ":" + results[0][0].s_damage_code_desc);
            $('#Ncp_ref').text(results[0][0].s_ncp_no);
            $('#ncp_no').val(results[0][0].s_ncp_no);
            $('#s_compl_on_mat_code').text(results[0][0].s_compl_on_mat_code);
            $('#s_compl_on_mat_desc').text(results[0][0].s_compl_on_mat_desc);
            $('#unit_name').text(results[0][0].s_lot_suppl);
            $('#NCP_ref_date').text(results[0][0].d_cmplt_rcv_date);
            $('#s_delivery_no').text(results[0][0].s_delivery_no);
            $('#s_invo_no').text(results[0][0].s_invo_no);
            $('#s_cust_name').text(results[0][0].s_cust_name);
            $('#s_application_ctgry').text(results[0][0].s_application_ctgry);
            $('#s_diameter').text(results[0][0].s_diameter);
            $('#s_laminate_stuct').text(results[0][0].s_laminate_stuct);
            $('#S_Process_type').text(results[0][0].S_Process_type);
            $('#s_application_ctgry_').text(results[0][0].s_application_ctgry);
            $('#s_dms_cmplt_no').text(results[0][0].s_dms_cmplt_no);
            $('#s_Cap_type').text(results[0][0].S_Cap_Type);

            // Persist mail triggered status
            if (results[0][0].containmentMailSent == 1) {
                window.isMailTriggeredGlobal = true;
            } else {
                window.isMailTriggeredGlobal = false;
            }

            // Store isMainUser for use in complete callback
            window._reportIsMainUser = (currentUid === createdBy);

            $('#problemScope').val(results[0][0].s_problem_scope);
            $('#problemSeverity').val(results[0][0].s_problem_severity);
            $('#customer').val(results[0][0].s_problem_by_customer);
            $('#other').val(results[0][0].s_problem_by_other);

            //document.getElementById('problemScope').value = results[0][0].s_problem_scope;
            //document.getElementById('problemSeverity').value = results[0][0].s_problem_severity;
            //document.getElementById('customer').value = results[0][0].s_problem_by_customer;
            //document.getElementById('other').value = results[0][0].s_problem_by_other;
            // const date1 = new Date();

            // Arshan - Updated Date logic to match HTML preview (RC to D6 difference)
            function parseDateArshan(dateStr) {
                if (!dateStr || dateStr === 'NaN-NaN-NaN') return null;
                // If it's just a number (like "5"), it's not a date
                if (!isNaN(dateStr) && dateStr.toString().length < 8) return null;

                // Try standard parsing
                let d = new Date(dateStr);
                if (!isNaN(d.getTime())) return d;
                // Fallback for DD-MM-YYYY
                let parts = dateStr.toString().split('-');
                if (parts.length === 3) {
                    if (parts[0].length <= 2) d = new Date(parts[2], parts[1] - 1, parts[0]);
                    else d = new Date(parts[0], parts[1] - 1, parts[2]);
                }
                return isNaN(d.getTime()) ? null : d;
            }

            const startDate_p = parseDateArshan(results?.[0]?.[0]?.d_cmplt_rcv_date || results?.[0]?.[0]?.s_date);
            const d6Date_p = parseDateArshan(results?.[1]?.[0]?.d6_col_3_impli_date);
            const rcDate_p = parseDateArshan(results?.[1]?.[0]?.rc_col_14);

            let diffInDays = '';
            // PRIMARY: Only calculate if BOTH startDate AND D6 actual implementation date exist
            // Do NOT fallback to today's date � that causes garbage large numbers
            if (startDate_p && d6Date_p) {
                startDate_p.setHours(0, 0, 0, 0);
                d6Date_p.setHours(0, 0, 0, 0);
                diffInDays = Math.floor((d6Date_p - startDate_p) / (1000 * 60 * 60 * 24));
            }

            // SECONDARY: Prefer RC date + D6 date calculation if both are available
            if (rcDate_p && d6Date_p) {
                rcDate_p.setHours(0, 0, 0, 0);
                d6Date_p.setHours(0, 0, 0, 0);
                let rcTime = Math.floor(Math.abs(d6Date_p - rcDate_p) / (1000 * 60 * 60 * 24));
                diffInDays = rcTime;
            }

            // Only set value if a valid calculation exists, otherwise leave blank
            $("#tym").val(diffInDays !== '' && !isNaN(diffInDays) ? diffInDays : '');
            //$("#tym").val(results[0][0].s_total_time);
            // Helper to format date strings for <input type="date">
            function formatToIso(str) {
                if (!str || str === "" || str === "NaN-NaN-NaN") return "";
                let d = new Date(str);
                // If invalid, try manual parse
                if (isNaN(d.getTime())) {
                    let parts = str.split('-');
                    if (parts.length === 3) {
                        if (parts[0].length <= 2) d = new Date(parts[2], parts[1] - 1, parts[0]);
                        else d = new Date(parts[0], parts[1] - 1, parts[2]);
                    }
                }
                if (isNaN(d.getTime())) return str;
                // Local YYYY-MM-DD (No timezone shift)
                let year = d.getFullYear();
                let month = ("0" + (d.getMonth() + 1)).slice(-2);
                let day = ("0" + d.getDate()).slice(-2);
                return `${year}-${month}-${day}`;
            }

            $("#pcso_31").val(formatToIso(results?.[0]?.[0]?.d_cmplt_rcv_date || results?.[0]?.[0]?.s_date));
            $("#pcso_32").val(formatToIso(results?.[1]?.[0]?.ca_col_2));
            $("#pcso_33").val(formatToIso(results?.[1]?.[0]?.rc_col_14));
            $("#pcso_34").val(formatToIso(results?.[1]?.[0]?.cal_col_4));
            // Solution Confirmation: try RDS first, then PRE
            let solDate = results?.[1]?.[0]?.rds_col_4 || results?.[1]?.[0]?.pre_col_4;
            $("#pcso_35").val(formatToIso(solDate));
            $("#pcso_36").val();

            // Auto-save logic for Problem Progress Summary (PCSO rows 1-5)
            // We wait for getDetailTable to finish populating IDs (pcs_id41 etc.) 
            // but we can also check if they are missing right here or in a deferred call.
            setTimeout(function () {
                var stages = [
                    { label: 'Problem Defination', valId: 'pcso_31', row: 1 },
                    { label: 'Containment Action', valId: 'pcso_32', row: 2 },
                    { label: 'Root Cause Analysis', valId: 'pcso_33', row: 3 },
                    { label: 'Corrective Action', valId: 'pcso_34', row: 4 },
                    { label: 'Solution Confirmation', valId: 'pcso_35', row: 5 }
                ];

                stages.forEach(function (stage) {
                    var dateVal = $("#" + stage.valId).val();
                    var existingId = $("#pcs_id4" + stage.row).val();

                    // Hide both pending and saved buttons for rows 1-5
                    if (document.getElementById('btnpcso' + stage.row)) document.getElementById('btnpcso' + stage.row).style.display = 'none';
                    if (document.getElementById('btnpcso' + stage.row + '_')) document.getElementById('btnpcso' + stage.row + '_').style.display = 'none';

                    // If date is present and not already saved in PCSO table, auto-save it
                    if (dateVal && dateVal !== "" && (!existingId || existingId === "")) {
                        console.log("Auto-saving PCSO stage:", stage.label, dateVal);
                        
                        // Ensure pcso_2X (Planned Date) is handled even if missing from DOM
                        if ($("#pcso_2" + stage.row).length === 0) {
                            $('<input>').attr({type: 'hidden', id: 'pcso_2' + stage.row}).appendTo('body').val('');
                        }
                        
                        AddCAAction('pcso_1' + stage.row, 'pcso_2' + stage.row, 'pcso_3' + stage.row, 'pcso_4' + stage.row, 'pcso_5' + stage.row, 'pcso_6' + stage.row, 'PCSO', '-', 'rdsid');
                    }
                });
            }, 2000); // Wait for getDetailTable to finish populating existing records
            $('#ppm').val(results[0][0].s_present_ppm);
            $('#pars').val(results[0][0].s_pro_audit_rating_score);
            //document.getElementById('ppm').value = results[0][0].s_present_ppm;
            //document.getElementById('pars').value = results[0][0].s_pro_audit_rating_score;

            $('#n_cp').val(results[0][0].n_cp);
            $('#n_cpk').val(results[0][0].n_cpk);
            //document.getElementById('n_cp').value = results[0][0].n_cp;
            //document.getElementById('n_cpk').value = results[0][0].n_cpk;

            if (results[0][0].parent_data != null) {
                document.getElementById('secdata').style.display = 'block';
                $('#parentdata').text(results[0][0].parent_data);
            }
            if (results[0][0].invoice_data != null) {
                $('#invdata').text(results[0][0].invoice_data);
            }
            //   
            let quil = '', tbl_table = '';

            if (results[0][0].s_problem_defination != "" && results[0][0].s_problem_defination != null && results[0][0].s_problem_defination != undefined) {
                quil += results[0][0].s_problem_defination.split("__________")[0]  ///__________  to split data 0 is quil esitor for image and 

                tbl_table += results[0][0].s_problem_defination.split("__________")[1]  ///__________  to split data 1 is json data for table  

            } else {
                quil += results[0][0].s_problem_defination
                tbl_table += results[0][0].s_problem_defination
            }

            if (results[0][0].s_problem_defination != "" && results[0][0].s_problem_defination != null || results[0][0].s_problem_defination != undefined) {

                addEditor('editorDesc');
                document.getElementById("editorDesc").innerHTML = quil;
            } else {
                addEditor('editorDesc');
            }
            if (tbl_table) {
                try {
                    // const breakdown = JSON.parse(tbl_table);
                    let arr = [tbl_table];

                    let str = arr[0];

                    // let cleanStr = str.replace(/^undefined/, "");

                    // let breakdown = JSON.parse(cleanStr);
                    let cleanStr = str.replace(/^undefined/, "");

                    cleanStr = cleanStr.replace(/\n/g, '\\n');

                    // let breakdown = JSON.parse(cleanStr);

                    let breakdown = {};

                    try {
                        if (str && str !== 'null' && str !== 'undefined') {
                            breakdown = JSON.parse(str) || {};
                        }
                    } catch (e) {
                        console.error('Invalid JSON in s_problem_break_down', str, e);
                        breakdown = {};
                    }

                    $("#problem_text").val(breakdown.problem_text ?? "");
                    $("#when_text").val(breakdown.when_text ?? "");
                    $("#where_text").val(breakdown.where_text ?? "");
                    $("#impact_text").val(breakdown.impact_text ?? "");
                    $("#how_detected").val(breakdown.how_detected ?? "");
                    $("#who_detected").val(breakdown.who_detected ?? "");

                } catch (e) {
                    console.error("Invalid JSON in s_problem_break_down", e);
                }
            }

            if (results[0][0].s_problem_in_house != '' && results[0][0].s_problem_in_house != null && results[0][0].s_problem_in_house != undefined) {
                $("#Inhouse").val(results[0][0].s_problem_in_house);
            }

            /* ---------------------------------------SUSHANT-------------------------- */
            /* if (results[0][0].TAB_ID != null) {
                getTab(results[0][0].TAB_ID, results[0][0].TABNO);
            } else {
                getTab("tab1", "0%");
            } */


            if (window.location.href.substring(9, 8) == '1') {
                display(results[0][0].s_delivery_no);
            } else {
                getBatchByDeli_noChk(results[0][0].s_delivery_no);
            }

            // Trigger auto-fill check ONLY for the Main User (Creator) OR if it's a Brand New Report
            var mainUser = $('#MainUser').val();
            var isNewReport = !results[0][0].s_problem_defination || results[0][0].s_problem_defination.trim() === '';

            console.log("=== Checking whether to call checkAndAutoFill ===");
            console.log("currentUid:", currentUid);
            console.log("mainUser:", mainUser);
            console.log("isNewReport:", isNewReport);
            console.log("results[0][0].s_problem_defination:", results[0][0].s_problem_defination);
            console.log("Condition (currentUid === mainUser || isNewReport):", currentUid === mainUser || isNewReport);

            // ALWAYS run the check for the main user to see if the Auto Fill button should appear.
            // If it's a new report, pass `true` to also show the Modal automatically.
            if (currentUid === mainUser || isNewReport) {
                checkAndAutoFill(isNewReport);
            }
        },
        complete: function () {
            loadUserDropdown(function () {
                getDetailTable($('#Ncp_ref').text());
            });
            //getDetailTable($('#Ncp_ref').text());

            get_member_dataT();
            chek_data_RC($('#Ncp_ref').text());

            const userType = $('#MainUser').val();
            const userName = localStorage.getItem('uid');

            // Initialize the system
            initializeRemarksValidation(userType, userName);

            // Attach validation to trigger mail button
            attachTriggerMailValidation();

            // -----------------------------------------------------------------------
            // Requirement: Restrict access for non-initiator users.
            // -----------------------------------------------------------------------
            var isMainUser = window._reportIsMainUser;
            var lockCycles = 0;

            var lockInterval = setInterval(function () {
                lockCycles++;
                if (lockCycles > 15) {
                    clearInterval(lockInterval); // Run for 15 seconds to catch all lazy-loaded AJAX tables
                }

                // Also re-check containment RES selects
                if (!isMainUser && window.isMailTriggeredGlobal) {
                    $('select[id^="RES"]').prop('disabled', true).trigger('change');
                }

                if (!isMainUser) {
                    // Fix 2 & Fix 4: Removed '3' (D3) and '7A' (D7) so supplier_resp.js can assign and unlock specific rows
                    var divsToLock = ['D1', '2', '9', '4', '1', '7B', '8'];

                    divsToLock.forEach(function (divId) {
                        var $div = $('#' + divId);
                        if ($div.length) {
                            $div.find('input:not([type="hidden"])').prop('disabled', true);
                            $div.find('select').prop('disabled', true);
                            $div.find('textarea').prop('disabled', true);

                            // Hide save/add/edit buttons but keep navigation strings unaffected. Fixed: applied to `a.btn` as well
                            $div.find('button, a, .btn').each(function () {
                                var txt = ($(this).text() || '').trim().toLowerCase();
                                var htmlStr = ($(this).html() || '').toLowerCase(); // Useful for icon-only buttons
                                var isNav = (txt === 'next' || txt === 'prev' || txt === 'previous' || txt === 'back' || txt === 'to home' || txt === '1st page');
                                var isApprovalButton = (txt.indexOf('approve') !== -1 || txt.indexOf('reject') !== -1 || txt.indexOf('send') !== -1);
                                var hasNavClass = $(this).hasClass('tablinks');
                                var isOurAddFormButton = ($(this).attr('onclick') || '').indexOf('addNewQHUser') !== -1;

                                // Specifically block "save" or "add" (check text AND icons like 'fa-save' or 'fa-plus' or classes), EXCEPT our form's button!
                                if (!isOurAddFormButton && (txt.indexOf('save') !== -1 || txt.indexOf('add') !== -1 || htmlStr.indexOf('fa-save') !== -1 || htmlStr.indexOf('fa-plus') !== -1 || htmlStr.indexOf('glyphicon-plus') !== -1 || htmlStr.indexOf('glyphicon-floppy') !== -1)) {
                                    $(this).prop('disabled', true).css('opacity', '0.4').css('pointer-events', 'none').hide();
                                }
                                else if (!isNav && !isApprovalButton && !hasNavClass && !isOurAddFormButton && ($(this).is('button') || $(this).hasClass('btn'))) {
                                    $(this).prop('disabled', true).css('opacity', '0.4').css('pointer-events', 'none').hide();
                                }
                            });

                            // Ensure any dropdowns or inputs meant for Quality/Unit Head remain active
                            $div.find('select[id*="quality"], select[id*="unit"], select[name*="quality"], select[name*="unit"], select[id*="qh"], select[id*="uh"], #new_user_select, #new_user_plant_select, input[name="new_user_role"]').prop('disabled', false);

                        }
                    });

                    // Globally disable ALL delete instructions (D6, D7, D3, etc.) for non-initiators across the whole page
                    $('.8d_status_true, #6, #7A, #3, #5, #7B').find('.deleteClass, .fa-trash, .fa-times, .btn-danger, span[onclick*="delete"], a[onclick*="delete"], span[onclick*="remove"], a[onclick*="remove"], button[onclick*="delete"], [onclick*="del"], [onclick*="remove"]').hide();

                    // Further lock any generic Delete buttons by text, title, or icon
                    $('.8d_status_true').find('button, a, span').each(function () {
                        var txt = ($(this).text() || '').trim().toLowerCase();
                        var htmlStr = ($(this).html() || '').toLowerCase();
                        var titleStr = ($(this).attr('title') || '').toLowerCase();
                        if (txt.indexOf('delete') !== -1 || txt.indexOf('remove') !== -1 || htmlStr.indexOf('fa-trash') !== -1 || htmlStr.indexOf('glyphicon-trash') !== -1 || htmlStr.indexOf('glyphicon-remove') !== -1 || titleStr.indexOf('delete') !== -1 || titleStr.indexOf('remove') !== -1) {
                            $(this).hide();
                        }
                    });

                    // Fix 3: D4 Fish Bone Modal checkboxes and inputs might be outside the D4 div, so lock the fishbone modal
                    $('#fishbone').find('input').prop('disabled', true);
                    $('#fishbone').find('textarea').prop('disabled', true);
                    $('#fishbone').find('select').prop('disabled', true);
                    $('#fishbone').find('button.prepare_btn, .deleteClass').hide(); // Hide prepare button and delete icons

                    $('.8d_status_true').find('input:not([type="hidden"]), select, textarea').prop('disabled', true);
                    $('#save_data_appr').prop('disabled', true).css('opacity', '0.4').css('pointer-events', 'none');

                    $('#6').find('input:not([type="hidden"])').prop('disabled', true);
                    $('#6').find('textarea').prop('disabled', true);
                    $('#6').find('button, a.btn').each(function () {
                        var txt = ($(this).text() || '').trim().toLowerCase();
                        var isNav = (txt === 'next' || txt === 'prev' || txt === 'previous' || txt === 'back');
                        if (!isNav) {
                            $(this).prop('disabled', true).css('opacity', '0.4').css('pointer-events', 'none').hide();
                        }
                    });

                    // Fix 5: Explicitly unlock Quality Head and Unit Head inputs and action buttons in D8
                    var qhUhSelectors = [
                        '#btn_approve_qh', '#btn_reject_qh', '#btn_send_qh_approval', '#btn_qh_request',
                        '#btn_approve_uh', '#btn_reject_uh', '#btn_send_uh_approval', '#btn_uh_request',
                        '#quality_head_select', '#unit_head_select', '#S_QH_app_remart', '#S_UH_app_remark',
                        'input[id*="qh"]', 'input[id*="uh"]', 'textarea[id*="qh"]', 'textarea[id*="uh"]',
                        '#add_qh_uh_form_container', // Our new form container
                        '#new_user_select', '#new_user_plant_select',
                        'input[name="new_user_role"]', // Our radio buttons
                        '#role_qh', '#role_uh', // Our specific radio buttons
                        'button[onclick*="addNewQHUser"]' // Our save button
                    ];

                    qhUhSelectors.forEach(function (sel) {
                        var $el = $(sel);
                        if ($el.length) {
                            $el.prop('disabled', false).css('opacity', '1').css('pointer-events', 'auto');

                            // --------------------------
                            // SPECIAL HANDLING FOR #new_user_select (Select2)
                            // --------------------------
                            if (sel === '#new_user_select' && $el.hasClass('select2-hidden-accessible')) {
                                $el.select2('enable', true);
                                var $select2Container = $('#select2-new_user_select-container').closest('.select2');
                                if ($select2Container.length) {
                                    $select2Container.removeClass('select2-container--disabled');
                                    $select2Container.find('.select2-selection').removeAttr('aria-disabled');
                                    $select2Container.find('.select2-selection__rendered').removeAttr('aria-readonly');
                                }
                            }
                        }
                    });

                    // --------------------------
                    // CRITICAL: Call our form visibility/lock override function EVERY interval
                    // --------------------------
                    checkAddUserFormVisibility();
                }
            }, 1000);
        }

    })
};

var time_type = 1;
var chk_inputr = 0;

window.checktextField = function (type, filed_type, txtclass) {
    var inputs = $("." + txtclass);
    for (let i = 0; i < inputs.length; i++) {
        if (check_string_val($(inputs[i]).val(), "") == "") {
            alert("Please first fill up the initial inputs of " + type);
            $('#fishbone').modal('hide');
            break;

        } else {
            chk_inputr = i;
        }

    }
    if (chk_inputr === 2) {
        $('#fishbone').modal('show');
        get_root_cause_fishbone_modal(type, filed_type);
    }
}

window.get_root_cause_fishbone_modal = function (type, filed_type) {
    try {
        if (type == undefined || type == '') {
            if (time_type == 1) {
                return;
            } else {
                time_type = 0;
                return alert("Type is not selected.");
            }
        }
        $(".fb_title").text(`${type} List`);
        $(".fb_type").text(`${type}`);
        $(".model_type").text(`${type}`);
        $(".model_extension").text(`${filed_type}`);
        var maxloop = 10;
        var more_fb_field = ''; var k = 0;
        $(".tbl_extra_cause").html("");
        for (let i = 0; i < maxloop; i++) {
            k = (i + 1);
            more_fb_field = `
                            <tr>
                                <td>${k}</td>
                                <td>
                                <input type="checkbox" name="causetick${k}_${filed_type}" id="causetick${k}_${filed_type}" value="1" class=""> 
                                <span class="causetick${k}_${filed_type}_d deleteClass" title='Delete Record' onclick="prepare_root_cuse_data('cause${k}_${filed_type}','causetick${k}_${filed_type}',1, 'validating_res${k}_${filed_type}')" style="display: none;">X</span>
                                </td>
                                <td><textarea id="cause${k}_${filed_type}" name="cause${k}_${filed_type}" class="form-control input-sm"></textarea></td>
                                <td><textarea id="validating_res${k}_${filed_type}" name="validating_res${k}_${filed_type}" class="form-control input-sm" maxlength="500"></textarea></td>
                            </tr>`;
            $(".tbl_extra_cause").append(more_fb_field);
            if (RCN_RECORD) {
                const causeText = check_string_val(RCN_RECORD[`s_col_${k}_${filed_type}`], "").split(";")[0];
                document.getElementById(`cause${k}_${filed_type}`).value = causeText;
                const isChecked = check_string_val(RCN_RECORD[`s_col_${k}_${filed_type}`], "").split(";")[1] == 1;
                const hasWhyWhy = hasWhyWhyAnalysis(causeText, type);

                if (isChecked) {
                    $(`#causetick${k}_${filed_type}`).prop("checked", true);
                    $(`#cause${k}_${filed_type}`).prop("disabled", true);
                    $(`#causetick${k}_${filed_type}`).hide();
                    if (hasWhyWhy) {
                        // If has why-why analysis, don't show delete button
                        $(`.causetick${k}_${filed_type}_d`).hide();
                    } else {
                        // Otherwise, show delete button
                        $(`.causetick${k}_${filed_type}_d`).show();
                    }
                } else {
                    $(`#cause${k}_${filed_type}`).prop("disabled", false);
                    $(`.causetick${k}_${filed_type}_d`).hide();
                    $(`#causetick${k}_${filed_type}`).show();
                }
            }
        };
        $(".prepare_btn").show();
        get_validation_data();

        // ----------------------------------------------------
        // Fix: Automatically disable all interactions inside 
        // the opened fishbone modal for non-initiators.
        // It ensures the ticked Delete buttons ('X') and 
        // checked checkboxes are properly restricted.
        // ----------------------------------------------------
        if (window._reportIsMainUser === false) {
            setTimeout(function () {
                $('#fishbone').find('input').prop('disabled', true);
                $('#fishbone').find('textarea').prop('disabled', true);
                $('#fishbone').find('select').prop('disabled', true);
                $('#fishbone').find('button.prepare_btn, .deleteClass').hide();
            }, 100);
        }
    } catch (error) {
        alert(error);
        console.log(error);
    }

}


var validation_data = [];
window.prepare_root_cuse_data = function (cause = undefined, causetick = undefined, id = undefined) {
    try {
        var type = $(".model_type").text();
        var filed_type = $(".model_extension").text();
        // If it's delete operation (id === 1)
        if (id === 1) {
            // Get the cause text before clearing it
            var causeText = $("#" + cause).val().trim();

            // Check if this cause has any why-why analysis
            if (hasWhyWhyAnalysis(causeText, type)) {
                // Show error message - can't delete because why-why analysis started
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'error',
                        title: 'Cannot Delete',
                        html: 'Why-why analysis has been started for this cause. You cannot delete it now.',
                        confirmButtonText: 'OK',
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 5000,
                        timerProgressBar: true
                    });
                } else {
                    alert('Why-why analysis has been started for this cause. You cannot delete it now.');
                }
                return;
            }
        }

        // Only proceed with modifying DOM and saving if we didn't return early (blocked delete)
        validation_data = [];
        add_spinner(".spiner");
        btn_disable('.prepare_btn');
        var maxloop = 10;
        var causes = [];
        var data = {}, k = 0;

        // Only clear fields if it's a delete operation that's allowed
        if (id === 1) {
            $("#" + cause).val("");
            $('#' + causetick).prop('checked', false);
        }

        for (let i = 0; i < maxloop; i++) {
            k = i + 1;
            var currentCausetick = $(`#causetick${k}_${filed_type}`).is(':checked') == true ? 1 : 0;
            if (currentCausetick == 1) {
                causes.push($(`#cause${k}_${filed_type}`).val() + "+:+" + type);
            }
            data[`s_col_${k}_${filed_type}`] = $(`#cause${k}_${filed_type}`).val() + `;${currentCausetick}`;
            var s_value = check_string_val(id, '') == '' ? $(`#validating_res${k}_${filed_type}`).val() : '';
            validation_data.push({
                ncp_no: $("#Ncp_ref").text(),
                s_filed: `validating_res${k}_${filed_type}`,
                s_value: s_value
            })
        };
        data.causes = causes;
        saveRootCause(undefined, undefined, undefined, data, validation_data);
    } catch (error) {
        remove_spinner(".spiner");

        btn_enable('.prepare_btn');
    }

}
$(document).ready(function () {
    $('body').on('keydown', ".searchInput", function (event) {

        $(this).autocomplete({
            minLength: 3,
            source: function (request, response) {
                response($.map(JSON.parse(tab_cnt), function (obj, key) {
                    var name = obj.S_EMAIL_ID.toUpperCase();
                    if (name.indexOf(request.term.toUpperCase()) != -1) {
                        return {
                            label: obj.S_EMAIL_ID  // Label for Display
                            //value: obj.S_EMP_NAME // Value
                        }
                    } else {
                        return null;
                    }
                }));
            },
            focus: function (event, ui) {
                event.preventDefault();
            },
            // Once a value in the drop down list is selected, do the following:
            select: function (event, ui) {
                event.preventDefault();
                // place the person.given_name value into the textfield called 'select_origin'...
                $(this).val(ui.item.label);
                //$('#rds_2').val(ui.item.label);
                // ... any other tasks (like setting Hidden Fields) go here...
            }
        });
    });
});


$("#tabs_menu").tabs({
    event: "mouseover"
});

window.get_5_last_cause_libarary = function () {
    // Default to MATERIAL when opening the library
    $('#tab_name_save').val('MATERIAL');
    var ncp_no = $("#Ncp_ref").text();
    $.ajax({
        type: "POST",
        url: "/qlPro/get_5_last_cause_libarary",
        data: { 's_ncp_no': ncp_no },
        dataType: 'json',
        beforeSend: function () {
            $("#mat, #mac, #man, #meth, #meas, #mnat").html("");
        },
        success: function (results) {
            if (results.length == 0) {
                $(".data_list").css("color", "red").text("No Data found.");
                return;
            }
            $(".data_list").text("");

            // Group problems by section to prevent duplicates and ensure correct indexing
            let sectionCounters = { 'MATERIAL': 0, 'MACHINE': 0, 'MAN': 0, 'METHOD': 0, 'MEASUREMENT': 0, 'MOTHER NATURE': 0 };
            const tableMap = { 'MATERIAL': '#mat', 'MACHINE': '#mac', 'MAN': '#man', 'METHOD': '#meth', 'MEASUREMENT': '#meas', 'MOTHER NATURE': '#mnat' };
            const suffixMap = { 'MATERIAL': 'mat', 'MACHINE': 'mac', 'MAN': 'man', 'METHOD': 'meth', 'MEASUREMENT': 'meas', 'MOTHER NATURE': 'mnat' };

            $("#s_ncp_no_id").val(ncp_no);
            // First, get those saved as individual RC records (Step 1 saves these)
            results.forEach((ele) => {
                if (ele.s_defect_typ) $(".defect_type").text(ele.s_defect_typ);

                if (ele.s_type === 'RC') {
                    const section = ele.s_type_seq_no;
                    if (tableMap[section]) {
                        sectionCounters[section]++;
                        let count = sectionCounters[section];
                        let targetTable = tableMap[section];
                        let targetSuffix = suffixMap[section];

                        // Check if this cause has why-why analysis
                        const isLocked = hasWhyWhyAnalysis(ele.s_col_1, section);

                        let html_tr = `<tr style="${isLocked ? 'background-color: #f8f9fa;' : ''}">
                                        <td>${count}</td>
                                        <td>
                                            <input type="checkbox" name="cause_causetick${count}_${targetSuffix}" id="cause_causetick${count}_${targetSuffix}" ${isLocked ? 'disabled' : ''}>
                                        </td>
                                        <td>
                                            <textarea readonly id="cause_cause${count}_${targetSuffix}" name="cause_cause${count}_${targetSuffix}" class="form-control input-sm">${ele.s_col_1}</textarea>
                                            ${isLocked ? '<div style="font-size: 11px; color: #dc354f; margin-top: 4px;"><i class="fas fa-lock"></i> Why-Why Analysis Started For This Root Cause</div>' : ''}
                                        </td>
                                         <td>
                                            <textarea id="validating_res${count}_${targetSuffix}" name="validating_res${count}_${targetSuffix}" class="form-control input-sm" maxlength="500" ${isLocked ? 'disabled' : ''}></textarea>
                                        </td>
                                        <td>
<select id="status_${count}_${targetSuffix}" 
        name="status_${count}_${targetSuffix}" 
        class="form-control input-sm" 
        ${isLocked ? 'disabled' : ''}>
    <option value="" selected disabled>Select Type</option>
    <option value="PRIMARY">Primary Root Cause</option>
    <option value="SECONDARY">Secondary Root Cause</option>
    <option value="NOT_ROOT_CAUSE">Not a Root Cause</option>
</select>
                                        </td>
                                        <td>
                                           <button onclick="Add('${targetSuffix}', ${count})" class='btn btn-sm btn-info' }>${isLocked ? 'Locked' : 'Save'}</button>
                                        </td>
                                    </tr>`;
                        $(targetTable).append(html_tr);

                        // Bind saved classification
                        const savedClassification = (ele.s_root_cause_type || '').trim().toUpperCase();

                        if (savedClassification === 'PRIMARY') {
                            $(`#status_${count}_${targetSuffix}`).val('PRIMARY');
                            $(`#cause_causetick${count}_${targetSuffix}`).prop('checked', true);
                        } else if (savedClassification === 'SECONDARY') {
                            $(`#status_${count}_${targetSuffix}`).val('SECONDARY');
                            $(`#cause_causetick${count}_${targetSuffix}`).prop('checked', true);
                        } else if (savedClassification === 'NOT_ROOT_CAUSE') {
                            $(`#status_${count}_${targetSuffix}`).val('NOT_ROOT_CAUSE');
                            $(`#cause_causetick${count}_${targetSuffix}`).prop('checked', true);
                        } else {
                            // New/Pending cause
                            $(`#status_${count}_${targetSuffix}`).val('');
                            $(`#cause_causetick${count}_${targetSuffix}`).prop('checked', false);
                        }

                        // Bind validation remark if exists
                        if (ele.s_status && ele.s_status.includes(';')) {
                            let parts = ele.s_status.split(';');
                            // If it's a concatenated string: checkbox;cause;remark;status
                            if (parts.length >= 4) {
                                let remark = parts[2];
                                $(`#validating_res${count}_${targetSuffix}`).val(remark || "");
                            }
                        }
                    }
                }
            });
            if (RCN_RECORD && $('#showInReportCauseLib').length) {
                var sFlag = (RCN_RECORD.n_show_in_report == 1 || RCN_RECORD.n_show_in_report === true || RCN_RECORD.n_show_in_report === '1');
                $('#showInReportCauseLib').prop('checked', sFlag);
            }
        },
        error: function (error) {
            console.error("Cause library fetch error:", error);
        },
        complete: function (res) {
            get_validation_data();
        }
    });
};


window.bind_data_in_casue_libarasy = function (value, filed_type, k) {
    if (check_string_val(value, "")) {
        document.getElementById(`cause_cause${k}_${filed_type}`).value = check_string_val(value, "").split(";")[0];
        if (check_string_val(value, "").split(";")[0] == 1) {
            $(`#cause_causetick${k}_${filed_type}`).prop("checked", true);
        }
        $(`#cause_cause${k}_${filed_type}`).prop("disabled", true);
        if (value.includes(';')) {
            $(`#cause_cause${k}_${filed_type}`).val(value.split(';')[1]);
        }
        $(`#validating_res${k}_${filed_type}`).val(value.split(';')[2]);
        $(`#status_${k}_${filed_type}`).val(value.split(';')[3]);
        // $(`#causetick${k}_${filed_type}`).prop("disabled", true);
        // $(`#cause${k}_${filed_type}`).prop("disabled", true);
        // $(`#cause_validating_res${k}_${filed_type}`).prop("disabled", true);
    }
}


window.get_validation_data = function () {
    $.ajax({
        type: "post",
        url: "/qlPro/get_validation_remark",
        data: { "ncp": $("#Ncp_ref").text() },
        beforeSend: function () {
        },
        success: function (results) {
            results.forEach((element, i) => {
                if ($(`#${element.s_filed}`).length) {
                    $(`#${element.s_filed}`).val(`${element.s_value}`);
                }
                if ($(`#cause_${element.s_filed}`).length) {
                    $(`#cause_${element.s_filed}`).val(`${element.s_value}`);
                }
                // if ($(`#view_${element.s_filed}`).length) {
                //     $(`#view_${element.s_filed}`).val(`${element.s_value}`);
                // }

            });
        },
        error: function (error) {
            alert(error_handling(error));
        },
        complete: function (res) {

        }
    });
};




setTimeout(() => {
    get_5_last_cause_libarary();
}, 4000);

get_empoyee();


$(function () {
    // Initialize the default tab name on load
    var initialTabName = $("#tabs_menu .ui-tabs-active a").text();
    $('#tab_name_save').val(initialTabName || 'MATERIAL');

    $("#tabs_menu").tabs({
        activate: function (event, ui) {
            // Get the tab name (text inside the <a>)
            var tabName = ui.newTab.find("a").text();
            $('#tab_name_save').val(tabName)

            console.log("Selected Tab Name: " + tabName);
        }
    });
});



const CONFIG = {
    columns: {
        srNo: 0,
        what: 1,
        when: 2,
        who: 3,
        remarks: 4,
        add: 5
    },
    selectors: {
        remarksTextarea: 'textarea[id^="SRTDATE"]',
        whoInput: '[id^="RES"]',
        whenInput: 'input[id^="COM"]',
        triggerMailBtn: '#mail_btn',
        saveBtn: 'button[id^="btn"]'
    }
};

function getAllTableRows() {
    // alert('tets')
    const rows = [];
    const tables = document.querySelectorAll('table tbody');

    tables.forEach((tbody, tableIndex) => {
        const tableRows = tbody.querySelectorAll('tr');

        tableRows.forEach((row, rowIndex) => {
            const cells = row.querySelectorAll('td');
            if (cells.length < 6) return;

            // Get "What" column content
            const whatCell = cells[CONFIG.columns.what];
            const whatText = whatCell.querySelector('p')
                ? whatCell.querySelector('p').textContent.trim()
                : whatCell.textContent.trim();

            // Skip empty rows or template rows
            if (!whatText || whatText === '' ||
                whatCell.querySelector('textarea[placeholder*="Eg."]')) {
                return;
            }

            rows.push({
                tableIndex,
                rowIndex,
                row,
                cells,
                whatText
            });
        });
    });

    return rows;
}

function getFieldValue(cell, fieldType) {
    let value = '';

    switch (fieldType) {
        case 'select':
            const select = cell.querySelector('select');
            value = select ? select.value : '';
            break;
        case 'input':
            const input = cell.querySelector('input');
            if (input) {
                value = input.value.trim();
            } else {
                const select = cell.querySelector('select');
                value = select ? select.value.trim() : '';
            }
            break;
        case 'textarea':
            const textarea = cell.querySelector('textarea');
            value = textarea ? textarea.value.trim() : '';
            break;
        case 'text':
            value = cell.textContent.trim();
            break;
    }

    return value;
}


function shouldDisableRemarksForMainUser(row) {
    const { cells } = row;

    const actionValue = getFieldValue(cells[CONFIG.columns.action], 'select');
    const assignedTo = getFieldValue(cells[CONFIG.columns.who], 'input');

    // Disable if Action is "Yes" and assigned to someone
    return actionValue === 'Yes' && assignedTo && assignedTo !== '';
}
//Arshan
function manageRemarksFields() {
    const rows = getAllTableRows();

    rows.forEach(rowData => {
        const { cells } = rowData;

        // Find all interactive fields in the row using CONFIG columns
        const whenInput = cells[CONFIG.columns.when].querySelector('input');
        const whoInput = cells[CONFIG.columns.who].querySelector('select, input');
        const remarksTextarea = cells[CONFIG.columns.remarks].querySelector('textarea');
        const addBtns = cells[CONFIG.columns.add].querySelectorAll('button');

        if (!remarksTextarea) return;

        const isAssigned = isRowAssignedToCurrentUser(rowData);

        // Logic for Disabling: Disable if user doesn't have permission
        let shouldDisable = false;

        if (currentUserType === 'assigned_user') {
            if (!isAssigned) {
                shouldDisable = true;
            }
        }

        // Apply disabling to all fields in the row using jQuery for better consistency
        if (whenInput) $(whenInput).prop('disabled', shouldDisable);
        if (whoInput) $(whoInput).prop('disabled', shouldDisable).trigger('change');
        if (remarksTextarea) {
            $(remarksTextarea).prop('disabled', shouldDisable);
            // Visual feedback
            if (shouldDisable) {
                remarksTextarea.style.backgroundColor = '#f5f5f5';
            } else {
                remarksTextarea.style.backgroundColor = isAssigned ? '#ffffcc' : '#ffffff';
            }
        }
        if (addBtns) {
            addBtns.forEach(btn => $(btn).prop('disabled', shouldDisable));
        }
    });
}
/**
 * Check remarks status for assigned user
 * Returns: {allFilled: boolean, emptyRows: array, assignedRows: array}
 */
function checkAssignedUserRemarksStatus() {
    const rows = getAllTableRows();
    let assignedRows = [];
    let emptyRows = [];
    let allFilled = true;
    // alert('checkAssignedUserRemarksStatus')
    rows.forEach(rowData => {
        const { cells, whatText, rowIndex } = rowData;

        if (isRowAssignedToCurrentUser(rowData)) {
            const srNo = cells[CONFIG.columns.srNo].textContent.trim();
            const remarksValue = getFieldValue(cells[CONFIG.columns.remarks], 'textarea');
            const whenValue = getFieldValue(cells[CONFIG.columns.when], 'input');
            const whoValue = getFieldValue(cells[CONFIG.columns.who], 'input');

            assignedRows.push({
                srNo,
                what: whatText,
                when: whenValue,
                who: whoValue,
                remarks: remarksValue,
                rowIndex: rowIndex + 1
            });

            // Check if remarks is empty
            if (!remarksValue || remarksValue === '') {
                allFilled = false;
                emptyRows.push({
                    srNo,
                    what: whatText,
                    when: whenValue,
                    who: whoValue
                });
            }
        }
    });

    return {
        hasAssignedRows: assignedRows.length > 0,
        allFilled: allFilled,
        emptyRows: emptyRows,
        assignedRows: assignedRows
    };
}

/**
 * Check incomplete remarks for all assigned users (main user view)
 */
// function checkAllAssignedUsersRemarksStatus() {
//     const rows = getAllTableRows();
//     let incompleteByUser = {};
//     rows.forEach(rowData => {
//         const { cells, whatText } = rowData;
//         const actionValue = getFieldValue(cells[CONFIG.columns.action], 'select');
//         const assignedTo = getFieldValue(cells[CONFIG.columns.who], 'input');
//         const remarksValue = getFieldValue(cells[CONFIG.columns.remarks], 'textarea');

//         // Only check rows where Action=Yes and assigned to someone
//         if (actionValue === 'Yes' && assignedTo && assignedTo !== '') {
//             if (!remarksValue || remarksValue === '') {
//                 if (!incompleteByUser[assignedTo]) {
//                     incompleteByUser[assignedTo] = [];
//                 }

//                 incompleteByUser[assignedTo].push({
//                     srNo: cells[CONFIG.columns.srNo].textContent.trim(),
//                     what: whatText,
//                     action: actionValue,
//                     when: getFieldValue(cells[CONFIG.columns.when], 'input'),
//                     who: assignedTo
//                 });
//             }
//         }
//     });

//     return incompleteByUser;
// }

function updateTriggerMailButton() {

    const triggerBtn = document.querySelector(CONFIG.selectors.triggerMailBtn);

    if (!triggerBtn) return;

    if (currentUserType === 'main_user') {
        triggerBtn.style.display = 'inline-block';
    } else {
        triggerBtn.style.display = 'none';
    }

    // Lock Who fields if mail was already triggered (check from global status)
    setTimeout(() => {

        // Replace Line 3499 with this:
        if (window.isMailTriggeredGlobal) {
            if (currentUserType !== 'main_user') {
                $('select[id^="RES"]').prop('disabled', true).trigger('change');
            } else {
                $('select[id^="RES"]').prop('disabled', false).trigger('change');
            }
        }

        // if (window.isMailTriggeredGlobal) {
        //     $('select[id^="RES"]').prop('disabled', false).trigger('change');
        // }
    }, 500);
}

function showAssignedUserTasksPopup(assignedRows) {
    let popupContent = `
        <div style="max-height: 500px; overflow-y: auto;">
            <h4 style="color: #5bc0de; margin-bottom: 15px;">
                <i class="glyphicon glyphicon-tasks"></i> 
                Your Assigned Tasks
            </h4>
            <p style="margin-bottom: 15px;">
                Please complete the remarks for the following fields assigned to you:
            </p>
            <table class="table table-bordered table-striped" style="font-size: 13px;">
                <thead>
                    <tr style="background-color: #f5f5f5;">
                        <th>Sr.No.</th>
                        <th>What</th>
                        <th>Action</th>
                        <th>When</th>
                        <th>Remarks Status</th>
                    </tr>
                </thead>
                <tbody>
    `;

    assignedRows.forEach(row => {
        const remarksStatus = row.remarks && row.remarks !== ''
            ? '<span style="color: green;">? Completed</span>'
            : '<span style="color: red;">? Pending</span>';

        popupContent += `
            <tr>
                <td>${row.srNo}</td>
                <td>${row.what}</td>
                <td>${row.action}</td>
                <td>${row.when || 'Not set'}</td>
                <td>${remarksStatus}</td>
            </tr>
        `;
    });

    popupContent += `
                </tbody>
            </table>
            <p style="color: #d9534f; font-weight: bold; margin-top: 15px;">
                Note: You can only trigger mail after completing all assigned remarks.
            </p>
        </div>
    `;

    showModal('Your Assigned Tasks', popupContent);
}

/**
 * Show popup for main user with incomplete remarks by user
 */
function showIncompleteRemarksPopup(incompleteByUser) {
    let popupContent = `
        <div style="max-height: 500px; overflow-y: auto;">
            <h4 style="color: #f0ad4e; margin-bottom: 15px;">
                <i class="glyphicon glyphicon-warning-sign"></i> 
                Incomplete Remarks Found
            </h4>
            <p style="margin-bottom: 15px;">
                The following assigned users have pending remarks:
            </p>
    `;

    for (const [user, rows] of Object.entries(incompleteByUser)) {
        popupContent += `
            <div style="margin-bottom: 25px; border: 1px solid #ddd; padding: 15px; border-radius: 5px;">
                <h5 style="color: #337ab7; margin-top: 0;">
                    <i class="glyphicon glyphicon-user"></i> ${user}
                    <span style="float: right; font-size: 12px; color: #d9534f;">
                        ${rows.length} pending item(s)
                    </span>
                </h5>
                <table class="table table-bordered table-sm" style="font-size: 12px; margin-bottom: 0;">
                    <thead>
                        <tr style="background-color: #f9f9f9;">
                            <th>Sr.No.</th>
                            <th>What</th>
                            <th>When</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        rows.forEach(row => {
            popupContent += `
                <tr>
                    <td>${row.srNo}</td>
                    <td>${row.what}</td>
                    <td>${row.when || 'Not set'}</td>
                </tr>
            `;
        });

        popupContent += `
                    </tbody>
                </table>
            </div>
        `;
    }

    popupContent += `
            <div style="margin-top: 20px; padding: 15px; background-color: #fcf8e3; border-radius: 5px;">
                <p style="margin: 0; font-weight: bold; color: #8a6d3b;">
                    <i class="glyphicon glyphicon-envelope"></i> 
                    Do you want to send a reminder email to these users?
                </p>
            </div>
        </div>
    `;

    // showModal('Incomplete Remarks Report', popupContent, function () {
    // Callback for sending reminder mail
    if (confirm('Send reminder email to all users with pending remarks?')) {
        // sendReminderMail(incompleteByUser);
        sendCorrectionRequest(incompleteByUser);
    }
    // });
}

/**
 * Generic modal function with callback
 */
// function showModal(title, content, callback) {
//     const modalHTML = `
//         <div class="modal fade" id="remarksModal" tabindex="-1" role="dialog">
//             <div class="modal-dialog modal-lg" role="document">
//                 <div class="modal-content">
//                     <div class="modal-header">
//                         <button type="button" class="close" data-dismiss="modal">&times;</button>
//                         <h4 class="modal-title">${title}</h4>
//                     </div>
//                     <div class="modal-body">
//                         ${content}
//                     </div>
//                     <div class="modal-footer">
//                         ${callback ? '<button type="button" class="btn btn-warning" id="modal-action-btn">Send Reminder</button>' : ''}
//                         <button type="button" class="btn btn-primary" data-dismiss="modal">Close</button>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     `;

//     // Remove existing modal
//     $('#remarksModal').remove();

//     // Add and show modal
//     $('body').append(modalHTML);
//     $('#remarksModal').modal('show');

//     // Attach callback to action button
//     if (callback) {
//         $('#modal-action-btn').on('click', function () {
//             $('#remarksModal').modal('hide');
//             callback();
//         });
//     }
// }

/**
 * Resend mail to assigned users with incomplete remarks
 */
// function resendMailToAssignedUsers() {
//     const incompleteByUser = checkAllAssignedUsersRemarksStatus();

//     if (Object.keys(incompleteByUser).length === 0) {
//         showModal('No Pending Remarks', `
//             <div style="text-align: center; padding: 20px;">
//                 <i class="glyphicon glyphicon-ok-circle" style="font-size: 48px; color: #5cb85c;"></i>
//                 <h4 style="color: #5cb85c; margin-top: 15px;">All remarks are completed!</h4>
//                 <p>There are no pending remarks from assigned users.</p>
//             </div>
//         `);
//         return;
//     }

//     showIncompleteRemarksPopup(incompleteByUser);
// }

/**
 * Send reminder mail via AJAX
 */
// function sendReminderMail(incompleteByUser) {
//     const mailData = {
//         type: 'reminder',
//         incomplete_remarks: incompleteByUser,
//         sent_by: currentUserName,
//         timestamp: new Date().toISOString()
//     };

//     // Show loading indicator
//     showLoadingIndicator('Sending reminder emails...');

//     $.ajax({
//         url: 'send_reminder_mail.php', // Replace with your endpoint
//         type: 'POST',
//         data: JSON.stringify(mailData),
//         contentType: 'application/json',
//         success: function (response) {
//             hideLoadingIndicator();

//             if (response.success) {
//                 showModal('Success', `
//                     <div style="text-align: center; padding: 20px;">
//                         <i class="glyphicon glyphicon-ok-circle" style="font-size: 48px; color: #5cb85c;"></i>
//                         <h4 style="color: #5cb85c; margin-top: 15px;">Reminder emails sent successfully!</h4>
//                         <p>Notifications have been sent to all users with pending remarks.</p>
//                     </div>
//                 `);
//             } else {
//                 showModal('Error', `
//                     <div style="text-align: center; padding: 20px;">
//                         <i class="glyphicon glyphicon-remove-circle" style="font-size: 48px; color: #d9534f;"></i>
//                         <h4 style="color: #d9534f; margin-top: 15px;">Failed to send emails</h4>
//                         <p>${response.message || 'An error occurred while sending reminder emails.'}</p>
//                     </div>
//                 `);
//             }
//         },
//         error: function (xhr, status, error) {
//             hideLoadingIndicator();
//             showModal('Error', `
//                 <div style="text-align: center; padding: 20px;">
//                     <i class="glyphicon glyphicon-remove-circle" style="font-size: 48px; color: #d9534f;"></i>
//                     <h4 style="color: #d9534f; margin-top: 15px;">Connection Error</h4>
//                     <p>Failed to send reminder emails: ${error}</p>
//                 </div>
//             `);
//         }
//     });
// }

/**
 * Loading indicator functions
 */
// function showLoadingIndicator(message) {
//     const loadingHTML = `
//         <div id="loading-overlay" style="
//             position: fixed;
//             top: 0;
//             left: 0;
//             width: 100%;
//             height: 100%;
//             background: rgba(0,0,0,0.5);
//             z-index: 9999;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//         ">
//             <div style="
//                 background: white;
//                 padding: 30px;
//                 border-radius: 10px;
//                 text-align: center;
//             ">
//                 <i class="glyphicon glyphicon-refresh glyphicon-spin" style="font-size: 36px; color: #5bc0de;"></i>
//                 <p style="margin-top: 15px; font-size: 16px;">${message}</p>
//             </div>
//         </div>
//     `;

//     $('body').append(loadingHTML);
// }

// function hideLoadingIndicator() {
//     $('#loading-overlay').remove();
// }

/**
 * Validate before triggering mail - for assigned user
 */
function validateBeforeTriggerMail() {

    if (currentUserType === currentUserName) {
        const remarksStatus = checkAssignedUserRemarksStatus();

        // if (!remarksStatus.hasAssignedRows) {
        //     // showModal('No Assigned Tasks', `
        //         <div style="text-align: center; padding: 20px;">
        //             <i class="glyphicon glyphicon-info-sign" style="font-size: 48px; color: #5bc0de;"></i>
        //             <h4 style="color: #5bc0de; margin-top: 15px;">No tasks assigned to you</h4>
        //             <p>You don't have any tasks assigned in this report.</p>
        //         </div>
        //     // `);
        //     return false;
        // }

        if (!remarksStatus.allFilled) {
            showAssignedUserTasksPopup(remarksStatus.assignedRows);
            return false;
        }
    }

    return true;
}

// function addResendMailButton() {
//     const triggerBtn = document.querySelector(CONFIG.selectors.triggerMailBtn);

//     if (!triggerBtn) return;

//     // Check if button already exists
//     if (document.getElementById('resend_mail_btn')) return;

//     const resendBtn = document.createElement('button');
//     resendBtn.id = 'resend_mail_btn';
//     resendBtn.type = 'button';
//     resendBtn.className = 'btn btn-warning';
//     resendBtn.innerHTML = '<i class="glyphicon glyphicon-envelope"></i> Resend Reminder';
//     resendBtn.style.marginLeft = '10px';
//     // resendBtn.onclick = resendMailToAssignedUsers;

//     triggerBtn.parentNode.insertBefore(resendBtn, triggerBtn.nextSibling);
// }

function addActionChangeListeners() {
    const actionSelects = document.querySelectorAll(CONFIG.selectors.actionSelect);

    actionSelects.forEach(select => {
        select.addEventListener('change', function () {
            manageRemarksFields();
            updateTriggerMailButton();
        });
    });
}


function addRemarksChangeListeners() {
    const remarksTextareas = document.querySelectorAll(CONFIG.selectors.remarksTextarea);

    remarksTextareas.forEach(textarea => {
        textarea.addEventListener('input', function () {
            updateTriggerMailButton();
        });
    });
}


function addWhoChangeListeners() {
    const whoInputs = document.querySelectorAll(CONFIG.selectors.whoInput);

    whoInputs.forEach(input => {
        input.addEventListener('change', function () {
            manageRemarksFields();
            updateTriggerMailButton();
        });
    });
}

function initializeRemarksValidation(mainUser, loggedInUser) {
    const mainUserName = mainUser || $('#MainUser').val();        // User who created form (from #MainUser)
    currentUserName = loggedInUser;       // Current logged-in user (from localStorage)
    //  
    // Determine user type by comparing
    if (loggedInUser === mainUserName) {
        currentUserType = 'main_user';
    } else {
        currentUserType = 'assigned_user';
    }

    console.log('Main User:', mainUserName, 'Logged In:', currentUserName, 'Type:', currentUserType);

    manageRemarksFields();
    updateTriggerMailButton();
    addActionChangeListeners();
    addRemarksChangeListeners();
    addWhoChangeListeners();

    if (currentUserType === 'main_user') {
        // addResendMailButton();
        //addCorrectionButtonsForMainUser();
    } else {
        disableAllFieldsExceptRemarksAndButton(mainUser, loggedInUser);
    }

    attachTriggerMailValidation();
    checkAddUserFormVisibility();
}

function isRowAssignedToCurrentUser(row) {
    if (currentUserType !== 'assigned_user') return false;

    const { cells } = row;
    const whoSelect = cells[CONFIG.columns.who].querySelector('select');
    const assignedTo = whoSelect ? whoSelect.value.trim() : '';

    // return assignedTo.toLowerCase() === currentUserName.toLowerCase();
    return (
        currentUserName !== null &&
        currentUserName !== undefined &&
        currentUserName !== '' &&
        assignedTo !== null &&
        assignedTo !== undefined &&
        assignedTo !== '' &&
        assignedTo?.toLowerCase() === currentUserName.toLowerCase()
    );

}
function disableAllFieldsExceptRemarksAndButton(mainUser, loggedInUser) {

    const loginUser = loggedInUser.trim().toLowerCase();
    const rows = getAllTableRows();

    rows.forEach(rowData => {

        const { cells, row } = rowData;

        //  VERY IMPORTANT ? get from ROW (Select2 safe)
        const whoSelect = row.querySelector('select[name^="who"]');

        const remarksTextarea = cells[CONFIG.columns.remarks].querySelector('textarea');

        let assignedUser = whoSelect ? ($(whoSelect).val() || '').trim().toLowerCase() : '';

        // Disable When
        const whenInput = cells[CONFIG.columns.when].querySelector('input');
        if (whenInput) {
            whenInput.disabled = true;
            whenInput.style.backgroundColor = '#f5f5f5';
        }

        // Disable Who
        if (whoSelect) {
            whoSelect.disabled = true;
            $(whoSelect).trigger('change.select2');
        }

        // =========================
        // REMARKS RULE MATRIX
        // =========================
        // Assigned + YES  ? Enable
        // Assigned + NO   ? Disable
        // Not Assigned    ? Disable

        if (remarksTextarea) {

            if (assignedUser === loginUser) {
                remarksTextarea.disabled = false;
                remarksTextarea.style.backgroundColor = '#ffffcc';
            } else {
                remarksTextarea.disabled = true;
                remarksTextarea.value = '';
                remarksTextarea.style.backgroundColor = '#f5f5f5';
            }
        }

        // + Button
        const addButton = cells[CONFIG.columns.add].querySelector('button');

        if (addButton) {

            if (assignedUser === loginUser) {
                addButton.disabled = false;
                addButton.style.opacity = '1';
                addButton.style.pointerEvents = 'auto';
            } else {
                addButton.disabled = true;
                addButton.style.opacity = '0.5';
                addButton.style.pointerEvents = 'none';
            }
        }

        // Correction Remarks
        const correctionField = cells[CONFIG.columns.remarks]
            .querySelector('.correction-remarks');

        if (correctionField) {

            if (assignedUser === loginUser) {
                correctionField.disabled = false;
                correctionField.style.backgroundColor = '#ffffcc';
            } else {
                correctionField.disabled = true;
                correctionField.style.backgroundColor = '#f5f5f5';
            }
        }

    });
}

// function disableAllFieldsExceptRemarksAndButton(mainUser, loggedInUser) {
//     const rows = getAllTableRows();

//     rows.forEach(rowData => {
//         const { cells } = rowData;
//         const isAssigned = isRowAssignedToCurrentUser(rowData);

//         // Disable Action dropdown
//         // const actionSelect = cells[CONFIG.columns.action].querySelector('select');
//         const actionSelect = cells[CONFIG.columns.action]
//                     .querySelector('select[name^="name"]');
// row.querySelector('select[name^="name"]')
// → works ✔


//         let actionValue = actionSelect ? actionSelect.value.trim() : '';
//         if (actionSelect) {
//             actionSelect.disabled = true;
//             actionSelect.style.backgroundColor = '#f5f5f5';
//         }

//         // Disable When date input
//         const whenInput = cells[CONFIG.columns.when].querySelector('input');
//         if (whenInput) {
//             whenInput.disabled = true;
//             whenInput.style.backgroundColor = '#f5f5f5';
//         }

//         const whoSelect = cells[CONFIG.columns.who].querySelector('select');
//         if (whoSelect) {
//             whoSelect.disabled = true;
//             $(whoSelect).trigger('change.select2');
//         }

// const remarksTextarea = cells[CONFIG.columns.remarks].querySelector('textarea');

//  
// if (remarksTextarea && actionSelect && whoSelect) {
//      

//     const actionValue   = actionSelect.value.trim();
//     const assignedUser  = loggedInUser.trim().toLowerCase();
//     const loginUser     = loggedInUser.toLowerCase();   // your top logged user
//     // RULE MATRIX
//     // ------------------------------------
//     // Assigned + YES  → Enable
//     // Assigned + NO   → Disable
//     // Not Assigned    → Disable

//     if (assignedUser === loginUser && actionValue === "Yes") {
//         remarksTextarea.disabled = false;
//         remarksTextarea.style.backgroundColor = '#ffffcc';
//     } else {
//         remarksTextarea.disabled = true;
//         remarksTextarea.value = '';
//         remarksTextarea.style.backgroundColor = '#f5f5f5';
//     }
// }


//         // Remarks: Enable only for assigned rows
//         // const remarksTextarea = cells[CONFIG.columns.remarks].querySelector('textarea');
//         // if (remarksTextarea) {
//         //     if (isAssigned) {
//         //         remarksTextarea.disabled = false;
//         //         remarksTextarea.style.backgroundColor = '#ffffcc';
//         //     } else {
//         //         remarksTextarea.disabled = true;
//         //         remarksTextarea.style.backgroundColor = '#f5f5f5';
//         //     }
//         // }

//         // + Button: Enable only for assigned rows
//         const addButton = cells[CONFIG.columns.add].querySelector('button');
//         if (addButton) {
//             if (isAssigned) {
//                 addButton.disabled = false;
//                 addButton.style.opacity = '1';
//             } else {
//                 addButton.disabled = true;
//                 addButton.style.opacity = '0.5';
//             }
//         }
//         const correctionField = cells[CONFIG.columns.remarks]
//             .querySelector('.correction-remarks');

//         if (correctionField) {

//             if (isAssigned && actionValue === 'Yes') {
//                 correctionField.disabled = false;
//                 correctionField.style.backgroundColor = '#ffffcc';
//             } else {
//                 correctionField.disabled = true;
//                 correctionField.style.backgroundColor = '#f5f5f5';
//             }

//         }

//     });

//     // const correctionField = cells[CONFIG.columns.remarks].querySelector('.correction-remarks');

//     // if (correctionField) {

//     //     if (isAssigned) {
//     //         correctionField.disabled = false;
//     //     } else {
//     //         correctionField.disabled = true;
//     //     }
//     // }


// }

function attachTriggerMailValidation() {
    const triggerBtn = document.querySelector(CONFIG.selectors.triggerMailBtn);

    if (triggerBtn) {

        triggerBtn.onclick = function (e) {

            if (currentUserType !== 'main_user') return false;

            triggerMailToAssignedUsers();
        };

    }
}

// function getCookie(name) {
//     const value = `; ${document.cookie}`;
//     const parts = value.split(`; ${name}=`);
//     if (parts.length === 2) return parts.pop().split(';').shift();
//     return '';
// }

window.RemarksValidation = {
    initialize: initializeRemarksValidation,
    manageFields: manageRemarksFields,
    checkStatus: checkAssignedUserRemarksStatus,
    resendMail: sendCorrectionRequest,
    validate: validateBeforeTriggerMail
};
// function selct_d3(selectId) {

//     const selectElement = document.getElementById(selectId);
//     if (!selectElement) return;

//     const row = selectElement.closest('tr');
//     const remarks = row.querySelector('textarea');

//     if (!remarks) return;

//     if (selectElement.value === "Yes") {
//         remarks.disabled = false;
//     } else {
//         remarks.disabled = true;
//         remarks.value = '';
//     }
// }
function selct_d3(selectId) {
    // This function is now deprecated as the Action column was removed.
}


function applyD3RemarksRule() {

    $('#containment-body tr').each(function () {

        const select = $(this).find('select');
        const remarks = $(this).find('textarea');

        if (select.length && remarks.length) {

            if (select.val() === "Yes") {
                remarks.prop('disabled', false);
            } else {
                remarks.prop('disabled', true);
                remarks.val('');
            }

        }

    });

}
if ($('#tab3').hasClass('active')) {
    applyD3RemarksRule();
}

function validateAllD3Fields() {

    let isValid = true;

    $('#containment-body tr').each(function () {
        const when = $(this).find('input[type="date"]');
        const who = $(this).find('select.searchInput');

        if (when.length && who.length) {
            if (when.val().trim() === "" || who.val().trim() === "") {
                isValid = false;
                return false; // break loop
            }
        }
    });

    if (!isValid) {
        alert("Please before proceed add all fields");
        return false;
    }

    return true;
}
function proceedD3() {

    if (!validateAllD3Fields()) {
        return false;
    }

    getNotiFicationDet();
    return true;
}

function triggerMailToAssignedUsers() {

    const rows = getAllTableRows();
    let usersMap = {};
    let whoUsersOnly = [];

    rows.forEach(rowData => {

        const { cells, whatText } = rowData;

        const assignedUser = getFieldValue(
            cells[CONFIG.columns.who],
            'input'
        );

        const remarks = getFieldValue(
            cells[CONFIG.columns.remarks],
            'textarea'
        );

        if (!assignedUser) return;

        if (!usersMap[assignedUser]) {
            usersMap[assignedUser] = [];
        }

        usersMap[assignedUser].push({
            srNo: cells[CONFIG.columns.srNo].textContent.trim(),
            what: whatText,
            remarks: remarks
        });

    });

    whoUsersOnly = [...new Set(Object.keys(usersMap))];

    $.ajax({
        type: 'POST',
        url: '/qlPro/sendAssignedMail',
        contentType: 'application/json',
        data: JSON.stringify({
            assignedUsers: whoUsersOnly,
            assigned_users: whoUsersOnly,
            sentBy: currentUserName,
            sts: window.location.href.split('=')[1].split('&')[0],
            tab: '3', // Landing tab for D3
            prod_name: $('#s_compl_on_mat_desc').text(),
            comp_desc: $('#complt_descri').text(),
            cust_nm: $('#s_cust_name').text(),
            ncp: $('#Ncp_ref').text()
        }),
        success: function () {
            alert('Mail Sent Successfully');
            window.isMailTriggeredGlobal = true;
            // Disable all Who fields in D3 table
            $('select[id^="RES"]').prop('disabled', false).trigger('change');
            if (typeof autoSave8DJSON === "function") {
                autoSave8DJSON();
            }
            // addCorrectionButtonsForMainUser();

        }
    });
}

// function addCorrectionField(rowData) {

//     const { cells } = rowData;

//     // Detect table type based on cell count
//     let remarksIndex = CONFIG.columns.remarks;
//     if (cells.length === 5) {
//         remarksIndex = 3; // Modern module
//     }

//     const remarksCell = cells[remarksIndex];
//     if (!remarksCell) return;

//     if (remarksCell.querySelector('.correction-box')) return;

//     const correctionHTML = `
//         <div class="correction-box" style="margin-top:8px;">
//             <textarea class="form-control correction-remarks"
//                 placeholder="Main User Correction Request"
//                 style="background:#ffe6e6;"></textarea>
//             <button class="btn btn-danger btn-sm correction-btn" style="margin-top:5px;">
//                 Request Correction
//             </button>
//         </div>
//     `;

//     remarksCell.insertAdjacentHTML('beforeend', correctionHTML);

//     const btn = remarksCell.querySelector('.correction-btn');

//     btn.onclick = function () {

//         const text = remarksCell.querySelector('.correction-remarks').value;

//         sendCorrectionRequest(rowData, text);
//     };
// }

function sendCorrectionRequest(rowData, correctionText) {
    // showIncompleteRemarksPopup(incompleteByUser);
    const { cells, whatText } = rowData;

    const assignedUser = getFieldValue(cells[CONFIG.columns.who], 'input');


    $.ajax({
        type: 'POST',
        url: '/qlPro/sendAssignedMail',
        contentType: 'application/json',
        data: JSON.stringify({
            assignedUsers: assignedUser,
            sentBy: currentUserName,
            sts: window.location.href.split('=')[1].split('&')[0],
            tab: '3', // Landing tab for D3
            prod_name: $('#s_compl_on_mat_desc').text(),
            comp_desc: $('#complt_descri').text(),
            cust_nm: $('#s_cust_name').text(),
            rmrk_crtn: 'remarks_correction',
            ncp: $('#Ncp_ref').text()
        }),
        success: function () {
            alert('Remarks Correction Request Sent');
        }
    });
}

// function addCorrectionButtonsForMainUser() {

//     if (currentUserType !== 'main_user') return;

//     const rows = getAllTableRows();

//     rows.forEach(row => {
//         const { cells } = row;

//         // Detect table type based on cell count
//         let remarksIndex = CONFIG.columns.remarks;
//         if (cells.length === 5) {
//             // Modern table: indices are [What, Who, When, Remarks, Buttons]
//             remarksIndex = 3;
//         } else if (cells.length < 6) {
//             return; // Skip rows that don't fit expected structures
//         }

//         const remarksCell = cells[remarksIndex];
//         if (!remarksCell) return;

//         if (remarksCell.querySelector('.add-correction-btn')) return;

//         const btn = document.createElement('button');

//         btn.innerText = 'Request Correction';
//         btn.className = 'btn btn-warning btn-sm add-correction-btn';
//         btn.style.marginTop = '5px';

//         btn.onclick = function () {
//             addCorrectionField(row);
//         };

//         remarksCell.appendChild(btn);

//     });
// }

function validateAssignedUserRemarks() {

    const rows = getAllTableRows();
    let allValid = true;

    rows.forEach(rowData => {

        const { cells } = rowData;
        const isAssigned = isRowAssignedToCurrentUser(rowData);

        // Check only assigned rows
        // if (isAssigned) {

        const action = cells[CONFIG.columns.action]
            .querySelector('select')?.value?.trim();

        const when = cells[CONFIG.columns.when]
            .querySelector('input')?.value?.trim();

        const who = cells[CONFIG.columns.who]
            .querySelector('select')?.value?.trim();

        const remarks = cells[CONFIG.columns.remarks]
            .querySelector('textarea')?.value?.trim();

        const correctionRemarks = cells[CONFIG.columns.remarks]
            .querySelector('.correction-remarks');

        const correctionValue = correctionRemarks
            ? correctionRemarks.value.trim()
            : null;

        if (!action || !when || !who || !remarks ||
            (correctionRemarks && !correctionValue)) {

            allValid = false;
        }

        // }

    });

    if (!allValid) {
        alert("Please before proceed add all fields");
        return false;
    }

    return true;
}


if (window.location.search.includes('assigned_user')) {

    const urlParams = new URLSearchParams(window.location.search);

    const status = urlParams.get('status');
    const ncp = urlParams.get('ncp');

    console.log("Status:", status);
    console.log("NCP:", ncp);

    if (status === '2' && ncp) {

        //  Call your notification window
        // apprr_noti_window('status_n', ncp);
        // apprr_noti_window('status_n','ncpno', 'qlti');

        //  Wait for window content to render then click tab3
        setTimeout(function () {

            let targetTab = urlParams.get('tab');
            if (targetTab) {
                if (targetTab === '3') $('#tab3').click();
                else if (targetTab === '4') $('#tab5').click();
                else if (targetTab === '5') $('#tab6').click();
                else if (targetTab === '6') $('#tab7').click();
                else if (targetTab === '7A' || targetTab === '7') $('#tab8').click();
                else if (targetTab === '8') $('#tab11').click();
                else {
                    let tabBtn = $("button.tablinks[onclick*=\"'" + targetTab + "'\"]");
                    if (tabBtn.length > 0) tabBtn.click();
                    else $('#tab3').click();
                }
            } else {
                let tabBtn = document.getElementById('tab3');
                if (tabBtn) {
                    tabBtn.click();
                }
            }

        }, 800); // delay required because apprr_noti_window loads DOM dynamically
    }
}

// global cache

window.bindUserSelect2Dynamic = function (elementId, selectedValue = null) {

    let el = $('#' + elementId);

    if (!el.length) return;

    let alreadyInitialized = el.hasClass("select2-hidden-accessible");

    // Only bind options first time
    if (!alreadyInitialized) {

        el.html(window.userDropdownHtml);

        el.select2({
            placeholder: "Select a user",
            allowClear: true,
            width: '100%',
            dropdownParent: el.closest('td')
        });
    }

    // Now apply selected value if edit mode
    if (selectedValue !== null) {

        el.val(selectedValue).trigger('change.select2');

    }
};

// D5 code 

function initOccurrenceTabFeatures(mainUser, loggedUser, occurrenceId) {

    const isMainUser = mainUser === loggedUser;

    /* -------------------------------
       TRIGGER MAIL BUTTON
    -------------------------------- */
    if (isMainUser) {

        if (!$('.trigger-mail-btn').length) {

            const btnHtml = `
                <div style="text-align:right; margin-bottom:10px;">
                    <button class="btn btn-primary btn-sm trigger-mail-btn"
                        data-occurrence="${occurrenceId}">
                        Trigger Mail
                    </button>
                </div>
            `;

            $('#tab6 .table-responsive').first().prepend(btnHtml);
        }

    } else {
        $('.trigger-mail-btn').remove();
    }

    /* -------------------------------
       ADD REJECT BUTTONS
    -------------------------------- */
    if (isMainUser) {

        $('#tab6 tbody tr').each(function () {

            const remarksCell = $(this).find('td:eq(3)');
            const rowId = $(this).data('rowid');

            if (!remarksCell.find('.reject-btn').length) {

                remarksCell.append(`
                    <button class="btn btn-warning btn-sm reject-btn"
                        data-rowid="${rowId}"
                        data-occurrence="${occurrenceId}"
                        style="margin-top:5px;">
                        Reject
                    </button>
                `);
            }

        });

    } else {
        $('.reject-btn').remove();
    }
}
$(document).on('click', '.trigger-mail-btn', function () {

    const btn = $(this);
    const occurrenceId = btn.data('occurrence');

    btn.prop('disabled', true);   // Prevent rapid fire

    const users = [];

    $('tbody[id^="tbodydata_cal_occ"]').each(function () {

        $(this).find('tr').each(function () {

            const who = $(this).find('td:eq(1)').text().trim();

            if (who && !users.includes(who)) {
                users.push(who);
            }
        });

    });

    if (!users.length) {
        alert("No assigned users found.");
        btn.prop('disabled', false);
        return;
    }

    $.ajax({
        type: 'POST',
        url: '/qlPro/sendAssignedMail',
        contentType: 'application/json',
        data: JSON.stringify({
            assignedUsers: users,
            occurrenceId: occurrenceId,
            sentBy: currentUserName,
            sts: window.location.href.split('=')[1].split('&')[0],
            tab: '5', // Landing tab for D5 (Corrective Action)
            prod_name: $('#s_compl_on_mat_desc').text(),
            comp_desc: $('#complt_descri').text(),
            cust_nm: $('#s_cust_name').text(),
            ncp: $('#Ncp_ref').text(),
            type: 'Occurrence'
        }),
        success: function () {
            alert('Mail Sent Successfully');
        },
        complete: function () {
            btn.prop('disabled', false);
        }
    });
});
$(document).on('click', '.reject-btn', function () {

    const row = $(this).closest('tr');

    if (row.find('.correction-box').length) return;

    row.find('td:eq(3)').append(`
        <div class="correction-box" style="margin-top:8px;">
            <textarea class="form-control correction-text"
                placeholder="Please correct your remarks..."
                style="background:#ffe6e6;"></textarea>

         //  <!-- <button class="btn btn-danger btn-sm send-correction"
           //     style="margin-top:5px;">Request Correction </button> -->
        </div>
    `);
});
$(document).on('click', '.send-correction', function () {

    const btn = $(this);
    const row = btn.closest('tr');

    const correctionText = row.find('.correction-text').val().trim();
    const assignedUser = row.find('td:eq(1)').text().trim();
    const occurrenceId = row.find('.reject-btn').data('occurrence');
    const rowId = row.find('.reject-btn').data('rowid');

    if (!correctionText) {
        alert("Please enter correction remarks");
        return;
    }

    btn.prop('disabled', true);

    $.ajax({
        type: 'POST',
        url: '/qlPro/sendAssignedMail',
        contentType: 'application/json',
        data: JSON.stringify({
            assignedUsers: [assignedUser],   // ALWAYS ARRAY
            occurrenceId: occurrenceId,
            rowId: rowId,
            sentBy: currentUserName,
            sts: window.location.href.split('=')[1].split('&')[0],
            tab: '5', // Landing tab for D5 (Corrective Action)
            prod_name: $('#s_compl_on_mat_desc').text(),
            comp_desc: $('#complt_descri').text(),
            cust_nm: $('#s_cust_name').text(),
            ncp: $('#Ncp_ref').text(),
            correctionRemarks: correctionText,
            type: 'remarks_correction',
            rmrk_crtn: 'remarks_correction'
        }),
        success: function () {
            alert('Correction Request Sent');
        },
        complete: function () {
            btn.prop('disabled', false);
        }
    });
});
function authMiddleware(req, res, next) {

    if (!req.session || !req.session.uid) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    req.user = {
        uid: req.session.uid
    };

    next();
}

function applyCAPermissions(mainUser, loggedInUser) {

    const loginUser = loggedInUser.trim().toLowerCase();
    const primaryUser = mainUser.trim().toLowerCase();

    // Occurrence + NonDetection tables
    $('tbody[id^="tbodydata_cal"]').each(function () {

        $(this).find('tr').each(function () {

            const row = $(this);

            const whatInput = row.find('textarea[id*="what"]');
            const whoSelect = row.find('select[id*="who"]');
            const whenInput = row.find('input[type="date"]');
            const remarksArea = row.find('textarea[id*="remark"]');

            const assignedUser = (whoSelect.val() || '').trim().toLowerCase();

            // ============================================
            // MAIN USER CONTROL
            // ============================================
            if (loginUser === primaryUser) {

                whatInput.prop('disabled', false);
                whoSelect.prop('disabled', false);
                whenInput.prop('disabled', false);

                //  main user cannot edit remarks
                remarksArea.prop('disabled', false)
                    .css('background-color', '#f5f5f5');
            }

            // ============================================
            // ASSIGNED USER CONTROL
            // ============================================
            else if (loginUser === assignedUser) {

                whatInput.prop('disabled', true);
                whoSelect.prop('disabled', true);
                whenInput.prop('disabled', true);

                //  only assigned user can edit remarks
                remarksArea.prop('disabled', false)
                    .css('background-color', '#ffffcc');
            }

            // ============================================
            // OTHER USERS
            // ============================================
            else {

                whatInput.prop('disabled', true);
                whoSelect.prop('disabled', true);
                whenInput.prop('disabled', true);
                remarksArea.prop('disabled', true)
                    .css('background-color', '#f5f5f5');
            }

        });

    });
}

$(document).on('click', '.addBtn', function () {

    const table = $(this).closest('table');
    const actionTyp = table.data('actiontype');

    const row = $(this).closest('tr');
    const cells = row.find('td');

    const what = cells.eq(CONFIG.columns.what).find('textarea').val();
    const who = cells.eq(CONFIG.columns.who).find('select').val();
    const when = cells.eq(CONFIG.columns.when).find('input').val();
    const remarks = cells.eq(CONFIG.columns.remarks).find('textarea').val();

    const payload = {
        what: what || '',
        who: who || '',
        when: when || null,
        remarks: remarks || '',
        action_type: actionTyp
    };

    insertOccurrence(payload);
});




// app.post('/qlPro/sendAssignedMail', authMiddleware, async (req, res) => {

//     try {

//         const {
//             assignedUsers,
//             occurrenceId,
//             rowId,
//             correctionRemarks,
//             type
//         } = req.body;

//         if (!Array.isArray(assignedUsers)) {
//             return res.status(400).json({
//                 message: 'assignedUsers must be an array'
//             });
//         }

//         // GET MAIN USER FROM DB
//         const [occ] = await con.promise().query(
//             `SELECT main_user_id FROM occurrence WHERE id = ?`,
//             [occurrenceId]
//         );

//         if (!occ.length) {
//             return res.status(404).json({ message: 'Occurrence Not Found' });
//         }

//         const mainUserId = occ[0].main_user_id;

//         // SERVER SIDE ROLE VALIDATION
//         if (req.user.uid !== mainUserId) {
//             return res.status(403).json({
//                 message: 'Unauthorized Mail Trigger Attempt'
//             });
//         }

//         // IDEMPOTENCY CHECK
//         const [log] = await con.promise().query(
//             `SELECT id FROM mail_audit
//              WHERE occurrence_id = ?
//              AND type = ?
//              AND created_by = ?
//              AND created_at >= NOW() - INTERVAL 20 SECOND`,
//             [occurrenceId, type, req.user.uid]
//         );

//         if (log.length) {
//             return res.json({ message: 'Duplicate mail prevented' });
//         }

//         // 🔥 SEND MAIL SERVICE
//         await mailService.sendMail({
//             assignedUsers,
//             occurrenceId,
//             rowId,
//             correctionRemarks,
//             type,
//             sentBy: req.user.uid
//         });

//         // AUDIT LOG
//         await con.promise().query(
//             `INSERT INTO mail_audit
//              (occurrence_id, type, created_by)
//              VALUES (?, ?, ?)`,
//             [occurrenceId, type, req.user.uid]
//         );

//         res.json({ message: 'Mail Sent' });

//     } catch (err) {

//         console.error(err);
//         res.status(500).json({ message: 'Internal Server Error' });
//     }
// });

// TEAMmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm
//             window.applyD5EditPermissions = function () {
//                 try {
//                     var currentUser = localStorage.getItem("uid");
//                     console.log("Applying D5 edit permissions. Current user:", currentUser);

//                     if (!currentUser) {
//                         console.log("No current user found, cannot apply permissions");
//                         return;
//                     }

//                     var reportCreator = window.reportCreatedBy || '';
//                     console.log("Report creator:", reportCreator);

//                     setTimeout(function () {
//                         $("#tabsAction").find("table").each(function (tableIndex) {
//                             var $table = $(this);
//                             var tableHeader = $table.find("thead tr:first-child td:first-child").text() || '';

//                             console.log(`Processing D5 table ${tableIndex}: ${tableHeader.substring(0, 50)}`);

//                             $table.find("tbody tr").each(function (rowIndex) {
//                                 var $row = $(this);

//                                 if ($row.find("input[type='text'], textarea").length > 0) {
//                                     return;
//                                 }

//                                 var $whoCell = $row.find("td:eq(1)");
//                                 var assignedUser = $whoCell.text().trim();

//                                 console.log(`  Existing Row ${rowIndex}: Assigned user = "${assignedUser}"`);

//                                 var $remarksCell = $row.find("td:eq(2)");
//                                 var $remarksTextarea = $remarksCell.find("textarea");

//                                 var $actionCell = $row.find("td:eq(3)");
//                                 var $correctionBtn = $actionCell.find("button[onclick*='requestCorrection']");
//                                 var $editBtn = $actionCell.find("button[onclick*='EditRow']");
//                                 var $deleteBtn = $actionCell.find("button[onclick*='DeleteRow']");

//                                 var canEdit = (assignedUser === currentUser || reportCreator === currentUser);

//                                 if (canEdit) {
//                                     console.log(`    ✓ Existing row enabled for user ${currentUser}`);

//                                     if ($remarksTextarea.length) {
//                                         $remarksTextarea.prop("disabled", false)
//                                             .prop("readonly", false)
//                                             .css("background-color", "#fff")
//                                             .css("cursor", "text");
//                                     }

//                                     if ($correctionBtn.length) {
//                                         $correctionBtn.prop("disabled", false)
//                                             .css("opacity", "1")
//                                             .css("cursor", "pointer");
//                                     }

//                                     if ($editBtn.length) {
//                                         $editBtn.prop("disabled", false)
//                                             .css("opacity", "1")
//                                             .css("cursor", "pointer");
//                                     }

//                                     if ($deleteBtn.length) {
//                                         $deleteBtn.prop("disabled", false)
//                                             .css("opacity", "1")
//                                             .css("cursor", "pointer");
//                                     }
//                                 } else {
//                                     console.log(`    ✗ Existing row disabled for user ${currentUser}`);

//                                     if ($remarksTextarea.length) {
//                                         $remarksTextarea.prop("disabled", true)
//                                             .prop("readonly", true)
//                                             .css("background-color", "#f5f5f5")
//                                             .css("cursor", "not-allowed");
//                                     }

//                                     if ($correctionBtn.length) {
//                                         $correctionBtn.prop("disabled", true)
//                                             .css("opacity", "0.5")
//                                             .css("cursor", "not-allowed");
//                                     }

//                                     if ($editBtn.length) {
//                                         $editBtn.prop("disabled", true)
//                                             .css("opacity", "0.5")
//                                             .css("cursor", "not-allowed");
//                                     }

//                                     if ($deleteBtn.length) {
//                                         $deleteBtn.prop("disabled", true)
//                                             .css("opacity", "0.5")
//                                             .css("cursor", "not-allowed");
//                                     }
//                                 }
//                             });

//                             $table.find("thead tr, tbody tr").each(function () {
//                                 var $row = $(this);

//                                 var $whatInput = $row.find("textarea[id^='cal_1'], textarea[id^='cal_o_1']");
//                                 var $whoInput = $row.find("input[id^='cal_4'], input[id^='cal_o_4']");
//                                 var $whenInput = $row.find("input[id^='cal_5'], input[id^='cal_o_5']");
//                                 var $remarksInput = $row.find("textarea[id^='cal_2'], textarea[id^='cal_o_2']");
//                                 var $addButton = $row.find("button[onclick*='AddCAAction_typeSeq']");

//                                 if ($whoInput.length > 0) {
//                                     console.log(`  Input row - configuring for new entry`);

//                                     if ($whatInput.length) {
//                                         $whatInput.prop("disabled", false)
//                                             .css("background-color", "#fff");
//                                     }

//                                     if ($whoInput.length) {
//                                         $whoInput.prop("disabled", false)
//                                             .css("background-color", "#fff");
//                                     }

//                                     if ($whenInput.length) {
//                                         $whenInput.prop("disabled", false)
//                                             .css("background-color", "#fff");
//                                     }

//                                     if ($remarksInput.length) { // Remarks here
//                                         $remarksInput.prop("disabled", true)
//                                             .prop("readonly", true)
//                                             .css("background-color", "#f5f5f5")
//                                             .css("cursor", "not-allowed");
//                                     }

//                                     if ($addButton.length) {
//                                         $addButton.prop("disabled", true).css("opacity", "0.5");

//                                         function checkAddButtonState() {
//                                             var whatVal = $whatInput.val().trim();
//                                             var whoVal = $whoInput.val().trim();
//                                             var whenVal = $whenInput.val().trim();

//                                             if (whatVal && whoVal && whenVal) {
//                                                 $addButton.prop("disabled", false).css("opacity", "1");
//                                             } else {
//                                                 $addButton.prop("disabled", true).css("opacity", "0.5");
//                                             }
//                                         }

//                                         $whatInput.on('input', checkAddButtonState);
//                                         $whoInput.on('input', checkAddButtonState);
//                                         $whenInput.on('input', checkAddButtonState);

//                                         checkAddButtonState();
//                                     }

//                                     $whoInput.off('change keyup').on('change keyup', function () {
//                                         var assignedUser = $(this).val().trim();
//                                         if (assignedUser) {
//                                             console.log(`This record will be assigned to: ${assignedUser}`);

//                                             if ($remarksInput.length) {
//                                                 $remarksInput.attr("placeholder", 
//                                                     `Remarks can only be added by ${assignedUser} after saving`);
//                                             }
//                                         }
//                                     });
//                                 }
//                             });
//                         });

//                         console.log("D5 edit permissions applied successfully");
//                     }, 100); 
//                 } catch (error) {
//                     console.error("Error applying D5 edit permissions:", error);
//                 }
//             };

// var originalEditRow = window.EditRow;
// window.EditRow = function(id, type, tabname) {
//     try {
//         if (type === 'CAL') {
//             var currentUser = localStorage.getItem("uid");
//             var checkData = { id: id };
//             $.ajax({
//                 type: "POST",
//                 contentType: "application/json",
//                 url: "/qlPro/getEditData",
//                 data: JSON.stringify(checkData),
//                 dataType: 'json',
//                 async: false, 
//                 success: function(results) {
//                     var datas = results[0];
//                     var assignedUser = datas.s_col_3 || ""; // Who column

//                     console.log(`Edit check: Record ${id} assigned to "${assignedUser}", current user "${currentUser}"`);

//                     if (assignedUser !== currentUser) {
//                         alert(`You cannot edit this record as it is assigned to ${assignedUser || 'another user'}.`);
//                         return;
//                     }

//                     if (originalEditRow) {
//                         originalEditRow(id, type, tabname);
//                     }
//                 },
//                 error: function(error) {
//                     console.error("Error checking edit permissions:", error);
//                     if (originalEditRow) {
//                         originalEditRow(id, type, tabname);
//                     }
//                 }
//             });
//         } else {
//             if (originalEditRow) {
//                 originalEditRow(id, type, tabname);
//             }
//         }
//     } catch (error) {
//         console.error("Error in EditRow:", error);
//         if (originalEditRow) {
//             originalEditRow(id, type, tabname);
//         }
//     }
// };

// // insertDetail_qp.js ->

// // update this
// $(document).ready(function() {
//     var originalGetDetailTable = window.getDetailTable;
//     window.getDetailTable = function(id) {
//         if (originalGetDetailTable) {
//             originalGetDetailTable(id);

//             setTimeout(function() {
//                 applyD5EditPermissions();
//             }, 500);
//         }
//     };
// });


//         $(document).on('click', '#tabsAction a', function() {
//             setTimeout(function() {
//                 if (typeof window.applyD5EditPermissions === 'function') {
//                     window.applyD5EditPermissions();
//                 }
//             }, 200);
//         });

function bindTables(data) {
    debugger;
    console.log("data : ", data)
    let occ = data.filter(d =>
        d.s_action_type === 'Occurrence'
    );

    let nd = data.filter(d =>
        d.s_action_type === 'Non-Detection'
    );

    bindOccurrenceTable(occ);
    bindNonDetectionTable(nd);
}

// function loadUserDropdown() {
//     $.ajax({
//         type: 'POST',
//         crossDomain: true,
//         // data: JSON.stringify(data),
//         contentType: 'application/json',
//         dataType: 'json',
//         url: '/ComplaintRoutes/get_custcom_ReportPerson',
//         beforeSend: function () { },
//         success: function (result) {
//             //added for debug 
//             console.log("Dropdown loaded:", result.length);
//             var html = `<option value="">Select User</option>`;

//             for (let i = 0; i < result.length; i++) {
//                 html += `<option value="${result[i].S_EMAIL_ID}">
//                             ${result[i].S_EMAIL_ID}
//                          </option>`;
//             }

//             $('.searchInput').each(function () {

//                 if (!$(this).hasClass("select2-hidden-accessible")) {

//                     // $(this).html(html).select2({
//                     //     placeholder: "Select a user",
//                     //     allowClear: true,
//                     //     width: 'resolve',
//                     //     dropdownParent: $(this).parent()   
//                     // });
//                     $(this).html(html).select2({
//                         placeholder: "Select a user",
//                         allowClear: true,
//                         width: '100%',
//                         dropdownAutoWidth: true,
//                         dropdownParent: $(this).closest('td')  

//                     });
//                 }

//             });

//         },
//         error: function (err) {
//             alert("Some Error occured" + err);

//         },
//         complete: function () {

//         }
//     });
// };

function loadUserDropdown(callback) {


    if (window.dropdownLoadedOnce) {

        if (callback) callback();
        return;
    }

    $.ajax({
        type: 'POST',
        crossDomain: true,
        contentType: 'application/json',
        dataType: 'json',
        url: '/ComplaintRoutes/get_custcom_ReportPerson',

        success: function (result) {

            var html = `<option value="">Select User</option>`;

            for (let i = 0; i < result.length; i++) {
                html += `<option value="${result[i].S_EMAIL_ID}">
                            ${result[i].S_EMAIL_ID}
                         </option>`;
            }

            $('.searchInput').each(function () {

                let currentVal = $(this).val();
                $(this).html(html).select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                    dropdownAutoWidth: true,
                    dropdownParent: $(this).closest('td')
                });


                if (currentVal) {
                    $(this).val(currentVal).trigger('change');
                }

            });



            window.dropdownLoadedOnce = true;

            if (callback) callback();
        },

        error: function (err) {
            alert("Some Error occured" + err);
        }
    });
}
// function applyRowWiseRemarkPermission(mainUser, loggedInUser) {

//     $('#tabsAction tbody tr').each(function () {

//         let $row = $(this);

//         if ($row.find('th').length) return;

//         let $whoCell = $row.find('td:eq(1)');
//         let assignedUser = '';

//         if ($whoCell.find('select').length) {
//             assignedUser = $whoCell.find('select').val()?.trim();
//         } else {
//             assignedUser = $whoCell.text().trim();
//         }

//         if (!assignedUser) return;

//         let $textarea = $row.find('td:eq(3) textarea');
//         if (!$textarea.length) return;

//         if (loggedInUser.trim() === assignedUser) {

//             $textarea.prop('disabled', false);
//             attachRemarkEditEvent($textarea, assignedUser);

//         } else {

//             $textarea.prop('disabled', true);
//         }

//     });

// }
function applyRowWiseRemarkPermission(mainUser, loggedInUser) {
    $('#tabsAction tbody tr').each(function () {

        let $row = $(this);

        // Skip header rows
        if ($row.find('th').length) return;

        // ===== GET ASSIGNED USER (Who column) =====
        let $whoCell = $row.find('td:eq(1)');
        let assignedUser = '';

        if ($whoCell.find('select').length) {
            assignedUser = $whoCell.find('select').val()?.trim();
        } else {
            assignedUser = $whoCell.text().trim();
        }

        // if (!assignedUser) return;
        if (!assignedUser) {
            let isMainUser = mainUser === loggedInUser.trim();
            $row.find('td:eq(4) button, .DeleteRow').toggle(isMainUser);
            $row.find('.DeleteRow').toggle(isMainUser);  // ? hide + if not mainUser
            return;
        }

        // ===== GET FIELDS =====
        let $whatTextarea = $row.find('td:eq(0) textarea');
        let $whoSelect = $row.find('td:eq(1) select');
        let $dateInput = $row.find('td:eq(2) input[type="date"]');
        let $remarkTextarea = $row.find('td:eq(3) textarea');

        // ===== CHECK PERMISSION =====
        let isOwner = loggedInUser.trim() === assignedUser;
        let isMainUser = mainUser === loggedInUser.trim();

        // ===== IF OWNER  HIDE ALL BUTTONS AND FIELDS =====
        if (!isOwner && !isMainUser) {

            // Hide all action buttons
            $row.find('.DeleteRow, .EditRow').hide();
            $row.find('td:eq(4) button').hide();

            // Disable all fields
            $whatTextarea.prop('disabled', true);
            $whoSelect.prop('disabled', true);
            $dateInput.prop('disabled', true);
            $remarkTextarea.prop('disabled', true);

        } else {

            // ===== ENABLE / DISABLE FIELDS BASED ON ROLE =====
            $whatTextarea.prop('disabled', isOwner);
            $whoSelect.prop('disabled', isOwner);
            $dateInput.prop('disabled', isOwner);
            $remarkTextarea.prop('disabled', !isOwner);

            // Show buttons
            $row.find('.DeleteRow, .EditRow').show();
            $row.find('td:eq(4) button').show();

            // Attach remark edit event only if owner
            // if (isOwner) {
            //     attachRemarkEditEvent($remarkTextarea, assignedUser);
            //     alert('')
            // }
        }

    });
    // $('#tabsAction tbody tr').each(function () {

    //     let $row = $(this);

    //     // Skip header rows
    //     if ($row.find('th').length) return;

    //     // ===== GET ASSIGNED USER (Who column) =====
    //     let $whoCell = $row.find('td:eq(1)');
    //     let assignedUser = '';

    //     if ($whoCell.find('select').length) {
    //         // If dropdown (Select2 or normal select)
    //         assignedUser = $whoCell.find('select').val()?.trim();
    //     } else {
    //         // If plain text row
    //         assignedUser = $whoCell.text().trim();
    //     }

    //     if (!assignedUser) return;

    //     // ===== GET FIELDS =====
    //     let $whatTextarea = $row.find('td:eq(0) textarea');
    //     let $whoSelect = $row.find('td:eq(1) select');
    //     let $dateInput = $row.find('td:eq(2) input[type="date"]');
    //     let $remarkTextarea = $row.find('td:eq(3) textarea');

    //     // if (!$remarkTextarea.length) return;

    //     // ===== CHECK PERMISSION =====
    //     let isOwner = loggedInUser.trim() === assignedUser;

    //     let isMainUser = mainUser === loggedInUser.trim();

    //     // ===== ENABLE / DISABLE ALL FIELDS =====
    //     $whatTextarea.prop('disabled', isOwner);
    //     $whoSelect.prop('disabled', isOwner);
    //     $dateInput.prop('disabled', isOwner);
    //     $remarkTextarea.prop('disabled', !isOwner);

    //     let canShow = isMainUser || isOwner;

    //     $row.find('.DeleteRow, .EditRow').toggle(isOwner || isMainUser);
    //     $row.find('td:eq(4) button').toggle(isMainUser || isOwner);
    //     // ===== Attach event only if owner =====
    //     if (isOwner) {
    //         attachRemarkEditEvent($remarkTextarea, assignedUser);
    //     }

    // });

}
// function attachRemarkEditEvent($row, assignedUser) {
//     alert('atttche')
//     let $remarkField =
//         $row.find("textarea[id^='col4'], textarea[id^='cal_o_4']");

//     $remarkField.off('change.remarkEdit').on('change.remarkEdit', function () {

//         let remarkVal = $(this).val();
//         let refId = $("#Ncp_ref").text();
//         let actionType = $row.data('type'); // Occurrence / NonDetection

//         triggerMailAjax(assignedUser, remarkVal, refId, actionType);

//     });
// }


// working function: 

function applyPreTablePermission(mainUser, loggedInUser) {


    let currentUser = loggedInUser ? loggedInUser.trim().toLowerCase() : "";

    console.log("currentUser " + currentUser);
    let mainUserVal = mainUser ? mainUser.trim().toLowerCase() : "";

    console.log(mainUserVal);
    let isMainUser = currentUser === mainUserVal;

    $('tbody tr').each(function () {

        let $row = $(this);

        let $whoSelect = $row.find('td:eq(4) select');
        let $actionSelect = $row.find('td:eq(2) select');
        let $dateInput = $row.find('td:eq(3) input');
        let $remarkField = $row.find('td:eq(5) textarea');
        let $addBtn = $row.find('td:eq(6) button');


        // -- Assigned users (multi-select support) --
        let assignedUsers = [];
        if ($whoSelect.length > 0) {
            let val = $whoSelect.val();
            if (Array.isArray(val)) {
                assignedUsers = val.map(v => v.trim().toLowerCase()).filter(Boolean);
            } else if (val) {
                assignedUsers = [val.trim().toLowerCase()];
            }
        }

        let isOwner = assignedUsers.includes(currentUser);

        // -- Remark value --
        let remarkValue = "";
        if ($remarkField.length > 0) {
            remarkValue = ($remarkField.val() || "").trim();
        } else {
            remarkValue = $row.attr('data-remark') || "";
        }

        // ------------------------------------------
        // CASE 1 � Remark filled hai
        // ------------------------------------------
        if (remarkValue !== "") {

            if (isMainUser) {
                // Main user ? Action/Date/Add enabled, sirf remark locked
                $actionSelect.prop('disabled', false);
                $dateInput.prop('disabled', false);
                // $whoSelect.prop('disabled', false);
                // Who ? touch nahi karte (mail trigger se already disabled)
                $remarkField.prop('disabled', false);
                $addBtn.show();
                return;
            }

            if (isOwner) {
                // Row owner ? sirf remark editable, baaki lock
                $actionSelect.prop('disabled', false);
                $dateInput.prop('disabled ', true);
                $whoSelect.prop('disabled', false);
                $remarkField.prop('disabled', false);
                $addBtn.show();
                return;
            }

            // Koi aur ? sab lock
            $actionSelect.prop('disabled', false);
            $dateInput.prop('disabled', false);
            $whoSelect.prop('disabled', true);
            $remarkField.prop('disabled', true);
            $addBtn.show();
            return;
        }

        // ------------------------------------------
        // CASE 2 � Remark empty hai
        // ------------------------------------------
        if (isMainUser) {
            // Main user ? sab enabled, Who ko touch nahi karte
            $actionSelect.prop('disabled', false);
            $dateInput.prop('disabled', false);
            // $whoSelect.prop('disabled', false);
            $remarkField.prop('disabled', false);
            $addBtn.show();

        } else if (isOwner) {
            // Assigned user ? sirf remark
            $actionSelect.prop('disabled', true);
            $dateInput.prop('disabled', true);
            $whoSelect.prop('disabled', true);
            $remarkField.prop('disabled', false);
            $addBtn.show();

        } else {
            // Koi aur ? sab lock
            $actionSelect.prop('disabled', true);
            $dateInput.prop('disabled', true);
            $whoSelect.prop('disabled', true);
            $remarkField.prop('disabled', true);
            $addBtn.hide();
        }
    });
}

// added for testing : 
// function applyPreTablePermission(mainUser, loggedInUser) {

//     let currentUser = loggedInUser ? loggedInUser.trim().toLowerCase() : "";
//     let mainUserVal = mainUser ? mainUser.trim().toLowerCase() : "";
//     let isMainUser = currentUser === mainUserVal;

//     $('tbody tr').each(function () {

//         let $row = $(this);

//         let $whoSelect = $row.find('td:eq(4) select');
//         let $actionSelect = $row.find('td:eq(2) select');
//         let $dateInput = $row.find('td:eq(3) input');
//         let $remarkField = $row.find('td:eq(5) textarea');

//         //  ONLY CHANGE � $addBtn replaced with these 3 lines
//         let $blueBtn = $row.find('td:eq(6) button.btn-info');
//         let $greenBtn = $row.find('td:eq(6) button.btn-success');
//         let isSaved = ($row.find('td:eq(5) input[type="hidden"]').val() || "").trim() !== "";

//         // -- Assigned users (multi-select support) --
//         //  UNTOUCHED � exactly as your working code
//         let assignedUsers = [];
//         if ($whoSelect.length > 0) {
//             let val = $whoSelect.val();
//             if (Array.isArray(val)) {
//                 assignedUsers = val.map(v => v.trim().toLowerCase()).filter(Boolean);
//             } else if (val) {
//                 assignedUsers = [val.trim().toLowerCase()];
//             }
//         }

//         let isOwner = assignedUsers.includes(currentUser);

//         // -- Remark value --
//         //  UNTOUCHED
//         let remarkValue = "";
//         if ($remarkField.length > 0) {
//             remarkValue = ($remarkField.val() || "").trim();
//         } else {
//             remarkValue = $row.attr('data-remark') || "";
//         }

//         // ------------------------------------------
//         // CASE 1 � Remark filled hai
//         // ------------------------------------------
//         if (remarkValue !== "") {

//             if (isMainUser) {
//                 $actionSelect.prop('disabled', false);
//                 $dateInput.prop('disabled', false);
//                 $remarkField.prop('disabled', true);
//                 //  $addBtn.show() replaced
//                 isSaved ? ($blueBtn.hide(), $greenBtn.show()) : ($blueBtn.show(), $greenBtn.hide());
//                 return;
//             }

//             if (isOwner) {
//                 $actionSelect.prop('disabled', false);
//                 $dateInput.prop('disabled ', true);
//                 $whoSelect.prop('disabled', true);
//                 $remarkField.prop('disabled', false);
//                 //  $addBtn.show() replaced
//                 isSaved ? ($blueBtn.hide(), $greenBtn.show()) : ($blueBtn.show(), $greenBtn.hide());
//                 return;
//             }

//             // Koi aur ? sab lock
//             $actionSelect.prop('disabled', false);
//             $dateInput.prop('disabled', false);
//             $whoSelect.prop('disabled', true);
//             $remarkField.prop('disabled', true);
//             //  $addBtn.show() replaced
//             isSaved ? ($blueBtn.hide(), $greenBtn.show()) : ($blueBtn.show(), $greenBtn.hide());
//             return;
//         }

//         // ------------------------------------------
//         // CASE 2 � Remark empty hai
//         // ------------------------------------------
//         if (isMainUser) {
//             $actionSelect.prop('disabled', false);
//             $dateInput.prop('disabled', false);
//             $remarkField.prop('disabled', false);
//             // $addBtn.show() replaced
//             isSaved ? ($blueBtn.hide(), $greenBtn.show()) : ($blueBtn.show(), $greenBtn.hide());

//         } else if (isOwner) {
//             $actionSelect.prop('disabled', false);
//             $dateInput.prop('disabled', false);
//             $whoSelect.prop('disabled', false);
//             $remarkField.prop('disabled', false);
//             //  $addBtn.show() replaced
//             isSaved ? ($blueBtn.hide(), $greenBtn.show()) : ($blueBtn.show(), $greenBtn.hide());

//         } else {
//             $actionSelect.prop('disabled', false);
//             $dateInput.prop('disabled', false);
//             $whoSelect.prop('disabled', false);
//             $remarkField.prop('disabled', false);
//             //  $addBtn.hide() replaced
//             // $blueBtn.show(); $greenBtn.show();
//             isSaved ? ($blueBtn.hide(), $greenBtn.show()) : ($blueBtn.show(), $greenBtn.hide());
//         }
//     });
// }



setTimeout(() => {
    const mainUser = $('#MainUser').val();
    const loggedInUser = localStorage.getItem('uid');
    applyPreTablePermission(mainUser, loggedInUser);
}, 1500); // 1000 se 1500 � MainUser set hone ka wait

function triggerMailAjax(mainUser, loggedInUser, whoUsersOnly, tabID) {
    let finalTab = tabID;
    if (!finalTab) {
        try {
            const activeTabBtn = document.querySelector('.tablinks.active');
            if (activeTabBtn) {
                // Extracts '5', '7A', etc. from onclick="openCity(event, '5')"
                const match = activeTabBtn.getAttribute('onclick').match(/'([^']+)'/);
                if (match) finalTab = match[1];
            }
        } catch (e) {
            console.error("Auto tab detection failed", e);
        }
    }

    if (mainUser === loggedInUser.trim()) {
        $.ajax({
            type: 'POST',
            url: '/qlPro/sendAssignedMail',
            contentType: 'application/json',
            data: JSON.stringify({
                assignedUsers: whoUsersOnly,
                sentBy: mainUser,
                sts: window.location.href.split('=')[1].split('&')[0],
                tab: finalTab,
                prod_name: $('#s_compl_on_mat_desc').text(),
                comp_desc: $('#complt_descri').text(),
                cust_nm: $('#s_cust_name').text(),
                ncp: $('#Ncp_ref').text()
            }),
            success: function () {
                alert('Mail Sent Successfully');
                // addCorrectionButtonsForMainUser();
            }
        });

    } else {
        // alert('mail not')
    }
}

// ==========================================
// QUALITY HEAD APPROVAL WORKFLOW
// ==========================================

const qualityHeads = [
    { name: 'DMS Support 2', id: 'dms.support2', plant: 'Testing' },
    { name: 'Besadmin', id: 'besadmin', plant: 'Testing' },
    { name: 'Rajesh Karn', id: 'rajesh.karn', plant: 'Testing' },
    { name: 'Shruti Salve', id: 'support.pp6', plant: 'Testing' },
    { name: 'Milind Patil', id: 'milind.patil', plant: 'Vapi' },
    { name: 'Kunal Kulkarni', id: 'kunal.kulkarni', plant: 'Wada' },
    { name: 'Pranjal Kalita', id: 'pranjal.kalita', plant: 'Assam' },
    { name: 'Mandeep Chandel', id: 'mandeep.chandel', plant: 'Nalagarh' },
    { name: 'Rajesh Shetty', id: 'rajesh.shetty', plant: 'Goa' },
    { name: 'Jacob Joshwa', id: 'jacob.joshwa', plant: 'Vasind' },
    { name: 'Jasneet Singh', id: 'jasneet.singh', plant: 'Manpura' },
    { name: 'Moaz Saqar', id: 'moaz.saqar', plant: 'Egypt' },
    { name: 'Dorota Graczyk', id: 'dorota.graczyk', plant: 'Poland' },
    { name: 'Sven Albinus', id: 'sven.albinus', plant: 'Germany' },
    { name: 'Lorranny Mendes', id: 'lorranny.mendes', plant: 'Brazil' },
    { name: 'Maria Paz', id: 'maria.paz', plant: 'Colombia' },
    { name: 'Alejandro Nacianceno', id: 'alejandro.nacianceno', plant: 'Mexico' },
    { name: 'Derek Dickens', id: 'derek.dickens', plant: 'Danville' },
    { name: 'Claire Huang', id: 'claire.huang', plant: 'EPGL' },
    { name: 'Wei Liu', id: 'wei.liu', plant: 'EPSL' },
    { name: 'Ying Zhang', id: 'ying.zhang', plant: 'EPHB' },
    { name: 'Nakharin Rittikraisorn', id: 'nakharin.rittikraisorn', plant: 'EPTL' },
];

const unitHeads = [
    { name: 'DMS Support 2', id: 'dms.support2', plant: 'Testing' },
    //{ name: 'Rajesh Karn', id: 'rajesh.karn', plant: 'Testing' },
    { name: 'Besadmin', id: 'besadmin', plant: 'Testing' },
    { name: 'Shruti Salve', id: 'support.pp6', plant: 'Testing' },
    { name: 'Radhakrishna', id: 'radhakrishna', plant: 'Vapi' },
    { name: 'Manoj Mahajan', id: 'manoj.mahajan', plant: 'Wada' },
    { name: 'Buddhadeb Ghosh', id: 'buddhadeb.ghosh', plant: 'Assam' },
    { name: 'Thangaraj', id: 'thangaraj', plant: 'Nalagarh' },
    { name: 'KY Jose', id: 'ky.jose', plant: 'Goa' },
    { name: 'Muralidhar Kini', id: 'muralidhar.kini', plant: 'Vasind' },
    { name: 'Somdutt Sharma', id: 'somdutt.sharma', plant: 'Manpura' },
    { name: 'Moetaz Afify', id: 'moetaz.afify', plant: 'Egypt' },
    { name: 'Marek Reinhardt', id: 'marek.reinhardt', plant: 'Poland' },
    { name: 'Benny Stefanski', id: 'benny.stefanski', plant: 'Germany' },
    { name: 'Paulo Costa', id: 'paulo.costa', plant: 'Brazil' },
    { name: 'Jose Luis Aragon Nieto', id: 'jose.aragon', plant: 'Colombia' },
    { name: 'Hector Estrada', id: 'hector.estrada', plant: 'Mexico' },
    { name: 'Gang Song', id: 'gang.song', plant: 'EPGL' },
    { name: 'Victor li', id: 'victor.li', plant: 'EPSL' },
    { name: 'Jason Dai', id: 'jason.dai', plant: 'EPHB' },
    { name: 'George Wan', id: 'george.wan', plant: 'EPTL' },
    { name: 'Pramod Menon', id: 'pramod.menon', plant: 'Danville' }
];


$(document).ready(function () {
    loadQHUsers();
});

function loadQHUsers() {
    $.ajax({
        type: 'GET',
        url: '/qlPro/getQHUsers',
        success: function (dbUsers) {
            let qhSelect = $('#quality_head_select');
            let uhSelect = $('#unit_head_select');

            // Clear existing options except the first one
            qhSelect.find('option:not(:first)').remove();
            uhSelect.find('option:not(:first)').remove();

            // Add hardcoded ones first (as fallback/existing)
            qualityHeads.forEach(qh => {
                qhSelect.append(`<option value="${qh.id}" data-plant="${qh.plant}">${qh.name}</option>`);
            });

            unitHeads.forEach(uh => {
                uhSelect.append(`<option value="${uh.id}" data-plant="${uh.plant}">${uh.name}</option>`);
            });

            // Add DB users
            if (dbUsers && dbUsers.length > 0) {
                dbUsers.forEach(user => {
                    const optionHtml = `<option value="${user.email}" data-plant="${user.plant}" data-email="${user.email}">${user.name}</option>`;
                    if (user.role === 'QH') {
                        qhSelect.append(optionHtml);
                    } else if (user.role === 'UH') {
                        uhSelect.append(optionHtml);
                    }
                });
            }

            // Initialize Form Dropdowns
            initAddUserFormDropdowns();

            // After loading, check if we need to show the "Add User" form
            checkAddUserFormVisibility();
        },
        error: function (err) {
            console.error("Error loading QH/UH users:", err);
            // Fallback to hardcoded if DB fails
            let qhSelect = $('#quality_head_select');
            qualityHeads.forEach(qh => {
                qhSelect.append(`<option value="${qh.id}" data-plant="${qh.plant}">${qh.name}</option>`);
            });

            let uhSelect = $('#unit_head_select');
            unitHeads.forEach(uh => {
                uhSelect.append(`<option value="${uh.id}" data-plant="${uh.plant}">${uh.name}</option>`);
            });

            initAddUserFormDropdowns();
            checkAddUserFormVisibility();
        }
    });
}

function initAddUserFormDropdowns() {
    // 1. User Dropdown from window.userDropdownHtml (D3 source)
    if (window.userDropdownHtml) {
        $('#new_user_select').html('<option value="">Search & Select User</option>' + window.userDropdownHtml);

        // Initialize Select2 if not already initialized
        if (!$('#new_user_select').hasClass("select2-hidden-accessible")) {
            $('#new_user_select').select2({
                placeholder: "Search & Select User",
                allowClear: true,
                width: '100%'
            });
        } else {
            // If Select2 is already initialized, refresh it and enable it!
            $('#new_user_select').prop('disabled', false);
            $('#new_user_select').select2('enable', true);
            $('#new_user_select').trigger('change');
        }
    } else {
        // Retry if not yet loaded
        setTimeout(initAddUserFormDropdowns, 1000);
    }

    // 2. Plant Dropdown from hardcoded lists
    const plantSet = new Set();
    qualityHeads.forEach(qh => { if (qh.plant) plantSet.add(qh.plant); });
    unitHeads.forEach(uh => { if (uh.plant) plantSet.add(uh.plant); });

    let plantHtml = '<option value="">Select Plant</option>';
    Array.from(plantSet).sort().forEach(plant => {
        plantHtml += `<option value="${plant}">${plant}</option>`;
    });
    $('#new_user_plant_select').html(plantHtml);

    // Explicitly enable plant dropdown too!
    $('#new_user_plant_select').prop('disabled', false);
}

function checkAddUserFormVisibility() {
    // Visible only to:
    // 1. Report Initiator (main_user)
    // 2. The specific Quality Head assigned to THIS report (selected in #quality_head_select)

    const uid = (localStorage.getItem('uid') || $('#uid').text() || '');
    const currentSelectedQH = ($('#quality_head_select').val() || '');

    let isVisible = false;
    let isInitiator = (currentUserType === 'main_user');
    let isAssignedQH = false;

    // Check using our helper function!
    if (currentSelectedQH) {
        isAssignedQH = userIdsMatch(uid, currentSelectedQH);
    }

    isVisible = isInitiator || isAssignedQH;

    if (isVisible) {
        $('#add_qh_uh_form_container').show();

        // ------------------------------------------------------
        // STRICT Radio Button Logic:
        // - Initiator: ONLY Quality Head radio enabled & checked
        // - Assigned QH: ONLY Unit Head radio enabled & checked
        // ------------------------------------------------------
        if (isInitiator) {
            // Initiator mode
            $('#role_qh').prop('disabled', false).prop('checked', true);
            $('#role_uh').prop('disabled', true).prop('checked', false);
        } else if (isAssignedQH) {
            // Assigned QH mode
            $('#role_qh').prop('disabled', true).prop('checked', false);
            $('#role_uh').prop('disabled', false).prop('checked', true);
        }

        // ------------------------------------------------------
        // AGGRESSIVELY ENABLE FORM ELEMENTS TO OVERRIDE ANY LOCK LOGIC!
        // ------------------------------------------------------
        // Enable dropdowns first - ALWAYS set prop('disabled', false)
        $('#new_user_select').prop('disabled', false);
        $('#new_user_plant_select').prop('disabled', false);

        // ------------------------------------------------------
        // SUPER-THOROUGH SELECT2 ENABLE LOGIC!
        // ------------------------------------------------------
        // if ($('#new_user_select').hasClass('select2-hidden-accessible')) {
        //     // 1. Call Select2's official enable method
        //     $('#new_user_select').select2('enable', true);
        //     // 2. Also manually manipulate the Select2 wrapper to remove any disabled classes/attributes
        //     var $select2Container = $('#select2-new_user_select-container').closest('.select2');
        //     if ($select2Container.length) {
        //         $select2Container.removeClass('select2-container--disabled');
        //         $select2Container.find('.select2-selection').removeAttr('aria-disabled');
        //         $select2Container.find('.select2-selection__rendered').removeAttr('aria-readonly');
        //         $select2Container.find('.select2-selection').css('cursor', 'pointer');
        //     }
        //     // 3. Trigger a change event to refresh
        //     $('#new_user_select').trigger('change');
        // }

        // ? STEP 1: Pehle yeh function define karo - jo dropdown ko hamesha enable rakhe


        // ------------------------------------------------------
        // Enable radio buttons (since we might have locked them earlier)
        // ------------------------------------------------------
        $('input[name="new_user_role"]').each(function () {
            // We'll handle which ones are disabled above, but first un-disable all
            $(this).prop('disabled', false);
        });

        // Re-apply strict radio button logic after general un-disable
        if (isInitiator) {
            $('#role_uh').prop('disabled', true);
        } else if (isAssignedQH) {
            $('#role_qh').prop('disabled', true);
        }

        // Ensure form is visible (opacity/pointer events too)
        $('#add_qh_uh_form_container').css({
            'opacity': '1',
            'pointer-events': 'auto',
            'display': 'block'
        });

    } else {
        $('#add_qh_uh_form_container').hide();
    }
}

function addNewQHUser() {
    const selectedUser = $('#new_user_select').val(); // This is the email (e.g. arshan.munir@kosqu.com)
    const name = $('#new_user_select option:selected').text();
    const plant = $('#new_user_plant_select').val();
    const role = $('input[name="new_user_role"]:checked').val();

    if (!selectedUser || !plant || !role) {
        alert("Please select a User, Plant, and Role.");
        return;
    }

    const email = selectedUser.includes('@') ? selectedUser : selectedUser + "@eplglobal.com";

    $.ajax({
        type: 'POST',
        url: '/qlPro/addQHUser',
        contentType: 'application/json',
        data: JSON.stringify({
            name: name,
            email: email,
            plant: plant,
            role: role
        }),
        success: function (res) {
            alert("New " + (role === 'QH' ? 'Quality Head' : 'Unit Head') + " added successfully!");
            // Reset form
            $('#new_user_select').val('').trigger('change');
            $('#new_user_plant_select').val('');
            // Reload users
            loadQHUsers();
        },
        error: function (err) {
            alert("Error adding user: " + (err.responseText || err.statusText));
        }
    });
}

function onQualityHeadChange() {
    let selectedOption = $('#quality_head_select').find(':selected');
    let plantName = selectedOption.attr('data-plant');
    if (plantName) {
        $('#quality_head_plant').val(plantName);
    } else {
        $('#quality_head_plant').val('');
    }

    // --------------------------
    // Call visibility check when QH selection changes!
    // --------------------------
    checkAddUserFormVisibility();
}

function onUnitHeadChange() {
    let selectedOption = $('#unit_head_select').find(':selected');
    let plantName = selectedOption.attr('data-plant');
    if (plantName) {
        $('#unit_head_plant').val(plantName);
    } else {
        $('#unit_head_plant').val('');
    }
}


function getNcpRef() {
    let ncp_text = $('#Ncp_ref').text().trim();
    if (ncp_text) return ncp_text;

    let params = new URLSearchParams(window.location.search);
    if (params.has('ncp')) return params.get('ncp');
    if (params.has('id')) return params.get('id');

    return window.location.href.split('=')[1].split('&')[0];
}

function sendForQHApproval() {
    let qh_id = $('#quality_head_select').val();
    let qh_plant = $('#quality_head_plant').val();
    let ncp_ref = getNcpRef();

    if (!qh_id) {
        alert('Please select a Quality Head for approval.');
        return;
    }

    if (confirm('Are you sure you want to send this report for Quality Head Approval?')) {
        $.ajax({
            type: 'POST',
            url: '/qlPro/sendQHApproval',
            contentType: 'application/json',
            data: JSON.stringify({
                ncp_ref: ncp_ref,
                qh_id: qh_id,
                qh_plant: qh_plant,
                tab: '8', // Landing tab for Problem Closure
                sts: window.location.href.split('=').length > 1 ? window.location.href.split('=')[1].split('&')[0] : '2',
                sent_by: localStorage.getItem('uid') || $('#MainUser').val()
            }),
            success: function (res) {
                alert('Sent for Quality Head Approval successfully.');
                loadQHApprovalStatus(ncp_ref);
            },
            error: function (err) {
                alert('Error sending for approval: ' + (err.responseText || err.statusText));
            }
        });
    }
}

function sendForUHApproval() {
    let uh_id = $('#unit_head_select').val();
    let uh_plant = $('#unit_head_plant').val();
    let ncp_ref = getNcpRef();

    if (!uh_id) {
        alert('Please select a Unit Head for approval.');
        return;
    }

    if (confirm('Are you sure you want to send this report for Unit Head Approval?')) {
        $.ajax({
            type: 'POST',
            url: '/qlPro/sendUHApproval',
            contentType: 'application/json',
            data: JSON.stringify({
                ncp_ref: ncp_ref,
                uh_id: uh_id,
                uh_plant: uh_plant,
                tab: '8', // Landing tab for Problem Closure
                sts: window.location.href.split('=').length > 1 ? window.location.href.split('=')[1].split('&')[0] : '2',
                sent_by: localStorage.getItem('uid') || $('#MainUser').val()
            }),
            success: function (res) {
                alert('Sent for Unit Head Approval successfully.');
                loadUHApprovalStatus(ncp_ref);
            },
            error: function (err) {
                alert('Error sending for approval: ' + (err.responseText || err.statusText));
            }
        });
    }
}


function updateQHStatus(status) {
    let ncp_ref = getNcpRef();
    let remarks = prompt('Any remarks for ' + status + '? (Optional)');
    if (remarks === null) return; // cancelled
    let current_uid = localStorage.getItem('uid');

    $.ajax({
        type: 'POST',
        url: '/qlPro/updateQHStatus',
        contentType: 'application/json',
        data: JSON.stringify({
            ncp_ref: ncp_ref,
            status: status,
            remarks: remarks,
            qh_id: current_uid,
            current_uid: current_uid
        }),
        success: function (res) {
            alert('Report ' + status + ' successfully by Quality Head.');
            loadQHApprovalStatus(ncp_ref);
        },
        error: function (err) {
            alert('Error updating status: ' + (err.responseText || err.statusText));
        }
    });
}

function updateUHStatus(status) {
    let ncp_ref = getNcpRef();
    let remarks = prompt('Any remarks for ' + status + '? (Optional)');
    if (remarks === null) return; // cancelled
    let current_uid = localStorage.getItem('uid');
    $.ajax({
        type: 'POST',
        url: '/qlPro/updateUHStatus',
        contentType: 'application/json',
        data: JSON.stringify({
            ncp_ref: ncp_ref,
            status: status,
            remarks: remarks,
            uh_id: current_uid,
            current_uid: current_uid
        }),
        success: function (res) {
            alert('Report ' + status + ' successfully by Unit Head.');
            loadUHApprovalStatus(ncp_ref);
        },
        error: function (err) {
            alert('Error updating status: ' + (err.responseText || err.statusText));
        }
    });
}

// function loadQHApprovalStatus(ncp_ref) {
//     if (!ncp_ref) ncp_ref = getNcpRef();
//     $.ajax({
//         type: 'POST',
//         url: '/qlPro/getQHApprovalStatus',
//         contentType: 'application/json',
//         data: JSON.stringify({ ncp_ref: ncp_ref }),
//         success: function (res) {
//             if (res && res.length > 0) {
//                 let data = res[0];
//                 let current_uid = localStorage.getItem('uid');

//                 if (data.s_quality_head) {
//                     $('#quality_head_select').val(data.s_quality_head);
//                     $('#quality_head_plant').val(data.s_quality_head_plant);
//                     $('#quality_head_select').prop('disabled', true);
//                 }

//                 let statusText = 'Not Sent';
//                 if (data.n_quality_appr_status == 1) statusText = 'Pending Approval';
//                 else if (data.n_quality_appr_status == 2) statusText = 'Approved';
//                 else if (data.n_quality_appr_status == 3) statusText = 'Rejected';

//                 $('#qh_approval_status_label').text(statusText);
//                 $('#qh_rejection_reason_msg').hide().text('');

//                 if (data.n_quality_appr_status == 1) {
//                     $('#qh_approval_status_label').css('color', 'orange');
//                 } else if (data.n_quality_appr_status == 2) {
//                     $('#qh_approval_status_label').css('color', 'green');
//                 } else if (data.n_quality_appr_status == 3) {
//                     $('#qh_approval_status_label').css('color', 'red');
//                     // Requirement: If UH Rejected, show a message explaining that QH status was also reset
//                     $('#qh_rejection_reason_msg').show().html('<i class="fas fa-info-circle"></i> QH had Approved the report, but since the Unit Head (UH) has Rejected it, the Quality Head status is also reset to Rejected to allow for complete correction.');
//                 }

//                 // Logic for buttons
//                 $('#btn_send_qh_approval').hide();
//                 $('#btn_approve_qh').hide();
//                 $('#btn_reject_qh').hide();

//                 // Track approval status globally
//                 window.qhApproved = (data.n_quality_appr_status == 2);
//                 // Store QH user ID so UH section can check if current user is the QH
//                 window.qhUserId = data.s_quality_head || null;

//                 let mainUserVal = ($('#MainUser').val() || '').trim().toLowerCase();
//                 let isCreator = (current_uid && data.s_created_by && current_uid.toLowerCase() === data.s_created_by.toLowerCase()) ||
//                     (current_uid && current_uid.toLowerCase() === mainUserVal);
//                 let isQH = current_uid && data.s_quality_head && current_uid.toLowerCase() === data.s_quality_head.toLowerCase();

//                 if ((data.n_quality_appr_status == 0 || data.n_quality_appr_status == null || data.n_quality_appr_status == 3) && isCreator && !isQH) {
//                     $('#btn_send_qh_approval').show();
//                     $('#quality_head_select').prop('disabled', false);
//                 } else if (data.n_quality_appr_status == 1) {
//                     if (current_uid && data.s_quality_head && current_uid.toLowerCase() === data.s_quality_head.toLowerCase()) {
//                         $('#btn_approve_qh').show();
//                         $('#btn_reject_qh').show();
//                     }
//                 }

//                 checkAllApprovals();
//                 // Load UH status AFTER QH status is known so window.qhApproved & window.qhUserId are set
//                 loadUHApprovalStatus(ncp_ref);
//             } else {
//                 window.qhApproved = false;
//                 window.qhUserId = null;
//                 let current_uid = localStorage.getItem('uid');
//                 let mainUser = $('#MainUser').val();
//                 if (current_uid && mainUser && current_uid.toLowerCase() === mainUser.toLowerCase()) {
//                     $('#btn_send_qh_approval').show();
//                     $('#quality_head_select').prop('disabled', false);
//                 }
//                 checkAllApprovals();
//                 // No QH data yet � still load UH section to reflect locked state
//                 loadUHApprovalStatus(ncp_ref);
//             }
//         }
//     });
// }


// Helper function to compare user IDs - handles both usernames and full emails
function userIdsMatch(id1, id2) {
    if (!id1 || !id2) return false;
    let normalized1 = id1.trim().toLowerCase();
    let normalized2 = id2.trim().toLowerCase();

    // If one is an email and the other isn't, compare the username parts
    if (normalized1.includes('@')) normalized1 = normalized1.split('@')[0];
    if (normalized2.includes('@')) normalized2 = normalized2.split('@')[0];

    return normalized1 === normalized2;
}

function loadQHApprovalStatus(ncp_ref) {
    if (!ncp_ref) ncp_ref = getNcpRef();
    $.ajax({
        type: 'POST',
        url: '/qlPro/getQHApprovalStatus',
        contentType: 'application/json',
        data: JSON.stringify({ ncp_ref: ncp_ref }),
        success: function (res) {
            if (res && res.length > 0) {
                let data = res[0];
                let current_uid = localStorage.getItem('uid');

                if (data.s_quality_head) {
                    $('#quality_head_select').val(data.s_quality_head);
                    $('#quality_head_plant').val(data.s_quality_head_plant);
                    $('#quality_head_select').prop('disabled', true);
                }

                let display_qh_status = data.n_quality_appr_status;
                let isFakedApproved = false;
                if (data.n_quality_appr_status == 3 && data.n_unit_appr_status == 3) {
                    display_qh_status = 2; // Visually keep as Approved
                    isFakedApproved = true;
                }

                let statusText = 'Not Sent';
                if (display_qh_status == 1) statusText = 'Pending Approval';
                else if (display_qh_status == 2) statusText = 'Approved';
                else if (display_qh_status == 3) statusText = 'Rejected';

                $('#qh_approval_status_label').text(statusText);
                $('#qh_rejection_reason_msg').hide().text('');

                if (display_qh_status == 1) {
                    $('#qh_approval_status_label').css('color', 'orange');
                } else if (display_qh_status == 2) {
                    $('#qh_approval_status_label').css('color', 'green');
                } else if (display_qh_status == 3) {
                    $('#qh_approval_status_label').css('color', 'red');
                }

                if (data.s_qh_remarks) {
                    $('#qh_remarks_display').show().html('<strong>Remarks:</strong> ' + data.s_qh_remarks);
                } else {
                    $('#qh_remarks_display').hide();
                }

                if (isFakedApproved) {
                    $('#qh_rejection_reason_msg').show().html('<i class="fas fa-info-circle"></i> QH had Approved the report, but since the Unit Head (UH) has Rejected it, the Quality Head status is also reset to Rejected to allow for complete correction.');
                }

                // Logic for buttons
                $('#btn_send_qh_approval').hide();
                $('#btn_approve_qh').hide();
                $('#btn_reject_qh').hide();

                // Track approval status globally
                window.qhApproved = (data.n_quality_appr_status == 2);
                // Store QH user ID so UH section can check if current user is the QH
                window.qhUserId = data.s_quality_head || null;

                let mainUserVal = ($('#MainUser').val() || '').trim().toLowerCase();
                let isCreator = (current_uid && data.s_created_by && userIdsMatch(current_uid, data.s_created_by)) ||
                    (current_uid && userIdsMatch(current_uid, mainUserVal));
                let isQH = current_uid && data.s_quality_head && userIdsMatch(current_uid, data.s_quality_head);

                if ((data.n_quality_appr_status == 0 || data.n_quality_appr_status == null || data.n_quality_appr_status == 3) && isCreator && !isQH) {
                    $('#btn_send_qh_approval').show();
                    $('#quality_head_select').prop('disabled', false);
                } else if (data.n_quality_appr_status == 1) {
                    if (current_uid && data.s_quality_head && userIdsMatch(current_uid, data.s_quality_head)) {
                        $('#btn_approve_qh').show();
                        $('#btn_reject_qh').show();
                    }
                }

                checkAllApprovals();
                // Load UH status AFTER QH status is known so window.qhApproved & window.qhUserId are set
                loadUHApprovalStatus(ncp_ref);
            } else {
                window.qhApproved = false;
                window.qhUserId = null;
                let current_uid = localStorage.getItem('uid');
                let mainUser = $('#MainUser').val();
                if (current_uid && mainUser && current_uid.toLowerCase() === mainUser.toLowerCase()) {
                    $('#btn_send_qh_approval').show();
                    $('#quality_head_select').prop('disabled', false);
                }
                checkAllApprovals();
                // No QH data yet � still load UH section to reflect locked state
                loadUHApprovalStatus(ncp_ref);
            }
        }
    });
}

function loadUHApprovalStatus(ncp_ref) {
    if (!ncp_ref) ncp_ref = getNcpRef();
    $.ajax({
        type: 'POST',
        url: '/qlPro/getUHApprovalStatus',
        contentType: 'application/json',
        data: JSON.stringify({ ncp_ref: ncp_ref }),
        success: function (res) {
            if (res && res.length > 0) {
                let data = res[0];
                let current_uid = localStorage.getItem('uid');

                if (data.s_unit_head) {
                    $('#unit_head_select').val(data.s_unit_head);
                    $('#unit_head_plant').val(data.s_unit_head_plant);
                    $('#unit_head_select').prop('disabled', true);
                }

                let statusText = 'Not Sent';
                if (data.n_unit_appr_status == 1) statusText = 'Pending Approval';
                else if (data.n_unit_appr_status == 2) statusText = 'Approved';
                else if (data.n_unit_appr_status == 3) statusText = 'Rejected';

                $('#uh_approval_status_label').text(statusText);

                if (data.n_unit_appr_status == 1) {
                    $('#uh_approval_status_label').css('color', 'orange');
                } else if (data.n_unit_appr_status == 2) {
                    $('#uh_approval_status_label').css('color', 'green');
                } else if (data.n_unit_appr_status == 3) {
                    $('#uh_approval_status_label').css('color', 'red');
                }

                if (data.s_uh_remarks) {
                    $('#uh_remarks_display').show().html('<strong>Remarks:</strong> ' + data.s_uh_remarks);
                } else {
                    $('#uh_remarks_display').hide();
                }

                // Logic for buttons
                $('#btn_send_uh_approval').hide();
                $('#btn_approve_uh').hide();
                $('#btn_reject_uh').hide();

                // Track approval status globally
                window.uhApproved = (data.n_unit_appr_status == 2);

                let mainUserVal = ($('#MainUser').val() || '').trim().toLowerCase();
                let isCreator = (current_uid && data.s_created_by && userIdsMatch(current_uid, data.s_created_by)) ||
                    (current_uid && userIdsMatch(current_uid, mainUserVal));
                let isUH = current_uid && data.s_unit_head && userIdsMatch(current_uid, data.s_unit_head);

                let isQHCheck = current_uid && window.qhUserId && userIdsMatch(current_uid, window.qhUserId);
                if ((data.n_unit_appr_status == 0 || data.n_unit_appr_status == null || data.n_unit_appr_status == 3) && window.qhApproved && isQHCheck) {
                    // QH has approved � show QH the option to forward CAPA to Unit Head
                    $('#btn_send_uh_approval').show();
                    $('#unit_head_select').prop('disabled', false);
                    $('#uh_qh_pending_msg').hide();
                } else if ((data.n_unit_appr_status == 0 || data.n_unit_appr_status == null || data.n_unit_appr_status == 3) && !window.qhApproved) {
                    // QH has not yet approved � show info message, lock UH selection for everyone
                    $('#uh_qh_pending_msg').show();
                    $('#unit_head_select').prop('disabled', true);
                } else if (data.n_unit_appr_status == 1) {
                    // UH approval pending � show Approve/Reject to the UH only
                    if (isUH) {
                        $('#btn_approve_uh').show();
                        $('#btn_reject_uh').show();
                    }
                    $('#uh_qh_pending_msg').hide();
                } else {
                    $('#uh_qh_pending_msg').hide();
                }

                checkAllApprovals();
            } else {
                window.uhApproved = false;
                let current_uid = localStorage.getItem('uid');
                let mainUser = $('#MainUser').val();
                let isCreator = false;
                if (current_uid && mainUser && current_uid.toLowerCase() === mainUser.toLowerCase()) {
                    isCreator = true;
                }

                let isQHCheck = current_uid && window.qhUserId && current_uid.toLowerCase() === window.qhUserId.toLowerCase();

                if (window.qhApproved && isQHCheck) {
                    $('#btn_send_uh_approval').show();
                    $('#unit_head_select').prop('disabled', false);
                    $('#uh_qh_pending_msg').hide();
                } else if (!window.qhApproved) {
                    // QH not yet approved � lock UH section and show info message
                    $('#uh_qh_pending_msg').show();
                    $('#unit_head_select').prop('disabled', true);
                }
                checkAllApprovals();
            }
        }
    });
}

function checkAllApprovals() {
    // Requirement: Show complete button only when BOTH Quality Head and Unit Head have approved
    let current_uid = localStorage.getItem('uid');
    let mainUser = $('#MainUser').val();
    let isCreator = false;

    if (current_uid && mainUser && current_uid.toLowerCase() === mainUser.toLowerCase()) {
        isCreator = true;
    }

    // Requirement: Show complete button only when BOTH Quality Head and Unit Head have approved,
    // AND the current user is the Initiator (Creator)
    if (window.qhApproved && window.uhApproved && isCreator) {
        $('#btn_complete_report').show();
    } else {
        $('#btn_complete_report').hide();
    }
}

function triggerClosureMail() {
    let ncp_ref = getNcpRef();
    if (!ncp_ref) return;

    $.ajax({
        url: '/qlPro/send_closure_mail',
        type: 'POST',
        data: { ncp_ref: ncp_ref },
        success: function (res) {
            console.log("Closure mail trigger response:", res);
        },
        error: function (err) {
            console.error("Error triggering closure mail:", err);
        }
    });
}

// Call loadQHApprovalStatus on tab load or document ready
// NOTE: loadUHApprovalStatus is now called from inside loadQHApprovalStatus callback
// to ensure window.qhApproved and window.qhUserId are set before UH section is evaluated.
$(document).ready(function () {
    setTimeout(function () {
        let ncp_ref = getNcpRef();
        if (ncp_ref) {
            loadQHApprovalStatus(ncp_ref); // This internally calls loadUHApprovalStatus
        }


        // --- LANDING LOGIC FOR EMAIL LINKS ---
        let params = new URLSearchParams(window.location.search);
        let targetTab = params.get('tab');
        if (targetTab) {
            console.log("Auto-opening tab: " + targetTab);
            // Try to find the button with onclick containing the tab ID
            let tabBtn = $("button.tablinks[onclick*=\"'" + targetTab + "'\"]");
            if (tabBtn.length > 0) {
                tabBtn.click();
            } else {
                // Fallback for some special IDs
                if (targetTab === '3') $('#tab3').click();
                else if (targetTab === '4') $('#tab5').click();
                else if (targetTab === '5') $('#tab6').click();
                else if (targetTab === '6') $('#tab7').click();
                else if (targetTab === '7A') $('#tab8').click();
                else if (targetTab === '8') $('#tab11').click();
            }
        }
    }, 2000); // wait for UI
});

// D5 Image Upload Logic
window.uploadD5Images = function () {
    var form = document.getElementById('d5_modal_form');
    var fileInput = document.getElementById('d5_file');
    if (!fileInput.files || fileInput.files.length === 0) {
        alert("Please select one image first");
        return;
    }
    var formData = new FormData(form);
    var ncp_id = $('#Ncp_ref').text();
    formData.append('ncp_no', ncp_id);

    $.ajax({
        url: '/quality_D5_File_upload',
        type: 'POST',
        data: formData,
        contentType: false,
        processData: false,
        success: function (response) {
            alert('Upload successful');
            get_D5_filedata(ncp_id);
        },
        error: function (err) {
            alert('Error uploading D5 images');
        }
    });
};

window.get_D5_filedata = function (ncp_id) {
    if (!ncp_id) ncp_id = $('#Ncp_ref').text();
    $.ajax({
        type: "POST",
        url: "/qlPro/get_D5_filedata",
        data: { id: ncp_id },
        success: function (results) {
            var htmls = '';
            results.forEach(element => {
                var filetype = element.s_file_name;
                var ftype = filetype.split(".")[1];
                if (ftype == "xlsx" || ftype == "pdf" || ftype == "csv" || ftype == "docx") {
                    htmls += "<tr><td><span>" + element.s_file_name + "</span><a href='   " + element.s_file_path + "/" + element.s_new_name + "' target='_blank'>Download<span class='glyphicon glyphicon-download-alt'></span></a></td>";
                    htmls += "<td>" + element.s_file_desc + " </td>";
                    htmls += "<td><button type='button' class='btn btn-sm' onClick=deleteD5Image(" + element.n_tbl_qlt_upld_no + ");><span class='glyphicon glyphicon-trash' style='color:red'></span></button></td></tr>";
                }
                else {
                    htmls += "<tr><td><img src='" + element.s_file_path + "/" + element.s_new_name + "' alt='' width='70' height='80'></td>";
                    htmls += "<td>" + element.s_file_desc + " </td>";
                    htmls += "<td><button type='button' class='btn btn-sm' onClick=deleteD5Image(" + element.n_tbl_qlt_upld_no + ");><span class='glyphicon glyphicon-trash' style='color:red'></span></button></td></tr>";
                }
            });
            $("#d5_img_list").html(htmls);
            $("#d5_file").val('');
            $("#d5_description").val('');
        }
    });
};

window.deleteD5Image = function (id) {
    $.ajax({
        type: "POST",
        url: "/qlPro/delete_D5_file",
        data: { id: id },
        success: function (result) {
            if (result.message == "Success") {
                get_D5_filedata($('#Ncp_ref').text());
            }
        }
    });
};

// D7 Image Upload Logic
window.uploadD7Images = function () {
    var form = document.getElementById('d7_modal_form');
    var fileInput = document.getElementById('d7_file');
    if (!fileInput.files || fileInput.files.length === 0) {
        alert("Please select one image first");
        return;
    }
    var formData = new FormData(form);
    var ncp_id = $('#Ncp_ref').text();
    formData.append('ncp_no', ncp_id);

    $.ajax({
        url: '/quality_D7_File_upload',
        type: 'POST',
        data: formData,
        contentType: false,
        processData: false,
        success: function (response) {
            alert('Upload successful');
            get_D7_filedata(ncp_id);
        },
        error: function (err) {
            alert('Error uploading D7 images');
        }
    });
};

window.get_D7_filedata = function (ncp_id) {
    if (!ncp_id) ncp_id = $('#Ncp_ref').text();
    $.ajax({
        type: "POST",
        url: "/qlPro/get_D7_filedata",
        data: { id: ncp_id },
        success: function (results) {
            var htmls = '';
            results.forEach(element => {
                var filetype = element.s_file_name;
                var ftype = filetype.split(".")[1];
                if (ftype == "xlsx" || ftype == "pdf" || ftype == "csv" || ftype == "docx") {
                    htmls += "<tr><td><span>" + element.s_file_name + "</span><a href='   " + element.s_file_path + "/" + element.s_new_name + "' target='_blank'>Download<span class='glyphicon glyphicon-download-alt'></span></a></td>";
                    htmls += "<td>" + element.s_file_desc + " </td>";
                    htmls += "<td><button type='button' class='btn btn-sm' onClick=deleteD7Image(" + element.n_tbl_qlt_upld_no + ");><span class='glyphicon glyphicon-trash' style='color:red'></span></button></td></tr>";
                }
                else {
                    htmls += "<tr><td><img src='" + element.s_file_path + "/" + element.s_new_name + "' alt='' width='70' height='80'></td>";
                    htmls += "<td>" + element.s_file_desc + " </td>";
                    htmls += "<td><button type='button' class='btn btn-sm' onClick=deleteD7Image(" + element.n_tbl_qlt_upld_no + ");><span class='glyphicon glyphicon-trash' style='color:red'></span></button></td></tr>";
                }
            });
            $("#d7_img_list").html(htmls);
            $("#d7_file").val('');
            $("#d7_description").val('');
        }
    });
};

window.deleteD7Image = function (id) {
    $.ajax({
        type: "POST",
        url: "/qlPro/delete_D7_file",
        data: { id: id },
        success: function (result) {
            if (result.message == "Success") {
                get_D7_filedata($('#Ncp_ref').text());
            }
        }
    });
};

// Bind to modals opening so they fetch existing images
$(document).ready(function () {
    $('#myModal_D5').on('show.bs.modal', function (e) {
        get_D5_filedata();
    });
    $('#myModal_D7').on('show.bs.modal', function (e) {
        get_D7_filedata();
    });
});


/**
 * Requirement: Partial Report Generation
 * User can generate report at any stage. 
 * This does NOT trigger the SAP unique ID (which is handled by D8 complete button).
 */
window.generatePartialReport = function () {
    let ncp_ref = getNcpRef();
    if (!ncp_ref) {
        alert("NCP Reference not found.");
        return;
    }

    // Call getNotiFicationDet with 'partial' flag to save data first, then open report
    getNotiFicationDet('partial');
};
