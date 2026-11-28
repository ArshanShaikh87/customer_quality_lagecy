var root_cause = [];
var CalTarget_data = [];
var tab_cnt = [];
var rootVals = '';
var x = window.location.search.split('&');
var xx = x[0].split('=')[1];
var sss = (x[1].split(':')[1] == undefined ? 'undefined' : x[1].split(':')[1]);
var RCN_RECORD = '';

function validateCauseLibrary() {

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
            if ($(`#cause${k}_${type}`).length > 0) {

                // Get checkbox checked status
                const causeTickField = $(`#causetick${k}_${type}`).is(':checked');

                // Get field values
                const causeField = $(`#cause${k}_${type}`).val();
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
        // If validation passes, proceed to next tab
        getDetailTable($("#Ncp_ref").text());
        openCity(event, '4');
        getTab('tab5', 39.96);

    } else {
        // Validation failed, stay on current tab
        event.preventDefault();
        return false;
    }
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
//??????????????????????????????????????????????????
function validateWhyAnalysis() {
    let totalWhyCount = 0;
    let tabsWithData = [];
    // Get all tabs (MATERIAL, MAN, etc.)
    let allTabs = document.querySelectorAll('#tbodyData_2_ul');

    // Loop through each tab content to count filled "Why" rows
    let allTabPanels = document.querySelectorAll('#tbodyData_2');

    allTabPanels.forEach(function (tabPanel, tabIndex) {
        let whyRowsInThisTab = 0;

        // Find all table rows in this tab that have "Why" data (not "Select Why ?")
        let rows = tabPanel.querySelectorAll('table thead tr');

        rows.forEach(function (row) {
            // Get the first td which contains "Why 1", "Why 2", etc.
            let firstTd = row.querySelector('td:first-child');

            if (firstTd) {
                let whyText = firstTd.textContent.trim();

                //  
                // Check if this row has actual "Why" data (not empty, not "Why Analysis" header)
                if (whyText &&
                    whyText.startsWith('Why') &&
                    whyText !== 'Why Analysis' &&
                    /Why\s+\d/.test(whyText)) {  // Matches "Why 1", "Why 2", etc.

                    // Also check if description column has data
                    let descriptionTd = row.querySelector('td:nth-child(2)');
                    if (descriptionTd && descriptionTd.textContent.trim() !== '' &&
                        descriptionTd.textContent.trim() !== 'Description') {
                        whyRowsInThisTab++;
                        totalWhyCount++;
                    }
                }
            }
        });

        if (whyRowsInThisTab > 0) {
            // Get tab name from the tab button
            if (allTabs[tabIndex]) {
                tabsWithData.push({
                    name: allTabs[tabIndex].textContent.trim(),
                    count: whyRowsInThisTab
                });
            }
        }
    });

    // Validate minimum 3 "Why" analyses
    if (totalWhyCount < 6) {
        let remaining = 3 - totalWhyCount;
        let message = ``;
        tabsWithData.forEach(tab => {
            message += `Please complete at least 3 'Why' analyses for each of the following:\n- ${tab.name}`;
            //         message += `- ${tab.name}: ${tab.count} Why analysis\n`;
        });
        // message += `Total completed: ${totalWhyCount}\n`;
        // message += `Required: 3\n`;
        // message += `Remaining: ${remaining}\n\n`;

        // if (tabsWithData.length > 0) {
        //     message += `Current breakdown:\n`;
        //     tabsWithData.forEach(tab => {
        //         message += `- ${tab.name}: ${tab.count} Why analysis\n`;
        //     });
        // }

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
}// NITESH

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

$('#pre_5').autocomplete({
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
        $('#pre_5').val(ui.item.label);
        //$('#rds_2').val(ui.item.label);
        // ... any other tasks (like setting Hidden Fields) go here...
    }
});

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

window.getNotiFicationDet = function (xx_) {
    try {
        if (xx_ == 0) {
            sss = 0;
            xx = 0;
        }
        if (xx == 0 && ($('#problemScope').val() == null || $('#problemScope').val() == '')) {
            return alert("Problem Scope Should not be Blank....!!!!");
        }
        if (xx == 0 && ($('#problemSeverity').val() == null || $('#problemSeverity').val() == '')) {
            return alert("Problem Severity Should not be Blank....!!!!");
        }
        if ($('#problem_text').val() == null || $('#problem_text').val() == '') {
            return alert("What is the problem Should not be Blank....!!!!");
        }
        if ($('#when_text').val() == null || $('#when_text').val() == '') {
            return alert("When it has happened Should not be Blank....!!!!");
        }
        if ($('#where_text').val() == null || $('#where_text').val() == '') {
            return alert("Where it has happened Should not be Blank....!!!!");
        }
        if ($('#impact_text').val() == null || $('#impact_text').val() == '') {
            return alert("How much? Impact Should not be Blank....!!!!");
        }
        if ($('#how_detected').val() == null || $('#how_detected').val() == '') {
            return alert("How it was detected Should not be Blank....!!!!");
        }
        if ($('#who_detected').val() == null || $('#who_detected').val() == '') {
            return alert("Who has detected Should not be Blank....!!!!");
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

        // Convert undefined or null to an empty string
        editorHTML = (editorHTML || "").replaceAll("undefined", "").trim();

        // Optional: Remove empty HTML tags or extra spaces
        if (!editorHTML || editorHTML === "<p><br></p>") {
            editorHTML = "";
        }

        if ($("#totalTime").val() === ' ' || $("#totalTime").val() === '' || $("#totalTime").val() === undefined || $("#totalTime").val() === null) {
            var d = new Date();
            var day = ("0" + d.getDate()).slice(-2);
            var mnth = ("0" + (d.getMonth() + 1)).slice(-2);
            var yr = d.getFullYear();
            $("#totalTime").val(yr + "-" + mnth + "-" + day);

        } else {
            $("#totalTime").val();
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
            tym: $("#totalTime").val(),
            s_closure_date: $("#s_closure_date").val()
        };
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/insertQlNoti",
            data: JSON.stringify(dataR),
            dataType: 'json',
            success: function (results) {
                $("#totalTime").val('');
                if (sss != 'view' && sss != 'undefined') {
                    var no = results[0][0].s_dms_cmplt_no;
                    alert("Your unique DMS code to process this  notification in SAP is " + no);

                    location.replace('/pro_report_display?status=0_' + window.location.search.split('_')[1]);  //location.replace('/customer_quality');
                } else {
                    alert("Record Saved Successfully!!!");
                    location.replace('/quality_process?' + window.location.search);
                }
            }
        });
    } catch (error) {
        console.log(error);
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

            datas = results;
            rootVals = datas;
            var tbody = '';
            var tbody_2 = '';
            var tbody_2_ul = '';
            var tbody_3_ul = '';
            var tbody_9_ul = '';
            var tbody_3 = '';
            var tbody_4 = '';
            var tbody_9 = '';
            var tbody_5 = '';
            var tbody_15 = '';
            var tbody_6 = '';
            var tbody_7 = '';
            var j = 0;
            var o = 0;
            var ids_ = '';
            var lastwhy = '';
            var rootdatahead = '<option label="Select Root Cause"></option>';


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

            tbody_3 += '<div id="tabsAction">';
            tbody_3 += '<ul id="tbodyData_3_ul"></ul>';
            // tbody_9 += '<ul id="tbodyData_9_ul"></ul>';
            tbody_3 += '<div id="tbodyData_3_tab"></div>';
            tbody_3 += '<div id="tbodyData_9"></div>';
            // tbody_9 += '<div id="tabsAction_o">';
            tbody_3 += '<div id="tbodyData_9_tab"></div>';
            // tbody_9 += '</div>';
            tbody_3 += '</div>';

            document.getElementById("tbodyData_3").innerHTML = tbody_3;
            // document.getElementById("tbodyData_9").innerHTML = tbody_9;
            tbody_3 = '';
            j = 1;
            o = 1;

            for (i = 0; i < datas.length; i++) {

                var rootdata = '';
                var ref_rc = '';

                let indx = datas.findIndex(dat => dat.s_type === 'RCN');
                let stsAdd_RCA = null;

                if (indx !== -1 && datas[indx].s_status) {
                    const statusParts = datas[indx].s_status.split(';');
                    stsAdd_RCA = statusParts[i] || null;
                }

                if (datas[i].s_type == 'CA') {
                    document.getElementById('D3_report_link').style.display = 'block';
                    var ddate = formatdateDDMMYY(new Date(datas[i].s_col_2));//.toLocaleDateString();
                    var ddate2 = formatdateDDMMYY(new Date(datas[i].s_col_4));//.toLocaleDateString();
                    /*$("#COM1").val(datas[i].s_col_2);
                    $("#RES1").val(datas[i].s_col_3);
                    $("#SRTDATE1").val(datas[i].s_col_4);
                    $("#COM2").val(datas[i].s_col_2);
                    $("#RES2").val(datas[i].s_col_3);
                    $("#SRTDATE2").val(datas[i].s_col_4);
                    $("#COM3").val(datas[i].s_col_2);
                    $("#RES3").val(datas[i].s_col_3);
                    $("#SRTDATE3").val(datas[i].s_col_4);
                    $("#COM4").val(datas[i].s_col_2);
                    $("#RES4").val(datas[i].s_col_3);
                    $("#SRTDATE4").val(datas[i].s_col_4);
                    $("#COM5").val(datas[i].s_col_2);
                    $("#RES5").val(datas[i].s_col_3);
                    $("#SRTDATE5").val(datas[i].s_col_4);
                    $("#COM6").val(datas[i].s_col_2);
                    $("#RES6").val(datas[i].s_col_3);
                    $("#SRTDATE6").val(datas[i].s_col_4);
                    $("#COM7").val(datas[i].s_col_2);
                    $("#RES7").val(datas[i].s_col_3);
                    $("#SRTDATE7").val(datas[i].s_col_4);*/

                    switch (datas[i].s_reviw_detail) {
                        case 'Tubes -':
                            $("#COM1txt").val(datas[i].s_col_1);
                            $("#COM1").val(datas[i].s_col_2);
                            $("#RES1").val(datas[i].s_col_3);
                            $("#SRTDATE1").val(datas[i].s_col_4);
                            $("#AddAction1").val(datas[i].s_col_5);
                            $("#pid1").val(datas[i].n_qly_details_no);
                            document.getElementById('btn1').style.display = 'none';
                            document.getElementById('btn1_').style.display = 'block';
                            break;
                        case 'WIP -':
                            $("#COM2txt").val(datas[i].s_col_1);
                            $("#COM2").val(datas[i].s_col_2);
                            $("#RES2").val(datas[i].s_col_3);
                            $("#SRTDATE2").val(datas[i].s_col_4);
                            $("#AddAction2").val(datas[i].s_col_5);
                            $("#pid2").val(datas[i].n_qly_details_no);
                            // document.getElementById('btn2').style.display = 'none';
                            // document.getElementById('btn2_').style.display = 'block';
                            break;
                        case 'Checked stock on shop floor':
                            $("#COM3txt").val(datas[i].s_col_1);
                            $("#COM3").val(datas[i].s_col_2);
                            $("#RES3").val(datas[i].s_col_3);
                            $("#SRTDATE3").val(datas[i].s_col_4);
                            $("#AddAction3").val(datas[i].s_col_5);
                            $("#pid3").val(datas[i].n_qly_details_no);
                            document.getElementById('btn3').style.display = 'none';
                            document.getElementById('btn3_').style.display = 'block';
                            break;
                        case 'Checked stock on transit':
                            $("#COM4txt").val(datas[i].s_col_1);
                            $("#COM4").val(datas[i].s_col_2);
                            $("#RES4").val(datas[i].s_col_3);
                            $("#SRTDATE4").val(datas[i].s_col_4);
                            $("#AddAction4").val(datas[i].s_col_5);
                            $("#pid4").val(datas[i].n_qly_details_no);
                            document.getElementById('btn4').style.display = 'none';
                            document.getElementById('btn4_').style.display = 'block';
                            break;
                        case 'Quality Alert number':
                            $("#COM5txt").val(datas[i].s_col_1);
                            $("#COM5").val(datas[i].s_col_2);
                            $("#RES5").val(datas[i].s_col_3);
                            $("#SRTDATE5").val(datas[i].s_col_4);
                            $("#AddAction5").val(datas[i].s_col_5);
                            $("#pid5").val(datas[i].n_qly_details_no);
                            document.getElementById('btn5').style.display = 'none';
                            document.getElementById('btn5_').style.display = 'block';
                            break;
                        case 'SAP Update':
                            $("#COM6txt").val(datas[i].s_col_1);
                            $("#COM6").val(datas[i].s_col_2);
                            $("#RES6").val(datas[i].s_col_3);
                            $("#SRTDATE6").val(datas[i].s_col_4);
                            $("#AddAction6").val(datas[i].s_col_5);
                            $("#pid6").val(datas[i].n_qly_details_no);
                            document.getElementById('btn6').style.display = 'none';
                            document.getElementById('btn6_').style.display = 'block';
                            break;
                        case 'History Folder Update':
                            $("#COM7txt").val(datas[i].s_col_1);
                            $("#COM7").val(datas[i].s_col_2);
                            $("#RES7").val(datas[i].s_col_3);
                            $("#SRTDATE7").val(datas[i].s_col_4);
                            $("#AddAction7").val(datas[i].s_col_5);
                            $("#pid7").val(datas[i].n_qly_details_no);
                            document.getElementById('btn7').style.display = 'none';
                            document.getElementById('btn7_').style.display = 'block';
                            break;
                        case 'Additional action':
                            $("#COM8txt").val(datas[i].s_col_1);
                            $("#COM8").val(datas[i].s_col_2);
                            $("#RES8").val(datas[i].s_col_3);
                            $("#SRTDATE8").val(datas[i].s_col_4);
                            $("#AddAction8").val(datas[i].s_col_5);
                            $("#pid8").val(datas[i].n_qly_details_no);
                            document.getElementById('btn8').style.display = 'none';
                            document.getElementById('btn8_').style.display = 'block';
                            break;
                    }

                } else if (datas[i].s_type == 'RC' && datas[i].s_status !== null) {

                    root_cause.push(datas[i].s_col_1);
                    root_cause.push(datas[i].s_col_o_1);
                    // this is for cpoorective action start 
                    /////////////
                    // if (datas[i].s_type_seq_no && chekHead_action.indexOf(datas[i].s_type_seq_no) === -1) {

                    chekHead_action.push(datas[i].s_type_seq_no);
                    tbody_3_ul += '<li> <a href="#tab_-' + i + '" onclick=getTabs("#tab_-' + i + '")>' + datas[i].s_type_seq_no + '</a></li>';
                    tbody_9_ul += '<li> <a href="#tab_-' + i + '" onclick=getTabs("#tab_-' + i + '")>' + datas[i].s_type_seq_no + '</a></li>';
                    //tab_cnt.push(i);
                    if (chekHead_action.indexOf(datas[i].s_type_seq_no) != 0) {
                        tbody_3 += "</div>";
                        tbody_9 += "</div>";
                        $("#tbodyData_3_tab").append(tbody_3);

                        $("#cal_1" + j).append(lastwhy);

                        // $("#tbodydata_cal"+j).append(tbody_3_data);
                        // tbody_3_data='';
                        lastwhy = '';
                        j = j + 1;
                        tbody_3 = '';

                        $("#tbodyData_9_tab").append(tbody_9);

                        $("#cal_o_1" + o).append(lastwhy);

                        // $("#tbodydata_cal"+o).append(tbody_3_data);
                        // tbody_3_data='';
                        lastwhy = '';
                        o = o + 1;
                        tbody_9 = '';
                    }
                    ////////////

                    tbody_3 += '<div id="tab_-' + i + '">';
                    if (datas?.[i]?.s_status === 'Occurrence') {
                        tbody_3 += '<div class="table-responsive">';
                        tbody_3 += "<table class='table table-sm'>";
                        tbody_3 += "<thead>";
                        tbody_3 += '<tr><td colspan="5" style="color:#b5152b;">Corrective Action <b style="color:#b5152b">' + (stsAdd_RCA || datas?.[i]?.s_status) + " - " + datas[i].s_col_1 + ' </b> </td></tr>';
                        tbody_3 += '<tr><td>What</td><td>Who</td><td>When</td><td>Remarks</td><td>Add</td></tr>';
                        tbody_3 += "</thead>";
                        tbody_3 += '<tr>';
                        tbody_3 += '<td><textarea class="form-control input-sm" name="cal_1' + j + '" id="cal_1' + j + '" rows="3" placeholder="Revise SOP..."></textarea></td>';
                        tbody_3 += '<td><input type="text" class="searchInput" id="cal_4' + j + '" name="cal_4' + j + '"/></td>';
                        tbody_3 += '<td><input type="date" class="form-control input-sm" id="cal_5' + j + '" name="cal_5' + j + '">';
                        tbody_3 += '<input type="hidden" id="calid' + j + '"><input type="hidden" id="refrensid' + j + '" value="' + datas[i].s_col_1 + '"></td>';
                        tbody_3 += '<td><textarea class="form-control input-sm" id="cal_2' + j + '" name="cal_2' + j + '" rows="3"></textarea></td>';
                        tbody_3 += '<td><button onclick="AddCAAction_typeSeq(\'cal_1' + j + '\', \'cal_2' + j + '\', \'cal_4' + j + '\', \'cal_5' + j + '\', \'cal_6' + j + '\', \'-\',\'-\',\'-\',\'-\',\'-\',\'-\',\'-\', \'CAL\', \'calid' + j + '\', \'' + encodeURIComponent(datas[i].s_type_seq_no) + '\', \'refrensid' + j + '\', \'Occurrence\')" class="btn btn-sm btn-info"><span class="glyphicon glyphicon-plus"></span></button></td>';
                        tbody_3 += '</tr>';
                        // tbody_3 += "<tbody></tbody></table></div>";

                        //   tbody_3 += '<span class="glyphicon glyphicon-plus"></span>';

                        tbody_3 += '</td>';
                        tbody_3 += '</tr>';

                        tbody_3 += '</tr>';
                        tbody_3 += "</thead>";

                        tbody_3 += "<tbody id='tbodydata_cal" + j + "'></tbody>";

                        tbody_3_data_.push({ id: 'tbodydata_cal' + j, seq: datas[i].s_type_seq_no, data: [] });
                        // tbody_3 += "</table>";
                        // tbody_3 += "</div>";
                    } if (datas?.[i]?.s_status === 'Non-Detection') {

                        // ************ TABLE 2 : Non-Detection CAUSE ************
                        tbody_3 += '<div class="table-responsive">';
                        tbody_3 += "<table class='table table-sm'>";
                        tbody_3 += "<thead>";
                        tbody_3 += '<tr><td colspan="5" style="color:#b5152b;">Corrective Action <b style="color:#b5152b">' + (stsAdd_RCA || datas?.[i]?.s_status) + " - " + datas[i].s_col_1 + ' </b></td></tr>';
                        tbody_3 += '<tr><td>What</td><td>Who</td><td>When</td><td>Remarks</td><td>Add</td></tr>';
                        tbody_3 += "</thead><tbody>";
                        tbody_3 += '<tr>';
                        tbody_3 += '<td><textarea class="form-control input-sm" name="cal_o_1' + o + '" id="cal_o_1' + o + '" rows="3" placeholder="Revise SOP..."></textarea></td>';
                        tbody_3 += '<td><input type="text" class="searchInput" id="cal_o_4' + o + '" name="cal_o_4' + o + '"/></td>';
                        tbody_3 += '<td><input type="date" class="form-control input-sm" id="cal_o_5' + o + '" name="cal_o_5' + o + '">';
                        tbody_3 += '<input type="hidden" id="calid_o' + o + '"><input type="hidden" id="refrensid' + o + '" value="' + datas[i].s_col_1 + '"></td>';
                        tbody_3 += '<td><textarea class="form-control input-sm" id="cal_o_2' + o + '" name="cal_o_2' + o + '" rows="3"></textarea></td>';
                        tbody_3 += '<td><button onclick="AddCAAction_typeSeq(\'-\',\'-\',\'-\',\'-\',\'-\',\'-\',\'cal_o_1' + o + '\', \'cal_o_2' + o + '\', \'cal_o_4' + o + '\', \'cal_o_5' + o + '\', \'cal_o_6' + o + '\', \'-\', \'CAL\', \'calid_o' + o + '\', \'' + encodeURIComponent(datas[i].s_type_seq_no) + '\', \'refrensid' + o + '\', \'Non-Detection\')" class="btn btn-sm btn-info"><span class="glyphicon glyphicon-plus"></span></button></td>';
                        tbody_3 += '</tr>';
                        // tbody_3 += "</tbody></table></div>";

                        tbody_3 += '</td>';
                        tbody_3 += '</tr>';

                        tbody_3 += '</tr>';
                        tbody_3 += "</thead>";

                        tbody_3 += "<tbody id='tbodydata_cal_o" + o + "'></tbody>";

                        tbody_9_data_.push({ id: 'tbodydata_cal_o' + o, seq: datas[i].s_type_seq_no, data: [] });
                    }
                    tbody_3 += "</table>";
                    tbody_3 += "</div>";

                    // Close tab div
                    tbody_3 += "</div>";
                    // }
                    if (datas[i].s_type_seq_no && chekHead.indexOf(datas[i].s_type_seq_no) === -1) {

                        chekHead.push(datas[i].s_type_seq_no);
                        tbody_2_ul += '<li> <a href="#tab-' + i + '" onclick=getTabs("#tab-' + i + '")>' + datas[i].s_type_seq_no + '</a></li>';
                        if (chekHead.indexOf(datas[i].s_type_seq_no) != 0) {
                            tbody_2 += "</div>";
                        }
                        tbody_2 += '<div id="tab-' + i + '">';
                    }


                    tbody_2 += '<ul>' +
                        '<li>' +
                        '<span data-toggle="collapse" data-target="#demo' + datas[i].n_qly_details_no + '"><b style="color:#b5152b">' + (stsAdd_RCA || datas?.[i]?.s_status) + " - " + datas[i].s_col_1 + ' </b></span>' +

                        '</li>';
                    tbody_2 += '</ul>';
                    tbody_2 += '<div class="table-responsive">';
                    tbody_2 += "<table class='table table-sm'>";
                    tbody_2 += "<thead>";
                    tbody_2 += "<tr>";
                    tbody_2 += "<td>Why Analysis</td>";
                    tbody_2 += "<td>Description</td>";
                    tbody_2 += "<td>Save</td>";
                    tbody_2 += "</tr>";
                    tbody_2 += "<tr>";
                    tbody_2 += "<td><select class='form-control input-sm input-sm' id='rc_1" + [i] + "' name='rc_1' onchange='updateWhyDropdownOptions(this)'><option>Select Why ?</option><option value='Why 1'>Why 1 ?</option><option value='Why 2'>Why 2 ?</option><option value='Why 3'>Why 3 ?</option><option value='Why 4'>Why 4 ?</option></option><option value='Why 5'>Why 5 ?</option></select></td>";
                    // form chat tbody_2 += "<td><select class='form-control input-sm' id='rc_1" + [i] + "' name='rc_1' onchange='updateWhyDropdownOptions(this)'><option>Select Why ?</option><option value='Why 1'>Why 1 ?</option><option value='Why 2'>Why 2 ?</option><option value='Why 3'>Why 3 ?</option><option value='Why 4'>Why 4 ?</option><option value='Why 5'>Why 5 ?</option></select></td>";
                    tbody_2 += "<td><textarea class='form-control input-sm input-sm' id='rc_2" + [i] + "'  name='rc_2'></textarea></td>";
                    tbody_2 += "<td><button type='button' class='btn btn-sm btn-success' onclick='updateRow(" + [i] + " , " + datas[i].n_qly_details_no + ")'>Save & Update</td>";
                    tbody_2 += "</tr>";


                    if (datas[i].s_col_2 == 'Why 1') {

                        var rootdata = '<option value="' + datas[i].s_col_3 + '">' + datas[i].s_col_3 + "</option>";
                        // var rootdata =datas[i].s_col_3;
                        //$("#cal_1"+j).val(datas[i].s_col_3);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_2 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_3 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";

                    }
                    if (datas[i].s_col_4 == 'Why 2') {
                        var rootdata = '<option value="' + datas[i].s_col_5 + '">' + datas[i].s_col_5 + "</option>";

                        //  var rootdata =datas[i].s_col_5;
                        // $("#cal_1"+j).val(datas[i].s_col_5);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_4 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_5 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_6 == 'Why 3') {
                        var rootdata = '<option value="' + datas[i].s_col_7 + '">' + datas[i].s_col_7 + "</option>";

                        // var rootdata =datas[i].s_col_7;
                        // $("#cal_1"+j).val(datas[i].s_col_7);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_6 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_7 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_8 == 'Why 4') {

                        var rootdata = '<option value="' + datas[i].s_col_9 + '">' + datas[i].s_col_9 + "</option>";
                        // var rootdata =datas[i].s_col_9;
                        // $("#cal_1"+j).val(datas[i].s_col_9);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_8 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_9 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_10 == 'Why 5') {
                        var rootdata = '<option value="' + datas[i].s_col_11 + '">' + datas[i].s_col_11 + "</option>";
                        // var rootdata =datas[i].s_col_11;
                        // $("#cal_1"+j).val(datas[i].s_col_11);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_10 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_11 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_12 == 'Why 6') {
                        //var rootdata =datas[i].s_col_13;

                        var rootdata = '<option value="' + datas[i].s_col_13 + '">' + datas[i].s_col_13 + "</option>";
                        // $("#cal_1"+j).val(datas[i].s_col_13);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_12 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_13 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_14 == 'Why 7') {

                        var rootdata = '<option value="' + datas[i].s_col_15 + '">' + datas[i].s_col_15 + "</option>";
                        // var rootdata =datas[i].s_col_15;
                        // $("#cal_1"+j).val(datas[i].s_col_15);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_14 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_15 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_16 == 'Why 8') {
                        var rootdata = '<option value="' + datas[i].s_col_17 + '">' + datas[i].s_col_17 + "</option>";
                        // var rootdata =datas[i].s_col_17;
                        // $("#cal_1"+j).val(datas[i].s_col_17);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_16 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_17 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_18 == 'Why 9') {

                        var rootdata = '<option value="' + datas[i].s_col_19 + '">' + datas[i].s_col_19 + "</option>";
                        // var rootdata =datas[i].s_col_19;
                        // $("#cal_1"+j).val(datas[i].s_col_19);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_18 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_19 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_20 == 'Why 10') {

                        //var rootdata =datas[i].s_col_21;

                        var rootdata = '<option value="' + datas[i].s_col_21 + '">' + datas[i].s_col_21 + "</option>";
                        // $("#cal_1"+j).val(datas[i].s_col_21);
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_20 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_21 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    if (datas[i].s_col_22 == 'Contribution') {

                        //var rootdata ='<option value="'+datas[i].s_col_23+'">'+datas[i].s_col_23;
                        tbody_2 += "<tr>";
                        tbody_2 += "<td>" + datas[i].s_col_22 + "</td>";
                        tbody_2 += "<td>" + datas[i].s_col_23 + "</td>";
                        tbody_2 += "<td></td>";
                        tbody_2 += "</tr>";
                    }
                    tbody_2 += "</thead>";
                    tbody_2 += "</table>";
                    tbody_2 += "</div>";
                    lastwhy += rootdata;

                } else if (datas[i].s_type == 'CAL') {


                    if (datas[i].s_status === 'Occurrence') {
                        for (var m = 0; m < tbody_3_data_.length; m++) {
                            if (tbody_3_data_[m].seq === datas[i].s_col_5) {

                                var index = tbody_3_data_.findIndex(x => x.seq === datas[i].s_col_5);
                                ids_ = tbody_3_data_[m].id.substring(13);

                                var ddate = formatdateDDMMYY(new Date(datas[i].s_col_4));

                                let tbody_3_data = "";
                                tbody_3_data += "<tr>";
                                tbody_3_data += "<td>" + datas[i].s_col_1 + "</td>";
                                tbody_3_data += "<td>" + datas[i].s_col_3 + "</td>";
                                tbody_3_data += "<td>" + ddate + "</td>";
                                tbody_3_data += "<td>" + datas[i].s_col_2 + "</td>";
                                tbody_3_data += "<td>";
                                tbody_3_data += "<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;";
                                tbody_3_data += '<button type="button" class="btn btn-primary btn-sm" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\',\'' + ids_ + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></button>';
                                tbody_3_data += "</td></tr>";

                                // // ? Append the row to the correct tbody element in DOM
                                // $("#tbodydata_cal" + ids_).append(tbody_3_data);

                                // // Keep data structure tracking (optional)
                                // tbody_3_data_[index].data.push(tbody_3_data);
                                tbody_3_data_[index].data.push(tbody_3_data);
                                //k++;
                                tbody_3_data = '';
                            }
                        }
                    }
                    else if (datas[i].s_status === 'Non-Detection') {

                        for (var m = 0; m < tbody_9_data_.length; m++) {
                            if (tbody_9_data_[m].seq === datas[i].s_col_5) {

                                var index = tbody_9_data_.findIndex(x => x.seq === datas[i].s_col_5);

                                ids_ = tbody_9_data_[m].id.substring(13);

                                var ddate = formatdateDDMMYY(new Date(datas[i].s_col_4));

                                let tbody_9_data = "";
                                tbody_9_data += "<tr>";
                                tbody_9_data += "<td>" + datas[i].s_col_1 + "</td>";
                                tbody_9_data += "<td>" + datas[i].s_col_3 + "</td>";
                                tbody_9_data += "<td>" + ddate + "</td>";
                                tbody_9_data += "<td>" + datas[i].s_col_2 + "</td>";
                                tbody_9_data += "<td>";
                                tbody_9_data += "<button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;";
                                tbody_9_data += '<button type="button" class="btn btn-primary btn-sm" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\',\'' + ids_ + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></button>';
                                tbody_9_data += "</td></tr>";

                                // ? Append the row to the correct tbody element in DOM
                                // $("#tbodydata_cal_o" + ids_).append(tbody_9_data);

                                // // Keep data structure tracking (optional)
                                // tbody_9_data_[index].data.push(tbody_9_data);
                                tbody_9_data_[index].data.push(tbody_9_data);
                                //k++;
                                tbody_9_data = '';
                            }
                        }
                    }
                    //}
                } else if (datas[i].s_type == 'MEOC') {
                    var ddate = formatdateDDMMYY(new Date(datas[i].s_col_2));
                    ddate = (ddate == "NaN-NaN-NaN" ? "" : ddate);
                    var ddate2 = formatdateDDMMYY(new Date(datas[i].s_col_3));//.toLocaleDateString();
                    ddate2 = (ddate2 == "NaN-NaN-NaN" ? "" : ddate2);
                    var ddate3 = formatdateDDMMYY(new Date(datas[i].s_col_5));//.toLocaleDateString();
                    ddate3 = (ddate3 == "NaN-NaN-NaN" ? "" : ddate3);

                    tbody_4 += "<tr>";
                    tbody_4 += "<td>" + datas[i].s_col_1 + "</td>";
                    // tbody_4 += "<td>" + datas[i].s_col_1 + "</td>";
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
                    tbody_5 += "<td>" + ddate3 + "</td>";
                    tbody_5 += "<td>" + datas[i].s_col_5 + "</td>";
                    tbody_5 += "<td><button type='button' class='btn btn-danger btn-sm' onclick='DeleteRow(" + datas[i].n_qly_details_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;"
                    tbody_5 += '<button type="button" class="btn btn-primary btn-sm" onclick="EditRow(\'' + datas[i].n_qly_details_no + '\',\'' + datas[i].s_type + '\')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></td>'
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

                    switch (datas[i].s_col_1) {
                        case 'Problem Defination':

                            $("#pcso_11").val(datas[i].s_col_1);
                            $("#pcso_21").val(datas[i].s_col_2);
                            $("#pcso_31").val(datas[i].s_col_3);
                            $("#pcs_id41").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso1').style.display = 'none';
                            document.getElementById('btnpcso1_').style.display = 'block';
                            break;
                        case 'Containment Action':

                            $("#pcso_12").val(datas[i].s_col_1);
                            $("#pcso_22").val(datas[i].s_col_2);
                            $("#pcso_32").val(datas[i].s_col_3);
                            $("#pcs_id42").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso2').style.display = 'none';
                            document.getElementById('btnpcso2_').style.display = 'block';
                            break;
                        case 'Root Cause Analysis':
                            $("#pcso_13").val(datas[i].s_col_1);
                            $("#pcso_23").val(datas[i].s_col_2);
                            $("#pcso_33").val(datas[i].s_col_3);
                            $("#pcs_id43").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso3').style.display = 'none';
                            document.getElementById('btnpcso3_').style.display = 'block';
                            break;
                        case 'Corrective Action':
                            $("#pcso_14").val(datas[i].s_col_1);
                            $("#pcso_24").val(datas[i].s_col_2);
                            $("#pcso_34").val(datas[i].s_col_3);
                            $("#pcs_id44").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso4').style.display = 'none';
                            document.getElementById('btnpcso4_').style.display = 'block';
                            break;
                        case 'Solution Confirmation':
                            $("#pcso_15").val(datas[i].s_col_1);
                            $("#pcso_25").val(datas[i].s_col_2);
                            $("#pcso_35").val(datas[i].s_col_3);
                            $("#pcs_id45").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso5').style.display = 'none';
                            document.getElementById('btnpcso5_').style.display = 'block';
                            break;
                        case 'Clousure':
                            $("#pcso_16").val(datas[i].s_col_1);
                            $("#pcso_26").val(datas[i].s_col_2);
                            $("#pcso_36").val(datas[i].s_col_3);
                            $("#pcs_id46").val(datas[i].n_qly_details_no);
                            document.getElementById('btnpcso6').style.display = 'none';
                            document.getElementById('btnpcso6_').style.display = 'block';
                            break;
                    }

                } else if (datas[i].s_type == 'RCN') {
                    $('#n_qly_details_no_id').val(datas[i].n_qly_details_no)
                    $('#s_ncp_no_id').val(datas[i].s_ncp_no)
                    RCN_RECORD = datas[i];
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

                    document.getElementById("cause19").value = datas[i].s_col_25;
                    get_root_cause_fishbone_modal($(".model_type").text(), $(".model_extension").text());
                }
            }


            tbody_2 += '</div>';

            document.getElementById("tbodyData_2").innerHTML = tbody_2;
            console.log(lastwhy + "," + j);

            $("#tbodyData_3_tab").append(tbody_3);
            $("#cal_1" + j).append(lastwhy);
            // $("#tbodyData_9_tab").append(tbody_9);
            // $("#cal_o_1" + o).append(lastwhy);

            console.log(tbody_3_data_);
            console.log(tbody_9_data_);

            //document.getElementById("tbodyData_3").innerHTML = tbody_3;
            document.getElementById("tbodyData_2_ul").innerHTML = tbody_2_ul;
            document.getElementById("tbodyData_3_ul").innerHTML = tbody_3_ul;
            // document.getElementById("tbodyData_9_ul").innerHTML = tbody_9_ul;
            document.getElementById("tbodyData_4").innerHTML = tbody_4;
            document.getElementById("tbodyData_5").innerHTML = tbody_5;
            document.getElementById("tbodyData_6").innerHTML = tbody_6;
            // document.getElementById("tbodyData_15").innerHTML = tbody_15;
            $('#tbodyData_15').html(tbody_15)
            //document.getElementById("tbodyData_7").innerHTML = tbody_7;
            /*for(var x=0;x<tbody_3_data_.length;x++){
                 for(var j=0;j<tbody_3_data_[x].data.length;j++){
                     #$("#" + tbody_3_data_[x].id).append(data_ele);
                 }
             }*/
            tbody_3_data_.forEach((element, i) => {
                element.data.forEach((data_ele, j) => {
                    $("#" + element.id).append(data_ele);
                });
            });
            tbody_9_data_.forEach((element, i) => {
                element.data.forEach((data_ele, j) => {
                    $("#" + element.id).append(data_ele);
                });
            });
            $("#tabs").tabs();
            $("#tabsAction").tabs();
            // $("#tabsAction_o").tabs();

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
        var ss = window.location.search.split("&")[1];
        var ss_ = ss.split("=")[1];
        var x = (ncp_id == undefined ? ss_ : ncp_id);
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

window.AddCAAction_typeSeq = function (col1, col2, col3, col4, col5, col6, cal_o_1, cal_o_2, cal_o_3, cal_o_4, cal_o_5, cal_o_6, type, id, typeSeq, refid, sts) {
    try {

        if (sts === 'Non-Detection') {
            if ($("#" + cal_o_1).val() != "") {
                if ($("#" + cal_o_2).val() == "" || ($("#" + cal_o_3).val() == "" || $("#" + cal_o_4).val() == "")) {
                    return alert("Please fill all the data...");
                }
            } else {
                return false;
            }
        } else {
            if ($("#" + col1).val() != "") {
                if ($("#" + col2).val() == "" || ($("#" + col3).val() == "" || $("#" + col4).val() == "")) {
                    return alert("Please fill all the data...");
                }
            } else {
                return false;
            }
        }

        dataActionCA = {
            col1: $("#" + col1).val(),
            col2: $("#" + col2).val(),
            col3: $("#" + col3).val(),
            col4: $("#" + col4).val(),
            col5: $("#" + col5).val(),
            col6: $("#" + col6).val(),
            cal_o_1: $("#" + cal_o_1).val(),
            cal_o_2: $("#" + cal_o_2).val(),
            cal_o_3: $("#" + cal_o_3).val(),
            cal_o_4: $("#" + cal_o_4).val(),
            cal_o_5: $("#" + cal_o_5).val(),
            cal_o_6: $("#" + cal_o_6).val(),
            typeSeq: typeSeq,
            s_ncp_no: $("#Ncp_ref").text(),
            s_type: type,
            idd: $("#" + id).val(),
            refid: $("#" + refid).val(),
            sts: sts

        };
        console.log(dataActionCA);

        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/addActionCA_qp",
            data: JSON.stringify(dataActionCA),
            dataType: 'json',
            success: function (results) {

                //getCalData('CAL', $("#Ncp_ref").text());
                getDetailTable($("#Ncp_ref").text());

                $("#" + col1).val('');
                $("#" + col2).val('');
                $("#" + col3).val('');
                $("#" + col4).val('');
                $("#" + col5).val('');
                $("#" + col6).val('');
                $("#" + id).val('');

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

window.AddCAAction = function (col1, col2, col3, col4, col5, col6, type, id, ref_id, rdsid) {

    try {

        if ($("#" + col6).val() == undefined && col6 != '-') {
            var IMA = col6;
        } else {
            var IMA = $("#s_reviw_detail").val();
        }
        if ($("#" + col1).val() == "" || $("#" + col2).val() == "" || $("#" + col3).val() == "" || $("#" + col4).val() == "" || $("#" + col5).val() == "" || $("#" + col6).val() == "") {
            alert('Field Cannot be Empty!');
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
            rdsid: $("#" + rdsid).val()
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

                $("#" + col1).val('');
                $("#s_reviw_detail").val(''),
                    $("#" + col2).val('');
                $("#" + col3).val('');
                $("#" + col4).val('');
                $("#" + col5).val('');
                $("#" + col6).val('');
                $("#" + id).val('');
                $("#" + rdsid).val('');
                $('#refid_meoc').val('');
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

                    if (datas.s_status == 'Occurrence') {
                        $('#cal_1' + tabname).val(datas.s_col_1);
                        $('#cal_2' + tabname).val(datas.s_col_2);
                        $('#cal_4' + tabname).val(datas.s_col_3);
                        $('#cal_5' + tabname).val(datas.s_col_4);
                        // $('#cal_5').val(datas.s_col_5)
                        $('#calid' + tabname).val(id);
                    }
                    if (datas.s_status == 'Non-Detection') {
                        let output = tabname.substring(2);
                        $('#cal_o_1' + output).val(datas.s_col_1);
                        $('#cal_o_2' + output).val(datas.s_col_2);
                        $('#cal_o_4' + output).val(datas.s_col_3);
                        $('#cal_o_5' + output).val(datas.s_col_4);
                        // $('#cal_5').val(datas.s_col_5)
                        $('#calid_o' + output).val(id);
                    }

                }
                if (type == 'MEOC') {
                    $('#meoc_1').val(datas.s_col_1);
                    $('#meoc_2').val(datas.s_col_2);
                    $('#meoc_3').val(datas.s_col_3);
                    $('#meoc_4').val(datas.s_col_4);
                    $('#meoc_5').val(datas.s_col_5);
                    $("#meoc_6").val(datas.s_col_6);
                    $('#meoid').val(id);
                    $('#refid_meoc').val(id);
                }
                if (type == 'PRE') {
                    $('#pre_1').val(datas.s_col_1);
                    $('#pre_2').val(datas.s_col_2);
                    $('#pre_3').val(datas.s_col_3);
                    $('#pre_4').val(datas.s_col_4);
                    $('#pre_5').val(datas.s_col_5);
                    $('#preid').val(id);
                }
                if (type == 'RDS') {
                    $('#rds_1').val(datas.s_col_1);
                    $('#s_reviw_detail').val(datas.s_reviw_detail);
                    $('#rds_2').val(datas.s_col_2);
                    $('#rds_3').val(datas.s_col_3);
                    $('#rds_4').val(datas.s_col_4);
                    $('#rds_5').val(datas.s_col_5);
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

window.getCalData = function (type, id) {
    var correct_data = '';

    document.getElementById('meoc_1').innerHTML = '';
    $("#meoc_1").append("<option label='Select Corrective Actions'></option>")//n_cust_id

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
            if (results.length > 0) {
                $.each(results, function (i, attribute) {
                    $("#meoc_1").append('<option value="' + attribute.corrective_action + '">' + attribute.corrective_action + '</option>')//n_cust_id
                });
            }
            else {
                $('#meoc_1').html("");
                $('#meoc_1').append('<option selected="selected" disabled>NA</option>')
            }
            //correct_data +='<option value="'+datas[i].s_col_2+'">'+datas[i].s_col_2+'</option>';
        }
    })
};

window.getTargetDate = function (data) {
    try {
        var index = CalTarget_data.findIndex(x => x.corrective_action == data.value);
        var tdate = CalTarget_data[index].tdate;
        $("#meoc_2").val(tdate);
        $("#refid_meoc").val(CalTarget_data[index].s_col_7);
    } catch (error) {
        alert(error);
    }
};

window.DeleteRow = function (id) {
    data = {
        id: id
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/deleteRawTable",
        data: JSON.stringify(data),
        dataType: 'json',
        success: function (results) {
            getDetailTable($("#Ncp_ref").text());
        }
    });
};

window.Add = function (type, k) {

    if ($(`#cause${k}_${type}`).val() === '' || $(`#causetick${k}_${type}`).is(':checked') === false || $(`#validating_res${k}_${type}`).val() === '' || $(`#status_${k}_${type} option:selected`).val() === 'Select Type') {
        return alert('Fields cannot be empty...');
    }
    const cause1 = $(`#causetick${k}_${type}`).is(':checked') == true ? 1 : 0;
    const val1 = $(`#cause${k}_${type}`).val();
    const val2 = $(`#validating_res${k}_${type}`).val();
    const sts = $(`#status_${k}_${type} option:selected`).val();
    const tab_name = $('#tab_name_save').val();
    var formData = {
        val1: val1,
        val2: val2,
        sts: sts,
        k: k,
        tab_name: tab_name,
        type: type,
        uid: localStorage.getItem("uid"),
        id: $("#n_qly_details_no_id").val(),
        ncp_ref: $("#s_ncp_no_id").val(),
        concate_val: cause1 + ';' + val1 + ';' + val2 + ';' + sts
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/update_cause_validation",
        data: JSON.stringify(formData),
        dataType: 'json',
        success: function (results) {
            if (results.message !== undefined) {
                alert(results.message)
            } else {
                alert("Data Added Successfully");
            }
            console.log(results)
        }
    });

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
                    tbody_create_team_ += "<tr>";
                    tbody_create_team_ += "<td>" + data[i].s_user_name + "</td>";
                    tbody_create_team_ += "<td>" + data[i].s_dept + "</td>";
                    tbody_create_team_ += "<td>" + data[i].s_area + "</td>";
                    tbody_create_team_ += "<td>" + data[i].s_date + "</td>";
                    tbody_create_team_ += "<td><button type='button' class='btn btn-danger btn-sm' onclick='rm_user(" + data[i].n_user_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;";
                    tbody_create_team_ += '<button type="button" class="btn btn-primary btn-sm" onclick="get_user(' + data[i].n_user_no + ')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></td>';
                    tbody_create_team_ += "</tr>";
                } else {
                    tbody_sign_off += "<tr>";
                    tbody_sign_off += "<td>" + data[i].s_user_name + "</td>";
                    tbody_sign_off += "<td>" + data[i].s_area + "</td>";
                    tbody_sign_off += "<td><button type='button' class='btn btn-danger btn-sm' onclick='rm_user(" + data[i].n_user_no + ")'><i class='glyphicon glyphicon-trash' aria-hidden='true'></i></button> &nbsp;"
                    tbody_sign_off += '<button type="button" class="btn btn-primary btn-sm" onclick="get_user(' + data[i].n_user_no + ')"><i class="glyphicon glyphicon-edit" aria-hidden="true"></i></td>'
                    tbody_sign_off += "</tr>";
                }
            }

            document.getElementById("tbody_create_team").innerHTML = tbody_create_team_;
            document.getElementById("mem_tbl").innerHTML = tbody_sign_off;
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
        var formData = {
            col1: $('#' + col1).val(), // username/
            col2: $('#' + col2).val(),// depart
            col3: $('#' + col3).val(),//plant
            col4: $('#' + col4).val(),//plant
            col5: $('#' + col5).val(),//plant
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
                $('#' + col1).val("");
                $('#' + col2).val("");
                $('#' + col3).val("");
                $('#' + col5).val("");
                $('#' + user_no).val("");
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
                $("#col1").val(datas.s_user_name);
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

window.updateRow = function (sqnId, upDateId) {
    var why = $("#rc_1" + sqnId).val();
    var desc = $("#rc_2" + sqnId).val();

    if (why == "Why 1" && desc == "") {
        return alert("Please fill up description..");
    }
    if (why == "Why 2" && desc == "") {
        return alert("Please fill up description..");
    }
    if (why == "Why 3" && desc == "") {
        return alert("Please fill up description..");
    }
    if (why == "Why 4" && desc == "") {
        return alert("Please fill up description..");
    }
    if (why == "Why 5" && desc == "") {
        return alert("Please fill up description..");
    }

    if ($("#totalTime").val() === ' ' || $("#totalTime").val() === '' || $("#totalTime").val() === undefined || $("#totalTime").val() === null) {
        var d = new Date();
        var day = ("0" + d.getDate()).slice(-2);
        var mnth = ("0" + (d.getMonth() + 1)).slice(-2);
        var yr = d.getFullYear();
        $("#totalTime").val(yr + "-" + mnth + "-" + day);

    } else {
        $("#totalTime").val();
    }
    //if(why == undefined && why == '')  Select Why ?
    data = {
        why: why,
        desc: desc,
        upDateId: upDateId,
        id: id[1],
        s_tym: $("#totalTime").val()
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/updateRawTable",
        data: JSON.stringify(data),
        dataType: 'json',
        success: function (results) {
            $("#totalTime").val('');
            getDetailTable($("#Ncp_ref").text())
        }
    })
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
            }
        })
    }

};

window.saveRootCause = function (textareaid, field_id, id, datas) {

    var k = true;
    if (id != 1) {
        if (confirm("Please reconfirm that all the causes are properly identified. THANKS !!!!")) {
            k = true;
        } else {
            k = false;
            return;
        }
    } else if (id == 1) {
        if (confirm("Please note:                                                                            All the data related to this cause, will be remove out from the next subsequent tabs till D6. Click OK to continue and submit details in next tabs till D6, for the updated Cause.Thanks .")) {
            k = true;
            $("#" + textareaid).val("");
            $('#' + field_id).prop('checked', false);
        } else {
            k = false;
            return;
        }
    } else {
        return alert("Somthing Went Wrong");
    }
    if (k === true) {
        try {
            var causes = [];
            var causetick1 = $("#causetick1").is(':checked') == true ? 1 : 0;
            var causetick2 = $("#causetick2").is(':checked') == true ? 1 : 0;
            var causetick3 = $("#causetick3").is(':checked') == true ? 1 : 0;
            var causetick4 = $("#causetick4").is(':checked') == true ? 1 : 0;
            var causetick5 = $("#causetick5").is(':checked') == true ? 1 : 0;
            var causetick6 = $("#causetick6").is(':checked') == true ? 1 : 0;
            var causetick7 = $("#causetick7").is(':checked') == true ? 1 : 0;
            var causetick8 = $("#causetick8").is(':checked') == true ? 1 : 0;
            var causetick9 = $("#causetick9").is(':checked') == true ? 1 : 0;
            var causetick10 = $("#causetick10").is(':checked') == true ? 1 : 0;
            var causetick11 = $("#causetick11").is(':checked') == true ? 1 : 0;
            var causetick12 = $("#causetick12").is(':checked') == true ? 1 : 0;
            var causetick13 = $("#causetick13").is(':checked') == true ? 1 : 0;
            var causetick14 = $("#causetick14").is(':checked') == true ? 1 : 0;
            var causetick15 = $("#causetick15").is(':checked') == true ? 1 : 0;
            var causetick16 = $("#causetick16").is(':checked') == true ? 1 : 0;
            var causetick17 = $("#causetick17").is(':checked') == true ? 1 : 0;
            var causetick18 = $("#causetick18").is(':checked') == true ? 1 : 0;
            if (causetick1 == 1) {
                causes.push($("#cause1").val() + "+:+" + $("#head1").text());
            }

            if (causetick2 == 1) {
                causes.push($("#cause2").val() + "+:+" + $("#head1").text());
            }

            if (causetick3 == 1) {
                causes.push($("#cause3").val() + "+:+" + $("#head1").text());
            }

            if (causetick4 == 1) {
                causes.push($("#cause4").val() + "+:+" + $("#head2").text());
            }

            if (causetick5 == 1) {
                causes.push($("#cause5").val() + "+:+" + $("#head2").text());
            }

            if (causetick6 == 1) {
                causes.push($("#cause6").val() + "+:+" + $("#head2").text());
            }

            if (causetick7 == 1) {
                causes.push($("#cause7").val() + "+:+" + $("#head3").text());
            }

            if (causetick8 == 1) {
                causes.push($("#cause8").val() + "+:+" + $("#head3").text());
            }

            if (causetick9 == 1) {
                causes.push($("#cause9").val() + "+:+" + $("#head3").text());
            }

            if (causetick10 == 1) {
                causes.push($("#cause10").val() + "+:+" + $("#head4").text());
            }

            if (causetick11 == 1) {
                causes.push($("#cause11").val() + "+:+" + $("#head4").text());
            }

            if (causetick12 == 1) {
                causes.push($("#cause12").val() + "+:+" + $("#head4").text());
            }

            if (causetick13 == 1) {
                causes.push($("#cause13").val() + "+:+" + $("#head5").text());
            }

            if (causetick14 == 1) {
                causes.push($("#cause14").val() + "+:+" + $("#head5").text());
            }

            if (causetick15 == 1) {
                causes.push($("#cause15").val() + "+:+" + $("#head5").text());
            }

            if (causetick16 == 1) {
                causes.push($("#cause16").val() + "+:+" + $("#head6").text());
            }

            if (causetick17 == 1) {
                causes.push($("#cause17").val() + "+:+" + $("#head6").text());
            }

            if (causetick18 == 1) {
                causes.push($("#cause18").val() + "+:+" + $("#head6").text());
            }

            var data = {
                results: rootVals,
                head1: $("#head1").text(),//123
                head2: $("#head2").text(),//456
                head3: $("#head3").text(),//789
                head4: $("#head4").text(),//101112
                head5: $("#head5").text(),//131415
                head6: $("#head6").text(),//161718
                cause1: $("#cause1").val() + ";" + causetick1,
                cause2: $("#cause2").val() + ";" + causetick2,
                cause3: $("#cause3").val() + ";" + causetick3,
                cause4: $("#cause4").val() + ";" + causetick4,
                cause5: $("#cause5").val() + ";" + causetick5,
                cause6: $("#cause6").val() + ";" + causetick6,
                cause7: $("#cause7").val() + ";" + causetick7,
                cause8: $("#cause8").val() + ";" + causetick8,
                cause9: $("#cause9").val() + ";" + causetick9,
                cause10: $("#cause10").val() + ";" + causetick10,
                cause11: $("#cause11").val() + ";" + causetick11,
                cause12: $("#cause12").val() + ";" + causetick12,
                cause13: $("#cause13").val() + ";" + causetick13,
                cause14: $("#cause14").val() + ";" + causetick14,
                cause15: $("#cause15").val() + ";" + causetick15,
                cause16: $("#cause16").val() + ";" + causetick16,
                cause17: $("#cause17").val() + ";" + causetick17,
                cause18: $("#cause18").val() + ";" + causetick18,
                cause19: $("#cause19").val(),
                causes: causes,
                s_type: "RCN",
                ncp_ref: $('#Ncp_ref').text(),
                causes_new: datas
            };
            $.ajax({
                type: "POST",
                contentType: "application/json",
                url: "/qlPro/saveRootCause",
                data: JSON.stringify(data),
                dataType: 'json',
                success: function (results) {

                    if (results.msg == "success") {
                        alert("Record save successfully!!!!");
                        $("#li_3").removeClass('disabled');
                        getDetailTable($('#Ncp_ref').text());
                        get_5_last_cause_libarary(); // Nitesh for referesh the cause lib
                    } else {
                        alert("Records not saved..");
                    }
                },
                complete: function (res) {
                    remove_spinner(".spiner");
                    btn_enable('.prepare_btn');
                }
            });
        } catch (err) {
            console.log(err);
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
                    let chk = arrIds.map(function (e) { return e.s_col_25; }).indexOf(ids);

                    if (results[i].s_col_25 && chk == -1) {

                        obj.s_col_25 = ids;
                        obj.vall = results[i].s_col_25;
                        arrIds.push(obj);
                        obj = {};
                    }

                    htmls += '<li class="list-group-item"><label class="checkbox-inline"><input type="checkbox" name="RC_chbox" id="' + ids + '" value="' + results[i].n_qly_details_no + '" checked>' + results[i].s_col_1 + '|' + results[i].s_type_seq_no + '</label></li>';// onclick=makeArrayFinalRC(' + ids + ',this)
                }
                htmls += '</ul>';


                document.getElementById("chk_RC").innerHTML = htmls;
                getBindCall_(arrIds);
            }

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
    var valss = [];
    $('input[name="RC_chbox"]:checked').each(function (i) {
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
    //  if (valss.length > 4) {
    //    return alert("You cant select more than 4 causes...")
    // } else {
    if (sts == 0 && ($('#problemScope').val() == null || $('#problemScope').val() == '')) {
        return alert("Problem Scope Should not be Blank....!!!!");
    }
    if (sts == 0 && ($('#problemSeverity').val() == null || $('#problemSeverity').val() == '')) {
        return alert("Problem Severity Should not be Blank....!!!!");
    }
    if (confirm("Once you clicked OK, then can't change it any more.")) {
        chk_Cause(valss);
    }

    /* val2=[];
    $('input[name="RC_chbox"]:checked').val().each(function(j){
    val[j] = $(this)
    }) */
    // }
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
if (window.location.search) {

    var ids = window.location.search.split('&');
    var id = ids[1].split("=");
    var dataEd = {
        id: id[1].split(':')[0]
    };

    $.ajax({
        type: "POST",//GET
        contentType: "application/json",
        url: "/qlPro/getByIDQlNoti",//noti_data
        data: JSON.stringify(dataEd), //{'id':id[1]}
        dataType: 'json',
        success: function (results) {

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

            $('#problemScope').val(results[0][0].s_problem_scope);
            $('#problemSeverity').val(results[0][0].s_problem_severity);
            $('#customer').val(results[0][0].s_problem_by_customer);
            $('#other').val(results[0][0].s_problem_by_other);

            //document.getElementById('problemScope').value = results[0][0].s_problem_scope;
            //document.getElementById('problemSeverity').value = results[0][0].s_problem_severity;
            //document.getElementById('customer').value = results[0][0].s_problem_by_customer;
            //document.getElementById('other').value = results[0][0].s_problem_by_other;const date1 = new Date();

            const date1 = new Date(results?.[1]?.[0]?.rc_col_14);
            date1.setHours(0, 0, 0, 0); // Reset to midnight

            const date2 = new Date(results?.[1]?.[0]?.d6_col_3_impli_date);
            date2.setHours(0, 0, 0, 0); // Reset to midnight

            // Calculate difference in days
            const diffInMs = date2 - date1;
            const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
            $("#tym").val(isNaN(diffInDays) || diffInDays === null ? '' : diffInDays);
            $("#totalTime").val(results[0][0].ttl_days);

            //$("#tym").val(results[0][0].s_total_time);
            $("#pcso_31").val(results?.[1]?.[0]?.date_prblm_def ?? "");
            $("#pcso_32").val(results?.[1]?.[0]?.ca_col_2 ?? "");
            $("#pcso_33").val(results?.[1]?.[0]?.rc_col_14 ?? "");
            $("#pcso_34").val(results?.[1]?.[0]?.cal_col_4 ?? "");
            $("#pcso_35").val(results?.[1]?.[0]?.pre_col_4 ?? "");
            $("#pcso_36").val();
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

            let quil, tbl_table;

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

                    let cleanStr = str.replace(/^undefined/, "");

                    let breakdown = JSON.parse(cleanStr);

                    $("#problem_text").val(breakdown.problem_text || "");
                    $("#when_text").val(breakdown.when_text || "");
                    $("#where_text").val(breakdown.where_text || "");
                    $("#impact_text").val(breakdown.impact_text || "");
                    $("#how_detected").val(breakdown.how_detected || "");
                    $("#who_detected").val(breakdown.who_detected || "");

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


            if (window.location.search.substring(9, 8) == '1') {
                display(results[0][0].s_delivery_no);
            } else {
                getBatchByDeli_noChk(results[0][0].s_delivery_no);
            }
        },
        complete: function () {
            getDetailTable($('#Ncp_ref').text());
            get_member_dataT();
            chek_data_RC($('#Ncp_ref').text());
        }
    })
};

var time_type = 1;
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
                                <span class="causetick${k}_${filed_type}_d deleteClass" title='Delete Record' onclick="prepare_root_cuse_data('cause${k}_${filed_type}','causetick${k}_${filed_type}',1)" style="display: none;">X</span>
                                </td>
                                <td><textarea id="cause${k}_${filed_type}" name="cause${k}_${filed_type}" class="form-control input-sm"></textarea></td>
                                <td><textarea id="validating_res${k}_${filed_type}" name="validating_res${k}_${filed_type}" class="form-control input-sm" maxlength="500"></textarea></td>
                            </tr>`;
            $(".tbl_extra_cause").append(more_fb_field);
            if (RCN_RECORD) {
                document.getElementById(`cause${k}_${filed_type}`).value = check_string_val(RCN_RECORD[`s_col_${k}_${filed_type}`], "").split(";")[0];
                if (check_string_val(RCN_RECORD[`s_col_${k}_${filed_type}`], "").split(";")[1] == 1) {
                    $(`#causetick${k}_${filed_type}`).prop("checked", true);
                    $(`#cause${k}_${filed_type}`).prop("disabled", true);
                    $(`.causetick${k}_${filed_type}_d`).show();
                    $(`#causetick${k}_${filed_type}`).hide();
                } else {
                    $(`#cause${k}_${filed_type}`).prop("disabled", false);
                    $(`.causetick${k}_${filed_type}_d`).hide();
                    $(`#causetick${k}_${filed_type}`).show();
                }
            }
        };
        $(".prepare_btn").show();

    } catch (error) {
        alert(error);
        console.log(error);
    }

}


window.prepare_root_cuse_data = function (cause = undefined, causetick = undefined, id = undefined) {
    try {

        add_spinner(".spiner");
        btn_disable('.prepare_btn');
        var type = $(".model_type").text();
        var filed_type = $(".model_extension").text();
        var maxloop = 10;
        var causes = [];
        var data = {}, k = 0;
        $("#" + cause).val("");
        $('#' + causetick).prop('checked', false);
        for (let i = 0; i < maxloop; i++) {
            k = i + 1;
            var causetick = $(`#causetick${k}_${filed_type}`).is(':checked') == true ? 1 : 0;
            if (causetick == 1) {
                causes.push($(`#cause${k}_${filed_type}`).val() + "+:+" + type);
            }
            data[`s_col_${k}_${filed_type}`] = $(`#cause${k}_${filed_type}`).val() + `;${causetick}`;
        };
        data.causes = causes;
        saveRootCause(undefined, undefined, undefined, data);
    } catch (error) {
        alert(error);
        console.log(error);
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
    var ncp_no = $("#Ncp_ref").text();
    $.ajax({
        type: "POST",
        url: "/qlPro/get_5_last_cause_libarary",
        data: { 's_ncp_no': ncp_no },
        dataType: 'json',
        beforeSend: function () {
            $("#mat").html("");
            $("#mac").html("");
            $("#man").html("");
            $("#meth").html("");
            $("#meas").html("");
            $("#mnat").html("");
        },
        success: function (results) {

            var html_tr = ``, filed_type = '', k = 0, a = 0, b = 0, c = 0, d = 0, e = 0, vl = 0;
            if (results.length == 0) {
                $(".data_list").css("color", "red");
                $(".data_list").text("No Data found.");
                return;
            }
            results.forEach((ele, i) => {
                if (i === 0) {
                    $(".defect_type").text(ele.s_defect_typ);
                };
                var entries = Object.entries(ele);
                for (let j = 0; j < entries.length; j++) {
                    var element = entries[j];
                    // 
                    // material
                    if (element[0].match(`_mat`) == '_mat' || element[0] == 's_col_1_mat' || element[0] == 's_col_10_mat') {
                        k = (k + 1);
                        console.log(element[0]);
                        html_tr = `<tr>
                                        <td>${k}</td>
                                        <td>
                                            <input type="checkbox" name="causetick${k}_mat" id="causetick${k}_mat">
                                        </td>
                                        <td>
                                            <textarea id="cause${k}_mat" name="cause${k}_mat" class="form-control input-sm"></textarea>
                                        </td>`
                        // if(element[0] == `s_col_${k}_mat`){
                        //     html_tr += `<td>
                        //             <textarea id="validating_res${k}_mat" name="validating_res${k}_mat" class="form-control input-sm" maxlength="500"></textarea>   
                        //      </td>`
                        //       $('#validating_res${k}_mat').val(entries[j].split(';')[0])
                        // }else{
                        html_tr += `<td>
                                                <textarea id="validating_res${k}_mat" name="validating_res${k}_mat" class="form-control input-sm" maxlength="500"></textarea>
                                           </td>
                                        // }
                                        <td>
                                            <select id="status_${k}_mat" name="status_${k}_mat" class="form-control input-sm">
                                                <option selected disabled>Select Type</option>
                                                <option value="Occurrence">Occurrence</option>
                                                <option value="Non-Detection">Non-Detection</option>
                                            </select>
                                        </td>
                            
                                        <td>
                                           <button onclick="Add('mat', ${k})" class='btn btn-sm btn-info'>Add</button>
                                        </td>
                                    </tr>`;

                        if (entries[j][0].match(`_mat`) == '_mat') {
                            vl = (vl + 1)
                            if (entries[j][1] != null) {
                                $(`#validating_res${vl}_mat`).val(entries[j][1].split(';')[2]);
                                $(`#status_${vl}_mat`).val(entries?.[j]?.[1]?.split(';')[3]);
                            }
                        }

                        $("#mat").append(html_tr);
                        bind_data_in_casue_libarasy(element[1], 'mat', k);
                    };
                    // machin
                    if (element[0].match(`_mac`) == '_mac' || element[0] == 's_col_1_mac' || element[0] == 's_col_10_mac') {
                        a = (a + 1);
                        console.log(element[0]);
                        html_tr = `<tr>
                                        <td>${a}</td>
                                        <td>
                                            <input type="checkbox" name="causetick${a}_mac" id="causetick${a}_mac">
                                        </td>
                                        <td>
                                            <textarea id="cause${a}_mac" name="cause${a}_mac" class="form-control input-sm"></textarea>
                                        </td>
                                        <td>
                                            <textarea id="validating_res${a}_mac" name="validating_res${a}_mac" class="form-control input-sm" maxlength="500"></textarea>
                                        </td>
                                         <td>
                                            <select id="status_${a}_mac" name="status_${a}_mac" class="form-control input-sm">
                                                <option selected disabled>Select Type</option>
                                                <option val='Occurrence'>Occurrence</option>
                                                <option val='Non-Detection'>Non-Detection</option>
                                            </select>
                                        </td>
                                        <td>
                                           <button onclick="Add('mac', ${a})" class='btn btn-sm btn-info'>Add</button>
                                        </td>
                                    </tr>`;
                        if (entries[j][0].match(`_mac`) == '_mac') {
                            vl = (vl + 1)
                            if (entries[j][1] != null) {
                                $(`#validating_res${vl}_mac`).val(entries[j][1].split(';')[2]);
                                $(`#status_${vl}_mac`).val(entries?.[j]?.[1]?.split(';')[3]);
                            }
                        }
                        $("#mac").append(html_tr);
                        bind_data_in_casue_libarasy(element[1], 'mac', a);
                    };
                    // man
                    if (element[0].match(`_man`) == '_man' || element[0] == 's_col_1_man' || element[0] == 's_col_10_man') {
                        b = (b + 1);
                        console.log(element[0]);
                        html_tr = `<tr>
                                        <td>${b}</td>
                                        <td>
                                            <input type="checkbox" name="causetick${b}_man" id="causetick${b}_man">
                                        </td>
                                        <td>
                                            <textarea id="cause${b}_man" name="cause${b}_man" class="form-control input-sm"></textarea>
                                        </td>
                                        <td>
                                            <textarea id="validating_res${b}_man" name="validating_res${b}_man" class="form-control input-sm" maxlength="500"></textarea>
                                        </td>
                                         <td>
                                            <select id="status_${b}_man" name="status_${b}_man" class="form-control input-sm">
                                                <option selected disabled>Select Type</option>
                                                <option val='Occurrence'>Occurrence</option>
                                                <option val='Non-Detection'>Non-Detection</option>
                                            </select>
                                        </td>
                                        <td>
                                           <button onclick="Add('man', ${b})" class='btn btn-sm btn-info'>Add</button>
                                        </td>
                                    </tr>`;
                        if (entries[j][0].match(`_man`) == '_man') {
                            vl = (vl + 1)
                            if (entries[j][1] != null) {
                                $(`#validating_res${vl}_man`).val(entries[j][1].split(';')[2]);
                                $(`#status_${vl}_man`).val(entries?.[j]?.[1]?.split(';')[3]);
                            }
                        }
                        $("#man").append(html_tr);
                        bind_data_in_casue_libarasy(element[1], 'man', b);
                    };
                    // method
                    if (element[0].match(`_meth`) == '_meth' || element[0] == 's_col_1_meth' || element[0] == 's_col_10_meth') {
                        c = (c + 1);
                        console.log(element[0]);
                        html_tr = `<tr>
                                        <td>${c}</td>
                                        <td>
                                            <input type="checkbox" name="causetick${c}_meth" id="causetick${c}_meth">
                                        </td>
                                        <td>
                                            <textarea id="cause${c}_meth" name="cause${c}_meth" class="form-control input-sm"></textarea>
                                        </td>
                                        <td>
                                            <textarea id="validating_res${c}_meth" name="validating_res${c}_meth" class="form-control input-sm" maxlength="500"></textarea>
                                        </td>
                                        <td>
                                            <select id="status_${c}_meth" name="status_${c}_meth" class="form-control input-sm">
                                                <option selected disabled>Select Type</option>
                                                <option val='Occurrence'>Occurrence</option>
                                                <option val='Non-Detection'>Non-Detection</option>
                                            </select>
                                        </td>
                                        <td>
                                           <button onclick="Add('meth', ${c})" class='btn btn-sm btn-info'>Add</button>
                                        </td>
                                    </tr>`;
                        if (entries[j][0].match(`_meth`) == '_meth') {
                            vl = (vl + 1)
                            if (entries[j][1] != null) {
                                $(`#validating_res${vl}_meth`).val(entries[j][1].split(';')[2]);
                                $(`#status_${vl}_meth`).val(entries?.[j]?.[1]?.split(';')[3]);
                            }
                        }
                        $("#meth").append(html_tr);
                        bind_data_in_casue_libarasy(element[1], 'meth', c);
                    };
                    // measermanet
                    if (element[0].match(`_meas`) == '_meas' || element[0] == 's_col_1_meas' || element[0] == 's_col_10_meas') {
                        d = (d + 1);
                        console.log(element[0]);
                        html_tr = `<tr>
                                        <td>${d}</td>
                                        <td>
                                            <input type="checkbox" name="causetick${d}_meas" id="causetick${d}_meas">
                                        </td>
                                        <td>
                                            <textarea id="cause${d}_meas" name="cause${d}_meas" class="form-control input-sm"></textarea>
                                        </td>
                                        <td>
                                            <textarea id="validating_res${d}_meas" name="validating_res${d}_meas" class="form-control input-sm" maxlength="500"></textarea>
                                        </td>
                                        <td>
                                            <select id="status_${d}_meas" name="status_${d}_meas" class="form-control input-sm">
                                                <option selected disabled>Select Type</option>
                                                <option val='Occurrence'>Occurrence</option>
                                                <option val='Non-Detection'>Non-Detection</option>
                                            </select>
                                        </td>
                                        <td>
                                           <button onclick="Add('meas', ${d})" class='btn btn-sm btn-info'>Add</button>
                                        </td>
                                    </tr>`;
                        if (entries[j][0].match(`_meas`) == '_meas') {
                            vl = (vl + 1)
                            if (entries[j][1] != null) {
                                $(`#validating_res${vl}_meas`).val(entries[j][1].split(';')[2]);
                                $(`#status_${vl}_meas`).val(entries?.[j]?.[1]?.split(';')[3]);
                            }
                        }
                        $("#meas").append(html_tr);

                        bind_data_in_casue_libarasy(element[1], 'meas', d);
                    }
                    // mother nature
                    if (element[0].match(`_mnat`) == '_mnat' || element[0] == 's_col_1_mnat' || element[0] == 's_col_10_mnat') {
                        e = (e + 1);
                        console.log(element[0]);
                        html_tr = `<tr>
                                        <td>${e}</td>
                                        <td>
                                            <input type="checkbox" name="causetick${e}_mnat" id="causetick${e}_mnat">
                                        </td>
                                        <td>
                                            <textarea id="cause${e}_mnat" name="cause${e}_mnat" class="form-control input-sm"></textarea>
                                        </td>
                                        <td>
                                            <textarea id="validating_res${e}_mnat" name="validating_res${e}_mnat" class="form-control input-sm" maxlength="500"></textarea>
                                        </td>
                                        <td>
                                            <select id="status_${e}_mnat" name="status_${e}_mnat" class="form-control input-sm">
                                                <option selected disabled>Select Type</option>
                                                <option val='Occurrence'>Occurrence</option>
                                                <option val='Non-Detection'>Non-Detection</option>
                                            </select>
                                        </td>
                                        <td>
                                           <button onclick="Add('mnat', ${e})" class='btn btn-sm btn-info'>Add</button>
                                        </td>
                                    </tr>`;

                        if (entries[j][0].match(`_mnat`) == '_mnat') {
                            vl = (vl + 1)
                            if (entries[j][1] != null) {
                                $(`#validating_res${vl}_mnat`).val(entries[j][1].split(';')[2]);
                                $(`#status_${vl}_mnat`).val(entries?.[j]?.[1]?.split(';')[3]);
                            }
                        }
                        $("#mnat").append(html_tr);

                        bind_data_in_casue_libarasy(element[1], 'mnat', e);
                    }

                }

            });
        },
        error: function (error) {
            console.log(error);
            alert(error_handling(error))
        },
        complete: function (res) {
        }
    });
};


window.bind_data_in_casue_libarasy = function (value, filed_type, k) {
    // 
    if (check_string_val(value, "")) {
        document.getElementById(`cause${k}_${filed_type}`).value = check_string_val(value, "").split(";")[0];
        if (check_string_val(value, "").split(";")[0] == 1) {
            $(`#causetick${k}_${filed_type}`).prop("checked", true);
        } else {

        }
        $(`#cause${k}_${filed_type}`).prop("disabled", true);
        if (value.includes(';')) {
            $(`#cause${k}_${filed_type}`).val(value.split(';')[1]);
        }
        $(`#validating_res${k}_${filed_type}`).val(value.split(';')[2]);
        $(`#status_${k}_${filed_type}`).val(value.split(';')[3]);
        // $(`#causetick${k}_${filed_type}`).prop("disabled", true); 
    }
}

setTimeout(() => {
    get_5_last_cause_libarary();
}, 4000);
get_empoyee();

$(function () {
    $("#tabs_menu").tabs({
        activate: function (event, ui) {
            // 
            // Get the tab name (text inside the <a>)
            var tabName = ui.newTab.find("a").text();
            $('#tab_name_save').val(tabName)

            console.log("Selected Tab Name: " + tabName);
        }
    });
});