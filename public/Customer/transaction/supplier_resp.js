window.userDropdownHtml = "";
let isMailTriggered = false;
var d = new Date();
var crntyear = "",
    year_month = "";
var yearrr = d.getFullYear();
var year = '';
var mainUser = '';
if (d.getMonth() <= 2) {
    year = yearrr - 1;
}
else {
    year = yearrr;
}
var nyear = year + 1;
crntyear = year + "-" + nyear.toString().substr(2, 2);
window.formatdateDDMMYY = function (date) {
    var dd = String(date.getDate());
    var mm = String(date.getMonth() + 1);
    var yrval = String(date.getFullYear());
    if (dd.length == 1)
        dd = "0" + dd;
    if (mm.length == 1)
        mm = "0" + mm;
    return dd + '-' + mm + '-' + yrval;
};
window.plant_drpdwn = function () {
    $.ajax({
        type: "POST",
        url: "/qlPro/plant_drpdwn",
        // data: { uid: localStorage.getItem("uid") },
        dataType: 'json',
        success: function (result) {

            var html = ``;
            for (let i = 0; i < result.length; i++) {
                const element = result[i].N_LOCATION_ID;
                html += `<option></option>`
                html += `<option>${element}</option>`
            };
            // $('#plant').html(html);
            // $('#plant').select2().html(html);
            if ($('#plant').data('select2')) {
                $('#plant').select2('destroy');
            }
            $('#plant').html(html).select2({
                placeholder: "Select a Plant Code",
                allowClear: true
            });
        }
    });

};
plant_drpdwn();

window.getCurrentFiscalYear = function () {
    var today = new Date();
    var curMonth = today.getMonth();

    var fiscalYr = "";
    if (curMonth > 3) { //
        var nextYr1 = (today.getFullYear() + 1).toString();
        return fiscalYr = today.getFullYear().toString() + "-" + nextYr1;//.charAt(2) + nextYr1.charAt(3);
    } else {
        var nextYr2 = today.getFullYear().toString();
        return fiscalYr = (today.getFullYear() - 1).toString() + "-" + nextYr2;//.charAt(2) + nextYr2.charAt(3);
    }

};



var first_div = "";
var d = new Date();
var yr = d.getFullYear();

var year1 = '';
d.getMonth <= 2 ? year = yr - 1 : year = yr;
var nyear = year + 1;
var fisyear = year + "-" + nyear.toString().substr(2, 2);

var cuurent_day = formatdateDDMMYY(new Date(yr, d.getMonth() + 1, 0));
var x = window.location.search.split('&');
var param1 = x[0];
if (x[1] != undefined) {
    var param2 = x[1].split(':')[0];
}
var noti_no = '';

window.getDashboardAccess = function () {
    try {
        $.ajax({
            type: "POST",
            url: "/qlPro/getDashboardAccess",
            data: { uid: localStorage.getItem("uid") },
            dataType: 'json',
            success: function (result) {

                if (result.length > 0) {
                    var phtml = "<option label='Select Plant'></option>";
                    result.forEach((e, i) => {
                        phtml += "<option value=" + e.N_PLANT + ">" + e.loc + "</option>";
                    });
                    $("#plant_nm_").html(phtml);
                    $("#plant_nm").html(phtml);
                    $("#region_nm").val(result[0].S_REGION);
                }
            }
        });
    } catch (error) {
        alert("Error-:" + error);
    }
};

window.getpolandAccess = function () {
    try {
        $.ajax({
            type: "POST",
            url: "/qlPro/getpolandAccess",
            data: { uid: localStorage.getItem("uid") },
            dataType: 'json',
            success: function (result) {
                if (result.length == 1) {
                    document.getElementById("createBydiiv").style.display = 'block';
                    getCreatedNames(4301);
                }
                view_cmplt_data(0);
            }
        });
    } catch (error) {
        alert("Error-:" + error);
    }
};

window.getCreatedNames = function (loc_id) {
    try {
        $.ajax({
            type: "POST",
            url: "/qlPro/getCreatedNames",
            data: { 'locId': loc_id },
            dataType: 'json',
            success: function (result) {

                var html = '<option label="Select Name"></option>';
                if (result.length > 0) {
                    result.forEach(e => {
                        html += '<option value="' + e.s_sap_created_by + '">' + e.s_sap_created_by + '</option>';
                    });
                    document.getElementById('s_cret_by').innerHTML = html;
                }
            }
        });
    } catch (error) {
        alert("Error-:" + error);
    }
};

window.apprr_noti_window = function (status_noti, idd, c_nm) {
    // Arshan
    try {

        if (c_nm == "APPRNOT") {
            noti_no = $("#" + idd).val();
        } else if (c_nm == "qlti") {
            noti_no = $("#" + idd).text();
        }
        var stsnoti = parseInt($("#" + status_noti).val());
        if (stsnoti == 2 || stsnoti == 0) {
            window.location = '/quality_process?status=' + stsnoti + '&' + x[1];
        } else {
            window.location = '/appr_noti?status=' + stsnoti + '&' + x[1];
        }
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.getNext_appro_tag = function (stss) {
    try {
        if (stss != 0 && stss != 9) {
            $("#appro_noti_next").show();
        }
        else {
            $("#appro_noti_next").hide();
        }
    }
    catch (error) {
        console.log(error);
        alert(error);
    }
};

window.bind_noti = function (id, sts) {
    try {
        $("#idds").val(id);

        $("#status_noti").val(sts);
        if (sts == 1) {
            $("#appro_noti_next").val("Start Analysis");
        } else if (sts == 2) {
            $("#appro_noti_next").val("Start 8D");
        } else if (sts == 0 || sts == 9) {
            $("#appro_noti_next").hide();
        }
        getNext_appro_tag(sts);
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.open_modal = function (noti_id) {
    try {
        $.ajax({
            type: "GET",
            contentType: "application/json",
            data: { 'id': noti_id },
            dataType: 'json',
            url: "/qlPro/noti_data",
            beforeSend: function () {
                document.getElementById('tbl_8d_noti').innerHTML = "";
            },
            success: function (result) {
                var data = result;

                document.getElementById('tbl_8d_noti').innerHTML = "";
                $.each(data, function (i, attribute) {
                    $("#tbl_8d_noti").append("<tr><th>Plant:</th><td>" + attribute.s_loc_no + "</td><th>Region:</th><td>" + attribute.s_region + "</td><th>Complaint description:</th><td id='comp_desc'>" + attribute.s_damage_code + " : " + attribute.s_damage_code_desc + "</td><th>SAP Notification number:</th><td id='ncpno'>" + attribute.s_ncp_no + "</td></tr><tr><th>Material Code / Product #:</th><td>" + attribute.s_compl_on_mat_code + "</td><th>Product Name:</th><td id='prod_name'>" + attribute.s_compl_on_mat_desc + "</td><th>Notification Creation Date / complaint received :</th><td>" + attribute.d_cmplt_rcv_date + "</td><th>Delivery No:</th><td>" + attribute.s_delivery_no + "</td></tr><tr><th>Customer Name:</th><td id='cust_nm'>" + attribute.s_cust_name + "</td><th>Customer category:</th><td>" + attribute.s_application_ctgry + "</td><th>Cap type:</th><td>" + attribute.S_Cap_Type + "</td></tr><tr><th>Diameter:</th><td>" + attribute.s_diameter + "</td><th>Laminate Structure:</th><td>" + attribute.s_laminate_stuct + "</td><th>Mfg. Process Name:</th><td>" + attribute.S_Process_type + "</td><th>Application Category / Business Center:</th><td>" + attribute.s_application_ctgry + "</td></tr>");
                });

            },
            error: function (error) {
                console.log(error);
            }
        });
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.view_cmplt_data = function (state, cusIndex) {
    try {
        localStorage.setItem("tabId", "");
        localStorage.setItem("tabNo", "");
        var fdate = $('#fdate').val() == '' ? '' : formatdateDDMMYY(new Date($('#fdate').val()));
        var tdate = $('#tdate').val() == '' ? '' : formatdateDDMMYY(new Date($('#tdate').val()));
        var n_chk = $('#n_chk')[0].checked == false || $('#n_chk')[0].checked == undefined ? false : true;
        var data = {
            uid: localStorage.getItem("uid"),
            plant: $('#plant').val(),
            cust_nm: $('#customer').val(),
            d_code: $('#defect_code').val(),
            diameter: $('#diameter').val(),
            tube_struct: $('#tube_struct').val(),
            mprocess: $('#mprocess').val(),
            wcenter: $('#wcenter').val(),
            ltype: $('#ltype').val(),
            fdate: fdate,
            tdate: tdate,
            s_cust_id: $('#s_cust_id').val(),
            cusIndex: cusIndex,
            ncpno: $('#ncpno').text(),
            ncpno_filter: $('#ncpno_filter').val(),
            n_status: $('#n_status').val(),
            n_chk: n_chk,
            N_8D_ADMIN: localStorage.getItem("8D_ADMIN"),
            createdBy: $("#s_cret_by").val(),
            fyscal_year: crntyear
        };

        $.ajax({
            type: "POST",
            url: "/qlPro/get_cmplt_data",
            data: { data: data },
            beforeSend: function () {
                // $("#loader").fadeIn();
                $('#loader').addClass('loader')
                $("#canvas").html("");
                $("#tbldata").hide();
                $("#appro_noti_next").hide();

                // document.getElementById("notifi_id_drpdwn").innerHTML = '';
            },
            success: function (result) {
                // $("#loader").fadeOut(1000);
                $('#loader').removeClass('loader')
                var data = result;
                var comp = [], compwith8D = [], notcomp = [], inpro = [];
                if (data.length === 0) {
                    return;
                }
                $("#tbldata").show();
                // document.getElementById('tbldata').style.display = 'block';
                if (state == 0) {
                    var dropdown_data_notifi = "";
                    dropdown_data_notifi += "<label>Notification Number</label><select class='form-control' name='notifi_id' id='notifi_id' multiple>";
                    for (i = 0; i < data.length; i++) {
                        dropdown_data_notifi += "<option value=" + data[i].s_ncp_no + ">" + data[i].s_ncp_no + "</option>";
                        if (data[i].s_sap_noti_status != 'DELETED') {
                            if (data[i].n_status == 0) {
                                comp.push(data[i].n_status);
                            } else if (data[i].n_status == 9) {
                                compwith8D.push(data[i].n_status);
                            } else if (data[i].n_status == 1) {
                                notcomp.push(data[i].n_status);
                            } else if (data[i].n_status == 2) {
                                inpro.push(data[i].n_status);
                            }
                        } else {

                        }
                    }

                    dropdown_data_notifi += "</select>";
                    //document.getElementById("notifi_id_drpdwn").innerHTML = dropdown_data_notifi;
                    $company_list = $('#notifi_id');
                    $company_list.multiselect({
                        listWidth: 400
                    });


                    var s_cust_name = data[0].s_cust_name.replace("'", "");
                    s_cust_name = s_cust_name.replace("`", "");
                    var tabli = 0;

                    $('#cmpltd_data').DataTable({
                        "data": data,
                        "destroy": true,
                        "aoColumns": [
                            {
                                "render": function (data, type, row, meta) {
                                    if (row.s_sap_noti_status == 'DELETED') {
                                        var a = '<a>' + row.s_ncp_no + '</a>';
                                    } else {
                                        var a = '<a onclick="getdata(\'' + row.n_status + '\',\'' + row.s_ncp_no + '\',\'' + s_cust_name + '\')">' + row.s_ncp_no + '</a>';
                                    }
                                    return a;
                                }
                            },
                            { "data": "s_sap_created_by" },
                            { "data": "Plant_name" },
                            { "data": "s_month" },
                            { "data": "s_year" },
                            { "data": "s_compl_on_mat_desc" },
                            { "data": "s_cust_name" },
                            {
                                "data": "s_defect_text", render: function (data, type, row) {
                                    if (data != "#") {
                                        return data;
                                    } else {
                                        return '<span>--</span>';
                                    }
                                }
                            },
                            { "data": "d_cmplt_rcv_date" },
                            {
                                "data": "n_status",
                                render: function (data, type, row) {

                                    if (row.s_sap_noti_status == 'DELETED') {
                                        return '<span>SAP Deleted </span>';
                                    } else {
                                        if (data == 0) {
                                            return '<span> Completed </span>';
                                        } else if (data == 9) {
                                            return '<span> Completed without 8D </span>';
                                        } else if (data == 1) {
                                            return '<span> Not Completed </span>';
                                        } else if (data == 2) {
                                            var tabNo = parseFloat(row.TABNO) || 0;
                                            var progressText = "D1 In Progress";
                                            if (tabNo >= 100) {
                                                progressText = "D8 Completed";
                                            } else if (tabNo >= 89.91) {
                                                progressText = "D7 Completed";
                                            } else if (tabNo >= 69.93) {
                                                progressText = "D6 Completed";
                                            } else if (tabNo >= 59.94) {
                                                progressText = "D5 Completed";
                                            } else if (tabNo >= 49.95) {
                                                progressText = "Root Cause Analysis Completed";
                                            } else if (tabNo >= 39.96) {
                                                progressText = "D4 Completed (Fishbone)";
                                            } else if (tabNo >= 29.97) {
                                                progressText = "D3 Completed";
                                            } else if (tabNo >= 19.98) {
                                                progressText = "D3 Completed";
                                            } else if (tabNo >= 9.99) {
                                                progressText = "D2 Completed";
                                            } else if (tabNo > 0) {
                                                progressText = "D1 Completed";
                                            }
                                            return '<span style="font-weight:bold; color: #ff9900;">' + progressText + '</span>';
                                        }
                                    }
                                }
                            },
                            {
                                "render": function (data, type, row, meta) {

                                    tabli = tabli + 1;
                                    if (row.n_status != 0 && row.n_status != 9 && row.s_sap_noti_status != 'DELETED') {
                                        var a = '<div><input type="radio" id="customRadio1' + tabli + '" name="customeradio1" onclick="bind_noti(\'' + row.s_ncp_no + '\',\'' + row.n_status + '\'  )">&nbsp;&nbsp;<b></b>';

                                        a += '<span id="customRadio"' + tabli + ' name="customeradio" data-toggle="modal" data-target="#myModal" onclick="open_modal(' + row.s_ncp_no + ');bind_noti(\'' + row.s_ncp_no + '\',\'' + row.n_status + '\'  )" class="glyphicon glyphicon-eye-open" style="color:blue"></span></div>';
                                    } else {
                                        var a = '<span id="customRadio"' + tabli + ' name="customeradio" data-toggle="modal" data-target="#myModal" onclick="open_modal(' + row.s_ncp_no + ');bind_noti(\'' + row.s_ncp_no + '\',\'' + row.n_status + '\'  )" class="glyphicon glyphicon-eye-open" style="color:blue"></span></div>';
                                    }
                                    return a;
                                }
                            },

                        ],
                        "createdRow": function (row, data, dataIndex) {

                            if (data.s_sap_noti_status == 'DELETED') {
                                $(row).css('color', '#7b00ff');
                            } else {
                                if (data.n_status == 0 || data.n_status == 9) {
                                    $(row).css('color', '#00ff00');
                                }
                                else if (data.n_status == 1) {
                                    $(row).css('color', '#ff3300');
                                }
                                else if (data.n_status == 2) {
                                    $(row).css('color', '#ff9900');
                                }
                            }
                        },
                        "deferRender": true,
                        "scrollY": 1000,
                        "scrollX": 1000,
                        "scrollCollapse": true,
                        "scroller": true
                    });

                    $("#canvas").append('<canvas id="myChart"></canvas>');
                    var labels = ["Complete" + " (" + comp.length + ")", "Complete Without 8D" + " (" + compwith8D.length + ")", "Not Complete" + " (" + notcomp.length + ")", "In Process" + " (" + inpro.length + ")"];
                    var datas = [comp.length, compwith8D.length, notcomp.length, inpro.length];
                    getMychart("myChart", "pie", labels, datas);

                } else if (state == 1) {
                    $('#tbdata1').DataTable({
                        "data": data,
                        destroy: true,
                        "order": [0, 'desc'],
                        "aoColumns": [
                            { "data": "s_ncp_no" },
                            { "data": "s_month" },
                            { "data": "s_year" },
                            /*{
                            "data": "s_year",
                            render: function (data, type, row) 
                            {
                            if (data ==' ') 
                            {
                            return '<span>-</span>';
                            } else {
                            return '<span>"'+data+'"</span>';
                            }
                            
                            }
                            },*/
                            { "data": "s_compl_on_mat_code" },
                            { "data": "s_cust_id" },
                            { "data": "s_date" },
                            { "data": "s_cust_name" },
                            {
                                "render": function (data, type, row, meta) {
                                    var a = "<input type='checkbox' name='selectid' id='" + row.s_ncp_no + "' class='cbCheck' value='" + row.s_ncp_no + "'>";
                                    return a;
                                }
                            }
                        ],
                        "deferRender": true,
                        "scrollY": 1000,
                        "scrollX": 1000,
                        "scrollCollapse": true,
                        "scroller": true
                    });

                    /* else if (state == 1) 
                    {
                    var tbody = '';
                    $.each(data, function (i, attribute) 
                    {
                    
                    tbody += "<tr><td>" + attribute.s_ncp_no + "</td><td>" + attribute.s_month + "</td><td>" + attribute.s_year + "</td><td>" + attribute.s_compl_on_mat_code + "</td><td>" + attribute.s_cust_id + "</td><td>" + attribute.s_date + "</td><td>" + attribute.s_cust_name + "</td><td><input type='checkbox' name='selectid' id='" + attribute.s_ncp_no + "' class='cbCheck' value='" + attribute.s_ncp_no + "'></td></tr>"
                    
                    });
                    document.getElementById('tbdata').innerHTML = tbody;*/

                }
                getNext_appro_tag(0);
            },
            /* complete:function(){
                getDashboardAccess();
            }, */
            error: function (error) {
                console.log(error);
            }
        });
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.get_dashborad_data1 = function () {
    var year = getCurrentFiscalYear().split("-");
    var from_date = $('#from_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#from_date').val()));
    var too_date = $('#too_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#too_date').val()));
    var data = {
        val: $("#val1").val(),
        mode: $('input[name=optradio1]:checked').val(),
        yr1: year[0],
        yr2: year[1],
        from_date: from_date,
        too_date: too_date,
    }
    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/get_dashborad_data1",
            data: JSON.stringify(data),
            dataType: "json",
            beforeSend: function () {
                $("#complnt_due_to").html("");
                $("#complnt_due_to1").html("");
                $("#complnt_due_to2").html("");
                $("#complnt_due_to3").html("");
                $("#complnt_due_to4").html("");
                $("#complnt_due_to5").html("");
                $("#complnt_due_to6").html("");
            },
            success: function (result) {
                console.log(result);
                var label = [], dataa = []

                result.forEach(el => {
                    if (data.mode == 1) {
                        label.push(el.s_region);
                    } else {
                        label.push(el.Plant_name);
                    }
                    dataa.push(el.cnt);
                });

                if (data.val == 1 || data.val == "") {
                    $("#complnt_due_to").append('<canvas id="complnt_due_to_Chart" style="width: 509px;height: 390px;"></canvas>');
                } else if (data.val == 2) {
                    $("#complnt_due_to1").append('<canvas id="complnt_due_to_Chart" style="width: 509px;height: 390px;"></canvas>');
                } else if (data.val == 3) {
                    $("#complnt_due_to2").append('<canvas id="complnt_due_to_Chart" style="width: 509px;height: 390px;"></canvas>');
                } else if (data.val == 4) {
                    $("#complnt_due_to3").append('<canvas id="complnt_due_to_Chart" style="width: 509px;height: 390px;"></canvas>');
                } else if (data.val == 5) {
                    $("#complnt_due_to4").append('<canvas id="complnt_due_to_Chart" style="width: 509px;height: 390px;"></canvas>');
                } else if (data.val == 6) {
                    $("#complnt_due_to5").append('<canvas id="complnt_due_to_Chart" style="width: 509px;height: 390px;"></canvas>');
                } else {
                    $("#complnt_due_to6").append('<canvas id="complnt_due_to_Chart" style="width: 509px;height: 390px;"></canvas>');
                }

                var labels = label;
                var datas = dataa;
                getChartJS_pie("complnt_due_to_Chart", datas, labels, "Complaint due to", "pie");
            }
        });
    } catch (err) {

    }
};

window.get_dashborad_data2 = function () {
    var year = getCurrentFiscalYear().split("-");
    var from_date = $('#from_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#from_date').val()));
    var too_date = $('#too_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#too_date').val()));
    var data = {
        val: $("#proce_wise").val(),
        mode: $('input[name=optradio2]:checked').val(),
        yr1: year[0],
        yr2: year[1],
        from_date: from_date,
        too_date: too_date,
    }
    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/get_dashborad_data2",
            data: JSON.stringify(data),
            dataType: "json",
            beforeSend: function () {
                $("#process_wise").html("");
            },
            success: function (result) {
                console.log(result);
                var label = [], dataa = [];

                result.forEach(el => {
                    if (data.mode == 1) {
                        label.push(el.s_region);
                    } else {
                        label.push(el.Plant_name);
                    }
                    dataa.push(el.cnt);
                });

                $("#process_wise").append('<canvas id="process_wise_Chart" style="width: 509px;height: 390px;"></canvas>');
                var labels = label;
                var datas = dataa;
                getChartJS_pie("process_wise_Chart", datas, labels, "Process wise", "pie");
                //get_process_wise_chart("process_wise_Chart", "pie", labels, datas);
            }

        });
    } catch (err) {

    }
};

window.getBarChart = function (DIV_ID, LABEL, DATASETS, CHART_HEADING) {

    var data = {
        labels: LABEL,
        datasets: DATASETS
    };

    var canvas = document.getElementById(DIV_ID);

    var option = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 5000
        },
        /* legend: {
            display: true,
            labels: {
              padding: 10,
              margine:10
            },
          }, */
        title: {
            display: true,
            text: CHART_HEADING, //'Ice Cream Truck',
            // position: CONF["title"]["position"],
            // align:CONF["title"]["align"],
            // labels: {
            //     fontColor:CONF["title"]["fontColor"]
            // }
        },
        plugins: {
            labels: false   // disable plugin 'p1' for this instance
        },
        scales: {
            yAxes: [{
                ticks: {
                    beginAtZero: true,
                    callback: function (value, index, values) {
                        tag = 0;
                        if (value.toString().indexOf("-") != -1) {
                            tag = 1;
                            value = value < 0 ? -value : value;
                        }
                        var si = [
                            { val: 1, symbol: "" },
                            { val: 1E3, symbol: "k" },
                            { val: 1E6, symbol: "M" },
                            { val: 1E9, symbol: "G" },
                            { val: 1E12, symbol: "T" },
                            { val: 1E15, symbol: "P" },
                            { val: 1E18, symbol: "E" }
                        ];
                        var rx = /\.0+$|(\.[0-9]*[1-9])0+$/;
                        var i;
                        for (i = si.length - 1; i > 0; i--) {
                            if (value >= si[i].val) {
                                break;
                            }
                        }
                        var v = (value / si[i].val).toFixed(2).replace(rx, "$1") + si[i].symbol;
                        if (tag == 1) {
                            v = "-" + v;
                        }
                        tag = 0;
                        return v;
                    }
                }
            }]
        },
        plugins: {
            labels:
                [{
                    render: 'value',
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: '"Lucida Console", Monaco, monospace'
                }]
        }
    };

    var myBarChart = Chart.Bar(canvas, {
        data: data,
        options: option
    });
};

window.getCompnt_closur = function () {
    var from_date = $('#from_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#from_date').val()));
    var too_date = $('#too_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#too_date').val()));
    var firstday, lastday;
    var vals = $("#val2").val();
    var curr = new Date; // get current date
    if (vals == 1 || vals == "") {
        var first = (curr.getDate() - curr.getDay() - 7); // First day is the day of the month - the day of the week
        var last = first + 6; // last day is the first day + 6
        firstday = formatdateDDMMYY(new Date(curr.setDate(first)));
        lastday = formatdateDDMMYY(new Date(curr.setDate(last)));//.toUTCString();
    } else if (vals == 2) {
        firstday = formatdateDDMMYY(new Date(curr.getFullYear(), curr.getMonth() - 1, 1));
        lastday = formatdateDDMMYY(new Date(curr.getFullYear(), curr.getMonth(), 0));
    } else if (vals == 3) {
        curMonth = curr.getMonth();
        var fiscalYr = "";
        if (curMonth > 3) { //

            var nextYr2 = (curr.getFullYear() + 1).toString();
            fiscalYr = (curr.getFullYear()).toString();//.charAt(2) + nextYr1.charAt(3);
        } else {
            var nextYr2 = (curr.getFullYear()).toString();
            fiscalYr = (curr.getFullYear() - 1).toString();//.charAt(2) + nextYr2.charAt(3);
        }
        firstday = '01-04-' + fiscalYr;
        lastday = '31-03-' + nextYr2;
    }

    if ($("#frm_date").val() != "") {
        var f_date = new Date($("#frm_date").val());
        var frm_date = formatdateDDMMYY(f_date);
    } else {
        var frm_date = $("#frm_date").val();
    }

    if ($("#end_date").val() != "") {
        var t_date = new Date($("#end_date").val());
        var to_date = formatdateDDMMYY(t_date);
    } else {
        var to_date = $("#end_date").val();
    }

    var data = {
        first: firstday,
        last: lastday,
        frm_date: frm_date,
        to_date: to_date,
        curnt_day: cuurent_day,
        val: vals,
        mode: $('#region').val(),
        cmplnt_typ: $('input[name=optradio_]:checked').val(),
        from_date: from_date,
        too_date: too_date,
    }

    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/getCompnt_closur",
            data: JSON.stringify(data),
            dataType: "json",
            beforeSend: function () {
                $("#complnt_closur").html("");
                $("#complnt_closur1").html("");
                $("#complnt_closur2").html("");
            },
            success: function (result) {
                console.log(result);
                if (data.cmplnt_typ == 1) {
                    var ss = "DMS Closure Complaints";
                    var lbl_head = "Complaint Closure % DMS";
                } else {
                    var ss = "SAP Closure Complaints";
                    var lbl_head = "Complaint Closure % SAP";
                }

                var label_ = [], dataa = []
                if (data.mode == "") {
                    label_ = [...new Set(result.map(item => item.s_region))];
                } else {
                    label_ = [...new Set(result.map(item => item.Plant_name))];
                }

                result.forEach((element, i) => {
                    var percent_closur = eval(element.Clos_Noti / element.total_cnt);
                    var ss = Math.round(eval(percent_closur * 100));
                    dataa.push(ss);
                });

                dataset = [{
                    label: ss,
                    backgroundColor: "#b3ce48",
                    data: dataa
                }];


                if (data.val == 1 || data.val == "") {
                    $("#complnt_closur").append('<canvas id="complnt_close" style="width: 509px;height: 390px;"></canvas>');
                } else if (data.val == 2) {
                    $("#complnt_closur1").append('<canvas id="complnt_close" style="width: 509px;height: 390px;"></canvas>');
                } else if (data.val == 3) {
                    $("#complnt_closur2").append('<canvas id="complnt_close" style="width: 509px;height: 390px;"></canvas>');
                }

                var labels = label_;
                getBarChart("complnt_close", labels, dataset, lbl_head);

            }

        });
    } catch (err) {

    }
};

window.get_plantwise_dashboard_data = function () {
    try {
        var from_date = $('#from_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#from_date').val()));
        var too_date = $('#too_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#too_date').val()));
        var year = getCurrentFiscalYear().split("-");
        var data = {
            yr1: year[0],
            yr2: year[1],
            from_date: from_date,
            too_date: too_date,
        }
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/get_plantwise_dashboard_data",
            data: JSON.stringify(data),
            dataType: "json",
            success: function (result) {
                if ($.fn.dataTable.isDataTable('#closur_data')) {
                    $('#closur_data').DataTable().destroy();
                }
                $('#closur_data').DataTable({
                    "data": result,
                    "processing": true,
                    "aoColumns": [
                        { "data": "Plant_name" },
                        { "data": "No_of_complaints" },
                        { "data": "avg_lead_time" },
                        { "data": "Side_Seam" },
                        { "data": "Mix_up" },
                        { "data": "Contamination" },
                        { "data": "Printability" },
                        { "data": "Clos_with_8D" },
                        { "data": "Clos_without_8D" },
                        { "data": "Pending" },
                        {
                            render: function (data, type, row) {
                                var persent_closur = eval(((row.Clos_with_8D) + (row.Clos_without_8D)) / row.No_of_complaints);
                                var ss = Math.round(eval(persent_closur * 100));

                                return ss;
                            }
                        }
                    ]
                });
            }
        })
    } catch (err) {
        console.log("Error :- " + err);
    }
};

window.getMychart = function (id, type, labels, datas) {

    var ctx = document.getElementById(id).getContext('2d'); //myChart
    var myChart = new Chart(ctx, {
        type: type,//'pie',
        data: {
            labels: labels,// ["Green", "Blue", "Gray", "Purple", "Yellow", "Red", "Black"],
            datasets: [{
                backgroundColor: [
                    "#2ecc71",
                    "#2ecc22",
                    "#e74c3c",
                    "#3498db",
                    "#9b59b6",
                    "#f1c40f",
                    "#95a5a6",
                    "#34495e"
                ],
                data: datas,
            }]
        }
    });

    /* get_dashborad_data();
    get_dashborad_data1();
    get_dashborad_data2();
    getCompnt_closur();
    get_plantwise_dashboard_data(); */
};

window.getChartJS_pie = function (DIV_ID, DATA, LABEL, HEADING, TYPE) {
    Chart.defaults.global.defaultFontColor = 'black';
    Chart.defaults.global.defaultFontSize = 12;
    var canvas = document.getElementById(DIV_ID);
    var ctx = canvas.getContext('2d');
    // Global Options:

    if (DIV_ID == 'process_wise_Chart') {
        var viw_typ = 'value';
    } else {
        var viw_typ = 'value';
    }

    var data = {
        labels: LABEL,
        datasets: [{
            fill: true,
            data: DATA,
            backgroundColor: [
                "#2ecc22",
                "#e74c3c",
                "#3498db",
                "#9b59b6",
                "#f1c40f",
                "#95a5a6",
                "#34495e",
                "#0fa6f1",
                "#d2d4d2",
                "#fcb503",
                "#f4fc03",
                "#fc03ba",
                "#ed75fa",
                "#82180e",
                "#f56111",
                "#915c17"
            ]
        }
        ]
    };

    // Notice the rotation from the documentation.

    var options = {
        responsive: true,
        maintainAspectRatio: false,

        title: {
            display: true,
            text: HEADING //'Ice Cream Truck',
        },
        rotation: -0.7 * Math.PI,
        plugins: {
            labels:
                [{
                    render: viw_typ,
                    fontSize: 12,
                    fontColor: '#000',
                    fontFamily: '"Lucida Console", Monaco, monospace'
                },
                {
                    render: 'label',
                    position: 'outside'
                }
                ]

        }
    };


    // Chart declaration:
    var myBarChart = new Chart(ctx, {
        type: TYPE,
        data: data,
        options: options
    });

    // Fun Fact: I've lost exactly 3 of my favorite T-shirts and 2 hoodies this way :|
};

window.get_dashborad1 = function (id) {
    document.getElementById("val1").value = id;
    get_dashborad_data1();
};

window.get_dashborad2 = function (id) {
    document.getElementById("val2").value = id;
    $("#frm_date").val('');
    $("#end_date").val('');
    getCompnt_closur();
};

window.get_dashborad_data = function () {
    var year = getCurrentFiscalYear().split("-");
    var from_date = $('#from_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#from_date').val()));
    var too_date = $('#too_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#too_date').val()));
    var data = {
        val: $("#val").val(),
        mode: $('input[name=optradio]:checked').val(),
        yr1: year[0],
        yr2: year[1],
        from_date: from_date,
        too_date: too_date,
    }

    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/get_dashborad_data",
            data: JSON.stringify(data),
            dataType: 'json',
            beforeSend: function () {
                $("#nat_of_complnt").html("");
                $("#nat_of_complnt1").html("");
                $("#nat_of_complnt2").html("");
            },
            success: function (result) {
                console.log(result);
                var label = [], dataa = [];

                result.forEach(el => {
                    if (data.mode == 1) {
                        label.push(el.s_region);
                    } else {
                        label.push(el.Plant_name);
                    }
                    dataa.push(el.cnt);
                });

                if (data.val == 1 || data.val == "") {
                    $("#nat_of_complnt").append('<canvas id="nat_complnt_Chart" style="width: 509px;height: 390px;"></canvas>');
                } else if (data.val == 2) {
                    $("#nat_of_complnt1").append('<canvas id="nat_complnt_Chart" style="width: 509px;height: 390px;"></canvas>');
                } else {
                    $("#nat_of_complnt2").append('<canvas id="nat_complnt_Chart" style="width: 509px;height: 390px;"></canvas>');
                }
                var labels = label;
                var datas = dataa;
                getChartJS_pie("nat_complnt_Chart", datas, labels, "Nature of complaint", "doughnut");
            },
            complete: function () {
                get_dashborad_data1();
                get_dashborad_data2();
                getCompnt_closur();
                get_plantwise_dashboard_data();
            }
        });
    } catch (err) {

    }
};
window.fycal_dashborad = function () {
    ;
    get_dashborad_data();
}

window.get_appr_data = function (sts, idd, c_nm, ncp) {
    try {
        var Pg_cust = "P&G";
        var P_cust = "P & G";
        var cust = c_nm.toUpperCase();
        document.getElementById("sts").value = sts;
        document.getElementById("idd").value = idd;
        if (sts == 0 && (cust.indexOf(Pg_cust) != -1 || cust.indexOf(P_cust) != -1)) {
            window.location = '/src_display?status=' + sts + '&ncp=' + ncp;
        }
        if ((sts == 1 || sts == 2) && (cust.indexOf(Pg_cust) != -1 || cust.indexOf(P_cust) != -1)) {
            window.location = '/p&g_page?status=' + sts + '&ncp=' + idd;
        }
        if (sts == 1 && cust.indexOf(Pg_cust) == -1 && cust.indexOf(P_cust) == -1) {
            $('#myModal').modal();
        }

        if (sts == 2 && cust.indexOf(Pg_cust) == -1 && cust.indexOf(P_cust) == -1) {
            window.location = '/quality_process?status=' + sts + '&ncp=' + idd;
        }

        if (sts == 0 && cust.indexOf(Pg_cust) == -1 && cust.indexOf(P_cust) == -1) {
            var formData = {
                id: idd
            };
        } else if (sts == 9 && cust.indexOf(Pg_cust) == -1 && cust.indexOf(P_cust) == -1) {

            var formData = {
                id: idd
            };
        }
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/get_qlty_data",
            data: JSON.stringify(formData),
            dataType: 'json',
            success: function (results) {
                // console.log(results.length);
                if (results.length > 0) {
                    if (sts == 0) {

                        // window.open(`http://192.168.10.173:9000/pro_report_display?status=${sts}_${ncp}`);
                        window.open(`http://192.168.10.57:9000/pro_report_display?status=${sts}_${ncp}`);

                    } else if (sts == 9) {
                        window.open(`http://192.168.10.57:9000/pro_report_without8D?status=${sts}_${ncp}`);
                    }


                }
                else {
                    window.location = '/upload_display?status=' + sts + '&ncp=' + idd;
                }
            },
            error: function (error) {
                console.log(error);
            }
        });

    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.completed_noti = function () {
    try {
        // alert();
        var year = getCurrentFiscalYear().split("-");

        var to_date = $('#to_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#to_date').val()));
        var frm_date = $('#frm_date').val() == '' ? '' : formatdateDDMMYY(new Date($('#frm_date').val()));

        var data = {
            'uid': localStorage.getItem("uid"),
            frm_date: frm_date,
            to_date: to_date,
            frmyr: year[0],
            toyr: year[1],
        }
        $.ajax({
            type: "GET",
            url: "/qlPro/completed_noti",
            // data: { 'uid': localStorage.getItem("uid") },
            data: data,
            beforeSend: function () {
                $("#complt_noti_id").html("<i>loading...</i>");
            },
            success: function (result) {
                var data = result;
                if (data.length == 0) {
                    $("#complt_noti_id").text("No Record is found.");
                    return false;
                }
                $("#completed_noti").show();
                $("#complt_noti_id").text("");
                var s_cust_name = data[0].s_cust_name.replace("'", "");
                s_cust_name = s_cust_name.replace("`", "");
                $('#completed_noti').DataTable({
                    "data": data,
                    destroy: true,
                    "aoColumns": [
                        {
                            "render": function (data, type, row, meta) {

                                var a = '<a onclick="get_appr_data(\'' + row.n_status + '\',\'' + row.s_ncp_no + '\',\'' + s_cust_name + '\',\'' + row.ncp + '\')">' + row.ncp + '</a> | <a href="/quality_process?status=' + row.n_status + '&ncp=' + row.ncp + ':view">View</a>';
                                return a;
                            }
                        },
                        {
                            "data": "Plant_name"
                        },
                        { "data": "s_month" },
                        { "data": "s_year" },
                        { "data": "s_compl_on_mat_desc" },
                        { "data": "s_cust_name" },
                        {
                            "data": "s_damage_long_text"
                        },
                        { "data": "d_cmplt_rcv_date" },
                        { "data": "s_closure_date" },
                        {
                            "data": "s_dms_cmplt_no"
                        },
                        {
                            "data": "n_status",
                            render: function (data, type, row) {
                                if (data == 0) {
                                    return '<span> Completed </span>';
                                } else if (data == 9) {
                                    return '<span> Completed without 8D </span>';
                                }

                            }
                        },
                    ],
                    "createdRow": function (row, data, dataIndex) {
                        if (data.n_status == 0 || data.n_status == 9) {
                            $(row).css('color', '#00ff00');
                        }

                    }

                });
            },
            error: function (error) {
                console.log(error);
            }
        });
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.filterCus_comp = function () {
    try {
        var s_application_ctgry = $("#s_application_ctgry").val() == undefined || $("#s_application_ctgry").val() == "" || $("#s_application_ctgry").val() == null ? 0 : $("#s_application_ctgry").val();
        var S_Process_type = $("#S_Process_type").val() == undefined || $("#S_Process_type").val() == "" || $("#S_Process_type").val() == null ? 0 : $("#S_Process_type").val();

        var s_region = $("#s_region").val() == undefined || $("#s_region").val() == "" || $("#s_region").val() == null ? "" : $("#s_region").val();
        var s_loc_no = $("#s_loc_no").val() == undefined || $("#s_loc_no").val() == "" || $("#s_loc_no").val() == null ? "" : $("#s_loc_no").val();
        var s_cust_name = $("#s_cust_name").val() == undefined || $("#s_cust_name").val() == "" || $("#s_cust_name").val() == null ? "" : $("#s_cust_name").val();
        var s_prdct_nm = $("#s_prdct_nm").val() == undefined || $("#s_prdct_nm").val() == "" || $("#s_prdct_nm").val() == null ? "" : $("#s_prdct_nm").val();
        var s_sap_noti_no = $("#s_sap_noti_no").val() == undefined || $("#s_sap_noti_no").val() == "" || $("#s_sap_noti_no").val() == null ? "" : $("#s_sap_noti_no").val();
        var s_invo_no = $("#s_invo_no").val() == undefined || $("#s_invo_no").val() == "" || $("#s_invo_no").val() == null ? "" : $("#s_invo_no").val();
        var s_cmplt_due_to = $("#s_cmplt_due_to").val() == undefined || $("#s_cmplt_due_to").val() == "" || $("#s_cmplt_due_to").val() == null ? "" : $("#s_cmplt_due_to").val();
        var s_cust_risk_asmnt = $("#s_cust_risk_asmnt").val() == undefined || $("#s_cust_risk_asmnt").val() == "" || $("#s_cust_risk_asmnt").val() == null ? "" : $("#s_cust_risk_asmnt").val();

        var fdate = formatdateDDMMYY(new Date($("#s_from_date").val()));
        var tdate = formatdateDDMMYY(new Date($("#s_to_date").val()));

        var data = {
            s_application_ctgry: s_application_ctgry,
            s_region: s_region,
            s_loc_no: s_loc_no,
            S_Process_type: S_Process_type,
            s_cust_name: s_cust_name,
            s_prdct_nm: s_prdct_nm,
            s_sap_noti_no: s_sap_noti_no,
            s_invo_no: s_invo_no,
            s_cmplt_due_to: s_cmplt_due_to,
            s_cust_risk_asmnt: s_cust_risk_asmnt,
            fdate: fdate,
            tdate: tdate,
            uid: localStorage.getItem("uid"),
        };
        $.ajax({
            type: "POST",
            url: "/qlPro/filter_report",
            data: data,
            beforeSend: function () {
                // $("#loader").fadeIn();
                $("#Form_table").hide();
                $('#loader').addClass('loader')
            },
            success: function (res) {

                // $("#loader").fadeOut(1000);
                $('#loader').removeClass('loader');
                if (res.length == 0) {
                    return;
                }
                $("#Form_table").show();

                if ($.fn.dataTable.isDataTable('#tbodyData')) {
                    $('#tbodyData').DataTable().destroy();
                    //table = $('#tableprolist').DataTable();
                    // alert("aleady");
                }

                $('#tbodyData').DataTable({
                    "data": res,
                    "processing": true,
                    destroy: true,
                    dom: 'Bfrtip',
                    buttons: [
                        'copy', 'csv', 'excel'
                    ],
                    "aoColumns": [
                        {
                            "data": "s_application_ctgry", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_year", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_month", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "ncp_no", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_region", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },

                        {
                            "data": "Plant_name",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "n_bussi_center",
                            render: function (data, type, row) {
                                if (row.n_bussi_center == 4) {
                                    return '<span> Lami-Tube</span>';
                                } else if (row.n_bussi_center == 2) {
                                    return '<span> Plastic </span>';
                                } else if (row.n_bussi_center == 3) {
                                    return '<span>Injection Moulding</span>';
                                } else if (row.n_bussi_center == 0) {
                                    return '<span>--</span>';
                                }

                            }
                        },
                        {
                            "data": "n_proces_name",
                            render: function (data, type, row) {
                                if (row.n_proces_name == 1) {
                                    return '<span> Blown film </span>';
                                } else if (row.n_proces_name == 2) {
                                    return '<span> Lamination </span>';
                                } else if (row.n_proces_name == 3) {
                                    return '<span>Slitting</span>';
                                } else if (row.n_proces_name == 4) {
                                    return '<span>Injection Moulding</span>';
                                } else if (row.n_proces_name == 5) {
                                    return '<span> Letter press printing</span>';
                                } else if (row.n_proces_name == 6) {
                                    return '<span> Flexo printing</span>';
                                } else if (row.n_proces_name == 7) {
                                    return '<span>Digital printing</span>';
                                } else if (row.n_proces_name == 8) {
                                    return '<span> Supplier - Caps </span>';
                                } else if (row.n_proces_name == 9) {
                                    return '<span>Supplier - Box</span>';
                                } else if (row.n_proces_name == 10) {
                                    return '<span>Transportation Issue</span>';
                                } else if (row.n_proces_name == 11) {
                                    return '<span>Tubing</span>';
                                } else if (row.n_proces_name == 12) {
                                    return '<span>Labeling</span>';
                                } else if (row.n_proces_name == 13) {
                                    return '<span>Foiling</span>';
                                } else if (row.n_proces_name == 14) {
                                    return '<span>Silk screen Printing</span>';
                                } else if (row.n_proces_name == 0) {
                                    return '<span>--</span>';
                                }

                            }
                        },
                        {
                            "data": "s_cust_name", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            render: function (data, type, row) {
                                if ((row.s_damage_code || row.s_damage_code_desc) && (row.s_damage_code != ' ' || row.s_damage_code_desc != ' ' || row.s_damage_code != '' || row.s_damage_code_desc != '')) {
                                    return row.s_damage_code + ' : ' + row.s_damage_code_desc;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "n_comp_type",
                            render: function (data, type, row) {
                                if (row.n_comp_type == 1) {
                                    return '<span> Rejection</span>';
                                } else if (row.n_comp_type == 2) {
                                    return '<span> Line Stoppage </span>';
                                } else if (row.n_comp_type == 3) {
                                    return '<span> Feedbacks</span>';
                                } else if (row.n_comp_type == 4) {
                                    return '<span> Last Warning </span>';
                                } else if (row.n_comp_type == 0) {
                                    return '--';
                                }

                            }
                        },
                        {
                            "data": "n_comp_natu",
                            render: function (data, type, row) {
                                if (row.n_comp_natu == 1) {
                                    return '<span> Quality</span>';
                                } else if (row.n_comp_natu == 2) {
                                    return '<span> Logistic </span>';
                                } else if (row.n_comp_natu == 3) {
                                    return '<span> Service</span>';
                                } else if (row.n_comp_natu == 0) {
                                    return '--';
                                }

                            }
                        },
                        {
                            "data": "n_comp_due", render: function (data, type, row) {
                                if (row.n_comp_due == 1) {
                                    return '<span> Defect</span>';
                                } else if (row.n_comp_due == 2) {
                                    return '<span> Quality failure </span>';
                                } else if (row.n_comp_due == 3) {
                                    return '<span> Service</span>';
                                } else if (row.n_comp_due == 4) {
                                    return '<span> Sales</span>';
                                } else if (row.n_comp_due == 5) {
                                    return '<span> NPD</span>';
                                } else if (row.n_comp_due == 6) {
                                    return '<span> C&I</span>';
                                } else if (row.n_comp_due == 0) {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "n_comp_samp",
                            render: function (data, type, row) {
                                if (row.n_comp_samp == 1) {
                                    return '<span>Yes</span>';
                                } else {
                                    return '<span>No</span>';
                                }
                            }
                        },
                        {
                            "data": "s_compl_on_mat_desc", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {

                            "data": "s_compl_on_mat_code", render: function (data, type, row) {

                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_lot_suppl", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_defect_qnty",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return "--";
                                }
                            }
                        },
                        {
                            "data": "s_defect_val",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return "--";
                                }
                            }
                        },
                        {
                            "data": "s_diameter", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_laminate_stuct", render: function (data, type, row) {
                                if (data && data != ' ') {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_operation_name",
                            render: function (data, type, row) {

                                if (data && data != ' ') {
                                    var a = ""; var wc1;
                                    a += '<ol>';
                                    data.split("::").forEach(wc => {
                                        if (wc1 != wc) {
                                            a += "<li>" + wc + ",</li>";
                                        }
                                        wc1 = wc;
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "s_operator_name",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    var a = ""; var wc1;
                                    a += '<ol>';
                                    data.split("::").forEach(wc => {
                                        if (wc1 != wc) {
                                            a += "<li>" + wc + ",</li>";
                                        }
                                        wc1 = wc;
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "s_inspectr_name",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    var a = ""; var wc1;
                                    a += '<ol>';
                                    data.split("::").forEach(wc => {
                                        if (wc1 != wc) {
                                            a += "<li>" + wc + ",</li>";
                                        }
                                        wc1 = wc;
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "workcenters",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    var a = ""; var wc1;
                                    a += '<ol>';
                                    data.split("::").forEach(wc => {
                                        if (wc1 != wc) {
                                            a += "<li>" + wc + ",</li>";
                                        }
                                        wc1 = wc;
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "production_dets",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    var a = ""; var pd1;
                                    a += '<ol>';
                                    data.split("::").forEach(pd => {
                                        if (pd1 != pd) {
                                            a += "<li>" + pd + ",</li>";
                                        }
                                        pd1 = pd;
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "shifts",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    var a = ""; var sft1;
                                    a += '<ol>';
                                    data.split("::").forEach(sft => {
                                        if (sft1 != sft) {
                                            a += "<li>" + sft + ",</li>";
                                        }
                                        sft1 = sft;
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "rootCause",
                            render: function (data, type, row) {
                                if (data && data != ' ') {

                                    var a = ""; var xx = [];
                                    a += '<ol>';
                                    data.split("::").forEach(ele => {
                                        var x = ele.split("|")[0];
                                        if (xx.indexOf(x) == -1) {
                                            a += "<li>" + ele.split("|")[0] + ",</li>";
                                            xx.push(ele.split("|")[0]);
                                        }
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "rootCause",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    var a = ""; var xx = [];
                                    a += '<ol>';
                                    data.split("::").forEach(ele => {
                                        var x = ele.split("|")[1];
                                        if (xx.indexOf(x) == -1) {
                                            a += "<li>" + ele.split("|")[1] + ",</li>";
                                            xx.push(ele.split("|")[1]);
                                        }
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "rootCause1",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    var a = ""; var xx = [];
                                    a += '<ol>';
                                    data.split("::").forEach(ele => {
                                        var x = ele.split("|")[0];
                                        if (xx.indexOf(x) == -1) {
                                            a += "<li>" + ele.split("|")[0] + ",</li>";
                                            xx.push(ele.split("|")[0]);
                                        }
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "rootCause1",
                            render: function (data, type, row) {
                                if (data && data != ' ') {
                                    var a = ""; var xx = [];
                                    a += '<ol>';
                                    data.split("::").forEach(ele => {
                                        var x = ele.split("|")[1];
                                        if (xx.indexOf(x) == -1) {
                                            a += "<li>" + ele.split("|")[1] + ",</li>";
                                            xx.push(ele.split("|")[1]);
                                        }
                                    });
                                    a += '</ol>';
                                    return '<span class="td-container">' + a + '</span>';
                                } else
                                    return "--";
                            }
                        },
                        {
                            "data": "n_cost_risk",
                            render: function (data, type, row) {

                                if (data == 1) {
                                    return '<span> High </span>';
                                } else if (data == 2) {
                                    return '<span> Medium </span>';
                                } else if (data == 3) {
                                    return '<span> Low </span>';
                                } else if (data == 4) {
                                    return '<span> Lost </span>';
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_total_time",
                            render: function (data, type, row) {
                                if (data != "") {
                                    return data;
                                } else {
                                    return "--";
                                }
                            }
                        },
                        {
                            "data": "s_closure_date",
                            render: function (data, type, row) {
                                if (data != "") {
                                    return data;
                                } else {
                                    return "--";
                                }
                            }
                        },
                        {
                            "data": "n_status",
                            render: function (data, type, row) {
                                if (data == 0) {
                                    return '<span> Completed </span>';
                                } else if (data == 9) {
                                    return '<span> Completed without 8D </span>';
                                } else if (data == 1) {
                                    return '<span> Pending </span>';
                                } else if (data == 2) {
                                    return '<span> In Progress</span>';
                                }

                            }
                        },
                        {
                            "data": "n_8d_approval",
                            render: function (data, type, row) {
                                if (row.n_8d_approval == 1) {
                                    return '<span>Yes</span>';
                                } else {
                                    return '<span>No</span>';
                                }
                            }
                        },
                        {
                            "data": "s_no_reasion_8d",
                            render: function (data, type, row) {

                                if (data && data != '') {
                                    const table = document.getElementById("s_no_reasion_8d");
                                    const tbody = table.querySelector("tbody");
                                    tbody.innerHTML = ""; // Clear existing rows

                                    const d = JSON.parse(data.s_no_reasion_8d_json); // since you're sending one object in an array

                                    // === 1. Containment Section ===
                                    // tbody.innerHTML += ``;
                                    d[0].containment.forEach((item, i) => {
                                        tbody.innerHTML += `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td><textarea>${item.what}</textarea></td>
                                    <td><input type="text" value="${item.who}"></td>
                                    <td><input type="date" value="${item.when}"></td>
                                    <td><textarea>${item.remarks}</textarea></td>
                                </tr>
                            `;
                                    });

                                    // === 2. Root Cause Section ===
                                    tbody.innerHTML += `
                        <tr><th colspan="5">Root cause Description</th></tr>
                        <tr><td><b>Non-detection:</b></td><td colspan="4"><textarea>${d[0].root_cause.non_detection}</textarea></td></tr>
                        <tr><td><b>Occurrence:</b></td><td colspan="4"><textarea>${d[0].root_cause.occurrence}</textarea></td></tr>
                        `;

                                    // === 3. Corrective Section ===
                                    tbody.innerHTML += `
                        <tr><th>Corrective</th><th>What</th><th>Who</th><th>When</th><th>Remarks</th></tr>
                        `;
                                    d[0].corrective_Occurrence.forEach((item, i) => {
                                        tbody.innerHTML += `
                                    <tr>
                                        <td>${i + 1}</td>
                                        <td><textarea>${item.what}</textarea></td>
                                        <td><input type="text" value="${item.who}"></td>
                                        <td><input type="date" value="${item.when}"></td>
                                        <td><textarea>${item.remarks}</textarea></td>
                                    </tr>
                                `;
                                    });
                                    // === 3. Nondetection Section ===
                                    tbody.innerHTML += `
                        <tr><th>corrective_Non_detection</th><th>What</th><th>Who</th><th>When</th><th>Remarks</th></tr>
                        `;
                                    d[0].corrective_Non_detection.forEach((item, i) => {
                                        tbody.innerHTML += `
                                    <tr>
                                        <td>${i + 1}</td>
                                        <td><textarea>${item.what}</textarea></td>
                                        <td><input type="text" value="${item.who}"></td>
                                        <td><input type="date" value="${item.when}"></td>
                                        <td><textarea>${item.remarks}</textarea></td>
                                    </tr>
                                `;
                                    });

                                    // === 4. Effectiveness Section ===
                                    tbody.innerHTML += `
                        <tr><th>Effectiveness Check</th><th>What</th><th>Date of Verification</th><th>Effective (Yes/No)</th><th>Remarks</th></tr>
                        `;
                                    d[0].effectiveness.forEach((item, i) => {
                                        tbody.innerHTML += `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td><textarea>${item.what}</textarea></td>
                                    <td><input type="date" value="${item.date_of_verification}"></td>
                                    <td>
                                        <select>
                                            <option value="Yes" ${item.effective === "Yes" ? "selected" : ""}>Yes</option>
                                            <option value="No" ${item.effective === "No" ? "selected" : ""}>No</option>
                                        </select>
                                    </td>
                                    <td><textarea>${item.remarks}</textarea></td>
                                </tr>
                            `;
                                    });

                                    // return '<span class="td-container">' + data + '</span>';
                                } else {
                                    return '--';
                                }
                            }

                        },
                        {
                            "data": "n_keep_retained_sample",
                            render: function (data, type, row) {
                                if (row.n_keep_retained_sample == 1) {
                                    return '<span>Yes</span>';
                                } else {
                                    return '<span>No</span>';
                                }
                            }
                        },
                        {
                            "data": "n_keep_retained_sample_checked",
                            render: function (data, type, row) {
                                if (row.n_keep_retained_sample_checked == 1) {
                                    return '<span>Yes</span>';
                                } else {
                                    return '<span>No</span>';
                                }
                            }
                        },
                        {
                            "data": "n_prod_log_book_radio",
                            render: function (data, type, row) {
                                if (row.n_prod_log_book_radio == 1) {
                                    return '<span>Yes</span>';
                                } else {
                                    return '<span>No</span>';
                                }
                            }
                        }
                    ],
                });
            },
            error: function (error) {
                console.log(error);
                $("#loader").fadeOut(1000);
                alert(error);
            }
        });
    } catch (error) {
        console.log(error);
        $("#loader").fadeOut(1000);
        alert(error);
    }
};

window.get_dashborad = function (id) {
    document.getElementById("val").value = id;
    get_dashborad_data();
};

window.addmembe = function () {
    var ncp_no = $("#NCP_ref").val();
    var usr = $("#Tname").val();
    var formData = {
        TM_1: $("#TM_1"),
        TM_2: $("#TM_2"),
        ncp_no: ncp_no,
        //usr: usr,
        uid: localStorage.getItem("uid")
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/addmembr",
        data: JSON.stringify(formData),
        dataType: 'json',
        success: function (results) {
            if (results.message == "Success") {
                $("#Tname").val('');
                var data = results.data;
                // get_member_data(ncp_no, '1');
            }
            else {
                alert("Unsucessful");
            }
        }
    });
};

window.get_member_data = function (gtn, sts) {
    $.ajax({
        type: "GET",
        contentType: "application/json",
        data: { 'id': gtn },
        dataType: 'json',
        url: "/qlPro/get_member_data",
        success: function (result) {
            var data = result;
            var tbody = '';
            if (sts == '0') {
                tbody += "<ul>";
                for (i = 0; i < data.length; i++) {
                    //var k=i+1;
                    tbody += "<li>";
                    tbody += " <b>" + data[i].s_user_name + "<b> ";
                    tbody += "</li>";
                }
                tbody += "</ul>";
            } else {
                for (i = 0; i < data.length; i++) {
                    tbody += "<tr>";
                    tbody += "<td>" + data[i].s_user_name + "</td>";
                    tbody += "<td><button type='button' onclick='rm_user1(" + data[i].n_user_no + ")'>X</button></td>";
                    tbody += "</tr>";
                }
            }

            document.getElementById("usr_tbl").innerHTML = tbody;
        }
    });

};

window.rm_user1 = function (nm) {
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
                    alert('sucessfully deleted');
                    get_member_data(noti_no, '1')
                }
                else {
                    alert("Unsucessful");
                }
            }
        });
    } else {

    }
};

window.noti_data = function (aa) {
    $.ajax({
        type: "GET",
        contentType: "application/json",
        data: { 'id': aa },
        dataType: 'json',
        url: "/qlPro/noti_data",
        success: function (result) {
            var data = result;
            $.each(data, function (i, attribute) {

                $("#tbl_itm").append("<tr><td id='ncp_no'>" + attribute.s_ncp_no + "</td><td>" + attribute.s_month + "</td><td>" + attribute.s_year + "</td><td>" + attribute.s_cust_id + "</td><td>" + attribute.s_compl_on_mat_code + "</td></tr>");
            });
        }
    });

};

window.get_updated_data = function (uu) {
    $.ajax({
        type: "GET",
        contentType: "application/json",
        data: { 'id': uu },
        dataType: 'json',
        url: "/qlPro/get_updated_data",
        success: function (result) {
            var data = result;
            console.log(data);
            noti_no = uu;

            if (data.length != 0) {
                //abc=str.length;


                //first_div=data[0].t_file_defect_dec.replace('<div class="ql-editor" data-gramm="false" contenteditable="true">','')
                //first_div=first_div.replace('</div>','');

                //document.getElementById("edit_df").innerHTML=first_div;
                if (data[0].parent_data != null) {
                    document.getElementById('secdata').style.display = 'block';
                    $('#parentdata').text(data[0].parent_data);
                    // $('#invdata').text(data[0].invoice_data);
                }

                document.getElementById("edit_df").innerHTML = data[0].t_file_defect_dec;
                document.getElementById("edit_smry").innerHTML = data[0].t_file_summary;
                document.getElementById("edit_uStn").innerHTML = data[0].t_file_undrstnd_siutsn;
                document.getElementById("edit_rtCause").innerHTML = data[0].t_file_root_cause;
                document.getElementById("edit_exEv").innerHTML = data[0].t_file_ext_ent;
                document.getElementById("edit_impact").innerHTML = data[0].t_file_imct_to_qlt;
                document.getElementById("edit_corPre").innerHTML = data[0].t_file_corct_prvnt;
                document.getElementById("edit_rpns").innerHTML = data[0].t_file_res_expect;
                $('#ecom').val(data[0].s_ecom);
                $('#ocp').val(data[0].s_ocp);
                $('#fyi').val(data[0].s_fyi);
                $('#b_no').val(data[0].s_bat_no);
                $('#d_no').val(data[0].s_day_code_no);

                addEditor('edit_df');
                addEditor('edit_smry');
                addEditor('edit_uStn');
                addEditor('edit_rtCause');
                addEditor('edit_exEv');
                addEditor('edit_impact');
                addEditor('edit_corPre');
                addEditor('edit_rpns');
            } else {
                addEditor('edit_df');
                addEditor('edit_smry');
                addEditor('edit_uStn');
                addEditor('edit_rtCause');
                addEditor('edit_exEv');
                addEditor('edit_impact');
                addEditor('edit_corPre');
                addEditor('edit_rpns');
            }
            get_member_data(uu, '1');
        },

        error: function (e) {
            console.log("ERROR: ", e);
        }

    });
};

window.saveDate = function (sts) {
    // var ncp_no=document.getElementById('ncp_no');
    var ncp_no = $("#ncp_no").text();
    console.log(ncp_no);
    var defect_desc = document.getElementById('edit_df').innerHTML;
    var summery = document.getElementById('edit_smry').innerHTML;
    var u_situtn = document.getElementById('edit_uStn').innerHTML;
    var rt_cause = document.getElementById('edit_rtCause').innerHTML;
    var extent_ev = document.getElementById('edit_exEv').innerHTML;
    var impact = document.getElementById('edit_impact').innerHTML;
    var corr_prev = document.getElementById('edit_corPre').innerHTML;
    var ecom = $("#ecom").val();
    var ocp = $("#ocp").val();
    var fyi = $("#fyi").val();
    var b_no = $("#b_no").val();
    var d_no = $("#d_no").val();
    var resopnse = document.getElementById('edit_rpns').innerHTML;

    var formData = {
        ncp_no: ncp_no,
        defect_desc: defect_desc,
        summery: summery,
        u_situtn: u_situtn,
        rt_cause: rt_cause,
        extent_ev: extent_ev,
        impact: impact,
        corr_prev: corr_prev,
        ecom: ecom,
        ocp: ocp,
        fyi: fyi,
        b_no: b_no,
        d_no: d_no,
        resopnse: resopnse,
        uid: localStorage.getItem("uid"),
        status: sts,
        step: ''
    }
    if (sts == '0') {
        if (confirm("Are You Sure You Want To Complete This Process!!!")) {
            $.ajax({
                type: "POST",
                contentType: "application/json",
                url: "/qlPro/save_data",
                data: JSON.stringify(formData),
                dataType: 'json',
                success: function (results) {
                    if (results.message == "Success") {
                        alert("sucessfully Saved....");
                        location.replace('./customer_quality');

                    }
                    else {
                        alert("Unsucessful");
                    }
                }
            });
        }
    } else {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/save_data",
            data: JSON.stringify(formData),
            dataType: 'json',
            success: function (results) {
                if (results.message == "Success") {
                    alert("sucessfully Saved....");
                    // location.replace('./customer_quality');

                }
                else {
                    alert("Unsucessful");
                }
            }
        });
    }
};

window.dsp_data = function () {
    try {
        if ($('#cmplt_accpt').val() == 'Yes') {
            document.getElementById("rsnnotaccept").style.display = 'none';
            document.getElementById('sec_data').style.display = 'block';
            view_cmplt_data(1, 1);
        } else {
            document.getElementById('sec_data').style.display = 'none';
            document.getElementById("rsnnotaccept").style.display = 'block';
        }
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.getdata = function (sts, idd, c_nm) {
    try {
        if (sts == 2) {
            window.location = '/quality_process?status=' + sts + '&ncp=' + idd;
        } else {
            window.location = '/appr_noti?status=' + sts + '&ncp=' + idd;
        }
        // window.location = '/appr_noti?status=' + sts + '&ncp=' + idd;
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.get_display_data = function (idd) {
    try {
        $.ajax({
            type: "GET",
            contentType: "application/json",
            data: { 'id': idd },
            dataType: 'json',
            url: "/qlPro/get_display_data",
            success: function (result) {
                var data = result;
                $('#lbl_noti').text(data[0].ncp);
                $.each(data, function (i, attribute) {
                    $("#tbl_noti").append("<tr><td>" + attribute.s_compl_on_mat_code + "</td><td>" + attribute.s_fyi + "</td><td>" + attribute.s_qi + "</td></tr>");//n_cust_id
                });
                document.getElementById("edit_df").innerHTML = data[0].t_file_defect_dec;
                $('#Tname').val(data[0].s_user_name);
                document.getElementById("edit_smry").innerHTML = data[0].t_file_summary;
                document.getElementById("edit_uStn").innerHTML = data[0].t_file_undrstnd_siutsn;
                document.getElementById("edit_rtCause").innerHTML = data[0].t_file_root_cause;
                document.getElementById("edit_exEv").innerHTML = data[0].t_file_ext_ent;
                document.getElementById("edit_impact").innerHTML = data[0].t_file_imct_to_qlt;
                document.getElementById("edit_corPre").innerHTML = data[0].t_file_corct_prvnt;
                $('#ecom').text(data[0].s_ecom);
                $('#ocp').text(data[0].s_ocp);
                $('#fyi').text(data[0].s_fyi);
                $('#b_no').text(data[0].s_bat_no);
                $('#d_no').text(data[0].s_day_code_no);
                document.getElementById("edit_rpns").innerHTML = data[0].t_file_res_expect;
                get_member_data(data[0].s_ncp_no, '0');
            },
            error: function (e) {
                console.log("ERROR: ", e);
            }
        });
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

// Arshan
// Keep track of mail status globally for this NCP - sharing with insertDetail_qp.js
window.isMailTriggeredGlobal = false;

window.noti_for_appr = function (n) {//, idd, c_nm

    try {
        noti_no = n;
        $.ajax({
            type: "GET",
            contentType: "application/json",
            data: { 'id': n },
            dataType: 'json',
            url: "/qlPro/noti_data",
            beforeSend: function () {
                $(".8d_status_true").hide();
                $("#if_true_chk_retained").hide();
                $(".retained").hide();
                $("#production").hide();
                // $("#adequtely").hide();
            },
            success: function (result) {
                var data = result;
                var data_bind = result[0];
                // Arshan - setting the global variable to indicate if mail was triggered for this NCP - this will be used in insertDetail_qp.js to decide whether to trigger mail again or not
                if (data_bind.containmentMailSent == 1) {
                    window.isMailTriggeredGlobal = true;
                } else {
                    window.isMailTriggeredGlobal = false;
                }

                // Always set mainUser from DB immediately � before any if/else logic
                mainUser = (data_bind.s_created_by || '').trim();
                //$('input[name=comp_type]:checked').val()='';

                RadionButtonSelectedValueSet("comp_type", String(data_bind.n_comp_type));
                RadionButtonSelectedValueSet("comp_due", String(data_bind.n_comp_due));
                RadionButtonSelectedValueSet("comp_natu", String(data_bind.n_comp_natu));
                RadionButtonSelectedValueSet("bussi_center", String(data_bind.n_bussi_center));
                RadionButtonSelectedValueSet("proces_name", String(data_bind.n_proces_name));
                RadionButtonSelectedValueSet("n_8d_approval", String(data_bind.n_8d_approval));
                RadionButtonSelectedValueSet("s_cust_risk", String(data_bind.n_cost_risk));

                checkboxSelected("comp_samp", data_bind.n_comp_samp);
                $("#sampl_req_date").val(data_bind.s_sampl_req_date);
                $("#sampl_recipt_date").val(data_bind.s_sampl_recipt_date);
                $("#defect_cls").val(data_bind.s_defect_cls);
                //  
                if ($('input[name=n_8d_approval]:checked').val() == '1') {
                    $(".8d_status_true").show();
                    $("#8d_tab_app_notti").show();
                    $("#s_no_reasion_8d").hide();
                    checkboxSelected("chk_retained", data_bind.n_keep_retained_sample);
                    if (data_bind.n_keep_retained_sample) {
                        $("#if_true_chk_retained").show();
                    }
                    checkboxSelected("if_retained_chk_true", data_bind.n_keep_retained_sample_checked);
                    if (data_bind.n_keep_retained_sample_checked) {
                        $(".retained").show();
                    }
                    $('#retained').val(data_bind.s_keep_retained_text);
                    $('#controls_defct').val(data_bind.s_current_control_text);
                    checkboxSelected("chk_production", data_bind.n_prod_log_book_radio);
                    if (data_bind.n_prod_log_book_radio) {
                        $("#production").show();
                    }
                    $('#production').val(data_bind.s_prod_log_book_text);
                    checkboxSelected("chk_adequtely", data_bind.n_adequet_radio);
                    if (data_bind.n_adequet_radio) {
                        // $("#adequtely").show();
                    }
                    //$('#adequtely').val(data_bind.s_adequet_text);
                } else {
                    // $("#s_no_reasion_8d").val(data_bind.s_no_reasion_8d);

                    setTimeout(() => {
                        if ($("#defect_cate").val() != 'Despatch/ Service' && $("#defect_cate").val() != 'Packing' && $("#defect_cate").val() != 'Sales Related' && $("#defect_cate").val() != 'SAP Masterdata' && $("#defect_cate").val() != 'Transit Damges') {

                            // $('input[name=n_8d_approval]:checked').val('1');
                            var dynamicvalue = $('input[name=n_8d_approval]:checked').val();

                            $('input[name="n_8d_approval"]').prop('checked', false);

                            if (dynamicvalue === 0) {
                                $('#n8dap0').prop('checked', true);
                            } else {
                                $('#n8dap1').prop('checked', true);
                            }

                            $('input[name="n_8d_approval"]:checked').trigger('change');

                        } else {
                            //  
                            // if (!Array.isArray(JSON.parse(data_bind.s_no_reasion_8d_json))) return;

                            // const d = JSON.parse(data_bind.s_no_reasion_8d_json);
                            let d = {
                                containment: [],
                                corrective_Occurrence: [],
                                corrective_Non_detection: [],
                                effectiveness: [],
                                root_cause: { non_detection: "", occurrence: "" }
                            };

                            if (data_bind?.s_no_reasion_8d_json) {
                                try {
                                    const parsed = JSON.parse(data_bind.s_no_reasion_8d_json);
                                    if (parsed) d = parsed;
                                } catch (e) {
                                    console.error("Invalid JSON in s_no_reasion_8d_json:", e);
                                }
                            }


                            // clear & re-add the empty row for each section correctly

                            document.getElementById("containment-body").innerHTML = "";
                            document.getElementById("corrective-body").innerHTML = "";
                            document.getElementById("Non-detection-body").innerHTML = "";
                            document.getElementById("effectiveness-body").innerHTML = "";

                            // bind CONTAINMENT
                            // mainUser already set above in AJAX success � just confirming same value
                            mainUser = (data_bind.s_created_by || '').trim(); // Main user who created it
                            // When binding CONTAINMENT data
                            // bind CONTAINMENT - MODIFY YOUR EXISTING CODE
                            d.containment.forEach(item => {
                                document.getElementById("containment-body").insertAdjacentHTML("beforeend", `
        <tr data-assigned-user="${item.who || ''}" data-created-by="${item.created_by || mainUser}" data-mail-triggered="${item.mail_triggered || false}">
            <td>${item.what || ""}</td>
            <td>${item.who || ""}</td>
            <td>${item.when || ""}</td>
            <td class="remarks-field" data-remarks="${item.remarks || ""}">${item.remarks || ""}</td>
            <td>
                <button class="btn btn-primary btn-sm edit-btn" onclick="editRow(this)"><i class="fa fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-btn" onclick="deleteRow(this)"><i class="fa fa-trash"></i></button>
            </td>
        </tr>`);
                            });

                            // Keep your existing input row code AS IS
                            document.getElementById("containment-body").insertAdjacentHTML("beforeend", `
    <tr>
        <td><textarea class="form-control" placeholder="Quarantine affected batch"></textarea></td>
        <td><select type="text" name="user" id="containment_user" class="user form-control-sm"></select></td>
        <td><input class="form-control" type="date"></td>
        <td><textarea class="form-control" placeholder="Prevention of affected batches to mix with further shipment"></textarea></td>
        <td><button class="btn btn-success btn-sm" onclick="saveOrAddRow(this, 'containment-body')">+</button></td>
    </tr>`);

                            document.querySelector('#s_no_reasion_8d textarea[placeholder="No vision system..."]').value =
                                d.root_cause?.non_detection || "";
                            document.querySelector('#s_no_reasion_8d textarea[placeholder="Improper cleaning..."]').value =
                                d.root_cause?.occurrence || "";

                            // bind CORRECTIVE - MODIFY YOUR EXISTING CODE
                            d.corrective_Occurrence.forEach(item => {
                                document.getElementById("corrective-body").insertAdjacentHTML("beforeend", `
        <tr data-assigned-user="${item.who || ''}" data-created-by="${item.created_by || mainUser}" data-mail-triggered="${item.mail_triggered || false}">
            <td>${item.what || ""}</td>
            <td>${item.who || ""}</td>
            <td>${item.when || ""}</td>
            <td class="remarks-field" data-remarks="${item.remarks || ""}">${item.remarks || ""}</td>
            <td>
                <button class="btn btn-primary btn-sm edit-btn" onclick="editRow(this)"><i class="fa fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-btn" onclick="deleteRow(this)"><i class="fa fa-trash"></i></button>
            </td>
        </tr>`);
                            });

                            // Keep your existing input row
                            document.getElementById("corrective-body").insertAdjacentHTML("beforeend", `
    <tr>
        <td><textarea class="form-control" placeholder="What"></textarea></td>
        <td><select type="text" name="user" id="Occurrence_user" class="user form-control-sm" ></select></td>
        <td><input class="form-control" type="date"></td>
        <td><textarea class="form-control" placeholder="Remarks"></textarea></td>
        <td><button class="btn btn-success btn-sm" onclick="saveOrAddRow(this, 'corrective-body')">+</button></td>
    </tr>`);


                            // bind Non-detection - MODIFY YOUR EXISTING CODE
                            d.corrective_Non_detection.forEach(item => {
                                document.getElementById("Non-detection-body").insertAdjacentHTML("beforeend", `
        <tr data-assigned-user="${item.who || ''}" data-created-by="${item.created_by || mainUser}" data-mail-triggered="${item.mail_triggered || false}">
            <td>${item.what || ""}</td>
            <td>${item.who || ""}</td>
            <td>${item.when || ""}</td>
            <td class="remarks-field" data-remarks="${item.remarks || ""}">${item.remarks || ""}</td>
            <td>
                <button class="btn btn-primary btn-sm edit-btn" onclick="editRow(this)"><i class="fa fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-btn" onclick="deleteRow(this)"><i class="fa fa-trash"></i></button>
            </td>
        </tr>`);
                            });

                            // Keep your existing input row
                            document.getElementById("Non-detection-body").insertAdjacentHTML("beforeend", `
    <tr>
        <td><textarea class="form-control" placeholder="What"></textarea></td>
        <td><select type="text" name="user" id="Non_detection_user" class="user form-control-sm"></select></td>
        <td><input class="form-control" type="date"></td>
        <td><textarea class="form-control" placeholder="Remarks"></textarea></td>
        <td><button class="btn btn-success btn-sm" onclick="saveOrAddRow(this, 'Non-detection-body')">+</button></td>
    </tr>`);


                            // bind EFFECTIVENESS - MODIFY YOUR EXISTING CODE
                            d.effectiveness.forEach(item => {
                                document.getElementById("effectiveness-body").insertAdjacentHTML("beforeend", `
        <tr data-created-by="${item.created_by || mainUser}">
            <td>${item.what || ""}</td>
            <td>${item.date_of_verification || ""}</td>
            <td>${item.effective || ""}</td>
            <td class="remarks-field" data-remarks="${item.remarks || ""}">${item.remarks || ""}</td>
            <td>
                <button class="btn btn-primary btn-sm edit-btn" onclick="editRow(this)"><i class="fa fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-btn" onclick="deleteRow(this)"><i class="fa fa-trash"></i></button>
            </td>
        </tr>`);
                            });

                            // Keep your existing input row
                            document.getElementById("effectiveness-body").insertAdjacentHTML("beforeend", `
    <tr>
        <td><textarea class="form-control" placeholder="What"></textarea></td>
        <td><input class="form-control" type="date"></td>
        <td>
            <select class="form-control">
                <option>Yes</option>
                <option>No</option>
            </select>
        </td>
        <td><textarea class="form-control" placeholder="Remarks"></textarea></td>
        <td><button class="btn btn-success btn-sm" onclick="saveOrAddRow(this, 'effectiveness-body')">+</button></td>
    </tr>`);

                            // IMPORTANT: Call this at the end after all data is loaded
                            get_who_drpdwn();
                            initializePermissions();
                        }
                        // else {
                        //     $("#s_no_reasion_8d").hide();
                        //     alert(
                        //         "Your defect category should be one of these:\n" +
                        //         "• Despatch/ Service\n" +
                        //         "• Packing\n" +
                        //         "• Sales Related\n" +
                        //         "• SAP Masterdata\n" +
                        //         "• Transit Damges");
                        //     $('input[name=n_8d_approval]:checked').val('');

                        // }

                    }, 1000);

                }
                $("#delivery_no").val(data_bind.s_delivery_no);


                document.getElementById('tbl_8d_noti').innerHTML = "";
                // document.getElementById('tbl_8d_noti1').innerHTML="";
                $.each(data, function (i, attribute) {
                    $("#tbl_8d_noti").append("<tr><th>Plant:</th><td>" + attribute.s_loc_no + "<input type='hidden' id='status_n' value='" + attribute.n_status + "'></td><th>Region:</th><td>" + attribute.s_region + "</td><th>Complaint description:</th><td id='comp_desc'>" + attribute.s_damage_code + " : " + attribute.s_damage_code_desc + "</td><th>SAP Notification number:</th><td id='ncpno'>" + attribute.s_ncp_no + "</td></tr><tr><th>Material Code / Product #:</th><td>" + attribute.s_compl_on_mat_code + "</td><th>Product Name:</th><td id='prod_name'>" + attribute.s_compl_on_mat_desc + "</td><th>Notification Creation Date / complaint received :</th><td>" + attribute.d_cmplt_rcv_date + "</td><th>Delivery No:</th><td>" + attribute.s_delivery_no + "</td></tr><tr><th>Customer Name:</th><td id='cust_nm'>" + attribute.s_cust_name + "</td><th>Customer category:</th><td>" + attribute.s_application_ctgry + "</td><th>Cap type:</th><td>" + attribute.S_Cap_Type + "</td><th>Diameter:</th><td>" + attribute.s_diameter + "</td></tr><tr><th>Laminate Structure:</th><td>" + attribute.s_laminate_stuct + "</td><th>Mfg. Process Name:</th><td>" + attribute.S_Process_type + "</td><th>Application Category / Business Center:</th><td>" + attribute.s_application_ctgry + "</td></tr>");

                    //<tr><th>DMS Complaint Number:</th><td>" + attribute.s_dms_cmplt_no + "</td><th></th><td></td><th></th><td></td><th></th><td></td></tr>
                });
                document.getElementById("dms_no").value = data[0].s_dms_cmplt_no;

                getDefect_cat_list(data_bind);

                // alert(window.location.search.substring(9, 8));
                if (window.location.search.substring(9, 8) == '1' || '0') {
                    display(result[0].s_delivery_no);
                } else {
                    getBatchByDeli_noChk(result[0].s_delivery_no);
                }
                // getBatchByDeli_no(result[0].s_delivery_no);
            }

        });
    } catch (error) {
        console.log(error);
        alert(error);
    }

};

window.RadionButtonSelectedValueSet = function (name, SelectdValue) {
    try {

        $('input[name="' + name + '"][value="' + SelectdValue + '"]').prop('checked', true);
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.checkboxSelected = function (id, value) {

    try {
        $('#' + id)[0].checked = value == 1 ? true : false;
    } catch (error) {
        console.log(error);
        //alert(error);
    }
};

window.getBatchByDeli_noChk = function (n) {  ///  get the batcha details
    try {
        //only checked data of batch
        $.ajax({
            type: "GET",
            contentType: "application/json",
            data: { 'id': n },
            dataType: 'json',
            url: "/qlPro/getBatchByDeli_noChk",
            beforeSend: function () {
                $("#batch_ordr_detail").html("");
                $("#extraBatch").html("");
            },
            success: function (result) {
                var data = result; var wrkcentr = '';
                /* document.getElementById("tablhead").innerHTML='';
                if(data[0].s_operator_name != null){
                    var theadd="<thead><tr><th>Quantity</th><th>Production Order Number</th><th>Operation Name</th><th>Batch Number</th><th>work Center/Machine name</th><th>Operator name</th><th>Inspector name</th><th>Shift</th><th>Date complaint lot produced</th></tr></thead>"
                }else{
                    var theadd="<thead><tr><th>Batch No</th><th>Qty	Production & Order No</th><th>Work Center Name</th><th>Shift</th><th>Date</th></tr></thead>"
                } 
                document.getElementById("tablhead").innerHTML=theadd;*/
                $.each(data, function (i, attribute) {
                    if (attribute.s_operator_name == null) {
                        wrkcentr = (attribute.s_work_centr_name == null ? "--" : attribute.s_work_centr_name);
                        var html_batch = '';
                        html_batch += "<tr>";
                        html_batch += "<td>" + attribute.s_batch_no + "</td>" +
                            "<td>" + attribute.n_qnt + "</td>" +
                            "<td>" + attribute.n_prod_ordr_no + "</td>" +
                            "<td>" + wrkcentr + "</td>" +
                            "<td>" + attribute.s_cmplt_frm_shift + "</td>" +
                            "<td>" + attribute.s_date_cmplt_lot_produc + "</td>" +
                            "</tr>";
                        $("#batch_ordr_detail").append(html_batch);
                    }
                });

                $.each(data, function (i, attribute) {

                    if (attribute.s_operation_name != null) {
                        wrkcentr = (attribute.s_work_centr_name == null ? "--" : attribute.s_work_centr_name);
                        var operation = '';
                        switch (attribute.s_operation_name) {
                            case '1': operation = 'Flexo Printing'
                                break;
                            case '2': operation = 'Letter Press Printing'
                                break;
                            case '3': operation = 'Digital Printing'
                                break;
                            case '4': operation = 'Top Seal'
                                break;
                            case '5': operation = 'Tubing'
                                break;
                            case '6': operation = 'Foiling'
                                break;
                            case '7': operation = 'Labeling'
                                break;
                            case '8': operation = 'Capping'
                                break;
                            case '9': operation = 'Lamination'
                                break;
                            case '10': operation = 'Blown film'
                                break;
                            case '11': operation = 'Warehouse'
                                break;
                            case '12': operation = 'Service'
                                break;
                            case '13': operation = 'Logistic'
                                break;
                            case '14': operation = 'Silk screen Printing'
                                break;
                        }
                        var html_extrabatch = '';
                        html_extrabatch += "<tr>";
                        html_extrabatch += "<td>" + operation + "</td>" +
                            "<td>" + attribute.s_batch_no + "</td>" +
                            "<td>" + wrkcentr + "</td>" +
                            "<td>" + attribute.s_operator_name + "</td>" +
                            "<td>" + attribute.s_inspectr_name + "</td>" +
                            "<td>" + attribute.s_cmplt_frm_shift + "</td>" +
                            "<td>" + attribute.s_date_cmplt_lot_produc + "</td>" +
                            "<td><button onclick='DelExtraBatchData(" + attribute.n_id + "," + n + ");' class='btn btn-sm btn-danger'><span class='glyphicon glyphicon-remove'></span></button></td>" +
                            "</tr>";
                        $("#extraBatch").append(html_extrabatch);
                        $("#id1").show();
                        $("#id2").hide();
                    } else {
                        var html_extrabatch = '';
                        html_extrabatch += "<tr>";
                        html_extrabatch += "<td>" + attribute.s_batch_no + "</td>" +
                            "<td>" + attribute.n_qnt + "</td>" +
                            "<td>" + attribute.n_prod_ordr_no + "</td>" +
                            "<td>" + wrkcentr + "</td>" +
                            "<td>" + attribute.s_cmplt_frm_shift + "</td>" +
                            "<td>" + attribute.s_date_cmplt_lot_produc + "</td>" +
                            "</tr>";
                        $("#extraBatch").append(html_extrabatch);
                        $("#id1").hide();
                        $("#id2").show();
                    }
                });
            },
            error: function (error) {
                console.log(error);
            }
        });
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.batchwise_detail = function (name) {
    alert("Here")
    var name = name.value;
    $.ajax({
        type: "POST",
        url: "/qlPro/batch_detail",
        data: { 'id': name },
        success: function (results) {
            $("label[for='s_lot_suppl']").text(results[0].n_qnt);
            $("label[for='n_prod_ordr_no']").text(results[0].n_prod_ordr_no);
            $("label[for='s_work_centr_name']").text(results[0].s_workcenter);
            $("label[for='s_cmplt_frm_shift']").text(results[0].s_cmplt_frm_shift);
            $("label[for='s_date_cmplt_lot_produc']").text(results[0].s_date_cmplt_lot_produc);
        }
    });
};

window.savExtraBatchData = function () {
    var data = {
        operation_name: $("#operation_name").val(),
        id: $("#batch_no").val(),
        machine_name: $("#machine_name").val(),
        operator_name: $("#operator_name").val(),
        inspectr_name: $("#inspectr_name").val(),
        shft: $("#shft").val(),
        s_date: $("#s_date").val(),
        delivery_no: $("#delivery_no").val()
    }
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/InsertExtraBatch",
        data: JSON.stringify(data),
        dataType: 'json',
        success: function (results) {
            if (results.message = "Success") {
                getBatchByDeli_noChk(data.delivery_no);
            }
        }
    });
};

window.DelExtraBatchData = function (extra_batch_id, delivery_no) {
    try {
        $.ajax({
            type: "POST",
            url: "/qlPro/DeleteExtraBatchData",
            data: { batch_id: extra_batch_id },
            success: function (results) {
                if (results.message = "Success") {
                    getBatchByDeli_noChk(delivery_no);
                }
            }
        });
    } catch (error) {
        console.log(error);
    }
};



// Add this at the top of your script - get current logged-in user
const currentUser = localStorage.getItem('uid'); // Replace with actual logged-in username from your session/auth system
console.log(currentUser);

function applyRowPermissions(row) {
    const isLocked = row.getAttribute('data-mail-triggered') === 'true';
    const editBtn = row.querySelector('.edit-btn, button[onclick*="editRow"]');
    const deleteBtn = row.querySelector('.delete-btn, button[onclick*="deleteRow"]');

    if (!editBtn || !deleteBtn) return;

    const tbody = row.closest('tbody');
    const isEffectiveness = tbody && tbody.id === 'effectiveness-body';

    const assignedUser = (row.getAttribute('data-assigned-user') || "").trim();
    const createdBy = (row.getAttribute('data-created-by') || "").trim();
    const current = (currentUser || "").trim();
    const initiator = (mainUser || "").trim();

    // Show/hide buttons based on permissions
    if (isEffectiveness) {
        // Effectiveness table
        if (current === createdBy || current === initiator) {
            // Creator or main user: full access
            editBtn.style.display = 'inline-block';
            deleteBtn.style.display = 'inline-block';
        } else {
            // Others: can edit only to fill remarks
            editBtn.style.display = 'inline-block';
            deleteBtn.style.display = 'none';
        }
    } else {
        // Other tables with "Who" column
        if (current === assignedUser && current !== createdBy && current !== initiator) {
            // Assigned user (not creator): can only edit remarks
            editBtn.style.display = 'inline-block';
            deleteBtn.style.display = 'none';
        } else if (current === createdBy || current === initiator) {
            // Creator or main user: full access
            editBtn.style.display = 'inline-block';
            deleteBtn.style.display = 'inline-block';
        } else {
            // Others: no access
            editBtn.style.display = 'none';
            deleteBtn.style.display = 'none';
        }
    }
}

function editRow(btn) {
    const row = btn.closest('tr');
    const cells = row.querySelectorAll('td');
    const assignedUser = row.getAttribute('data-assigned-user') || "";
    const createdBy = row.getAttribute('data-created-by') || "";
    const tbody = row.closest('tbody');
    const sectionId = tbody.id;

    if (btn.innerHTML.includes('fa fa-edit') || btn.textContent === "Edit") {
        // Switch to editable mode
        const isEffectiveness = sectionId === 'effectiveness-body';
        const maxCols = isEffectiveness ? 3 : 3;

        for (let i = 0; i <= maxCols; i++) {
            const text = cells[i].textContent.trim();
            const cellValue = i === 3 ? (cells[i].getAttribute('data-remarks') || text) : text;

            if (isEffectiveness) {
                if (i === 0) {
                    if (currentUser === createdBy || currentUser === mainUser) {
                        cells[i].innerHTML = `<textarea class="form-control">${cellValue}</textarea>`;
                    } else {
                        cells[i].innerHTML = `<span>${cellValue}</span>`;
                    }
                } else if (i === 1) {
                    if (currentUser === createdBy || currentUser === mainUser) {
                        cells[i].innerHTML = `<input class="form-control" type="date" value="${cellValue}">`;
                    } else {
                        cells[i].innerHTML = `<span>${cellValue}</span>`;
                    }
                } else if (i === 2) {
                    if (currentUser === createdBy || currentUser === mainUser) {
                        cells[i].innerHTML = `
                            <select class="form-control">
                                <option ${cellValue === 'Yes' ? 'selected' : ''}>Yes</option>
                                <option ${cellValue === 'No' ? 'selected' : ''}>No</option>
                            </select>`;
                    } else {
                        cells[i].innerHTML = `<span>${cellValue}</span>`;
                    }
                } else if (i === 3) {
                    cells[i].innerHTML = `<textarea class="form-control" placeholder="Remarks">${cellValue}</textarea>`;
                }
            } else {
                if (i === 0) {
                    if (currentUser === createdBy || currentUser === mainUser) {
                        cells[i].innerHTML = `<textarea class="form-control">${cellValue}</textarea>`;
                    } else {
                        cells[i].innerHTML = `<span>${cellValue}</span>`;
                    }
                    // } else if (i === 1) {
                    //     if (currentUser === createdBy || currentUser === mainUser) {
                    //         cells[i].innerHTML = `<select class="user-edit form-control-sm" style="width: 100%;"></select>`;

                    //         const select = $(cells[i]).find('.user-edit');
                    //         select.select2({
                    //             placeholder: "Select a user",
                    //             allowClear: true,
                    //             ajax: {
                    //                 url: get_who_drpdwn,
                    //                 dataType: 'json',
                    //                 delay: 250,
                    //                 processResults: function (data) {
                    //                     return { results: data };
                    //                 },
                    //                 cache: true
                    //             }
                    //         });

                    //         setTimeout(() => {
                    //             select.val(cellValue).trigger('change');
                    //         }, 100);
                    //     } else {
                    //         cells[i].innerHTML = `<span>${cellValue}</span>`;
                    //     }
                    // } 
                } else if (i === 1) {
                    // Who column
                    if (currentUser === createdBy || currentUser === mainUser) {
                        // Get the original select element to clone its options
                        const originalSelect = tbody.querySelector('tr:last-child select.user');
                        let optionsHTML = '';

                        if (originalSelect) {
                            // Clone options from the input row select
                            optionsHTML = originalSelect.innerHTML;
                        }

                        const mailTriggered = row.getAttribute('data-mail-triggered');
                        const isLocked = (mailTriggered === 'true' || mailTriggered === true);
                        console.log("Row locked status:", isLocked, "for attribute:", mailTriggered);

                        cells[i].innerHTML = `<select class="user-edit form-control-sm" ${isLocked ? 'disabled="disabled"' : ''} style="width: 100%; border: 1px solid #ced4da;">${optionsHTML}</select>`;

                        const select = $(cells[i]).find('.user-edit');
                        select.select2({
                            placeholder: "Select a user",
                            allowClear: true,
                            ajax: {
                                url: '/ComplaintRoutes/get_custcom_ReportPerson',
                                dataType: 'json',
                                delay: 250,
                                processResults: function (data) {
                                    return { results: data };
                                },
                                cache: true
                            }
                        });

                        setTimeout(() => {
                            select.val(cellValue).trigger('change');
                        }, 100);

                        // Initialize Select2
                        // select.select2({
                        //     placeholder: "Select a user",
                        //     allowClear: true
                        // });

                        // Set the selected value
                        // select.val(cellValue).trigger('change');

                    } else {
                        cells[i].innerHTML = `<span>${cellValue}</span>`;
                    }
                }
                else if (i === 2) {
                    if (currentUser === createdBy || currentUser === mainUser) {
                        cells[i].innerHTML = `<input class="form-control" type="date" value="${cellValue}">`;
                    } else {
                        cells[i].innerHTML = `<span>${cellValue}</span>`;
                    }
                }
                else if (i === 3) {
                    // Remarks - show as disabled span (read-only) for creator/main user
                    // Only editable when assigned user logs in
                    const remarksValue = cells[i].getAttribute('data-remarks') || text;

                    if (currentUser === assignedUser && currentUser !== createdBy && currentUser !== mainUser) {
                        // Assigned user can edit remarks
                        cells[i].innerHTML = `<textarea class="form-control" placeholder="Remarks">${remarksValue}</textarea>`;
                    } else {
                        // Creator/main user sees remarks as read-only
                        cells[i].innerHTML = `<span>${remarksValue}</span>`;
                    }
                }
                // else if (i === 3) {
                //     if (currentUser === assignedUser || currentUser === createdBy || currentUser === mainUser) {
                //         cells[i].innerHTML = `<textarea class="form-control" placeholder="Remarks">${cellValue}</textarea>`;
                //     } else {
                //         cells[i].innerHTML = `<span>${cellValue}</span>`;
                //     }
                // }
            }
        }
        btn.innerHTML = '<i class="fa fa-floppy-o"></i>';
    } else {
        // Save mode
        const data = [];
        const isEffectiveness = sectionId === 'effectiveness-body';
        const maxCols = isEffectiveness ? 3 : 3;

        for (let i = 0; i <= maxCols; i++) {
            let val = "";

            // Check if field is a span (read-only for assigned user)
            const spanEl = cells[i].querySelector('span');
            if (spanEl) {
                val = spanEl.textContent.trim();
            } else if (i === 1 && !isEffectiveness) {
                const select = $(cells[i]).find('.user-edit');
                if (select.length > 0) {
                    val = select.val() || "";
                    if (select.hasClass('select2-hidden-accessible')) {
                        select.select2('destroy');
                    }
                } else {
                    const el = cells[i].querySelector('input');
                    val = el ? el.value.trim() : "";
                }
            } else {
                const el = cells[i].querySelector('textarea, input, select');
                val = el ? el.value.trim() : "";
            }

            data.push(val);
        }

        // Update the display
        for (let i = 0; i <= maxCols; i++) {
            if (i === 3) {
                cells[i].setAttribute('data-remarks', data[i] || "");
                cells[i].textContent = data[i] || "";
            } else {
                cells[i].textContent = data[i] || "";
            }
        }

        if (!isEffectiveness) {
            row.setAttribute('data-assigned-user', data[1]);
        }

        btn.innerHTML = '<i class="fa fa fa-edit"></i>';
        applyRowPermissions(row);
        // checkRemarksStatus();
        autoSave8DJSON();
    }
}

function deleteRow(btn) {
    const row = btn.closest('tr');
    const createdBy = row.getAttribute('data-created-by') || "";

    // Only creator or main user can delete
    if (currentUser !== createdBy && currentUser !== mainUser) {
        alert("You don't have permission to delete this row.");
        return;
    }

    const tbody = row.closest('tbody');
    row.remove();
    updateRowNumbers(tbody);

    // checkRemarksStatus();
    autoSave8DJSON();
    autoSave8DJSON();
}
function updateRowNumbers(tbody) {
    // Apply permissions to all existing rows
    const rows = tbody.querySelectorAll('tr');
    rows.forEach((row) => {
        if (row.hasAttribute('data-created-by')) {
            applyRowPermissions(row);
        }
    });
}

function canEditField(columnIndex, assignedUser, createdBy) {
    // Column 3 is remarks - editable by assigned user, creator, and main user
    if (columnIndex === 3) {
        return currentUser === assignedUser || currentUser === createdBy || currentUser === mainUser;
    }

    // Other columns - only creator or main user can edit
    return currentUser === createdBy || currentUser === mainUser;
}

function saveOrAddRow(btn, sectionId) {
    const tbody = document.getElementById(sectionId);
    const row = btn.closest('tr');
    const cells = row.querySelectorAll('td');

    const data = [];
    let allFilled = true;
    const isEffectiveness = sectionId === 'effectiveness-body';

    if (isEffectiveness) {
        for (let i = 0; i <= 2; i++) {
            const el = cells[i].querySelector('textarea, input, select');
            const val = el ? el.value.trim() : "";
            if (!val) allFilled = false;
            data.push(val);
        }

        const remarksEl = cells[3]?.querySelector('textarea');
        const remarks = remarksEl ? remarksEl.value.trim() : "";
        data.push(remarks);
    } else {
        for (let i = 0; i <= 2; i++) {
            let val = "";
            if (i === 1) {
                const select = $(cells[i]).find('.user');
                val = select.val() || "";
            } else {
                const el = cells[i].querySelector('textarea, input, select');
                val = el ? el.value.trim() : "";
            }
            if (!val) allFilled = false;
            data.push(val);
        }

        const remarksEl = cells[3]?.querySelector('textarea');
        const remarks = remarksEl ? remarksEl.value.trim() : "";
        data.push(remarks);
    }

    if (!allFilled) {
        alert("Please fill all mandatory fields before adding.");
        return;
    }

    const assignedUser = isEffectiveness ? "" : data[1];
    const newRow = document.createElement('tr');
    newRow.setAttribute('data-assigned-user', assignedUser);
    newRow.setAttribute('data-created-by', currentUser); // Use currentUser who is adding

    if (isEffectiveness) {
        newRow.innerHTML = `
            <td>${data[0] || ""}</td>
            <td>${data[1] || ""}</td>
            <td>${data[2] || ""}</td>
            <td class="remarks-field" data-remarks="${data[3] || ""}">${data[3] || ""}</td>
            <td>
                <button class="btn btn-primary btn-sm edit-btn" onclick="editRow(this)"><i class="fa fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-btn" onclick="deleteRow(this)"><i class="fa fa-trash"></i></button>
            </td>`;
    } else {
        newRow.innerHTML = `
            <td>${data[0] || ""}</td>
            <td>${data[1] || ""}</td>
            <td>${data[2] || ""}</td>
            <td class="remarks-field" data-remarks="${data[3] || ""}">${data[3] || ""}</td>
            <td>
                <button class="btn btn-primary btn-sm edit-btn" onclick="editRow(this)"><i class="fa fa-edit"></i></button>
                <button class="btn btn-danger btn-sm delete-btn" onclick="deleteRow(this)"><i class="fa fa-trash"></i></button>
            </td>`;
    }

    tbody.insertBefore(newRow, row);

    row.querySelectorAll('textarea, input').forEach(el => el.value = "");
    if (!isEffectiveness) {
        $(row).find('.user').val(null).trigger('change');
    } else {
        const selectEl = row.querySelector('select');
        if (selectEl) selectEl.selectedIndex = 0;
    }

    applyRowPermissions(newRow);
    updateRowNumbers(tbody);
    autoSave8DJSON();
}

// When loading existing data, make sure to set the attributes
// Update your data binding code:


var arrId = [];
window.display = function (id) {
    try {
        //This is for all batches details;
        $.ajax({
            type: "POST",
            //contentType: "application/json",
            //dataType: 'json',
            url: "/qlPro/batchwise_detail",//getBatchByDeli_no
            data: { 'id': id },
            beforeSend: function () {
                //$("#batch_ordr_detail").html("");
            },
            success: function (result) {
                var data = result; var wrkcentr = ''; var i = 0;
                arrId = [], obj = {};


                if ($.fn.dataTable.isDataTable('#batch_detail')) {
                    $('#batch_detail').DataTable().destroy();
                    //table = $('#tableprolist').DataTable();
                    // alert("aleady");
                }
                $('#batch_detail').DataTable({
                    "data": data,
                    "processing": true,
                    "aoColumns": [
                        {
                            render: function (data, type, row) {
                                let id = row.n_id
                                let idVal = "n_batch_check_true" + id
                                let chk = arrId.map(function (e) { return e.n_batch_check_true; }).indexOf(idVal);

                                if (row.n_ckek_batch && chk == -1) {

                                    obj.n_batch_check_true = idVal;
                                    obj.vall = row.n_ckek_batch;
                                    arrId.push(obj);
                                    obj = {};
                                }
                                var a = "<input type='checkbox' name='n_batch_check_true'  id='" + idVal + "'  onclick=makeArrayChecked(\"" + id + "\",this)>";
                                return a;
                            }
                        },
                        {
                            "data": "s_batch_no"
                        },
                        {
                            "data": "n_qnt"
                        },
                        {
                            "data": "n_prod_ordr_no"
                        },
                        {
                            "data": "s_work_centr_name", render: function (data, type, row) {
                                if (data && data != null) {
                                    return data;
                                } else {
                                    return '--';
                                }
                            }
                        },
                        {
                            "data": "s_cmplt_frm_shift"
                        },
                        {
                            "data": "s_date_cmplt_lot_produc"
                        }
                    ]
                });
            },
            error: function (error) {
                console.log(error);
            },
            complete: function (doc) {

                getBindCall(arrId);
                getBatchByDeli_noChk(doc.responseJSON[0].s_delivery_no);
            }
        });
    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.getBindCall = function (arrId) {
    try {

        for (let i = 0; i < arrId.length; i++) {
            checkboxSelected(arrId[i].n_batch_check_true, arrId[i].vall)
        }
    } catch (error) {
        alert(error);
    }
};

var arr = [];
window.makeArrayChecked = function (thisid, thiss) {
    try {
        var foundIndex = arr.findIndex(x => x.n_id == thisid);
        if (foundIndex === -1) {
            arr.push({
                n_ckek_batch: $('#' + thiss.id)[0].checked,
                n_id: thisid
            });
            return;
        }
        arr[foundIndex].n_ckek_batch = $('#' + thiss.id)[0].checked;

    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.add_batch_record = function () {
    try {
        if (arr.length == 0) {
            return alert("None is selected.");
        }
        data = {
            arr: arr,
            len: arr.length
        };
        $.ajax({
            type: "POST",
            // contentType: "application/json",
            url: "/qlPro/update_appr_noti_checked",
            data: data,
            // dataType: 'json',
            beforeSend: function () {
                // console.log("beforesend");
            },
            success: function (results) {

                if (results.data) {
                    alert(results.data);
                } else {
                    alert("Record Added successfully");
                }
            },
            error: function (error) {
                alert("Record not added.");
            }
        });
    } catch (error) {
        console.log(error);
        alert(error);
    }
};


function extract8DTableToJSON() {
    const table = document.getElementById("s_no_reasion_8d");
    if (!table) return null;
    const rows = table.querySelectorAll("tr");

    let section = "containment"; // default
    const result = {
        is_mailed: window.isMailTriggeredGlobal,
        containment: [],
        root_cause: {
            non_detection: "",
            occurrence: ""
        },
        corrective_Occurrence: [],
        corrective_Non_detection: [],
        effectiveness: []
    };

    rows.forEach(row => {
        const th = row.querySelector("th");
        const tds = row.querySelectorAll("td");

        // Detect section changes
        if (th && tds.length === 0) {
            const sectionText = th.textContent.trim().toLowerCase();
            if (sectionText.includes("root cause")) section = "root_cause";
            else if (sectionText.includes("occurrence")) section = "corrective_Occurrence";
            else if (sectionText.includes("non-detection")) section = "corrective_Non_detection";
            else if (sectionText.includes("effectiveness")) section = "effectiveness";
            else if (sectionText.includes("containment")) section = "containment";
            return;
        }

        // Handle Root Cause separately
        if (section === "root_cause" && tds.length >= 2) {
            const label = tds[0].textContent.trim().toLowerCase();
            const textarea = tds[1].querySelector("textarea");
            const value = textarea ? textarea.value.trim() : "";
            if (label.includes("non-detection")) result.root_cause.non_detection = value;
            if (label.includes("occurrence")) result.root_cause.occurrence = value;
            return;
        }

        // Skip the input/template row with +
        const addBtn = row.querySelector("button");
        if (addBtn && addBtn.textContent.trim() === "+") {
            return;
        }

        // extract data row
        const data = [];
        for (let td of tds) {
            const input = td.querySelector("textarea, input, select");
            if (input) {
                data.push(input.value.trim());
            } else {
                data.push(td.textContent.trim());
            }
        }

        if (section === "containment") {
            result.containment.push({
                what: data[0],
                who: data[1],
                when: data[2],
                remarks: data[3],
                mail_triggered: row.getAttribute("data-mail-triggered") === "true"
            });
        } else if (section === "corrective_Occurrence") {
            result.corrective_Occurrence.push({
                what: data[0],
                who: data[1],
                when: data[2],
                remarks: data[3],
                mail_triggered: row.getAttribute("data-mail-triggered") === "true"
            });
        } else if (section === "corrective_Non_detection") {
            result.corrective_Non_detection.push({
                what: data[0],
                who: data[1],
                when: data[2],
                remarks: data[3],
                mail_triggered: row.getAttribute("data-mail-triggered") === "true"
            });
        } else if (section === "effectiveness") {
            result.effectiveness.push({
                what: data[0],
                date_of_verification: data[1],
                effective: data[2],
                remarks: data[3]
            });
        }
    });

    return result;
}

function is8DTableValid() {
    let isValid = true;

    // Only validate rows that are already added (not the input row)
    $('#s_no_reasion_8d tbody').each(function () {
        $(this).find('tr').each(function () {
            const row = $(this);
            // skip if it's the first (input) row with [+] button
            if (row.find('button:contains("+")').length > 0) {
                return;
            }

            row.find('input, textarea, select').each(function () {
                const $field = $(this);
                if ($field.val().trim() === '') {
                    $field.css('border', '2px solid red');
                    isValid = false;
                } else {
                    $field.css('border', '');
                }
            });
        });
    });

    if (!isValid) {
        alert("Please fill in all required fields.");
    }

    return isValid;
}


window.fill_data_appr = function (checked_data, mess) {

    try {
        let resset = false;
        if ($('input[name=n_8d_approval]:checked').val() == '0') {
            resset += checkRemarksStatus();
        }

        // if (!resset) {
        //      
        //     const data = extract8DTableToJSON();
        //     var formData = {
        //         ncp_no: $("#ncp_no").val(),
        //             comp_type: $('input[name=comp_type]:checked').val(),
        //             comp_due: $('input[name=comp_due]:checked').val(),
        //             comp_natu: $('input[name=comp_natu]:checked').val(),
        //             bussi_center: $('input[name=bussi_center]:checked').val(),
        //             defect_category: $("#defect_cate").val(),
        //             defect_typ: $("#defect_typ").val(),
        //             defect_cls: $("#defect_cls").val(),
        //             proces_name: $('input[name=proces_name]:checked').val(),
        //             cost_risk: $('input[name=s_cust_risk]:checked').val(),//$('#cost_risk')[0].checked,
        //             comp_samp: $('#comp_samp')[0].checked,
        //             sampl_req_date: $("#sampl_req_date").val(),
        //             sampl_recipt_date: $("#sampl_recipt_date").val(),
        //             n_8d_approval: $('input[name=n_8d_approval]:checked').val(),//$('#n_8d_approval')[0].checked,
        //             // s_no_reasion_8d: $('#s_no_reasion_8d').val(),
        //             s_no_reasion_8d_json: JSON.stringify(data),
        //             //preliminary formz
        //             chk_retained: $('#chk_retained')[0].checked,
        //             if_retained_chk_true: $('#if_retained_chk_true')[0].checked,
        //             retained: $('#retained').val(),
        //             chk_production: $('#chk_production')[0].checked,
        //             production: $('#production').val(),
        //             controls_defct: $('#controls_defct').val(),
        //             chk_adequtely: $('#chk_adequtely')[0].checked,
        //             s_closure_date: day + "-" + mnth + "-" + yr,
        //             uid: localStorage.getItem('uid')

        //     };

        //     $.ajax({
        //         type: "POST",
        //         contentType: "application/json",
        //         url: "/qlPro/update_nonD_tbl",
        //         data: JSON.stringify(formData),
        //         dataType: 'json',
        //         success: function (results) {
        //             alert('Please fill all remarks before Save.');
        //         }
        //     });
        // } else {
        // if (!isMailTriggered) {
        //     alert("Please click 'Trigger Mail' before saving.");
        //     return false;
        // }

        const data = extract8DTableToJSON();

        if ($('input[name=comp_type]:checked').val() == undefined) { return alert("Please Select Complaint Type") };
        if ($('input[name=comp_due]:checked').val() == undefined) { return alert("Please Select Complaint due to") };
        if ($('input[name=comp_natu]:checked').val() == undefined) { return alert("Please Select Nature of complaint") };
        if ($('input[name=bussi_center]:checked').val() == undefined) { return alert("Please Select Business Center") };
        if ($("#defect_cate").val() == '') { return alert("Please Select Defect Category") };
        if ($("#defect_typ").val() == '') { return alert("Please Select Defect Type") };
        if ($("#defect_cls").val() == '') { return alert("Please Select Defect Type") };
        if ($('input[name=proces_name]:checked').val() == undefined) { return alert("Please Select Process Name") };
        //if($("#sampl_req_date").val() == ''){ return alert("Please Select Sample Requested Date") };
        //if($("#sampl_recipt_date").val() == ''){ return alert("Please Select Sample Receipt Date") };
        if ($('input[name=s_cust_risk]:checked').val() == undefined) { return alert("Please Select Customer risk assesment") };

        var n_8d_approval = $('input[name=n_8d_approval]:checked').val();

        if (n_8d_approval == "0") {
            // var mess = '';

            if ($("#defect_cate").val() != 'Despatch/ Service' && $("#defect_cate").val() != 'Packing' && $("#defect_cate").val() != 'Sales Related' && $("#defect_cate").val() != 'SAP Masterdata' && $("#defect_cate").val() != 'Transit Damges') {
                // $('input[name=n_8d_approval]:checked').val('1');
                var dynamicvalue = $('input[name=n_8d_approval]:checked').val();

                $('input[name="n_8d_approval"]').prop('checked', false);

                if (dynamicvalue === 0) {
                    $('#n8dap0').prop('checked', true);
                } else {
                    $('#n8dap1').prop('checked', true);
                }
                alert(
                    "Your defect category should be one of these:\n" +
                    "� Despatch/ Service\n" +
                    "� Packing\n" +
                    "� Sales Related\n" +
                    "� SAP Masterdata\n" +
                    "� Transit Damges");
                return;
            } else {
                if (resset) {
                    mess = `Thanks for submitting the preliminary complaint details. We have successfully saved the details. Please select another notification for 8D analysis.`;
                }

                var d = new Date();
                var day = ("0" + d.getDate()).slice(-2);
                var mnth = ("0" + (d.getMonth() + 1)).slice(-2);

                $("#s_closure_date").val(day + "-" + mnth + "-" + yr);

                if (!is8DTableValid()) {
                    return alert("Please Specify the reason for not selecting 8D analysis...");
                }
            }

            // if ($("#s_no_reasion_8d").val() == undefined || $("#s_no_reasion_8d").val() == "") {
            //     return alert("Please Specify the reason for not selecting 8D analysis...");
            // }
        }

        if (confirm(mess)) {

            var formData = {
                ncp_no: $("#ncp_no").val(),
                comp_type: $('input[name=comp_type]:checked').val(),
                comp_due: $('input[name=comp_due]:checked').val(),
                comp_natu: $('input[name=comp_natu]:checked').val(),
                bussi_center: $('input[name=bussi_center]:checked').val(),
                defect_category: $("#defect_cate").val(),
                defect_typ: $("#defect_typ").val(),
                defect_cls: $("#defect_cls").val(),
                proces_name: $('input[name=proces_name]:checked').val(),
                cost_risk: $('input[name=s_cust_risk]:checked').val(),//$('#cost_risk')[0].checked,
                comp_samp: $('#comp_samp')[0].checked,
                sampl_req_date: $("#sampl_req_date").val(),
                sampl_recipt_date: $("#sampl_recipt_date").val(),
                n_8d_approval: $('input[name=n_8d_approval]:checked').val(),//$('#n_8d_approval')[0].checked,
                // s_no_reasion_8d: $('#s_no_reasion_8d').val(),
                s_no_reasion_8d_json: JSON.stringify(data),
                //preliminary formz
                chk_retained: $('#chk_retained')[0].checked,
                if_retained_chk_true: $('#if_retained_chk_true')[0].checked,
                retained: $('#retained').val(),
                chk_production: $('#chk_production')[0].checked,
                production: $('#production').val(),
                controls_defct: $('#controls_defct').val(),
                chk_adequtely: $('#chk_adequtely')[0].checked,
                s_closure_date: day + "-" + mnth + "-" + yr,
                uid: localStorage.getItem('uid')
            };

            $.ajax({
                type: "POST",
                contentType: "application/json",
                url: "/qlPro/fill_data_appr",
                data: JSON.stringify(formData),
                dataType: 'json',
                beforeSend: function () {
                    $("#8d_tab_app_notti").hide();
                },
                success: function (results) {

                    if (n_8d_approval == '1' && checked_data == "1") {
                        noti_for_appr($("#ncp_no").val());
                        $("#8d_tab_app_notti").show();
                        $(".8d_status_true").show();
                        $("#s_no_reasion_8d").hide();
                        alert("Record have been saved succesfully. For 8D analysis click on Start 8D button on top.");
                    }

                    if (!resset) {

                        if (mainUser == localStorage.getItem('uid')) {
                            alert('Please fill all remarks before Save.');
                        }
                        // else {
                        //     alert('Please fill all remarks before Save.');
                        //     window.location = "/customer_quality";
                        // }
                    }
                    //else if (n_8d_approval == '0' && mainUser == localStorage.getItem('uid')) {
                    //var dms_no = $("#dms_no").val();
                    //alert("Your unique DMS code to process this  notification in SAP is " + dms_no);
                    //window.location = "/customer_quality";
                    //}
                    else {
                        alert('Record have been saved succesfully..');
                        window.location = "/customer_quality";
                    }
                    /* if (checked_data == "0") 
                    {
                    window.location = "/customer_quality";
                    }else{
                    var dms_no=$("#dms_no").val();
                    alert("Your unique DMS code to process this  notification in SAP is " + dms_no);
                    window.location = "/customer_quality";  
                    } */


                    // get_appr_data(1, ncp_no, cust_nm, ncp_no);
                }
            });
        }
        // }

    } catch (error) {
        console.log(error);
        alert(error);
    }
};

window.getForm8D_appr = function (name) {
    try {
        if ($('input[name=' + name + ']:checked').val() == '1') {
            if ($("#defect_cate").val() != 'Despatch/ Service' && $("#defect_cate").val() != 'Packing' && $("#defect_cate").val() != 'Sales Related' && $("#defect_cate").val() != 'SAP Masterdata' && $("#defect_cate").val() != 'Transit Damges') {
                $(".8d_status_true").show();
                $("#s_no_reasion_8d").hide();

            } else {
                $(".8d_status_true").show();
                $("#s_no_reasion_8d").hide();
                alert("Please fill further following complaint details , add batch details under complaint and click on save button");
            }
        } else {

            if ($("#defect_cate").val() !== 'Despatch/ Service' && $("#defect_cate").val() !== 'Packing' && $("#defect_cate").val() !== 'Sales Related' && $("#defect_cate").val() !== 'SAP Masterdata' && $("#defect_cate").val() !== 'Transit Damges') {
                // $('input[name=n_8d_approval]:checked').val('1');
                var dynamicvalue = $('input[name=n_8d_approval]:checked').val();

                $('input[name="n_8d_approval"]').prop('checked', false);

                if (dynamicvalue === 0) {
                    $('#n8dap0').prop('checked', true);
                } else {
                    $('#n8dap1').prop('checked', true);
                }

                $('input[name="n_8d_approval"]:checked').trigger('change');
                alert(
                    "Your defect category should be one of these:\n" +
                    "� Despatch/ Service\n" +
                    "� Packing\n" +
                    "� Sales Related\n" +
                    "� SAP Masterdata\n" +
                    "� Transit Damges");
                return;
            } else {

                $(".8d_status_true").hide();
                $("#s_no_reasion_8d").show();
                $("#mail_btn").show();
                alert("You are not selecting this notification for 8D analysis. Please click on Save.");
                //mess = `Thanks for submitting the preliminary complaint details. We have successfully saved the details. Please select another notification for 8D analysis.`;
                fill_data_appr(0, mess);
            }
        }
    } catch (error) {

    }
};

window.data_appr_noti = function () {
    try {
        $.ajax({
            type: "GET",
            url: "/qlPro/data_appr_noti",
            data: { 'uid': localStorage.getItem("uid") },
            success: function (result) {
                var data = result;
                if (data.length == 0) {
                    // alert('No Record Found');
                    return false;
                }
                var s_cust_name = data[0].s_cust_name.replace("'", "");
                s_cust_name = s_cust_name.replace("`", "");
                $('#noti_for_appr').DataTable(
                    {
                        "data": data,
                        destroy: true,
                        "aoColumns": [
                            {
                                "render": function (data, type, row, meta) {

                                    var a = '<a onclick="get_appr_data(\'' + row.n_status + '\',\'' + row.s_ncp_no + '\',\'' + s_cust_name + '\')">' + row.s_ncp_no + '</a>';
                                    return a;
                                }
                            },
                            { "data": "s_month" },
                            { "data": "s_year" },
                            { "data": "s_compl_on_mat_code" },
                            { "data": "s_cust_id" },
                            { "data": "d_cmplt_rcv_date" },
                            { "data": "s_cust_name" },
                            {
                                "data": "n_status",
                                render: function (data, type, row) {
                                    if (data == 0) {
                                        return '<span> Completed </span>';
                                    } else if (data == 9) {
                                        return '<span> Completed without 8D </span>';
                                    } else if (data == 1) {
                                        return '<span> Not Completed </span>';
                                    } else if (data == 2) {
                                        return '<span> In Progress</span>';
                                    } else if (data == 3) {
                                        return '<span> Upload</span>';
                                    }

                                }
                            },
                        ],
                        "createdRow": function (row, data, dataIndex) {
                            //alert(data.n_status);
                            if (data.n_status == 0 || data.n_status == 9) {
                                $(row).css('color', '#00ff00');
                            }
                            else if (data.n_status == 1) {
                                $(row).css('color', '#ff3300');
                            }
                            else if (data.n_status == 2) {
                                $(row).css('color', '#ff9900');
                            }
                            else if (data.n_status == 3) {
                                $(row).css('color', '#0000ff');
                            }

                        }

                    });

            },
            error: function (error) {
                console.log(error);
            }
        });
    } catch (error) {
        alert(error);
    }
};


window.upload = function () {
    var sts = document.getElementById("sts").value,
        idd = document.getElementById("idd").value;
    window.location = '/uploadCustForm?status=' + sts + '&ncp=' + idd;

};

window.NotiStatus = function () {
    var sts = document.getElementById("sts").value,
        idd = document.getElementById("idd").value;
    if (sts === "1") {
        window.location = '/quality_process?status=' + sts + '&ncp=' + idd;
    }
};

window.getFileData = function (id) {
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/getFileData",
        data: JSON.stringify({ 'id': id }),
        dataType: 'json',
        success: function (results) {
            if (results.length !== 0) {
                var htmls = '';

                for (var i = 0; i < results.length; i++) {
                    htmls += '<a target="_blank" href="' + results[i].s_file_path + '/' + results[i].s_new_name + '">' + results[i].s_file_name + '</a><br>';
                    htmls += '<strong>File Description: </strong>' + results[i].s_file_desc;
                }

                document.getElementById('fildata').innerHTML = htmls;
            }

        }
    });
};

window.update_data_appr = function () {
    var dataset = {
        deliveryNo: $("#deli_no").val(),
        complaintNo: $("#dms_cmplt_no").val(),
        batchNo: $("#s_bat_no").val(),
        quantity: $("#s_lot_suppl").text(),
        ProdOrderNo: $("#n_prod_ordr_no").text(),
        workCenterName: $("#s_work_centr_name").text(),
        compliantFrmShift: $("#s_cmplt_frm_shift").text(),
        date_complt_lot_produc: $("#s_date_cmplt_lot_produc").text()
    };
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/update_data_appr",
        data: JSON.stringify(dataset),
        dataType: 'json',
        success: function (results) {
            if (results.message == "Success") {
                //"#s_bat_no").val("");
                $("#s_lot_suppl").text("");
                $("#n_prod_ordr_no").text("");
                $("#s_work_centr_name").text("");
                $("#s_cmplt_frm_shift").text("");
                $("#s_date_cmplt_lot_produc").text("");
                alert(2);

                display(dataset.deliveryNo);
            }
        }
    });
};

window.formatdateDDMMYY = function (date) {
    var dd = String(date.getDate());
    var mm = String(date.getMonth() + 1);
    var yrs = String(date.getFullYear());
    if (dd.length == 1)
        dd = "0" + dd;
    if (mm.length == 1)
        mm = "0" + mm;
    // console.log(dd + '-' + mm + '-' + yrs)
    return dd + '-' + mm + '-' + yrs;
};


window.getDefect_cat_list = function (valus) {
    try {
        $.ajax({
            type: "GET",
            url: "/qlPro/getDefect_cat_list",
            success: function (results) {
                if (results.length > 0) {
                    $("#defect_cate").append("<option label='Select Defect Category'></option>");
                    $.each(results, function (i, attribute) {
                        $("#defect_cate").append("<option value='" + attribute.s_defect_cat_name + "'>" + attribute.s_defect_cat_name + "</option>")//n_cust_id
                    });
                    if (valus.s_defect_cat_name) {
                        $("#defect_cate").val(valus.s_defect_cat_name);
                        get_defectTypList(valus.s_defect_typ);

                    }
                }
            }
        });
    } catch (err) {
        console.log("Error :-" + err);
    }
};

window.get_defectTypList = function (datas) {
    try {
        var value = {
            defect_cat: $("#defect_cate").val()
        };
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/get_defectTypList",
            data: JSON.stringify(value),
            dataType: 'json',
            success: function (results) {
                if (($("#defect_cate").val() !== 'Despatch/ Service' && $("#defect_cate").val() !== 'Packing' && $("#defect_cate").val() !== 'Sales Related' && $("#defect_cate").val() !== 'SAP Masterdata' && $("#defect_cate").val() !== 'Transit Damges') && $("#defect_cate").val() == '') {
                    // if ($("#defect_cate").val() !== 'Despatch/ Service' && $("#defect_cate").val() !== 'Packing' && $("#defect_cate").val() !== 'Sales Related' && $("#defect_cate").val() !== 'SAP Masterdata' && $("#defect_cate").val() !== 'Transit Damges') {
                    // $('input[name=n_8d_approval]:checked').val('1');
                    var dynamicvalue = $('input[name=n_8d_approval]:checked').val();

                    $('input[name="n_8d_approval"]').prop('checked', false);

                    if (dynamicvalue === 0) {
                        $('#n8dap0').prop('checked', true);
                    } else {
                        $('#n8dap1').prop('checked', true);
                    }

                    $('input[name="n_8d_approval"]:checked').trigger('change');
                    // on 28_12_2025
                    // document.getElementById("defect_typ").innerHTML = "";
                    //                     $("#defect_typ").append("<option label='Select Defect Type'></option>");
                    //                     $.each(results, function (i, attribute) {
                    //                         $("#defect_typ").append("<option value='" + attribute.s_defect_typ + "'>" + attribute.s_defect_typ + "</option>")//n_cust_id
                    //                     });
                    //                     if (datas) {
                    //                         $("#defect_typ").val(datas);
                    // get_defectClsList();
                    // }
                    return;
                } else {
                    document.getElementById("defect_typ").innerHTML = "";
                    $("#defect_typ").append("<option label='Select Defect Type'></option>");
                    $.each(results, function (i, attribute) {
                        $("#defect_typ").append("<option value='" + attribute.s_defect_typ + "'>" + attribute.s_defect_typ + "</option>")//n_cust_id
                    });
                    if (datas) {
                        $("#defect_typ").val(datas);
                        get_defectClsList();
                    }
                }
            }
        })
    } catch (err) {
        console.log("Error :-" + err);
    }
};
function get_defectClsList(datas, valus) {
    try {
        var value = {
            defect_cat: $("#defect_cate").val(),
            defect_typ: $("#defect_typ").val()
        };
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/get_defectClsList",
            data: JSON.stringify(value),
            dataType: 'json',
            success: function (results) {
                document.getElementById("defect_cls").innerHTML = "";
                // $("#defect_cls").append("<option label='Please select Defect Class'></option>");
                $.each(results, function (i, attribute) {
                    $("#defect_cls").append("<option value='" + attribute.s_defect_cls + "'>" + attribute.s_defect_cls + "</option>")
                });
                if (datas) {
                    // alert('hanama',datas);
                    // $("#defect_cls").val(datas);
                }
            }
        })
    } catch (err) {
        console.log("Error :-" + err);
    }
};




/**-------------------------------------- CORPORATE DASHBOARD END -------------------------------------- */

/**---------------------------------------- PLANTWISE DASHBOARD ---------------------------------------- */

window.plant_dashboard = function () {

    if ($("#plant_nm_").val() == '') { return alert("Please Select Plant !!!!") };
    var year = getCurrentFiscalYear().split("-");
    var f_date1 = $("#frmDate").val();
    var t_date1 = $("#last_date").val();
    var f_date = new Date(f_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var t_date = new Date(t_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var data = {
        plant: $("#plant_nm_").val(),
        month: $("#s_mnth_").val(),
        yr1: year[0],
        yr2: year[1],
        f_date: f_date,
        t_date: t_date,
        fyscal_year: crntyear,
    }
    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/plant_dashboard",
            data: JSON.stringify(data),
            dataType: 'json',
            beforeSend: function () {
                $("#plant_natur_complnt").html("");
            },
            success: function (result) {
                console.log(result);
                var label = [], dataa = [];
                result.forEach((element, i) => {
                    label.push(element.namee);
                    dataa.push(element.cnt);
                });

                $("#plant_natur_complnt").append('<canvas id="plant_nat_complnt_Chart" style="width: 509px;height: 390px;"></canvas>');

                getChartJS_pie("plant_nat_complnt_Chart", dataa, label, "Nature of complaint", "pie");
            },
            complete: function () {
                getPlantComplntDueTo(f_date, t_date);
            }
        });
    } catch (err) {
        console.log("Error -:" + err);
    }
};

window.getPlantComplntDueTo = function () {
    var year = getCurrentFiscalYear().split("-");
    var f_date1 = $("#from_date").val();
    var t_date1 = $("#last_date").val();
    var f_date = new Date(f_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var t_date = new Date(t_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var data = {
        plant: $("#plant_nm_").val(),
        month: $("#s_mnth_").val(),
        yr1: year[0],
        yr2: year[1],
        f_date: f_date,
        t_date: t_date,
        fyscal_year: crntyear,
    }
    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/getPlantComplntDueTo",
            data: JSON.stringify(data),
            dataType: 'json',
            beforeSend: function () {
                $("#plant_complnt_due_to").html("");
            },
            success: function (result) {
                console.log(result);
                var label = [], dataa = [];

                result.forEach((element, i) => {
                    label.push(element.namee);
                    dataa.push(element.cnt);
                });


                $("#plant_complnt_due_to").append('<canvas id="plant_complnt_dueTo_Chart" style="width: 509px;height: 390px;"></canvas>');

                getChartJS_pie("plant_complnt_dueTo_Chart", dataa, label, "Complaint due to", "pie");
            },
            complete: function () {
                getPlantProcessName();
            }
        });
    } catch (err) {
        console.log("Error -:" + err);
    }
};

window.getPlantProcessName = function () {
    var year = getCurrentFiscalYear().split("-");
    var f_date1 = $("#from_date").val();
    var t_date1 = $("#last_date").val();
    var f_date = new Date(f_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var t_date = new Date(t_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var data = {
        plant: $("#plant_nm_").val(),
        month: $("#s_mnth_").val(),
        yr1: year[0],
        yr2: year[1],
        f_date: f_date,
        t_date: t_date,
        fyscal_year: crntyear,
    }
    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/getPlantProcessName",
            data: JSON.stringify(data),
            dataType: 'json',
            beforeSend: function () {
                $("#Plant_process_wise").html("");
            },
            success: function (result) {
                console.log(result);
                var label = [], dataa = [];

                result.forEach((element, i) => {
                    label.push(element.namee);
                    dataa.push(element.cnt);
                });


                $("#Plant_process_wise").append('<canvas id="plant_process_Chart" style="width: 509px;height: 390px;"></canvas>');

                getChartJS_pie("plant_process_Chart", dataa, label, "According to Process", "pie");
            },
            complete: function () {
                getPlantComplnt_closure();
            }
        });
    } catch (err) {
        console.log("Error -:" + err);
    }
};

window.getPlantComplnt_closure = function () {
    var year = getCurrentFiscalYear().split("-");
    var f_date1 = $("#from_date").val();
    var t_date1 = $("#last_date").val();
    var f_date = new Date(f_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var t_date = new Date(t_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var data = {
        plant: $("#plant_nm_").val(),
        yr1: year[0],
        yr2: year[1],
        f_date: f_date,
        t_date: t_date,
        fyscal_year: crntyear,
    }
    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/getPlantComplnt_closure",
            data: JSON.stringify(data),
            dataType: 'json',
            beforeSend: function () {
                $("#Plant_complnt_closur").html("");
            },
            success: function (result) {

                console.log(result);
                var dms_data = [], sap_data = [], label = [];

                result[0].forEach(element => {
                    var percent_closur = eval(element.Clos_Noti / element.total_cnt);
                    var DMSCount = Math.round(eval(percent_closur * 100));
                    dms_data.push(DMSCount);
                    //dms_data.push(element.Clos_Noti);
                    label.push(element.s_month);
                });
                result[1].forEach(element => {
                    var percent_closur = eval(element.Clos_Noti / element.total_cnt);
                    var SAPCount = Math.round(eval(percent_closur * 100));
                    sap_data.push(SAPCount);
                });
                var densityData = {
                    label: 'DMS %',
                    data: dms_data,
                    backgroundColor: 'rgba(0, 99, 132, 0.6)',
                    borderWidth: 0,
                    yAxisID: "y-axis-density"
                };

                var gravityData = {
                    label: 'SAP %',
                    data: sap_data,
                    backgroundColor: 'rgba(99, 132, 0, 0.6)',
                    borderWidth: 0,
                    yAxisID: "y-axis-gravity"
                };

                var planetData = {
                    labels: label,
                    datasets: [densityData, gravityData]
                };


                $("#Plant_complnt_closur").append('<canvas id="plant_complnt_closur_Chart" style="width: 509px;height: 390px;"></canvas>');
                chartftn("plant_complnt_closur_Chart", "Complaint Closure", planetData)
                //getBarChart("plant_complnt_closur_Chart","-", planetData, "Complaint Closure");
            },
            complete: function () {
                plant_dashboard_data();
            }
        });
    } catch (err) {
        console.log("Error -:" + err);
    }
};

window.plant_dashboard_data = function () {
    var year = getCurrentFiscalYear().split("-");
    var f_date1 = $("#from_date").val();
    var t_date1 = $("#last_date").val();
    var f_date = new Date(f_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var t_date = new Date(t_date1).toLocaleDateString('en-GB').replace('/', '-').replace('/', '-');
    var data = {
        plant: $("#plant_nm_").val(),
        month: $("#s_mnth_").val(),
        yr1: year[0],
        yr2: year[1],
        f_date: f_date,
        t_date: t_date,
        fyscal_year: crntyear,
    }
    try {
        $.ajax({
            type: "POST",
            contentType: "application/json",
            url: "/qlPro/plant_dashboard_data",
            data: JSON.stringify(data),
            dataType: 'json',
            success: function (result) {

                document.getElementById("tblDiv").style.display = 'Block';
                if ($.fn.dataTable.isDataTable('#plant_closur_data')) {
                    $('#plant_closur_data').DataTable().destroy();
                }
                $('#plant_closur_data').DataTable({
                    "data": result,
                    "processing": true,
                    "order": [0, 'asc'],
                    "aoColumns": [
                        { "data": "No_of_complaints" },
                        { "data": "avg_lead_time" },
                        { "data": "Side_Seam" },
                        { "data": "Mix_up" },
                        { "data": "Contamination" },
                        { "data": "Printability" },
                        { "data": "Clos_with_8D" },
                        { "data": "Clos_without_8D" },
                        { "data": "Pending" },
                        {
                            render: function (data, type, row) {
                                var persent_closur = eval(((row.Clos_with_8D) + (row.Clos_without_8D)) / row.No_of_complaints);
                                var ss = Math.round(eval(persent_closur * 100));

                                return ss;
                            }
                        }
                    ]
                });
            }
        })
    } catch (err) {
        console.log("Error :- " + err);
    }
};
/**-------------------------------------- PLANTWISE DASHBOARD END -------------------------------------- */

/**--------------------------------------- CHART FUNCTIONS START --------------------------------------- */





window.chartftn = function (DIV_ID, CHART_HEADING, planetData) {
    var densityCanvas = document.getElementById(DIV_ID);

    Chart.defaults.global.defaultFontFamily = "Lato";
    Chart.defaults.global.defaultFontSize = 14;

    var chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 5000
        },
        title: {
            display: true,
            text: CHART_HEADING,
        },
        scales: {
            xAxes: [{
                barPercentage: 1,
                categoryPercentage: 0.6
            }],
            yAxes: [{
                id: "y-axis-density"
            }, {
                id: "y-axis-gravity"
            }]
        },
        plugins: {
            labels:
                [{
                    render: 'value',
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: '"Lucida Console", Monaco, monospace'
                }]
        }
    };

    var barChart = new Chart(densityCanvas, {
        type: 'bar',
        data: planetData,
        options: chartOptions
    });
}
function getPptReport() {
    // $('#tab_ppt').click(function(){
    var script = document.createElement('script');
    script.src = '/Quality/Customer/transaction/pptreport.js';
    document.head.appendChild(script);
    // });
}
function get_who_drpdwn() {
    $.ajax({
        type: 'POST',
        crossDomain: true,
        // data: JSON.stringify(data),
        contentType: 'application/json',
        dataType: 'json',
        url: '/ComplaintRoutes/get_custcom_ReportPerson',
        beforeSend: function () { },
        success: function (result) {

            var html = ``;
            for (let i = 0; i < result.length; i++) {
                const element = result[i].S_EMAIL_ID;
                html += `<option></option>`
                html += "<option value='" + element + "'>" + element + "</option>";
            };

            window.userDropdownHtml = html;

            if (window.location.href.split('&')[0].split('=')[1] === '1') {
                $('#containment_user').html(html).select2();
                $('#Occurrence_user').html(html).select2();
                $('#Non_detection_user').html(html).select2();
                $("#containment_user").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                $("#Occurrence_user").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                $("#Non_detection_user").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
            } else {
                $('#RES1').html(html).select2();
                $('#RES3').html(html).select2();
                $('#RES4').html(html).select2();
                $('#RES5').html(html).select2();
                $('#RES6').html(html).select2();
                $('#RES7').html(html).select2();
                $('#RES8').html(html).select2();
                // $('.searchInput').html(html).select2();
                $("#RES1").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                $("#RES3").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                $("#RES4").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                $("#RES5").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                $("#RES6").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                $("#RES7").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                $("#RES8").select2({
                    placeholder: "Select a user",
                    allowClear: true,
                    width: '100%',
                });
                // $(".searchInput").select2({
                //     placeholder: "Select a user",
                //     allowClear: true
                // });

            }



        },
        error: function (err) {
            alert("Some Error occured" + err);

        },
        complete: function () {

        }
    });
};
// if (window.location.href.split('&')[0].split('=')[1] === '1') {
get_who_drpdwn();
// }

function triggerMail() {
    // Collect all users assigned in "Who" column from all tables
    const assignedUsersSet = new Set(); // Use Set to avoid duplicates

    // Collect from Containment Action
    const containmentRows = document.querySelectorAll('#containment-body tr[data-assigned-user]');
    containmentRows.forEach(row => {
        const who = row.getAttribute('data-assigned-user');
        if (who) {
            assignedUsersSet.add(who);
        }
    });

    // Collect from Corrective Action - Occurrence
    const correctiveRows = document.querySelectorAll('#corrective-body tr[data-assigned-user]');
    correctiveRows.forEach(row => {
        const who = row.getAttribute('data-assigned-user');
        if (who) {
            assignedUsersSet.add(who);
        }
    });

    // Collect from Corrective Action - Non-detection
    const nonDetectionRows = document.querySelectorAll('#Non-detection-body tr[data-assigned-user]');
    nonDetectionRows.forEach(row => {
        const who = row.getAttribute('data-assigned-user');
        if (who) {
            assignedUsersSet.add(who);
        }
    });

    // Check if there's any data to send
    if (assignedUsersSet.size === 0) {
        alert('No assigned users found. Please assign users before triggering mail.');
        return;
    }

    // Prepare final data - ONLY assigned users
    const finalData = {
        assignedUsers: Array.from(assignedUsersSet),
        assigned_users: Array.from(assignedUsersSet), // Keep legacy for safety
        prod_name: $('#prod_name').text(),
        comp_desc: $('#comp_desc').text(),
        cust_nm: $('#cust_nm').text(),
        uid: mainUser,
        sentBy: mainUser,//Arshan Added
        tab: '3', // Landing tab for D3 Containment Action Arshan Added
        sts: window.location.href.split('=')[1].split('&')[0],
        ncp: window.location.href.split('&ncp=')[1]
    };

    console.log('Sending data:', finalData);

    // Show loading indicator
    const btn = event.target.closest('button');
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Sending...';
    try {

        // Send AJAX request to Node.js backend
        $.ajax({
            type: "POST",
            url: "/qlPro/sendAssignedMail",
            // contentType: 'application/json',
            data: finalData,
            dataType: 'json',
            success: function (response) {
                isMailTriggered = true;
                btn.disabled = true;
                btn.innerHTML = originalHtml;
                alert('Emails sent successfully!');
                console.log('Response:', response);

                ['containment-body', 'corrective-body', 'Non-detection-body'].forEach(id => {
                    const tb = document.getElementById(id);
                    if (tb) {
                        tb.querySelectorAll('tr[data-assigned-user]').forEach(tr => {
                            if (tr.getAttribute('data-assigned-user')) {
                                tr.setAttribute('data-mail-triggered', 'true');
                                // Force disable any existing select if in edit mode
                                const sel = tr.querySelector('select.user-edit');
                                if (sel) {
                                    $(sel).prop('disabled', true).trigger('change');
                                }
                            }
                        });
                    }
                });
                autoSave8DJSON();
            },
        });
    } catch (error) {
        alert("Error-:" + error);
    }
}

function autoSave8DJSON() {
    const data = extract8DTableToJSON();
    if (!data) return;
    var formData = {
        ncp_no: $("#ncp_no").val(),
        s_no_reasion_8d_json: JSON.stringify(data),
    };
    if (!formData.ncp_no) return;
    $.ajax({
        type: "POST",
        contentType: "application/json",
        url: "/qlPro/update_8d_json",
        data: JSON.stringify(formData),
        dataType: 'json',
        success: function (results) {
            console.log("Auto-saved 8D data");
        }
    });
}
// Add this function - call it after all your data binding is complete
function initializePermissions() {
    // Get all table bodies
    const tbodies = ['containment-body', 'corrective-body', 'Non-detection-body', 'effectiveness-body'];

    tbodies.forEach(tbodyId => {
        const tbody = document.getElementById(tbodyId);
        if (!tbody) return;

        // Apply permissions to all existing data rows
        const allRows = tbody.querySelectorAll('tr');
        allRows.forEach(row => {
            // Check if this row has buttons (it's a data row, not input row)
            const hasButtons = row.querySelector('.edit-btn, button[onclick*="editRow"]');

            if (hasButtons) {
                // This is a data row - apply permissions
                applyRowPermissions(row);
            } else {
                // This is the input row with + button - control visibility
                controlInputRow(row, tbodyId);
            }
        });
    });
}

function controlInputRow(inputRow, sectionId) {
    const tbody = document.getElementById(sectionId);

    const current = (currentUser || "").trim();
    const initiator = (mainUser || "").trim();

    // Check if current user has created ANY row in this table
    const hasCreatedRows = Array.from(tbody.querySelectorAll('tr[data-created-by]'))
        .some(row => (row.getAttribute('data-created-by') || "").trim() === current);

    // Show input row if user is main user OR has created rows in this table
    if (current === initiator || hasCreatedRows) {
        inputRow.style.display = '';
    } else {
        inputRow.style.display = 'none';
    }
}

function checkRemarksStatus() {
    let hasAnyRow = false;
    let allRemarksFilled = true;

    const rows = document.querySelectorAll(
        '#containment-body tr, ' +
        '#corrective-body tr, ' +
        '#Non-detection-body tr, ' +
        '#effectiveness-body tr'
    );

    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length < 4) return;

        // Check if row contains actual data (not input fields)
        const isDataRow = !cells[0].querySelector('textarea[placeholder="What"]') &&
            cells[0].textContent.trim() !== '';

        if (!isDataRow) {
            return; // Skip input rows
        }

        hasAnyRow = true;

        // Check if remarks field is filled
        const remarksCell = cells[3];
        const remarks = remarksCell.textContent.trim();

        if (!remarks) {
            allRemarksFilled = false;
        }
    });

    const saveBtn = document.getElementById('save_data_appr');
    const triggerBtn = document.getElementById('mail_btn');

    // Show buttons if no rows exist
    if (!hasAnyRow) {
        saveBtn.style.display = 'inline-block';
        triggerBtn.style.display = 'inline-block';
        return true;
    }

    // Show/hide buttons based on remarks status
    if (allRemarksFilled) {
        saveBtn.style.display = 'inline-block';
        triggerBtn.style.display = 'inline-block';
    } else {
        // saveBtn.style.display = 'none'; 
        // triggerBtn.style.display = 'none'; 
        saveBtn.style.display = 'inline-block';
        triggerBtn.style.display = 'inline-block';
    }

    return allRemarksFilled;
}

// function checkRemarksStatus() {
//     let hasAnyRow = false;
//     let allRemarksFilled = true;
//     let mainUser_typ = false;


//     const rows = document.querySelectorAll(
//         '#containment-body tr, ' +
//         '#corrective-body tr, ' +
//         '#Non-detection-body tr, ' +
//         '#effectiveness-body tr'
//     );

//     rows.forEach(row => {
//         const cells = row.querySelectorAll('td');
//         if (cells.length < 4) return;

//         hasAnyRow = true;

//         const remarks = cells[3].textContent.trim();
//         if (!remarks) {
//             allRemarksFilled = false;
//         }
//     });

//     const saveBtn = document.getElementById('save_data_appr');
//     const triggerBtn = document.getElementById('mail_btn');

//     if (!hasAnyRow) {
//         saveBtn.style.display = 'inline-block';
//         triggerBtn.style.display = 'inline-block';
//         return;
//     }

//     if (allRemarksFilled) {
//         saveBtn.style.display = 'inline-block';
//         triggerBtn.style.display = 'inline-block';
//     } else {
//         saveBtn.style.display = 'inline-block';
//         triggerBtn.style.display = 'inline-block';
//     }

//     return allRemarksFilled;
// }

