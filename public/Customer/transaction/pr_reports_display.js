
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
        // Arshan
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

            // Fetch and populate fishbone data
            $.ajax({
                type: "POST",
                contentType: "application/json",
                url: "/qlPro/getDetailTable",
                data: JSON.stringify({ id: ncpNo }),
                dataType: 'json',
                success: function (detailData) {
                    let rcnRecord = null;
                    for (let i = 0; i < detailData.length; i++) {
                        if (detailData[i].s_type == 'RCN') {
                            rcnRecord = detailData[i];
                            break;
                        }
                    }
                    if (rcnRecord) {
                        // Populate category headers
                        if (rcnRecord.s_col_1) $('#head1').text(rcnRecord.s_col_1);
                        if (rcnRecord.s_col_5) $('#head2').text(rcnRecord.s_col_5);
                        if (rcnRecord.s_col_9) $('#head3').text(rcnRecord.s_col_9);
                        if (rcnRecord.s_col_13) $('#head4').text(rcnRecord.s_col_13);
                        if (rcnRecord.s_col_17) $('#head5').text(rcnRecord.s_col_17);
                        if (rcnRecord.s_col_21) $('#head6').text(rcnRecord.s_col_21);

                        // Populate causes (get the value before ';')
                        if (rcnRecord.s_col_2) $('#cause1').val(rcnRecord.s_col_2.split(';')[0]);
                        if (rcnRecord.s_col_3) $('#cause2').val(rcnRecord.s_col_3.split(';')[0]);
                        if (rcnRecord.s_col_4) $('#cause3').val(rcnRecord.s_col_4.split(';')[0]);
                        if (rcnRecord.s_col_6) $('#cause4').val(rcnRecord.s_col_6.split(';')[0]);
                        if (rcnRecord.s_col_7) $('#cause5').val(rcnRecord.s_col_7.split(';')[0]);
                        if (rcnRecord.s_col_8) $('#cause6').val(rcnRecord.s_col_8.split(';')[0]);
                        if (rcnRecord.s_col_10) $('#cause7').val(rcnRecord.s_col_10.split(';')[0]);
                        if (rcnRecord.s_col_11) $('#cause8').val(rcnRecord.s_col_11.split(';')[0]);
                        if (rcnRecord.s_col_12) $('#cause9').val(rcnRecord.s_col_12.split(';')[0]);
                        if (rcnRecord.s_col_25) $('#cause19').val(rcnRecord.s_col_25.split(';')[0]);
                        if (rcnRecord.s_col_14) $('#cause10').val(rcnRecord.s_col_14.split(';')[0]);
                        if (rcnRecord.s_col_15) $('#cause11').val(rcnRecord.s_col_15.split(';')[0]);
                        if (rcnRecord.s_col_16) $('#cause12').val(rcnRecord.s_col_16.split(';')[0]);
                        if (rcnRecord.s_col_18) $('#cause13').val(rcnRecord.s_col_18.split(';')[0]);
                        if (rcnRecord.s_col_19) $('#cause14').val(rcnRecord.s_col_19.split(';')[0]);
                        if (rcnRecord.s_col_20) $('#cause15').val(rcnRecord.s_col_20.split(';')[0]);
                        if (rcnRecord.s_col_22) $('#cause16').val(rcnRecord.s_col_22.split(';')[0]);
                        if (rcnRecord.s_col_23) $('#cause17').val(rcnRecord.s_col_23.split(';')[0]);
                        if (rcnRecord.s_col_24) $('#cause18').val(rcnRecord.s_col_24.split(';')[0]);
                    }
                }
            });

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
            // d_cmplt_rcv_date may be DD-MM-YYYY or YYYY-MM-DD � handle both
            // const rawRcvDate = results?.[0]?.[0]?.d_cmplt_rcv_date;
            // let rcvDate = null;
            // if (rawRcvDate) {
            //     const parts = rawRcvDate.split('-');
            //     if (parts.length === 3 && parts[0].length <= 2) {
            //         // DD-MM-YYYY format
            //         rcvDate = new Date(parts[2] + '-' + parts[1] + '-' + parts[0]);
            //     } else {
            //         // ISO YYYY-MM-DD
            //         rcvDate = new Date(rawRcvDate);
            //     }
            // }

            // const todayReport = new Date();
            // todayReport.setHours(0, 0, 0, 0);

            // let diffInDays = '';
            // if (rcvDate && !isNaN(rcvDate.getTime())) {
            //     rcvDate.setHours(0, 0, 0, 0);
            //     diffInDays = Math.floor((todayReport - rcvDate) / (1000 * 60 * 60 * 24));
            // }

            // // Set the total time field in the report
            // $("#t_time").val(diffInDays === '' || isNaN(diffInDays) ? '' : diffInDays);

            // New Date logic is added by Arshan // Date logic change ( Problem Closure Root cause analysis date - D6 actual implementation date )
            function parseDate(dateStr) {
                if (!dateStr) return null;

                const parts = dateStr.split('-');

                let d;
                if (parts.length === 3 && parts[0].length <= 2) {
                    d = new Date(parts[2] + '-' + parts[1] + '-' + parts[0]);
                } else {
                    d = new Date(dateStr);
                }

                return isNaN(d.getTime()) ? null : d;
            }

            const d6Date = parseDate(results?.[1]?.[0]?.d6_col_3_impli_date);
            const rcDate = parseDate(results?.[1]?.[0]?.rc_col_14);

            let diffInDays = '';

            if (d6Date && rcDate) {
                d6Date.setHours(0, 0, 0, 0);
                rcDate.setHours(0, 0, 0, 0);

                //diffInDays = Math.floor((rcDate - d6Date) / (1000 * 60 * 60 * 24));

                diffInDays = Math.floor(Math.abs(d6Date - rcDate) / (1000 * 60 * 60 * 24));
                console.log(diffInDays);
                if (diffInDays < 0) diffInDays = 0;
            }

            //$("#t_time").val(diffInDays === '' || isNaN(diffInDays) ? 'null' : diffInDays);
            $("#t_time").val(diffInDays === '' || isNaN(diffInDays) ? '' : diffInDays);


            /////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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
                printEl.innerHTML = results?.[0]?.[0]?.s_problem_in_house || 'null';
            }

            const custEl = document.getElementById('cust');
            if (custEl) {
                custEl.innerHTML = results?.[0]?.[0]?.s_problem_by_customer || 'null';
            }

            const otherEl = document.getElementById('other');
            if (otherEl) {
                otherEl.innerHTML = results?.[0]?.[0]?.s_problem_by_other || 'null';
            }

            const ppmEl = document.getElementById('ppm');
            if (ppmEl) {
                ppmEl.innerHTML = results?.[0]?.[0]?.s_present_ppm || 'null';
            }

            const auditEl = document.getElementById('audit');
            if (auditEl) {
                auditEl.innerHTML = results?.[0]?.[0]?.s_pro_audit_rating_score || 'null';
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

                    $("#problem_text").text(breakdown.problem_text || "null");
                    $("#when_text").text(breakdown.when_text || "null");
                    $("#where_text").text(breakdown.where_text || "null");
                    $("#impact_text").text(breakdown.impact_text || "null");
                    $("#how_detected").text(breakdown.how_detected || "null");
                    $("#who_detected").text(breakdown.who_detected || "null");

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
            get_D5_images_display(results?.[0]?.[0]?.s_ncp_no);
            get_D7_images_display(results?.[0]?.[0]?.s_ncp_no);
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

            console.log(datas);
            
            let lastOccHeadingTrack = '';
            let lastNdHeadingTrack = '';

            // Clear all table bodies to prevent double data on multiple calls
            $("#caData, #calData, #calData1, #meocData, #preData, #srdata, #pcData, #rootDataOcc, #rootDataNd").empty();
            // Clear headers for Root Cause Analysis
            $('#cause_occ, #c_nm_occ, #cause_nd, #c_nm_nd').empty();

            var tbody = '';
            var tbody_3 = '';
            var tbody_4 = '';
            var tbody_5 = '';
            var tbody_7 = '';
            var tbody_8 = '';
            var tbody_occ_rows = '';
            var tbody_nd_rows = '';
            var calBuckets = {};
            var whys_occ = [];
            var whys_nd = [];
            var srdata = '';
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
                    tbody += "<td colspan='1'>" + (datas[i].s_col_9 || '') + "</td>"
                    tbody += "<td colspan='3'>" + datas[i].s_col_4 + "</td>"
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
                    var isSfaCal = String(datas[i].s_col_5 || '').trim() === 'SFA_AUTO';
                    var calStatus = datas[i].s_status;
                    var calColor = (calStatus === 'Non-Detection') ? '#2b5797' : '#b5152b';
                    var calHeading = datas[i].s_col_7 || datas[i].s_col_1;

                    var whyPairs = (calStatus === 'Non-Detection')
                        ? [['s_col_16', 's_col_17'], ['s_col_18', 's_col_19'], ['s_col_20', 's_col_21'], ['s_col_26', 's_col_27'], ['s_col_28', 's_col_29']]
                        : [['s_col_2', 's_col_3'], ['s_col_4', 's_col_5'], ['s_col_6', 's_col_7'], ['s_col_8', 's_col_9'], ['s_col_10', 's_col_11']];

                    if (calHeading && !calHeading.includes(' - Why')) {
                        let rcName = calHeading.split(' - ')[0];
                        let matchingRC = datas.find(d => d.s_type == 'RC' && d.s_col_1 == rcName);
                        if (matchingRC) {
                            let lastWhy = '';
                            whyPairs.forEach(pair => {
                                if (matchingRC[pair[0]] && (matchingRC[pair[1]] && matchingRC[pair[1]].trim() !== "")) {
                                    let dWhy = matchingRC[pair[0]];
                                    if (calStatus === 'Non-Detection' && typeof dWhy === 'string' && dWhy.startsWith('Why ')) {
                                        let num = parseInt(dWhy.split(' ')[1]);
                                        if (num >= 8) dWhy = 'Why ' + (num - 7);
                                    }
                                    lastWhy = `${dWhy}: ${matchingRC[pair[1]]}`;
                                }
                            });
                            if (lastWhy) calHeading += ' - ' + lastWhy;
                        }
                    }

                    var calPrefix = 'ROOT CAUSE';
                    var rcType = '';
                    let matchingRCCal = datas.find(d => d.s_type == 'RC' && d.s_col_1 == (calHeading || "").split(' - ')[0]);
                    if (matchingRCCal) {
                        let type = (matchingRCCal.s_root_cause_type || '').trim().toUpperCase();
                        if (!type && matchingRCCal.s_col_25 == '1') type = 'PRIMARY';
                        if (!type && matchingRCCal.s_col_25 == '2') type = 'SECONDARY';
                        rcType = type;
                        if (type === 'PRIMARY') calPrefix = 'PRIMARY ROOT CAUSE';
                        else if (type === 'SECONDARY') calPrefix = 'SECONDARY ROOT CAUSE';
                    }

                    var actionRowHtml = "<tr>"
                        + "<td colspan='4' id='noalign'>" + datas[i].s_col_1 + "</td>"
                        + "<td colspan='3' id='noalign'>" + cal_target_date + "</td>"
                        + "<td colspan='2' id='noalign'>" + datas[i].s_col_3 + "</td>"
                        + "<td colspan='2' id='noalign'>" + (datas[i].s_col_9 || '') + "</td>"
                        + "<td colspan='1'>" + datas[i].s_col_2 + "</td>"
                        + "</tr>";

                    var groupKey;
                    if (isSfaCal) {
                        groupKey = 'sfa';
                    } else if (calStatus === 'Non-Detection') {
                        groupKey = (rcType === 'SECONDARY') ? 'det_sec' : 'det_pri';
                    } else {
                        groupKey = (rcType === 'SECONDARY') ? 'occ_sec' : 'occ_pri';
                    }

                    calBuckets[groupKey] = calBuckets[groupKey] || [];
                    calBuckets[groupKey].push({ heading: calHeading, prefix: calPrefix, color: calColor, actionRowHtml: actionRowHtml });
                    whys2.push(datas[i].s_col_2);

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
                    tbody_5 += "<td colspan='2'>" + datas[i].s_col_3 + "</td>"
                    tbody_5 += "<td colspan='1'>" + (datas[i].s_col_9 || '') + "</td>"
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

                    let totalCause = rootdata.length || 1;
                    let span = Math.floor(11 / totalCause);

                    // Clear old data
                    $('#cause_occ').html('<th class="child_head">Probable/Causes</th><th class="child_head"  colspan="12">Discription</th>');
                    //$('#c_nm_occ').html('<th>Causes</th>');

rootdata.forEach((rd, idx) => {

    const classification =
        (rd.s_root_cause_type || '').trim().toUpperCase();

    let causeTypeLabel = '';

    if (classification === 'PRIMARY') {
        causeTypeLabel = 'Primary Root Cause';
    } 
    else if (classification === 'SECONDARY') {
        causeTypeLabel = 'Secondary Root Cause';
    } 
    else {
        // Ignore Not a Root Cause in RC summary
        return;
    }

    // Cause Header
    $('#cause_occ').append(
        '<th colspan="' + span + '" class="child_head" ' +
        'style="background-color:#F0FFFF;">' +
        causeTypeLabel +
        '</th>'
    );

    // Cause Name
    $('#c_nm_occ').append(
        '<th colspan="' + span + '" id="noalign">' +
        (rd.s_col_1 || 'null') +
        '</th>'
    );
});

                    // Populate Why Rows
                    whyMapsFinal.filter(m => m.t === 'occ').forEach(m => {

                        let rowId = '#occ_row_' + m.n;

                        rootdata.forEach(rd => {

                            let label = rd[m.l];
                            let val = rd[m.v];

                            if ($(rowId).length) {

                                if (label && label.startsWith('Why')) {

                                    $(rowId).append(
                                        '<td colspan="' + span + '" id="noalign">' + (val || 'null') + '</td>'
                                    );

                                } else {

                                    $(rowId).append(
                                        '<td colspan="' + span + '">-</td>'
                                    );
                                }
                            }
                        });
                    });

                    // Contribution Row
                    if ($('#occ_row_contribution').length) {

                        rootdata.forEach(rd => {

                            if (rd.s_col_22 == 'Contribution') {

                                $('#occ_row_contribution').append(
                                    '<td colspan="' + span + '" id="noalign">' + (rd.s_col_23 || 'null') + '</td>'
                                );

                            } else {

                                $('#occ_row_contribution').append(
                                    '<td colspan="' + span + '">-</td>'
                                );
                            }
                        });
                    }
                }


                // 2. NON-DETECTION RENDER
                if (tbody_nd_rows !== '') {

                    $('#nd_section_header, #nd_spacer, #cause_nd, #c_nm_nd').show();
                    $("#rootDataNd").append(tbody_nd_rows);

                    let totalCause = rootdata.length || 1;
                    let span = Math.floor(11 / totalCause);

                    // Clear old data
                    $('#cause_nd').html('<th class="child_head">Probable/Causes</th><th class="child_head" colspan="12">Discription</th>');
                    //$('#c_nm_nd').html('<th>Causes</th>');

rootdata.forEach((rd, idx) => {

    const classification =
        (rd.s_root_cause_type || '').trim().toUpperCase();

    let causeTypeLabel = '';

    if (classification === 'PRIMARY') {
        causeTypeLabel = 'Primary Root Cause';
    } 
    else if (classification === 'SECONDARY') {
        causeTypeLabel = 'Secondary Root Cause';
    } 
    else {
        // Ignore Not a Root Cause in RC summary
        return;
    }

    // Cause Header
    $('#cause_nd').append(
        '<th colspan="' + span + '" class="child_head" ' +
        'style="background-color:#F0FFFF;">' +
        causeTypeLabel +
        '</th>'
    );

    // Cause Name
    $('#c_nm_nd').append(
        '<th colspan="' + span + '" id="noalign">' +
        (rd.s_col_1 || 'null') +
        '</th>'
    );
});

                    // Populate Why Rows
                    whyMapsFinal.filter(m => m.t === 'nd').forEach(m => {

                        let rowId = '#nd_row_' + m.n;

                        rootdata.forEach(rd => {

                            let label = rd[m.l];
                            let val = rd[m.v];

                            if ($(rowId).length) {

                                if (label && label.startsWith('Why')) {

                                    $(rowId).append(
                                        '<td colspan="' + span + '" id="noalign">' + (val || 'null') + '</td>'
                                    );

                                } else {

                                    $(rowId).append(
                                        '<td colspan="' + span + '">-</td>'
                                    );
                                }
                            }
                        });
                    });
                }
            }



            if (tbody === '') tbody = "<tr><td colspan='12' style='text-align:center;'>null</td></tr>";
            if (tbody_4 === '') tbody_4 = "<tr><td colspan='12' style='text-align:center;'>null</td></tr>";
            if (tbody_5 === '') tbody_5 = "<tr><td colspan='12' style='text-align:center;'>null</td></tr>";

            // Build D5 Corrective Actions as a single grouped table
            var calGroupOrder = [
                { key: 'occ_pri', label: 'Primary Root Cause: Occurrence ' },
                { key: 'det_pri', label: 'Primary Root Cause: Non Detection ' },
                { key: 'occ_sec', label: 'Secondary Root Cause: Occurrence ' },
                { key: 'det_sec', label: 'Secondary Root Cause: Non Detection ' },
                { key: 'sfa',     label: 'Systematic Failure Assessment' }
            ];
            tbody_3 = '';
            var calEsc = function (v) { return $('<div>').text(v == null ? '' : String(v)).html(); };
            calGroupOrder.forEach(function (g) {
                var items = calBuckets[g.key] || [];
                if (!items.length) return;
                var seenHeading = '';
                items.forEach(function (it) {
                    if (it.heading !== seenHeading) {
                        tbody_3 += '<tr><th colspan="12" class="child_head" id="noalign">' + g.label + ' : ' + calEsc(it.heading) + '</th></tr>';
                        seenHeading = it.heading;
                    }
                    tbody_3 += it.actionRowHtml;
                });
            });
            if (tbody_3 === '') tbody_3 = "<tr><td colspan='12' style='text-align:center;'>null</td></tr>";

            $("#caData").append(tbody);
            $("#calData").append(tbody_3);
            $("#meocData").append(tbody_4);
            $("#preData").append(tbody_5);

            // Handle PCSO (Problem Progress Summary) with fixed sorting
            const pcsoOrder = {
                'Problem Defination': 1,
                'Problem Definition': 1,
                'Containment Action': 2,
                'Root Cause Analysis': 3,
                'Corrective Action': 4,
                'Solution Confirmation': 5,
                'Closure': 6,
                'Clousure': 6
            };

            let pcsoRows = datas.filter(d => d.s_type === 'PCSO');
            pcsoRows.sort((a, b) => (pcsoOrder[a.s_col_1] || 99) - (pcsoOrder[b.s_col_1] || 99));

            pcsoRows.forEach(row => {
                tbody_7 += "<tr>";
                tbody_7 += "<td colspan='3'>" + row.s_col_1 + "</td>";
                tbody_7 += "<td colspan='3'>" + row.s_col_3 + "</td>";
                tbody_7 += "</tr>";
            });

            if (srdata === '') srdata = "<tr><td colspan='12' style='text-align:center;'>null</td></tr>";
            if (tbody_7 === '') tbody_7 = "<tr><td colspan='6' style='text-align:center;'>null</td></tr>";

            $("#srdata").append(srdata);
            $("#pcData").append(tbody_7);

            var rcnRowCL = datas.find(function (d) { return d.s_type === 'RCN'; }) || {};
            var showCLinReport = (rcnRowCL.n_show_in_report == 1 || rcnRowCL.n_show_in_report === '1' || rcnRowCL.n_show_in_report === true);
            if (!showCLinReport) {
                $('#causeLibBlockMainHead, #causeLibBlockChildHead, #consolidatedCauseLibrary').remove();
            }

            // --- SYSTEMATIC FAILURE ASSESSMENT (SFA) SECTION ---
            (function () {
                var esc = function (v) { return $('<div>').text(v == null ? '' : String(v)).html(); };
                var sfaRec = datas.find(function (d) { return d.s_type === 'SFA'; }) || null;
                if (!sfaRec || !sfaRec.s_col_1) {
                    $('#sfaReportSection').empty();
                    return;
                }
                var q1 = String(sfaRec.s_col_1 || '');
                var q2 = String(sfaRec.s_col_2 || '');
                var showWhyTable = (q1 === 'No') || (q1 === 'Yes' && q2 === 'No');

                var sfaWhys = datas
                    .filter(function (d) { return d.s_type === 'SFA_WHY' && String(d.s_col_2 || '').trim() !== ''; })
                    .sort(function (a, b) {
                        return (parseInt(a.s_type_seq_no, 10) || 0) - (parseInt(b.s_type_seq_no, 10) || 0);
                    });

                var html = '';
                html += '<tr><th colspan="12" class="main_head" id="noalign">D4-A |SYSTEMATIC FAILURE ASSESSMENT</th></tr>';

                html += '<tr><td colspan="12" style="padding:0;margin:0;">';
                html += '<table border="1" style="width:100%;table-layout:fixed;border-collapse:collapse;margin:0;padding:0;">';
                html += '<thead><tr class="child_head"><th style="width:70%;">Question</th><th style="width:30%;">Answer</th></tr></thead>';
                html += '<tbody>';
                html += '<tr><td style="text-align:left;"> 1) Do you have a standard in place to control the identified cause?</td><td>' + esc(q1) + '</td></tr>';
                if (q1 === 'Yes') {
                    html += '<tr><td style="text-align:left;"> 2) Is the standard being followed?</td><td>' + esc(q2) + '</td></tr>';
                }
                html += '</tbody></table></td></tr>';

                if (showWhyTable && sfaWhys.length > 0) {
                    var subHead = (q1 === 'No') ? 'Why no standard exists' : 'Why standard is not being followed';
                    html += '<tr><th colspan="12" class="child_head" style="text-align:center;">Why-Why Analysis (' + subHead + ')</th></tr>';
                    html += '<tr><td colspan="12" style="padding:0;margin:0;">';
                    html += '<table border="1" style="width:100%;table-layout:fixed;border-collapse:collapse;margin:0;padding:0;">';
                    html += '<thead><tr class="child_head"><th style="width:15%;">Why Level</th><th style="width:85%;">Description</th></tr></thead>';
                    html += '<tbody>';
                    sfaWhys.forEach(function (w) {
                        html += '<tr class="child_disc"><td>' + esc(w.s_col_1) + '</td><td style="text-align:left;">' + esc(w.s_col_2) + '</td></tr>';
                    });
                    html += '</tbody></table></td></tr>';
                }

                $('#sfaReportSection').html(html);
            })();

            // --- CONSOLIDATED CAUSE LIBRARY TABLE ---
            $("#consolidatedCauseLibrary").empty();

            $.ajax({
                type: "POST",
                contentType: "application/json",
                url: "/qlPro/get_validation_remark",
                data: JSON.stringify({ ncp: id }),
                dataType: 'json',
                success: function (validationRemarks) {
                    const sectionToType = {
                        'MATERIAL': 'mat',
                        'MACHINE': 'mac',
                        'MAN': 'man',
                        'METHOD': 'meth',
                        'MEASUREMENT': 'meas',
                        'MOTHER NATURE': 'mnat'
                    };

                    let rcnRow = datas.find(d => d.s_type === 'RCN') || {};

                    const staticCauseMap = {
                        'MATERIAL': [
                            { col: 's_col_2', pos: 1 },
                            { col: 's_col_3', pos: 2 },
                            { col: 's_col_4', pos: 3 }
                        ],
                        'MACHINE': [
                            { col: 's_col_6', pos: 4 },
                            { col: 's_col_7', pos: 5 },
                            { col: 's_col_8', pos: 6 }
                        ],
                        'MAN': [
                            { col: 's_col_10', pos: 7 },
                            { col: 's_col_11', pos: 8 },
                            { col: 's_col_12', pos: 9 }
                        ],
                        'METHOD': [
                            { col: 's_col_14', pos: 10 },
                            { col: 's_col_15', pos: 11 },
                            { col: 's_col_16', pos: 12 }
                        ],
                        'MEASUREMENT': [
                            { col: 's_col_18', pos: 13 },
                            { col: 's_col_19', pos: 14 },
                            { col: 's_col_20', pos: 15 }
                        ],
                        'MOTHER NATURE': [
                            { col: 's_col_22', pos: 16 },
                            { col: 's_col_23', pos: 17 },
                            { col: 's_col_24', pos: 18 }
                        ]
                    };

                    const validationMap = {};

                    let rcRows = datas.filter(d => d.s_type === 'RC');
                    rcRows.forEach(rc => {
                        if (rc.s_status && rc.s_status.includes(';')) {
                            let parts = rc.s_status.split(';');
                            let causeText = (parts[1] || '').trim().toLowerCase();
                            let section = (rc.s_type_seq_no || '').trim();
                            let validationText = parts[2] || '';
                            if (causeText && section) {
                                validationMap[section.toLowerCase() + '|' + causeText] = validationText;
                            }
                        }
                    });

                    const remarkMap = {};
                    (validationRemarks || []).forEach(remark => {
                        remarkMap[remark.s_filed] = remark.s_value;
                    });

                    rcRows.forEach(rc => {
                        let section = (rc.s_type_seq_no || '').trim();
                        let causeText = (rc.s_col_1 || '').trim().toLowerCase();
                        let key = section.toLowerCase() + '|' + causeText;

                        if (validationMap[key] && validationMap[key].trim() !== '') return;

                        let filedType = sectionToType[section.toUpperCase()] || '';
                        if (!filedType) return;

                        let staticEntries = staticCauseMap[section.toUpperCase()] || [];
                        let foundK = null;
                        for (let entry of staticEntries) {
                            let colVal = rcnRow[entry.col] || '';
                            let colCause = (colVal.split(';')[0] || '').trim().toLowerCase();
                            if (colCause === causeText) {
                                foundK = ((entry.pos - 1) % 3) + 1;
                                break;
                            }
                        }

                        if (!foundK) {
                            for (let kk = 1; kk <= 10; kk++) {
                                let colName = 's_col_' + kk + '_' + filedType;
                                let colVal = rcnRow[colName] || '';
                                let colCause = (colVal.split(';')[0] || '').trim().toLowerCase();
                                if (colCause === causeText) {
                                    foundK = kk;
                                    break;
                                }
                            }
                        }

                        if (foundK) {
                            let fieldName = 'validating_res' + foundK + '_' + filedType;
                            if (remarkMap[fieldName]) {
                                validationMap[key] = remarkMap[fieldName];
                            }
                        }
                    });

                    const statusLabelMap = {
                        'PRIMARY': 'Primary Root Cause',
                        'SECONDARY': 'Secondary Root Cause',
                        'NOT_ROOT_CAUSE': 'Not a Root Cause'
                    };

                    const tabOrderMap = {
                        'MATERIAL': 1,
                        'MACHINE': 2,
                        'MAN': 3,
                        'METHOD': 4,
                        'MEASUREMENT': 5,
                        'MOTHER NATURE': 6
                    };

                    const statusOrderMap = {
                        'PRIMARY': 1,
                        'SECONDARY': 2,
                        'NOT_ROOT_CAUSE': 3
                    };

                    let consolidatedRows = [];

                    rcRows.forEach(rc => {
                        let section = (rc.s_type_seq_no || '').trim();
                        let causeText = (rc.s_col_1 || '').trim();

                        if (!causeText || !section) return;

                        let isSaved = false;
                        let classification = '';
                        let validationText = '';

                        if (rc.s_status) {
                            let sts = rc.s_status;
                            if (sts.includes(';')) {
                                let parts = sts.split(';');
                                let checked = parts[0] || '0';
                                if (checked === '1') isSaved = true;
                                classification = (rc.s_root_cause_type || parts[3] || '').trim().toUpperCase();
                                validationText = parts[2] || '';
                            } else {
                                if (statusLabelMap[sts.trim().toUpperCase()]) {
                                    isSaved = true;
                                    classification = sts.trim().toUpperCase();
                                }
                            }
                        }

                        if (!classification && rc.s_root_cause_type) {
                            let rcType = rc.s_root_cause_type.trim().toUpperCase();
                            if (statusLabelMap[rcType]) {
                                classification = rcType;
                                isSaved = true;
                            }
                        }

                        if (!classification && rc.s_col_25 == '1') {
                            classification = 'PRIMARY';
                            isSaved = true;
                        }

                        if (!isSaved) return;

                        if (!validationText || validationText.trim() === '') {
                            let mapKey = section.toLowerCase() + '|' + causeText.toLowerCase();
                            validationText = validationMap[mapKey] || '';
                        }

                        consolidatedRows.push({
                            tabName: section,
                            cause: causeText,
                            validation: validationText,
                            status: statusLabelMap[classification] || classification || ''
                        });
                    });

                    consolidatedRows.sort((a, b) => {
                        let tabA = tabOrderMap[a.tabName.toUpperCase()] || 99;
                        let tabB = tabOrderMap[b.tabName.toUpperCase()] || 99;
                        if (tabA !== tabB) return tabA - tabB;
                        let statusA = 99;
                        let statusB = 99;
                        for (let key in statusLabelMap) {
                            if (a.status === statusLabelMap[key]) statusA = statusOrderMap[key];
                            if (b.status === statusLabelMap[key]) statusB = statusOrderMap[key];
                        }
                        if (statusA !== statusB) return statusA - statusB;
                        return a.cause.localeCompare(b.cause);
                    });

                    let consolidatedHtml = '';
                    if (consolidatedRows.length === 0) {
                        consolidatedHtml = "<tr><td colspan='5' style='text-align:center;'>null</td></tr>";
                    } else {
                        consolidatedRows.forEach((row, idx) => {
                            consolidatedHtml += "<tr>";
                            consolidatedHtml += "<td id='noalign'>" + (idx + 1) + "</td>";
                            consolidatedHtml += "<td id='noalign'>" + (row.tabName || '') + "</td>";
                            consolidatedHtml += "<td id='noalign'>" + (row.cause || '') + "</td>";
                            consolidatedHtml += "<td id='noalign'>" + (row.validation || '') + "</td>";
                            consolidatedHtml += "<td id='noalign'>" + (row.status || '') + "</td>";
                            consolidatedHtml += "</tr>";
                        });
                    }

                    $("#consolidatedCauseLibrary").append(consolidatedHtml);
                }
            });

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
            var teamFormationTbody = '';
            var uniqueTeamMembers = new Set();

            for (var i = 0; i < data.length; i++) {
                // Existing logic for #memberData (Sign-off)
                // Exclude action-row types (CA/CAL/PRE/MEOC/RDS/PCSO) that come from
                // tbl_qlty_details_table via UNION ALL; they belong to TEAM FORMATION only.
                var skipForSignoff = ['CA', 'CAL', 'PRE', 'MEOC', 'RDS', 'PCSO'].indexOf(data[i].s_type) !== -1;
                if (data[i].s_type != 'CREATEAM' && !skipForSignoff) {
                    tbody += "<tr>";
                    tbody += "<td colspan='6'>" + (data[i].s_user_name || '') + "</td>";
                    tbody += "<td colspan='6'>" + (data[i].s_area || '') + "</td>";
                    tbody += "</tr>";
                }

                // New logic for #teamFormationMemberData (D1 + other phases)
                // Using Set to track unique user names and avoid duplicates
                var userName = data[i].s_user_name ? data[i].s_user_name.trim() : '';
                if (userName && !uniqueTeamMembers.has(userName.toLowerCase())) {
                    uniqueTeamMembers.add(userName.toLowerCase());
                    teamFormationTbody += "<tr>";
                    teamFormationTbody += "<td colspan='6'>" + userName + "</td>";
                    teamFormationTbody += "<td colspan='6'>" + (data[i].s_dept || '') + "</td>";
                    teamFormationTbody += "</tr>";
                }
            }
            // Clear existing data and append to report
            $("#memberData").empty().append(tbody);
            $("#teamFormationMemberData").empty().append(teamFormationTbody);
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
            a += "<tr style='background-color: #fff1e4'>";
            a += "<th colspan='2'>Batch No:</th><th colspan='2'>Production Order Number:</th><th colspan='4'>Work Center Name:</th><th colspan='2'>Complaint from shift:</th><th colspan='2'>Date complaint lot produced:</th>";
            a += "</tr>";
            for (i = 0; i < result.length; i++) {
                a += "<tr><td colspan='2'>" + result[i].s_batch_no + "</td><td colspan='2'>" + result[i].n_prod_ordr_no + "</td><td colspan='4'>" + result[i].s_work_centr_name + "</td><td colspan='2'>" + result[i].s_cmplt_frm_shift + "</td><td colspan='2'>" + result[i].s_date_cmplt_lot_produc + "</td></tr>";
            }
            document.getElementById("batch_detail").innerHTML = a;
        }
    });
};

window.get_D5_images_display = function (ncp_id) {
    $.ajax({
        type: "POST",
        url: "/qlPro/get_D5_filedata",
        data: { id: ncp_id },
        success: function (results) {
            //var htmls = '';
            var htmls = '<div class="collage-container">';
            results.forEach(element => {
                var filetype = element.s_file_name;
                var ftype = filetype.split(".")[1];
                if (ftype == "xlsx" || ftype == "pdf" || ftype == "csv" || ftype == "docx") {
                    //htmls += "<div style='margin-bottom:10px;'><a href='" + element.s_file_path + "/" + element.s_new_name + "' target='_blank'>Download " + element.s_file_name + " <span class='glyphicon glyphicon-download-alt'></span></a><br><strong>" + element.s_file_desc + "</strong></div>";
                    htmls += '<div class="collage-item"><a href="' + element.s_file_path + '/' + element.s_new_name + '" target="_blank">Download ' + element.s_file_name + ' <span class="glyphicon glyphicon-download-alt"></span></a><br><strong>' + element.s_file_desc + '</strong></div>';
                }
                else {
                    //htmls += "<div style='margin-bottom:10px;'><img src='" + element.s_file_path + "/" + element.s_new_name + "' style='display:block;margin:10px auto;max-width:50%;height:auto;'><br><strong>" + element.s_file_desc + "</strong></div>";
                    htmls += '<div class="collage-item"><img src="' + element.s_file_path + '/' + element.s_new_name + '" alt="' + element.s_file_desc + '"><br><strong>' + element.s_file_desc + '</strong></div>';
                }
            });
            htmls += '</div>';
            $("#d5_images_display").html(htmls);
        }
    });
};

window.get_D7_images_display = function (ncp_id) {
    $.ajax({
        type: "POST",
        url: "/qlPro/get_D7_filedata",
        data: { id: ncp_id },
        success: function (results) {
            //var htmls = '';
            var htmls = '<div class="collage-container">';
            results.forEach(element => {
                var filetype = element.s_file_name;
                var ftype = filetype.split(".")[1];
                if (ftype == "xlsx" || ftype == "pdf" || ftype == "csv" || ftype == "docx") {
                    //htmls += "<div style='margin-bottom:10px;'><a href='" + element.s_file_path + "/" + element.s_new_name + "' target='_blank'>Download " + element.s_file_name + " <span class='glyphicon glyphicon-download-alt'></span></a><br><strong>" + element.s_file_desc + "</strong></div>";
                    htmls += '<div class="collage-item"><a href="' + element.s_file_path + '/' + element.s_new_name + '" target="_blank">Download ' + element.s_file_name + ' <span class="glyphicon glyphicon-download-alt"></span></a><br><strong>' + element.s_file_desc + '</strong></div>';
                }
                else {
                    //htmls += "<div style='margin-bottom:10px;'><img src='" + element.s_file_path + "/" + element.s_new_name + "' style='display:block;margin:10px auto;max-width:50%;height:auto;'><br><strong>" + element.s_file_desc + "</strong></div>";
                    htmls += '<div class="collage-item"><img src="' + element.s_file_path + '/' + element.s_new_name + '" alt="' + element.s_file_desc + '"><br><strong>' + element.s_file_desc + '</strong></div>';
                }
            });
            htmls += '</div>';
            $("#d7_images_display").html(htmls);
        }
    });
};

function bindTableData(data) {
    // Arshan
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
                    <td colspan="3">${item.when || ''}</td>
                    <td colspan="3">${item.who || ''}</td>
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
                    <td colspan="3">${item.when || ''}</td>
                    <td colspan="3">${item.who || ''}</td>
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
                    <td colspan="3">${item.when || ''}</td>
                    <td colspan="3">${item.who || ''}</td>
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
    // Arshan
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

// Permanent Fix: Dono flows ko ek saath execute hone se rokna
// Check if Without-8D specific element exists and is empty
const without8D_Element = document.getElementById('root_cause_occurrence_detail');
const hasStandardData = without8D_Element && without8D_Element.innerText && without8D_Element.innerText.trim() !== '';

if (window.location.href.split('=')[1].split('_')[0] === '9' && without8D_Element && !hasStandardData) {
    fetchAndBindData();
}

// QH Approval Print Preview Logic
$(document).ready(function () {
    setTimeout(function () {
        let ncp_ref = $('#Ncp_ref').text();
        if (!ncp_ref) {
            let parts = window.location.href.split('_');
            if (parts.length > 3) ncp_ref = parts[3].split('&')[0].split('#')[0];
            else ncp_ref = window.location.href.split('=')[1].split('&')[0];
        }

        if (ncp_ref) {
            $.ajax({
                type: 'POST',
                url: '/qlPro/getQHApprovalStatus',
                contentType: 'application/json',
                data: JSON.stringify({ ncp_ref: ncp_ref }),
                success: function (res) {
                    if (res && res.length > 0) {
                        let data = res[0];
                        if (data.n_quality_appr_status == 2 || data.n_quality_appr_status == 3) {
                            $('#qh_approval_print_section').show();
                            $('#qh_print_name').text(data.s_quality_head || '');
                            $('#qh_print_plant').text(data.s_quality_head_plant || '');

                            let statusText = data.n_quality_appr_status == 2 ? 'Approved' : 'Rejected';
                            $('#qh_print_status').text(statusText);
                            $('#qh_print_status').css('color', data.n_quality_appr_status == 2 ? 'green' : 'red');
                            $('#qh_print_status').css('font-weight', 'bold');
                            if (data.s_qh_remarks) {
                                $('#qh_print_remarks_row').show();
                                $('#qh_print_remarks').text(data.s_qh_remarks);
                            } else {
                                $('#qh_print_remarks_row').hide();
                            }
                        }
                    }
                }
            });

            $.ajax({
                type: 'POST',
                url: '/qlPro/getUHApprovalStatus',
                contentType: 'application/json',
                data: JSON.stringify({ ncp_ref: ncp_ref }),
                success: function (res) {
                    if (res && res.length > 0) {
                        let data = res[0];
                        if (data.n_unit_appr_status == 2 || data.n_unit_appr_status == 3) {
                            $('#uh_approval_print_section').show();
                            $('#uh_print_name').text(data.s_unit_head || '');
                            $('#uh_print_plant').text(data.s_unit_head_plant || '');

                            let statusText = data.n_unit_appr_status == 2 ? 'Approved' : 'Rejected';
                            $('#uh_print_status').text(statusText);
                            $('#uh_print_status').css('color', data.n_unit_appr_status == 2 ? 'green' : 'red');
                            $('#uh_print_status').css('font-weight', 'bold');

                            // Requirement: If UH Rejected, show the explanatory note for QH status in print view
                            if (data.n_unit_appr_status == 3) {
                                $('#qh_print_rejection_reason_row').show();
                            } else {
                                $('#qh_print_rejection_reason_row').hide();
                            }

                            if (data.s_uh_remarks) {
                                $('#uh_print_remarks_row').show();
                                $('#uh_print_remarks').text(data.s_uh_remarks);
                            } else {
                                $('#uh_print_remarks_row').hide();
                            }
                        }
                    }
                }
            });
        }
    }, 2000);
});