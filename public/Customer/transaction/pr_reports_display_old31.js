
var rootdata = [];
var whys = [];
var whys1 = [];
var whys2 = [];
var col_v;
if (window.location.href) {

    var ids = window.location.href.split('_');
    const ncpNoRaw = ids[3];
    const ncpNo = ncpNoRaw ? ncpNoRaw.split('&')[0].split('#')[0] : '';

    var dataEd = {
        id: ncpNo
    }

    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/getByIDQlNoti",
        data: JSON.stringify(dataEd),
        dataType: 'json',
        success: function (results) {

            document.getElementById('NCP_ref').innerHTML = results?.[0]?.[0]?.s_ncp_no;
            document.getElementById('NCP_ref_date').innerHTML = results?.[0]?.[0]?.d_cmplt_rcv_date;
            document.getElementById('s_loc_no').innerHTML = results?.[0]?.[0]?.Plant_name;
            document.getElementById('complt_descri').innerHTML = results?.[0]?.[0]?.s_defect_text;

            document.getElementById('s_compl_on_mat_code').innerHTML = results?.[0]?.[0]?.s_compl_on_mat_code;
            document.getElementById('s_compl_on_mat_desc').innerHTML = results?.[0]?.[0]?.s_compl_on_mat_desc;
            document.getElementById('s_delivery_no').innerHTML = results?.[0]?.[0]?.s_delivery_no;
            document.getElementById('s_cust_name').innerHTML = results?.[0]?.[0]?.s_cust_name;

            /* const dateString = results?.[1]?.[0]?.d6_col_3_impli_date; // '08-12-2025'
 
             // Split and rearrange to YYYY-MM-DD format
             //const [day, month, year] = dateString.split('-');
             const date1 = new Date(results?.[1]?.[0]?.rc_col_14 || NaN); // '2025-12-08'
             date1.setHours(0, 0, 0, 0);
 
             const date2 = new Date(results?.[1]?.[0]?.d6_col_3_impli_date);
             date2.setHours(0, 0, 0, 0); // Reset to midnight
 
             const formattedDate = date2.toISOString().split('T')[0];
             const formattedDate2 = formattedDate; // '2025-12-08' format
 
             // Calculate difference in days
             const diffInMs = date2 - date1;
             const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
             $("#t_time").val(isNaN(diffInDays) || diffInDays === null ? '' : diffInDays); */
            // Calculate Total Time = days from complaint received date to today
            // d_cmplt_rcv_date may be DD-MM-YYYY or YYYY-MM-DD — handle both
            const rawRcvDate = results?.[0]?.[0]?.d_cmplt_rcv_date;
            let rcvDate = null;
            if (rawRcvDate) {
                const parts = rawRcvDate.split('-');
                if (parts.length === 3 && parts[0].length <= 2) {
                    // DD-MM-YYYY format
                    rcvDate = new Date(parts[2] + '-' + parts[1] + '-' + parts[0]);
                } else {
                    // ISO YYYY-MM-DD
                    rcvDate = new Date(rawRcvDate);
                }
            }

            const todayReport = new Date();
            todayReport.setHours(0, 0, 0, 0);

            let diffInDays = '';
            if (rcvDate && !isNaN(rcvDate.getTime())) {
                rcvDate.setHours(0, 0, 0, 0);
                diffInDays = Math.floor((todayReport - rcvDate) / (1000 * 60 * 60 * 24));
            }

            // Set the total time field in the report
            $("#t_time").val(diffInDays === '' || isNaN(diffInDays) ? '' : diffInDays);


            // $("#t_time").val(results?.[0]?.[0]?.s_total_time);

            if (results?.[0]?.[0]?.s_problem_scope == 'New') {
                document.getElementById('new').innerHTML = 'X';
            } else if (results?.[0]?.[0]?.s_problem_scope == 'Existing') {
                document.getElementById('exixting').innerHTML = 'X';
            } else if (results?.[0]?.[0]?.s_problem_scope == 'Reopened') {
                document.getElementById('reopened').innerHTML = 'X';
            }

            if (results?.[0]?.[0]?.s_problem_severity == 'Safety') {
                document.getElementById('safety').innerHTML = 'X';
            } else if (results?.[0]?.[0]?.s_problem_severity == 'Regulatory') {
                document.getElementById('regularity').innerHTML = 'X';
            } else if (results?.[0]?.[0]?.s_problem_severity == 'Functional') {
                document.getElementById('functional').innerHTML = 'X';
            } else if (results?.[0]?.[0]?.s_problem_severity == 'Asthetic') {
                document.getElementById('aesthetic').innerHTML = 'X';
            } else if (results?.[0]?.[0]?.s_problem_severity == 'Others') {
                document.getElementById('others').innerHTML = 'X';
            }
            /* document.getElementById('print').innerHTML = results?.[0]?.[0]?.s_problem_in_house;
             document.getElementById('cust').innerHTML = results?.[0]?.[0]?.s_problem_by_customer;
             document.getElementById('other').innerHTML = results?.[0]?.[0]?.s_problem_by_other;
             document.getElementById('ppm').innerHTML = results?.[0]?.[0]?.s_present_ppm;
             document.getElementById('audit').innerHTML = results?.[0]?.[0]?.s_pro_audit_rating_score;*/
            // Safe way to set innerHTML only if element exists
            const printEl = document.getElementById('print');
            if (printEl) {
                printEl.innerHTML = results?.[0]?.[0]?.s_problem_in_house ?? '';
            }

            const custEl = document.getElementById('cust');
            if (custEl) {
                custEl.innerHTML = results?.[0]?.[0]?.s_problem_by_customer ?? '';
            }

            const otherEl = document.getElementById('other');
            if (otherEl) {
                otherEl.innerHTML = results?.[0]?.[0]?.s_problem_by_other ?? '';
            }

            const ppmEl = document.getElementById('ppm');
            if (ppmEl) {
                ppmEl.innerHTML = results?.[0]?.[0]?.s_present_ppm ?? '';
            }

            const auditEl = document.getElementById('audit');
            if (auditEl) {
                auditEl.innerHTML = results?.[0]?.[0]?.s_pro_audit_rating_score ?? '';
            }


            // document.getElementById("editor_data").innerHTML = results?.[0]?.[0]?.s_problem_defination;

            /*
  let quil, tbl_table;
    if (results?.[0]?.[0]?.s_problem_defination != "" && results?.[0]?.[0]?.s_problem_defination != null && results?.[0]?.[0]?.s_problem_defination != undefined) {
                  quil += results?.[0]?.[0]?.s_problem_defination.split("__________")[0]  ///__________  to split data 0 is quil esitor for image and 
  
                  tbl_table += results?.[0]?.[0]?.s_problem_defination.split("__________")[1]  ///__________  to split data 1 is json data for table  
  
              } else {
                  quil += results?.[0]?.[0]?.s_problem_defination
                  tbl_table += results?.[0]?.[0]?.s_problem_defination
              } */

            let quil = "";
            let tbl_table = "";

            // Rest of your code...
            const problemDef = results?.[0]?.[0]?.s_problem_defination;
            const safeValue = (problemDef === null || problemDef === undefined ||
                problemDef === "" || Number.isNaN(problemDef)) ? "" : String(problemDef);

            if (safeValue.includes("__________")) {
                const parts = safeValue.split("__________");
                //quil += parts[0] || "";
                let content = parts[0] || "";

                // Remove existing style attribute first, then add new one
                content = content.replace(/<img([^>]*?)style="[^"]*"([^>]*?)>/gi, '<img$1$2>');

                // Add inline style with display:block to force new line
                content = content.replace(/<img/gi, '<img style="display:block;margin:10px 0"');

                quil += content;
                tbl_table += parts[1] || "";
            } else {
                quil += safeValue;
                tbl_table += safeValue;
            }

            document.getElementById("editor_data").innerHTML = quil;

            // if (results?.[0]?.[0]?.s_problem_defination != "" && results?.[0]?.[0]?.s_problem_defination != null || results?.[0]?.[0]?.s_problem_defination != undefined) {
            //     addEditor('editor_data');
            //     document.getElementById("editor_data").innerHTML = quil;
            // } else {
            //     addEditor('editor_data');
            // }
            if (tbl_table) {
                try {
                    // const breakdown = JSON.parse(tbl_table);
                    let arr = [tbl_table];

                    let str = arr[0];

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

                    $("#problem_text").text(breakdown.problem_text ?? "");
                    $("#when_text").text(breakdown.when_text ?? "");
                    $("#where_text").text(breakdown.where_text ?? "");
                    $("#impact_text").text(breakdown.impact_text ?? "");
                    $("#how_detected").text(breakdown.how_detected ?? "");
                    $("#who_detected").text(breakdown.who_detected ?? "");

                } catch (e) {
                    console.error("Invalid JSON in s_problem_break_down", e);
                }
            }

            if (results?.[0]?.[0]?.s_root_analysis != null) {
                var dataChkroot = results?.[0]?.[0]?.s_root_analysis.split(',');
                $("#chkROOT").prop("checked", (dataChkroot[0] == 1) ? true : false);
                $("#chkB").prop("checked", (dataChkroot[1] == 1) ? true : false);
                $("#chkPPA").prop("checked", (dataChkroot[2] == 0) ? true : false);
                $("#chkHIs").prop("checked", (dataChkroot[3] == 0) ? true : false);
                $("#chkIFB").prop("checked", (dataChkroot[4] == 1) ? true : false);
                $("#chkSPP").prop("checked", (dataChkroot[5] == 0) ? true : false);
                $("#chkCCC").prop("checked", (dataChkroot[6] == 0) ? true : false);
            }
            getDetailTable(results?.[0]?.[0]?.s_ncp_no);
            get_member_data(results?.[0]?.[0]?.s_ncp_no);
            batchdata(results?.[0]?.[0]?.s_delivery_no);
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
            var tbody_3 = '';
            var tbody_4 = '';
            var tbody_5 = '';
            var tbody_7 = '';
            var tbody_8 = '';
            var tbody_occ_rows = '';
            var tbody_nd_rows = '';
            var whys_occ = [];
            var whys_nd = [];
            var srdata = '', stpdata = '', sppdata = '', sopdata = '', hmpdata = '', spcdata = '', othdata = '';
            var k = 0;
            var flag = false;
            var s = 0;

            const whyMaps = [
                { l: 's_col_2', v: 's_col_3', t: 'occ', n: 1 },
                { l: 's_col_4', v: 's_col_5', t: 'occ', n: 2 },
                { l: 's_col_6', v: 's_col_7', t: 'occ', n: 3 },
                { l: 's_col_8', v: 's_col_9', t: 'occ', n: 4 },
                { l: 's_col_10', v: 's_col_11', t: 'occ', n: 5 },
                { l: 's_col_12', v: 's_col_13', t: 'none', n: 6 },
                { l: 's_col_14', v: 's_col_15', t: 'none', n: 7 },
                { l: 's_col_16', v: 's_col_17', t: 'nd', n: 8 },
                { l: 's_col_18', v: 's_col_19', t: 'nd', n: 9 },
                { l: 's_col_20', v: 's_col_21', t: 'nd', n: 10 },
                { l: 's_col_26', v: 's_col_27', t: 'nd', n: 11 },
                { l: 's_col_28', v: 's_col_29', t: 'nd', n: 12 }
            ];

            for (i = 0; i < datas.length; i++) {

                if (datas[i].s_type == 'CA') {
                    k = k + 1;

                    var ca_target_date = (datas[i].s_col_2 == '' ? '' : new Date(datas[i].s_col_2).toLocaleDateString());
                    // var ca_actul_cmplt_date = (datas[i].s_col_4 == '' ? '' : new Date(datas[i].s_col_4).toLocaleDateString());

                    tbody += "<tr>"
                    tbody += "<td colspan='1'>" + k + "</td>"
                    switch (datas[i].s_reviw_detail) {
                        case 'Tubes -':
                            tbody += "<td colspan='3' id='noalign'> Check stock at Customer warehouse</td>"

                            break;
                        case 'Checked stock on shop floor':
                            tbody += "<td colspan='3' id='noalign'> Check stock in Own warehouse </td>"

                            break;
                        case 'Checked stock on transit':
                            tbody += "<td colspan='3' id='noalign'> Check material in Transit </td>"

                            break;
                        case 'Quality Alert number':
                            tbody += "<td colspan='3' id='noalign'> Check material In production </td>"

                            break;
                        case 'SAP Update':
                            tbody += "<td colspan='3' id='noalign'> Awareness to the team ( rapid communication on shopfloor and every touch points) </td>"
                            break;

                        case 'History Folder Update':
                            tbody += "<td colspan='3' id='noalign'> Risk Assessment (Similar product for the same customer and same product for different customer) </td>"
                            break;

                        case 'Additional action':
                            tbody += "<td colspan='3' id='noalign'> Additional action in place to avoid till we have root cause and CAPA done ( such additional check points, increase freq etc) </td>"
                            break;
                        case 'WIP -':
                            tbody += "<td colspan='3' id='noalign'>WIP -</td>"
                            break;

                    }
                    // tbody += "<td colspan='4' id='noalign'>" + k + " | " + datas[i].s_reviw_detail + "</td>"
                    // tbody += "<td colspan='3'>" + datas[i].s_col_1 + "</td>"
                    tbody += "<td colspan='2'>" + ca_target_date + "</td>"
                    tbody += "<td colspan='2'>" + datas[i].s_col_3 + "</td>"
                    tbody += "<td colspan='4'>" + datas[i].s_col_4 + "</td>"
                    tbody += "</tr>"

                } else if (datas[i].s_type == 'RC' && (datas[i].s_status === 'Occurrence;Non-Detection' || datas[i].s_col_25 == '1')) {
                    rootdata.push(datas[i]);
                    // Only process active root causes (from Cause Library selection)
                    if (datas[i].s_col_25 == '1' || datas[i].s_status === 'Occurrence;Non-Detection') {

                        // Mapping all Why columns from database record
                        const whyMaps = [
                            // Occurrence (Why 1-5)
                            { l: 's_col_2', v: 's_col_3', t: 'occ', n: 1 },
                            { l: 's_col_4', v: 's_col_5', t: 'occ', n: 2 },
                            { l: 's_col_6', v: 's_col_7', t: 'occ', n: 3 },
                            { l: 's_col_8', v: 's_col_9', t: 'occ', n: 4 },
                            { l: 's_col_10', v: 's_col_11', t: 'occ', n: 5 },
                            // Non-Detection (Why 1-5) -> cols 16-21, 26-29
                            { l: 's_col_16', v: 's_col_17', t: 'nd', n: 1 },
                            { l: 's_col_18', v: 's_col_19', t: 'nd', n: 2 },
                            { l: 's_col_20', v: 's_col_21', t: 'nd', n: 3 },
                            { l: 's_col_26', v: 's_col_27', t: 'nd', n: 4 },
                            { l: 's_col_28', v: 's_col_29', t: 'nd', n: 5 }
                        ];

                        whyMaps.forEach(m => {
                            let label = datas[i][m.l];
                            if (label && label.startsWith('Why')) {
                                // Extract current number from label (e.g. "Why 8")
                                let numParts = label.split(' ');
                                if (numParts.length > 1) {
                                    let num = parseInt(numParts[1]);
                                    let displayLabel = label;

                                    // Independent numbering logic
                                    if (m.t === 'occ') {
                                        if (whys_occ.indexOf(displayLabel) == -1) {
                                            whys_occ.push(displayLabel);
                                            tbody_occ_rows += "<tr id='occ_row_" + m.n + "'><td>" + displayLabel + "</td></tr>";
                                        }
                                    } else {
                                        // ND mapping: Why 8->1, 9->2, etc. (or just use m.n)
                                        let relativeNum = m.n;
                                        displayLabel = 'Why ' + relativeNum;
                                        if (whys_nd.indexOf(displayLabel) == -1) {
                                            whys_nd.push(displayLabel);
                                            tbody_nd_rows += "<tr id='nd_row_" + relativeNum + "'><td>" + displayLabel + "</td></tr>";
                                        }
                                    }
                                }
                            }
                        });

                        // Contribution
                        if (datas[i].s_col_22 == 'Contribution') {
                            if (whys_occ.indexOf('Contribution') == -1) {
                                whys_occ.push('Contribution');
                                tbody_occ_rows += "<tr id='occ_row_contribution'><td>Contribution</td></tr>";
                            }
                        }
                    }
                } else if (datas[i].s_type == 'CAL') {

                    var cal_target_date = (datas[i].s_col_4 == '' ? '' : new Date(datas[i].s_col_4).toLocaleDateString());

                    // if (whys1.indexOf(datas[i].s_col_1) > -1) {
                    if (datas[i].s_status == 'Occurrence') {
                        // Heading shows the Root Cause (last Why) from s_col_7; What column shows the corrective action text (s_col_1)
                        var occHeading = datas[i].s_col_7 || datas[i].s_col_1;
                        $(".corrective_Occourance").html(`Corrective Action <b>Occurrence - ` + occHeading + ` </b>`);
                        tbody_3 += "<tr>"
                        tbody_3 += "<td colspan='4' id='noalign'>" + datas[i].s_col_1 + "</td>"
                        tbody_3 += "<td colspan='6' id='noalign'>" + datas[i].s_col_2 + "</td>"
                        tbody_3 += "<td id='noalign'>" + datas[i].s_col_3 + "</td>"
                        tbody_3 += "<td colspan='2'>" + cal_target_date + "</td>"
                        tbody_3 += "</tr>"
                        whys2.push(datas[i].s_col_2);
                    }
                    if (datas[i].s_status == 'Non-Detection') {
                        // Heading shows the Root Cause (last Why) from s_col_7; What column shows the corrective action text (s_col_1)
                        var ndHeading = datas[i].s_col_7 || datas[i].s_col_1;
                        $(".corrective_Non_Detection").html(`Corrective Action <b>Non-Detection - ` + ndHeading + ` </b>`);
                        tbody_8 += "<tr>"
                        tbody_8 += "<td colspan='4' id='noalign'>" + datas[i].s_col_1 + "</td>"
                        tbody_8 += "<td colspan='6' id='noalign'>" + datas[i].s_col_2 + "</td>"
                        tbody_8 += "<td id='noalign'>" + datas[i].s_col_3 + "</td>"
                        tbody_8 += "<td colspan='2'>" + cal_target_date + "</td>"
                        tbody_8 += "</tr>"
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
                    tbody_5 += "<td colspan='3'>" + datas[i].s_col_2 + "</td>"
                    tbody_5 += "<td colspan='3'>" + datas[i].s_col_3 + "</td>"
                    tbody_5 += "<td colspan='3'>" + pre_date + "</td>"
                    tbody_5 += "<td colspan='3'>" + datas[i].s_col_5 + "</td>"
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
                    tbody_7 += "<td colspan='3'>" + datas[i].s_col_1 + "</td>";
                    // tbody_7 += "<td colspan='5'>" + datas[i].s_col_2 + "</td>";
                    tbody_7 += "<td colspan='3'>" + datas[i].s_col_3 + "</td>";
                    /*tbody_7 += "<td colspan='5'>" + pcso_pln_date + "</td>";
                    tbody_7 += "<td colspan='3'>" + pcso_actul_date + "</td>";*/
                    tbody_7 += "</tr>";

                }
                if (i == datas.length - 1) {
                    flag = true;
                }

            }

            // --- FINAL ASSEMBLY ---
            if (flag == true) {
                const whyMapsFinal = [
                    // Occurrence (Why 1-5)
                    { l: 's_col_2', v: 's_col_3', t: 'occ', n: 1 },
                    { l: 's_col_4', v: 's_col_5', t: 'occ', n: 2 },
                    { l: 's_col_6', v: 's_col_7', t: 'occ', n: 3 },
                    { l: 's_col_8', v: 's_col_9', t: 'occ', n: 4 },
                    { l: 's_col_10', v: 's_col_11', t: 'occ', n: 5 },
                    // Non-Detection (Why 1-5)
                    { l: 's_col_16', v: 's_col_17', t: 'nd', n: 1 },
                    { l: 's_col_18', v: 's_col_19', t: 'nd', n: 2 },
                    { l: 's_col_20', v: 's_col_21', t: 'nd', n: 3 },
                    { l: 's_col_26', v: 's_col_27', t: 'nd', n: 4 },
                    { l: 's_col_28', v: 's_col_29', t: 'nd', n: 5 }
                ];

                // 1. OCCURRENCE RENDER
                if (tbody_occ_rows !== '') {
                    $('#occ_section_header, #cause_occ, #c_nm_occ').show();
                    $("#rootDataOcc").append(tbody_occ_rows);

                    rootdata.forEach((rd, idx) => {
                        let t = idx + 1;
                        $('#cause_occ').append('<th colspan="2" class="child_head" style="background-color: #F0FFFF;">Cause ' + t + '</th>');
                        $('#c_nm_occ').append('<th colspan="2" id="noalign">' + rd.s_col_1 + '</th>');

                        // Populate Occurrence Whys
                        whyMapsFinal.filter(m => m.t === 'occ').forEach(m => {
                            let label = rd[m.l];
                            let val = rd[m.v];
                            let rowId = '#occ_row_' + m.n;
                            if ($(rowId).length) {
                                if (label && label.startsWith('Why')) {
                                    $(rowId).append('<td colspan="2" id="noalign">' + (val || '-') + '</td>');
                                } else {
                                    $(rowId).append('<td colspan="2">-</td>');
                                }
                            }
                        });

                        // Handle Contribution row
                        if ($('#occ_row_contribution').length) {
                            if (rd.s_col_22 == 'Contribution') {
                                $('#occ_row_contribution').append('<td colspan="2" id="noalign">' + (rd.s_col_23 || '-') + '</td>');
                            } else {
                                $('#occ_row_contribution').append('<td colspan="2">-</td>');
                            }
                        }
                    });
                }

                // 2. NON-DETECTION RENDER
                if (tbody_nd_rows !== '') {
                    $('#nd_section_header, #nd_spacer, #cause_nd, #c_nm_nd').show();
                    $("#rootDataNd").append(tbody_nd_rows);

                    rootdata.forEach((rd, idx) => {
                        let t = idx + 1;
                        $('#cause_nd').append('<th colspan="2" class="child_head" style="background-color: #F0FFFF;">Cause ' + t + '</th>');
                        $('#c_nm_nd').append('<th colspan="2" id="noalign">' + rd.s_col_1 + '</th>');

                        whyMapsFinal.filter(m => m.t === 'nd').forEach(m => {
                            let val = rd[m.v];
                            let rowId = '#nd_row_' + m.n; // Correcting to use mapped relative number (1-5)

                            if ($(rowId).length) {
                                let label = rd[m.l];
                                if (label && label.startsWith('Why')) {
                                    $(rowId).append('<td colspan="2" id="noalign">' + (val || '-') + '</td>');
                                } else {
                                    $(rowId).append('<td colspan="2">-</td>');
                                }
                            }
                        });
                    });
                }
            }


            $("#caData").append(tbody);
            $("#calData").append(tbody_3);
            $("#calData1").append(tbody_8);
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
                    tbody += "<td colspan='3'>" + data[i].s_user_name + "</td>";
                    tbody += "<td colspan='3'>" + data[i].s_area + "</td>";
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


function bindTableData(data) {
    try {
        // Parse JSON string first
        //const jsonData = JSON.parse(data[0].s_no_reasion_8d_json);
        const rawJson = data[0].s_no_reasion_8d_json;

        const jsonData = JSON.parse(
            rawJson
                .replace(/\r?\n/g, '\\n')
                .replace(/\t/g, '\\t')
        );

        /* -----------------------------------------------------------
           1. Containment Action
        ----------------------------------------------------------- */
        const containmentTbody = document.getElementById('containment_detail');
        containmentTbody.innerHTML = '';

        if (jsonData.containment && jsonData.containment.length > 0) {
            jsonData.containment.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td colspan="3">${item.what || ''}</td>
                    <td colspan="3">${item.who || ''}</td>
                    <td colspan="3">${item.when || ''}</td>
                    <td colspan="3">${item.remarks || ''}</td>
                `;
                containmentTbody.appendChild(row);
            });
        } else {
            containmentTbody.innerHTML = '<tr><td colspan="12" style="text-align:center;">No data available</td></tr>';
        }

        /* -----------------------------------------------------------
           2. Root Cause
        ----------------------------------------------------------- */
        if (jsonData.root_cause) {

            const nonDetectionCell = document.getElementById('root_cause_man_detection_detail');
            if (nonDetectionCell) nonDetectionCell.textContent = jsonData.root_cause.non_detection || '';

            const occurrenceCell = document.getElementById('root_cause_occurrence_detail');
            if (occurrenceCell) occurrenceCell.textContent = jsonData.root_cause.occurrence || '';
        }

        /* -----------------------------------------------------------
           3. Corrective Action � Occurrence + Non-Detection (YOUR CODE ADDED)
        ----------------------------------------------------------- */

        const tbodyOccurrence = document.getElementById('corrective_occurrence_detail');
        const tbodyNonDetection = document.getElementById('corrective_non_d_detail');

        if (tbodyOccurrence) tbodyOccurrence.innerHTML = '';
        if (tbodyNonDetection) tbodyNonDetection.innerHTML = '';

        // Corrective � Occurrence
        if (jsonData.corrective_Occurrence && jsonData.corrective_Occurrence.length > 0) {
            jsonData.corrective_Occurrence.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td colspan="3">${item.what || ''}</td>
                    <td colspan="3">${item.who || ''}</td>
                    <td colspan="3">${item.when || ''}</td>
                    <td colspan="3">${item.remarks || ''}</td>
                `;
                tbodyOccurrence.appendChild(row);
            });
        } else {
            tbodyOccurrence.innerHTML = '<tr><td colspan="12" style="text-align:center;">No occurrence data available</td></tr>';
        }

        // Corrective � Non-Detection
        if (jsonData.corrective_Non_detection && jsonData.corrective_Non_detection.length > 0) {
            jsonData.corrective_Non_detection.forEach(item => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td colspan="3">${item.what || ''}</td>
                    <td colspan="3">${item.who || ''}</td>
                    <td colspan="3">${item.when || ''}</td>
                    <td colspan="3">${item.remarks || ''}</td>
                `;
                tbodyNonDetection.appendChild(row);
            });
        } else {
            tbodyNonDetection.innerHTML = '<tr><td colspan="12" style="text-align:center;">No non-detection data available</td></tr>';
        }

        /* -----------------------------------------------------------
           4. Effectiveness
        ----------------------------------------------------------- */
        const effectivenessTbody = document.getElementById('effectiveness_detail');
        if (effectivenessTbody) {
            effectivenessTbody.innerHTML = '';

            if (jsonData.effectiveness && jsonData.effectiveness.length > 0) {
                jsonData.effectiveness.forEach(item => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td colspan="3">${item.what || ''}</td>
                        <td colspan="3">${item.date_of_verification || ''}</td>
                        <td colspan="3">${item.effective || ''}</td>
                        <td colspan="3">${item.remarks || ''}</td>
                    `;
                    effectivenessTbody.appendChild(row);
                });
            } else {
                effectivenessTbody.innerHTML = '<tr><td colspan="12" style="text-align:center;">No data available</td></tr>';
            }
        }

        /* -----------------------------------------------------------
           5. Other fields
        ----------------------------------------------------------- */

        document.getElementById('date_of_comp').innerHTML = data[0].s_closure_date;
        document.getElementById('compltd_by').innerHTML = localStorage.getItem('uid');

    } catch (error) {
        console.error('Error binding table data:', error);
        alert('Error loading table data. Please check console for details.');
    }
}
function fetchAndBindData() {

    // Extract ID from URL
    const pathParts = window.location.href.split('_');
    const ids = pathParts[3];

    if (!ids) {
        console.error('No ID found in URL');
        alert('Invalid URL');
        return;
    }
    var dataEd = {
        id: ids
    }


    $.ajax({
        type: "GET",
        contentType: "application/json",
        url: "/qlPro/pro_report_without8D",
        data: { id: ids },
        dataType: 'json',

        success: function (data) {

            if (!data || data.length === 0) {
                console.error('No data received from server');
                alert('No data found');
                return;
            }

            // Bind data
            bindTableData(data);
        },
        error: function (xhr, status, error) {
            console.error('AJAX Error:', status, error);
            alert('Failed to load data');
        }
    });
}

/*
async function fetchAndBindData() {
    try {
        // Get ID from URL query parameter
        const urlParams = new URLSearchParams(window.location.href);
        const ids = window.location.href.split('_')[3];

        if (!ids) {
            throw new Error('No ID found in URL');
        }

        // Make the API call with GET method and query parameter
        const response = await fetch(`/qlPro/pro_report_without8D/status=${ids}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        // Check if response is OK
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Check if data exists
        if (!data || data.length === 0) {
            throw new Error('No data received from server');
        }

        // Bind the fetched data to the table
        bindTableData(data);

    } catch (error) {
        console.error('Error fetching data:', error);
        alert(`Failed to load data`);
    }
}*/

if (window.location.href.split('=')[1].split('_')[0] === '9') {
    fetchAndBindData();
}
/*else if (window.location.search.split('=')[1].split('_')[0] === '0'){
    window.location.search
}*/