var rootdata = [];
var whys = [];
var whys1 = [];
var whys2 = [];
var col_v;
if (window.location.search) {

    var ids = window.location.search.split('_');
    //var id = ids[1].split("=");
    //var ncpno = id[1].split(':');
    var dataEd = {
        id: ids[1]
    }

    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/getByIDQlNoti",
        data: JSON.stringify(dataEd),
        dataType: 'json',
        success: function (results) {

            document.getElementById('NCP_ref').innerHTML = results.s_ncp_no;
            document.getElementById('NCP_ref_date').innerHTML = results.d_cmplt_rcv_date;
            document.getElementById('s_loc_no').innerHTML = results.Plant_name;
            document.getElementById('complt_descri').innerHTML = results.s_defect_text;

            document.getElementById('s_compl_on_mat_code').innerHTML = results.s_compl_on_mat_code;
            document.getElementById('s_compl_on_mat_desc').innerHTML = results.s_compl_on_mat_desc;
            document.getElementById('s_delivery_no').innerHTML = results.s_delivery_no;
            document.getElementById('s_cust_name').innerHTML = results.s_cust_name;
            $("#t_time").val(results.s_total_time);

            if (results.s_problem_scope == 'New') {
                document.getElementById('new').innerHTML = 'X';
            } else if (results.s_problem_scope == 'Existing') {
                document.getElementById('exixting').innerHTML = 'X';
            } else if (results.s_problem_scope == 'Reopened') {
                document.getElementById('reopened').innerHTML = 'X';
            }

            if (results.s_problem_severity == 'Safety') {
                document.getElementById('safety').innerHTML = 'X';
            } else if (results.s_problem_severity == 'Regulatory') {
                document.getElementById('regularity').innerHTML = 'X';
            } else if (results.s_problem_severity == 'Functional') {
                document.getElementById('functional').innerHTML = 'X';
            } else if (results.s_problem_severity == 'Asthetic') {
                document.getElementById('aesthetic').innerHTML = 'X';
            } else if (results.s_problem_severity == 'Others') {
                document.getElementById('others').innerHTML = 'X';
            }
            document.getElementById('print').innerHTML = results.s_problem_in_house;
            document.getElementById('cust').innerHTML = results.s_problem_by_customer;
            document.getElementById('other').innerHTML = results.s_problem_by_other;
            document.getElementById('ppm').innerHTML = results.s_present_ppm;
            document.getElementById('audit').innerHTML = results.s_pro_audit_rating_score;

            document.getElementById("editor_data").innerHTML = results.s_problem_defination;

            if (results.s_root_analysis != null) {
                var dataChkroot = results.s_root_analysis.split(',');
                $("#chkROOT").prop("checked", (dataChkroot[0] == 1) ? true : false);
                $("#chkB").prop("checked", (dataChkroot[1] == 1) ? true : false);
                $("#chkPPA").prop("checked", (dataChkroot[2] == 0) ? true : false);
                $("#chkHIs").prop("checked", (dataChkroot[3] == 0) ? true : false);
                $("#chkIFB").prop("checked", (dataChkroot[4] == 1) ? true : false);
                $("#chkSPP").prop("checked", (dataChkroot[5] == 0) ? true : false);
                $("#chkCCC").prop("checked", (dataChkroot[6] == 0) ? true : false);
            }
            getDetailTable(results.s_ncp_no);
            get_member_data(results.s_ncp_no);
            batchdata(results.s_delivery_no);
        },
        complete: function () {
            $("input[data-formula='e=mc^2']").prop("type", "hidden");
        }
    })
};

window.getDetailTable = function (id) {

    data = {
        id: id
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/getDetailTable",
        data: JSON.stringify(data),
        dataType: 'json',
        success: function (results) {
            datas = results;
            console.log(datas);
            var tbody = '';
            var tbody_2 = '';
            var tbody_3 = '';
            var tbody_4 = '';
            var tbody_5 = '';
            //var tbody_6 = '';
            var tbody_7 = '';
            var srdata = '', stpdata = '', sppdata = '', sopdata = '', hmpdata = '', spcdata = '', othdata = '';
            var k = 0;

            var flag = false; var s = 0;
            for (i = 0; i < datas.length; i++) {

                if (datas[i].s_type == 'CA') {
                    k = k + 1;

                    var ca_target_date = (datas[i].s_col_2 == '' ? '' : new Date(datas[i].s_col_2).toLocaleDateString());
                    var ca_actul_cmplt_date = (datas[i].s_col_4 == '' ? '' : new Date(datas[i].s_col_4).toLocaleDateString());

                    tbody += "<tr>"
                    tbody += "<td colspan='4' id='noalign'>" + k + " | " + datas[i].s_reviw_detail + "</td>"
                    tbody += "<td colspan='2'>" + datas[i].s_col_1 + "</td>"
                    tbody += "<td colspan='2'>" + ca_target_date + "</td>"
                    tbody += "<td colspan='2'>" + datas[i].s_col_3 + "</td>"
                    tbody += "<td colspan='2'>" + ca_actul_cmplt_date + "</td>"
                    tbody += "</tr>"

                } else if (datas[i].s_type == 'RC') {

                    rootdata.push(datas[i]);
                    if (datas[i].s_col_25 == '1') {
                        if (datas[i].s_col_2 == 'Why 1') {
                            if (whys.indexOf(datas[i].s_col_2) == -1) {
                                whys.push(datas[i].s_col_2);

                                tbody_2 += "<tr id='w1'>"
                                tbody_2 += "<td>" + datas[i].s_col_2 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_3);
                        }
                        if (datas[i].s_col_4 == 'Why 2') {
                            if (whys.indexOf(datas[i].s_col_4) == -1) {
                                whys.push(datas[i].s_col_4);

                                tbody_2 += "<tr id='w2'>"
                                tbody_2 += "<td>" + datas[i].s_col_4 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_5)
                        }
                        if (datas[i].s_col_6 == 'Why 3') {
                            if (whys.indexOf(datas[i].s_col_6) == -1) {
                                whys.push(datas[i].s_col_6);

                                tbody_2 += "<tr id='w3'>"
                                tbody_2 += "<td>" + datas[i].s_col_6 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_7);
                        }
                        if (datas[i].s_col_8 == 'Why 4') {
                            if (whys.indexOf(datas[i].s_col_8) == -1) {
                                whys.push(datas[i].s_col_8);

                                tbody_2 += "<tr id='w4'>"
                                tbody_2 += "<td>" + datas[i].s_col_8 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_9);
                        }
                        if (datas[i].s_col_10 == 'Why 5') {
                            if (whys.indexOf(datas[i].s_col_10) == -1) {
                                whys.push(datas[i].s_col_10);

                                tbody_2 += "<tr id='w5'>"
                                tbody_2 += "<td>" + datas[i].s_col_10 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_11);
                        }
                        if (datas[i].s_col_12 == 'Why 6') {
                            if (whys.indexOf(datas[i].s_col_12) == -1) {
                                whys.push(datas[i].s_col_12);

                                tbody_2 += "<tr id='w6'>"
                                tbody_2 += "<td>" + datas[i].s_col_12 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_13);

                        }
                        if (datas[i].s_col_14 == 'Why 7') {
                            if (whys.indexOf(datas[i].s_col_14) == -1) {
                                whys.push(datas[i].s_col_14);

                                tbody_2 += "<tr id='w7'>"
                                tbody_2 += "<td>" + datas[i].s_col_14 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_15);
                        }
                        if (datas[i].s_col_16 == 'Why 8') {
                            if (whys.indexOf(datas[i].s_col_16) == -1) {
                                whys.push(datas[i].s_col_16);

                                tbody_2 += "<tr id='w8'>"
                                tbody_2 += "<td>" + datas[i].s_col_16 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_17);
                        }
                        if (datas[i].s_col_18 == 'Why 9') {
                            if (whys.indexOf(datas[i].s_col_18) == -1) {
                                whys.push(datas[i].s_col_18);

                                tbody_2 += "<tr id='w9'>"
                                tbody_2 += "<td>" + datas[i].s_col_18 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_19);
                        }
                        if (datas[i].s_col_20 == 'Why 10') {
                            if (whys.indexOf(datas[i].s_col_20) == -1) {
                                whys.push(datas[i].s_col_20);

                                tbody_2 += "<tr id='w10'>"
                                tbody_2 += "<td>" + datas[i].s_col_20 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_21);
                        }
                        if (datas[i].s_col_22 == 'Contribution') {
                            if (whys.indexOf(datas[i].s_col_22) == -1) {
                                whys.push(datas[i].s_col_22);

                                tbody_2 += "<tr id='w11'>"
                                tbody_2 += "<td>" + datas[i].s_col_22 + "</td>"

                                tbody_2 += "</tr>"
                            }
                            whys1.push(datas[i].s_col_23);
                        }
                    }

                    if (rootdata.length == 3) {
                        col_v = 3;
                    } else if (rootdata.length == 2) {
                        col_v = 5;
                    } else if (rootdata.length == 1) {
                        col_v = 11;
                    }


                } else if (datas[i].s_type == 'CAL') {

                    var cal_target_date = (datas[i].s_col_4 == '' ? '' : new Date(datas[i].s_col_4).toLocaleDateString());

                    if (whys1.indexOf(datas[i].s_col_1) > -1) {
                        tbody_3 += "<tr>"
                        tbody_3 += "<td colspan='4' id='noalign'>" + datas[i].s_col_1 + "</td>"
                        tbody_3 += "<td colspan='6' id='noalign'>" + datas[i].s_col_2 + "</td>"
                        tbody_3 += "<td id='noalign'>" + datas[i].s_col_3 + "</td>"
                        tbody_3 += "<td colspan='2'>" + cal_target_date + "</td>"
                        tbody_3 += "</tr>"
                        whys2.push(datas[i].s_col_2);
                    }

                } else if (datas[i].s_type == 'MEOC') {

                    var meoc_target_date = (datas[i].s_col_2 == '' ? '' : new Date(datas[i].s_col_2).toLocaleDateString());
                    var meoc_actul_comlt_date = (datas[i].s_col_3 == '' ? '' : new Date(datas[i].s_col_3).toLocaleDateString());
                    var meoc_review_date = (datas[i].s_col_5 == '' ? '' : new Date(datas[i].s_col_5).toLocaleDateString());

                    tbody_4 += "<tr>"
                    tbody_4 += "<td colspan='4' id='noalign'>" + datas[i].s_col_1 + "</td>"
                    tbody_4 += "<td colspan='2'>" + meoc_target_date + "</td>"
                    tbody_4 += "<td colspan='2'>" + meoc_actul_comlt_date + "</td>"
                    tbody_4 += "<td colspan='2'>" + datas[i].s_col_4 + "</td>"
                    tbody_4 += "<td colspan='1'>" + meoc_review_date + "</td>"
                    tbody_4 += "<td>" + datas[i].s_col_6 + "</td>"
                    tbody_4 += "</tr>"

                } else if (datas[i].s_type == 'PRE') {

                    var pre_date = (datas[i].s_col_4 == '' ? '' : new Date(datas[i].s_col_4).toLocaleDateString());

                    tbody_5 += "<tr>"
                    tbody_5 += "<td colspan='3'>" + datas[i].s_col_1 + "</td>"
                    tbody_5 += "<td colspan='3'>" + datas[i].s_col_2 + "</td>"
                    tbody_5 += "<td colspan='3'>" + datas[i].s_col_3 + "</td>"
                    tbody_5 += "<td colspan='3'>" + pre_date + "</td>"
                    tbody_5 += "</tr>"
                } else if (datas[i].s_type == 'RDS') {

                    var rds_pln_date = (datas[i].s_col_3 == '' ? '' : new Date(datas[i].s_col_3).toLocaleDateString());
                    var rds_actul_date = (datas[i].s_col_4 == '' ? '' : new Date(datas[i].s_col_4).toLocaleDateString());

                    srdata += "<tr><td colspan='3'>" + datas[i].s_col_1 + "</td>"
                    srdata += "<td>Yes</td>"
                    srdata += "<td colspan='2'>" + datas[i].s_col_2 + "</td>"
                    srdata += "<td colspan='2'>" + datas[i].s_col_3 + "</td>"
                    srdata += "<td colspan='2'>" + datas[i].s_col_4 + "</td>"
                    /*srdata += "<td colspan='2'>" + rds_pln_date + "</td>"
                    srdata += "<td colspan='2'>" + rds_actul_date + "</td>"*/
                    srdata += "<td colspan='2'>" + datas[i].s_col_5 + "</td></tr>"

                } else if (datas[i].s_type == 'PCSO') {

                    var pcso_pln_date = (datas[i].s_col_2 == '' ? '' : new Date(datas[i].s_col_2).toLocaleDateString());
                    var pcso_actul_date = (datas[i].s_col_3 == '' ? '' : new Date(datas[i].s_col_3).toLocaleDateString());

                    tbody_7 += "<tr>";
                    tbody_7 += "<td colspan='5'>" + datas[i].s_col_1 + "</td>";
                    tbody_7 += "<td colspan='5'>" + datas[i].s_col_2 + "</td>";
                    tbody_7 += "<td colspan='3'>" + datas[i].s_col_3 + "</td>";
                    /*tbody_7 += "<td colspan='5'>" + pcso_pln_date + "</td>";
                    tbody_7 += "<td colspan='3'>" + pcso_actul_date + "</td>";*/
                    tbody_7 += "</tr>";

                }
                if (i == datas.length - 1) {
                    flag = true;
                }

            }

            $("#rootData").append(tbody_2);
            if (flag == true) {
                for (var i = 0; i < rootdata.length; i++) {
                    var t = i + 1;
                    if (datas[i].s_col_25 == 1) {

                        $('#cause').append('<th colspan="' + col_v + '" style="background-color: #F0FFFF;">Cause ' + t + '</th>');
                        $('#c_nm').append('<th colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_1 + '</th>');
                        if (whys.indexOf('Why 1') != -1) {
                            if (rootdata[i].s_col_2 == 'Why 1') {
                                $('#w1').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_3 + '</td>');
                            } else {
                                $('#w1').append('<td colspan="' + col_v + '">-</td>');
                            }
                        }
                        if (whys.indexOf('Why 2') != -1) {
                            if (rootdata[i].s_col_4 == 'Why 2') {
                                $('#w2').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_5 + '</td>');
                            } else {
                                $('#w2').append('<td colspan="' + col_v + '">-</td>');
                            }
                        }
                        if (whys.indexOf('Why 3') != -1) {
                            if (rootdata[i].s_col_6 == 'Why 3') {
                                $('#w3').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_7 + '</td>');
                            } else {
                                $('#w3').append('<td colspan="' + col_v + '">-</td>');

                            }
                        }
                        if (whys.indexOf('Why 4') != -1) {
                            if (rootdata[i].s_col_8 == 'Why 4') {
                                $('#w4').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_9 + '</td>');
                            } else {
                                $('#w4').append('<td colspan="' + col_v + '">-</td>');
                            }
                        }
                        if (whys.indexOf('Why 5') != -1) {
                            if (rootdata[i].s_col_10 == 'Why 5') {
                                $('#w5').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_11 + '</td>');
                            } else {
                                $('#w5').append('<td colspan="' + col_v + '">-</td>');
                            }
                        }
                        if (whys.indexOf('Why 6') != -1) {
                            if (rootdata[i].s_col_12 == 'Why 6') {
                                $('#w6').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_13 + '</td>');
                            } else {
                                $('#w6').append('<td colspan="' + col_v + '">-</td>');
                            }
                        }
                        if (whys.indexOf('Why 7') != -1) {
                            if (rootdata[i].s_col_14 == 'Why 7') {
                                $('#w7').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_15 + '</td>');
                            } else {
                                $('#w7').append('<td colspan="' + col_v + '">-</td>');
                            }
                        }
                        if (whys.indexOf('Why 8') != -1) {
                            if (rootdata[i].s_col_16 == 'Why 8') {
                                $('#w8').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_17 + '</td>');
                            } else {
                                $('#w8').append('<td colspan="' + col_v + '">-</td>');
                            }
                        }
                        if (whys.indexOf('Why 9') != -1) {
                            if (rootdata[i].s_col_18 == 'Why 9') {
                                $('#w9').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_19 + '</td>');
                            } else {
                                $('#w9').append('<td colspan="' + col_v + '">-</td>');

                            }
                        }
                        if (whys.indexOf('Why 10') != -1) {
                            if (rootdata[i].s_col_20 == 'Why 10') {
                                $('#w10').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_21 + '</td>');
                            } else {
                                $('#w10').append('<td colspan="' + col_v + '">-</td>');

                            }
                        }
                        if (whys.indexOf('Why 11') != -1) {
                            if (rootdata[i].s_col_22 == 'Contribution') {
                                $('#w11').append('<td colspan="' + col_v + '" id="noalign">' + rootdata[i].s_col_23 + '</td>');
                            } else {
                                $('#w11').append('<td colspan="' + col_v + '">-</td>');
                            }
                        }
                    }
                }
            }

            $("#caData").append(tbody);
            $("#calData").append(tbody_3);
            $("#meocData").append(tbody_4);
            $("#preData").append(tbody_5);

            $("#srdata").append(srdata);
            $("#pcData").append(tbody_7);

        }
    })
};

window.get_member_data = function (id) {
    $.ajax({
        type: "GET",
        contentType: "application/json",
        data: { 'id': id },
        dataType: 'json',
        url: "/qlPro/get_member_data",
        success: function (result) {
            var data = result;
            var tbody = '';

            for (i = 0; i < data.length; i++) {
                if (data[i].s_type != 'CREAETEAM') {
                    tbody += "<tr>";
                    tbody += "<td colspan='6'>" + data[i].s_user_name + "</td>";
                    tbody += "<td colspan='6'>" + data[i].s_area + "</td>";
                    tbody += "</tr>";
                }
            }
            $("#memberData").append(tbody);
        }
    });

};

window.batchdata = function (id) {

    $.ajax({
        type: "GET",
        url: "/qlPro/getBatchByDeli_noChk",
        data: { 'id': id },
        success: function (result) {
            var a = "", i;
            a += "<tr style='background-color: #F0FFFF'>";
            a += "<th colspan='2'>Batch No:</th><th colspan='2'>Production Order Number:</th><th colspan='4'>Work Center Name:</th><th colspan='2'>Complaint from shift:</th><th colspan='2'>Date complaint lot produced:</th>";
            a += "</tr>";
            for (i = 0; i < result.length; i++) {
                a += "<tr><td colspan='2'>" + result[i].s_batch_no + "</td><td colspan='2'>" + result[i].n_prod_ordr_no + "</td><td colspan='4'>" + result[i].s_work_centr_name + "</td><td colspan='2'>" + result[i].s_cmplt_frm_shift + "</td><td colspan='2'>" + result[i].s_date_cmplt_lot_produc + "</td></tr>";
            }
            document.getElementById("batch_detail").innerHTML = a;
        }
    });
};

// Function to bind data to the table using jQuery
function bindTableData(data) {

    // 1. Bind Containment Action Data
    var $containmentTbody = $('#containment_detail');
    $containmentTbody.empty(); // Clear existing data

    if (data.containment && data.containment.length > 0) {
        $.each(data.containment, function (index, item) {
            var row = '<tr>' +
                '<td colspan="3">' + (item.what || '') + '</td>' +
                '<td colspan="3">' + (item.who || '') + '</td>' +
                '<td colspan="3">' + (item.when || '') + '</td>' +
                '<td colspan="3">' + (item.remarks || '') + '</td>' +
                '</tr>';
            $containmentTbody.append(row);
        });
    }

    // 2. Bind Root Cause Data
    if (data.root_cause) {
        // Non-Detection
        $('#root_cause_man_detection_detail').text(data.root_cause.non_detection || '');

        // Occurrence
        $('#root_cause_occurrence_detail').text(data.root_cause.occurrence || '');
    }

    // 3. Bind Corrective Action Data
    // Note: Your data has "corrective" as array, but table has two sections
    // I'll handle both Non-Detection and Occurrence from the corrective array

    var $correctiveNonDetectionTbody = $('#corrective_man_detection_detail');
    var $correctiveOccurrenceTbody = $('#corrective_occurrence_detail');

    $correctiveNonDetectionTbody.empty();
    $correctiveOccurrenceTbody.empty();

    if (data.corrective && data.corrective.length > 0) {
        // Split corrective actions if you have a way to distinguish them
        // For now, I'll add all to occurrence section
        $.each(data.corrective, function (index, item) {
            var row = '<tr>' +
                '<td colspan="3">' + (item.what || '') + '</td>' +
                '<td colspan="3">' + (item.who || '') + '</td>' +
                '<td colspan="3">' + (item.when || '') + '</td>' +
                '<td colspan="3">' + (item.remarks || '') + '</td>' +
                '</tr>';
            $correctiveNonDetectionTbody.append(row);
            $correctiveOccurrenceTbody.append(row);
        });
    }

    // 4. Bind Effectiveness Data
    var $effectivenessTbody = $('#effectiveness_detail');
    $effectivenessTbody.empty();

    if (data.effectiveness && data.effectiveness.length > 0) {
        $.each(data.effectiveness, function (index, item) {
            var row = '<tr>' +
                '<td colspan="3">' + (item.what || '') + '</td>' +
                '<td colspan="3">' + (item.date_of_verification || '') + '</td>' +
                '<td colspan="3">' + (item.effective || '') + '</td>' +
                '<td colspan="3">' + (item.remarks || '') + '</td>' +
                '</tr>';
            $effectivenessTbody.append(row);
        });
    }

}

// Fetch data from API and bind to table using jQuery AJAX
function fetchAndBindData() {
    // Get ID from URL query parameter
    var ids = window.location.search.split('_')[1];

    // Make the API call with GET method and query parameter
    $.ajax({
        type: "GET",
        url: "/qlPro/pro_report_without8D",
        data: { 's_ncp_no': ids },
        //dataType: 'json',
        success: function (responseData) {
            try {
                // Handle different response formats
                var data;

                // If response is an array (multiple rows), take the first row
                if (Array.isArray(responseData)) {
                    if (responseData.length === 0) {
                        throw new Error('No data found for this NCP number');
                    }
                    data = responseData[0];
                } else {
                    // If response is a single object
                    data = responseData;
                }

                // Extract the s_no_reasion_8d_json column
                if (data.s_no_reasion_8d_json) {
                    // If it's a string, parse it to JSON
                    if (typeof data.s_no_reasion_8d_json === 'string') {
                        data = JSON.parse(data.s_no_reasion_8d_json);
                    } else {
                        // If it's already an object
                        data = data.s_no_reasion_8d_json;
                    }
                } else {
                    throw new Error('s_no_reasion_8d_json column not found in response');
                }

                // Bind the fetched data to the table
                bindTableData(data);

            } catch (error) {
                console.error('Error processing data:', error);
                alert('Failed to process data: ' + error.message);
            }
        },
        error: function (xhr, status, error) {
            console.error('Error fetching data:', error);
            console.error('Status:', status);
            console.error('Response:', xhr.responseText);
            alert('Failed to load data. Please try again.');
        }
    });
}
if (window.location.search.split('=')[1].split('_')[0] === '9') {
    fetchAndBindData();
}