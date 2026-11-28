// alert('ppt');

var AllColors = ["#00aca1", "#f44b74", "#00dcff", "#a36960", "#ff0080", "#00ff18", "#446132", "#edbc00", "#214c61", "#7f00ff", "#a6b7bf", "#335533", "#b36b00", "#4775d1", "#e68a00", "#ffff1a", "#999900", "#00e6e6", "#0099e6", "#40bf40", "#FFA233", "#9933ff", " #ff3399", "#e60000", "#99cc00", "#009933", " #cc33ff", "#00e6e6", "#339900", "#862d59", "#7a0099", "#00804d", "#b36b00", "#009999", "#b3d9ff", "#c44dff", "#88cc00", "#e6e600", "#4d79ff", "#00cc00", "#a64dff", "#b30086", "#ff8000", "#00cccc", "#88ff4d", "#00cc00", "#00b3b3", " #ccff33"];
var d = new Date();
var month = new Array();
month[0] = "January";
month[1] = "February";
month[2] = "March";
month[3] = "April";
month[4] = "May";
month[5] = "June";
month[6] = "July";
month[7] = "August";
month[8] = "September";
month[9] = "October";
month[10] = "November";
month[11] = "December";
var cmon = month[d.getMonth()];
var cyear = d.getFullYear();
var regionPlant_ = [];

var lastday = formatdateDDMMYY(new Date(d.getFullYear(), d.getMonth() + 1, 0));

window.getRegion = function () {
    //  
    try {
        $.ajax({
            type: "POST",
            url: "/qlPro/getRegionPlant",
            success: function (result) {
                regionPlant_ = result;
                var rhtml = "<option label='Select Region'></option>";
                for (var i = 0; i < result.length; i++) {
                    rhtml += "<option value='" + result[i].s_region + "'>" + result[i].s_region + "</option>";
                }
                $("#region_nm_").html(rhtml);
            }
        });
    } catch (err) {
        console.log(err);
    }
};
getRegion();

window.formatdateDDMMYY = function (date) {
    //  
    var dd = String(date.getDate());
    var mm = String(date.getMonth() + 1);
    var yr = String(date.getFullYear());
    if (dd.length == 1)
        dd = "0" + dd;
    if (mm.length == 1)
        mm = "0" + mm;
    return dd + '-' + mm + '-' + yr;
};

var lastday = formatdateDDMMYY(new Date(d.getFullYear(), d.getMonth() + 1, 0));

window.getPptReport = function (tag) {
    //  


    if (tag == 1) {
        //$("#region_nm").val("AMESA");
        getPlantData();
    }
    getMonthlyProcessName("m"); //1

};

window.getPlantData = function () {
    //  
    try {
        var region = $("#region_nm").val();
        var indx = regionPlant_.findIndex(e => e.s_region == region);
        var plants = regionPlant_[indx].plant.split(",");
        var phtml = "<option label='Select Plant'></option>";
        for (var i = 0; i < plants.length; i++) {
            phtml += "<option value='" + plants[i].split("-")[0] + "'>" + plants[i].split("-")[1] + "</option>";
        }
        $("#plant_nm").html(phtml);
    } catch (err) {
        console.log(err);
    }
};

window.getCurrentFiscalYear = function () {
    //  
    //get current date
    //  
    var today = new Date();

    //get current month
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

window.getMonthlyProcessName = function (type) {

    var enter_fiscalyr = true;
    try {
        if (enter_fiscalyr == true) {
            var data = {
                from_d: $('#f_ppt_d').val() == '' ? '' : formatdateDDMMYY(new Date($('#f_ppt_d').val())),
                to_d: $('#t_ppt_d').val() == '' ? '' : formatdateDDMMYY(new Date($('#t_ppt_d').val())),
            }
        } else {
            var year = getCurrentFiscalYear().split("-");
            if (type == "m") {
                var cmonth = ($("#s_mnth").val() == '' ? cmon : $("#s_mnth").val());
                data = { "month": cmonth, "frmyr": year[0], "toyr": year[1], type: "m", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
            } else if (type == "y") {
                data = { "frmyr": year[0], "toyr": year[1], type: "y", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
            }
        }
        $.ajax({
            type: "POST",
            url: "/qlPro/getMonthlyProcessName",
            data: data,
            success: function (result) {

                var labels = [], dataset = [], plnt = [];

                labels = [...new Set(result.map(item => item.pname))];
                //actdata.push(element.cnt);
                plnt = [...new Set(result.map(item => item.Plant_name))];


                labels.forEach((lbl, j) => {
                    var actdata = [];
                    plnt.forEach((pl_name, i) => {

                        var indx = result.findIndex(e => (e.pname == lbl && e.Plant_name == pl_name));
                        if (indx != -1) {
                            actdata.push(result[indx].cnt);
                        } else {
                            actdata.push(0);
                        }
                    });
                    dataset.push({ label: lbl, data: actdata, backgroundColor: AllColors[j], type: "bar", });
                });
                /* dataset = [{
                label: "Process name",
                backgroundColor: "#0099ff",
                data: actdata
                }]; */

                if (type == "m") {
                    $("#divc1").html('');
                    $("#divc1").html('<canvas id="chart1" style="height:350px; width:110%"></canvas>');
                    getBarChart_("chart1", plnt, dataset, "Process Name", false);
                    //getChartJS_doughnut("chart1", actdata, labels, "Process Name", colors, bcolor, bwidth, "Process Name", 'doughnut')
                } else if (type == "y") {
                    var s = "Data is available from <b>01-04-" + data.frmyr + "</b> TO <b>31-03-" + data.toyr + "</b>";
                    document.getElementById('YTDNote').innerHTML = s;
                    $("#divc4").html('');
                    $("#divc4").html('<canvas id="chart4" style="height:350px; width:110%"></canvas>');
                    getBarChart_("chart4", plnt, dataset, "Process Name", false);

                    //getChartJS_doughnut("chart4", actdata, labels, "Process Name", colors, bcolor, bwidth, "Process Name", 'doughnut')
                }
            },
            complete: function () {
                if (data.type == "m") {
                    getMonthlyProcessName("y"); //4
                } else {
                    getNatOfComp("m"); //2
                }
            }
        });
    } catch (err) {
        console.log(err);
    }
};

window.getNatOfComp = function (type) {
    //  
    try {
        var year = getCurrentFiscalYear().split("-");
        if (type == "m") {
            var cmonth = ($("#s_mnth").val() == '' ? cmon : $("#s_mnth").val());
            data = { "month": cmonth, "frmyr": year[0], "toyr": year[1], type: "m", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
        } else if (type == "y") {
            data = { "frmyr": year[0], "toyr": year[1], type: "y", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
        }
        $.ajax({
            type: "POST",
            url: "/qlPro/getNatOfComp",
            data: data,
            success: function (result) {
                var labels = [], actdata = [], colors = [], bcolor = [], bwidth = [];
                result.forEach((element, i) => {
                    labels.push(element.nature);
                    actdata.push(element.cnt);
                    colors.push(AllColors[i]);
                    bcolor.push("#FFFFFF")
                    bwidth.push(2)
                });
                if (type == "m") {
                    $("#divc2").html('');
                    $("#divc2").html('<canvas id="chart2" style="height:350px; width:80%"></canvas>');

                    getChartJS_pies("chart2", actdata, labels, "Nature Of Complaints", colors, bcolor, bwidth, "Nature Of Complaints", 'pie');
                } else if (type == "y") {
                    $("#divc5").html('');
                    $("#divc5").html('<canvas id="chart5" style="height:350px; width:80%"></canvas>');

                    getChartJS_pies("chart5", actdata, labels, "Nature Of Complaints", colors, bcolor, bwidth, "Nature Of Complaints", 'pie');
                }
            },
            complete: function () {
                if (data.type == "m") {
                    getNatOfComp("y"); //5
                } else {
                    getBussinessCent("m"); //3
                }
            }
        });
    } catch (err) {
        console.log(err);
    }
};

window.getBussinessCent = function (type) {
    //  
    try {
        var year = getCurrentFiscalYear().split("-");
        if (type == "m") {
            var cmonth = ($("#s_mnth").val() == '' ? cmon : $("#s_mnth").val());
            data = { "month": cmonth, "frmyr": year[0], "toyr": year[1], type: "m", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
        } else if (type == "y") {

            data = { "frmyr": year[0], "toyr": year[1], type: "y", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
        }
        $.ajax({
            type: "POST",
            url: "/qlPro/getBussinessCent",
            data: data,
            success: function (result) {

                var labels = [], dataset = [];
                var lab1 = [...new Set(result.map(item => item.bussi_center))]

                lab1.forEach((lablee, j) => {
                    var actdata = [];
                    result.forEach((element, i) => {
                        var inx = result.findIndex(e => (e.bussi_center == lablee))
                        if (inx != -1) {
                            actdata.push(result[inx].cnt);
                        }/*  else {
actdata.push(0);
} */
                        /* labels.push(element.bussi_center);
                        actdata.push(element.cnt);
                        colors.push(AllColors[i]); */
                    });
                    dataset.push({
                        label: lablee,
                        backgroundColor: AllColors[j],
                        data: actdata,
                        type: 'bar'
                    });

                });
                if (type == "m") {

                    $("#divc3").html('');
                    $("#divc3").html('<canvas id="chart3" style="height:350px; width:100%"></canvas>');
                    getBarChart_("chart3", labels, dataset, "Bussiness Center Wise", false);
                    //getHorizotalBar("chart3", labels, dataset, "Bussiness Center Wise");
                } else if (type == "y") {
                    $("#divc6").html('');
                    $("#divc6").html('<canvas id="chart6" style="height:350px; width:100%"></canvas>');
                    getBarChart_("chart6", labels, dataset, "Bussiness Center Wise", false);
                    //getHorizotalBar("chart6", labels, dataset, "Bussiness Center Wise");
                }
            },
            complete: function () {
                if (data.type == "m") {
                    getBussinessCent("y"); //6
                } else {
                    getYearlyPlantData();
                }
            }
        });
    } catch (err) {
        console.log(err);
    }
};

window.getYearlyPlantData = function () {
    //  
    try {
        var color = [];
        var year = getCurrentFiscalYear().split("-");
        data = { "frmyr": year[0], "toyr": year[1], type: "y", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
        $.ajax({
            type: "POST",
            url: "/qlPro/getYearlyPlantData",
            data: data,
            success: function (results) {
                $("#divc7").html('');

                var dotres = results[1];
                var result = results[0];

                var labels = [], months = [], countArray = [], dataset = [];
                labels = [...new Set(result.map(item => item.Plant_name))];

                months = [...new Set(result.map(item => item.monthyr))];
                months2 = [...new Set(dotres.map(item => item.monyr))];

                months.forEach((month, i) => {
                    countArray = [];
                    labels.forEach((label, j) => {
                        var indx = result.findIndex(e => (e.monthyr == month && e.Plant_name == label));
                        if (indx != -1) {
                            countArray.push(result[indx].cnt);
                        }/* else {
countArray.push(0);
}*/


                    });
                    dataset.push({ label: month, data: countArray, backgroundColor: AllColors[i], type: "bar", });
                });

                $("#divc7").html('<canvas id="chart7" style="height:350px; width:100%"></canvas>');

                if ($("#plant_nm").val() != undefined && $("#plant_nm").val() != '') {
                    getBarChart_("chart7", labels, dataset, "Customer Complaint Trend", false);
                } else {
                    getBarChart_("chart7", labels, dataset, "Customer Complaint Trend", true);
                }
            },
            complete: function () {
                getComplaintCloser("status_D");
            }
        });
    } catch (err) {
        console.log(err);
    }
};

window.getComplaintCloser = function (type) {
    //  
    try {
        var cmonth = ($("#s_mnth").val() == '' ? cmon : $("#s_mnth").val());
        var year = getCurrentFiscalYear().split("-");

        data = { "month": cmonth, region: $("#region_nm").val(), plant: $("#plant_nm").val(), "frmyr": year[0], "toyr": year[1], "type": type };
        $.ajax({
            type: "POST",
            url: "/qlPro/getComplaintCloser",
            data: data,
            success: function (result) {
                if (type == "status_D") {
                    $("#divc8").html('');
                } else {
                    $("#divc9").html('');
                }

                var labels = [], months = [], countArray = [], dataset = [];
                labels = [...new Set(result.map(item => item.Plant_name))];
                months = [...new Set(result.map(item => item.quarter))];

                months.forEach((month, i) => {
                    countArray = [];
                    labels.forEach((label, j) => {
                        var indx = result.findIndex(e => (e.quarter == month && e.Plant_name == label));
                        if (indx != -1) {
                            var percent_closur = eval(result[indx].Clos_Noti / result[indx].total_cnt);
                            var ss = Math.round(eval(percent_closur * 100))
                            countArray.push(ss);
                        } else {
                            countArray.push(0);
                        }
                    });
                    /* result.forEach((element, i) => {
                    var percent_closur = eval(element.Clos_Noti / element.total_cnt);
                    var ss = Math.round(eval(percent_closur * 100));
                    dataa.push(ss);
                    }); */
                    dataset.push({ label: month, data: countArray, backgroundColor: AllColors[i], type: "bar", });
                });
                if (type == "status_D") {
                    $("#divc8").html('<canvas id="chart8" style="height:350px; width:100%"></canvas>');
                    DIV = "chart8"; names_ = "DMS";
                } else {
                    $("#divc9").html('<canvas id="chart9" style="height:350px; width:100%"></canvas>');
                    DIV = "chart9"; names_ = "SAP"
                }

                getBarChart_(DIV, labels, dataset, "Customer Closure % in '" + names_ + "'", false);
            },
            complete: function () {
                if (data.type == "status_D") {
                    getComplaintCloser("status_SAP");
                } else {
                    getStatusWiseCount();
                }

            }
        });
    } catch (err) {
        console.log(err);
    }
};

window.getStatusWiseCount = function () {
    //  
    try {
        var cmonth = ($("#s_mnth").val() == '' ? cmon : $("#s_mnth").val());
        var year = getCurrentFiscalYear().split("-");

        if (cmonth == 'January' || cmonth == 'February' || cmonth == 'March') {
            cyear = year[1];
        } else {
            cyear = year[0];
        }

        data = { "month": cmonth, "year": cyear, type: "m", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
        $.ajax({
            type: "POST",
            url: "/qlPro/getStatusWiseCount",
            data: data,
            success: function (result) {
                var tcount = 0;
                $("#comp_W8").val(''); $("#comp_8").val(''); $("#comp_dms").val('');

                for (var i = 0; i < result.length; i++) {
                    if (result[i].n_status == '0') {
                        $("#comp_W8").val(result[i].cnt);
                        tcount += result[i].cnt;
                    } else if (result[i].n_status == '9') {
                        $("#comp_8").val(result[i].cnt);
                        tcount += result[i].cnt;
                    } else if (result[i].n_status == '1') {
                        $("#comp_dms").val(result[i].cnt);
                        tcount += result[i].cnt;
                    } else if (result[i].n_status == '2') {
                        $("#In_proces").val(result[i].cnt);
                        tcount += result[i].cnt;
                    } else {
                        tcount += result[i].cnt;
                    }
                }

                $("#comp_sap").val(tcount);

            },
            complete: function () {
                getMonthlyCompletedData(); //7
            }
        });
    } catch (err) {
        console.log(err);
    }
};

window.getMonthlyCompletedData = function () {
    //  
    var cmonth = ($("#s_mnth").val() == '' ? cmon : $("#s_mnth").val());
    var year = getCurrentFiscalYear().split("-");

    let datas = { "month": cmonth, "frmyr": year[0], "toyr": year[1], type: "m", region: $("#region_nm").val(), plant: $("#plant_nm").val() };
    try {
        $.ajax({
            type: "POST",
            url: "/qlPro/getMonthlyCompletedData",
            data: datas,
            beforeSend: function () {
                // $(".loader").fadeIn();
                $('#loader').addClass('loader')
            },
            success: function (result) {

                regionPlant = result;
                var tblhtml = ''; var imgElem = ''; s = 0;

                result.forEach((e, i) => {
                    var dia = (e.s_diameter == 'Not assigned' ? e.s_diameter : Math.trunc(e.s_diameter));
                    switch (e.n_status) {
                        case 0: var sts = '<span style="color:green">Completed</span>'
                            break;
                        case 9: var sts = '<span style="color:blue">Without 8D</span>'
                            break;
                        case 1 || 2: var sts = '<span style="color:Red">Open</span>'
                            break;
                        default: var sts = 'NA'
                            break;
                    }
                    tblhtml += "<tr><td style='font-size: x-small;'>" + (i + 1) + "</td>";
                    tblhtml += "<td style='font-size: x-small;'><b>" + sts + "</b></td>";
                    tblhtml += "<td style='font-size: x-small;'>" + e.ncp_no + "</td>";
                    tblhtml += "<td style='font-size: x-small;'>" + e.Plant_name + "</td>";
                    tblhtml += "<td style='font-size: x-small;'>" + e.s_cust_name + "</td>";
                    tblhtml += "<td style='font-size: x-small;'>" + e.s_compl_on_mat_desc + "</td>";
                    tblhtml += "<td style='font-size: x-small;'>" + dia + "</td>";
                    tblhtml += "<td style='font-size: x-small;'>" + e.s_damage_code + ":" + e.s_damage_code_desc + "</td>";
                    tblhtml += "<td style='font-size: x-small;'>" + e.s_defect_qnty + "</td>";
                    tblhtml += "<td style='font-size: x-small;'>" + e.s_defect_val + "</td>";
                    var a = ""; var xx = [];


                    if (e.rootCause == null) {
                        tblhtml += "<td style='font-size: x-small;'><center>NA</center></td>";
                    } else {
                        a += '<ol>';
                        e.rootCause.split("::").forEach(ele => {
                            var x = ele.split("|")[0];
                            if (xx.indexOf(x) == -1) {
                                a += "<li>" + ele.split("|")[0] + ",</li>";
                                xx.push(ele.split("|")[0]);
                            }
                        });

                        a += '</ol>';
                        tblhtml += "<td style='font-size: x-small;'><span class='td-container'>" + a + "</span></td>";
                    }
                    var b = ""; var xxx = [];

                    if (e.rootCause == null) {
                        tblhtml += "<td style='font-size: x-small;'><center>NA</center></td>";
                    } else {
                        b += '<ol>';
                        e.rootCause.split("::").forEach(ele => {
                            var x_ = ele.split("|")[1];
                            if (xxx.indexOf(x_) == -1) {
                                b += "<li>" + ele.split("|")[1] + ",</li>";
                                xxx.push(ele.split("|")[1]);
                            }
                        });

                        b += '</ol>';
                        tblhtml += "<td style='font-size: x-small;'><span class='td-container'>" + b + "</span></td>";
                    }

                    if (e.probdef != null && e.n_status == 0) {
                        imgElem += "<div class='col-sm-12' id='divid" + s + "' ><div class='col-sm-4' id='num" + s + "'>" + e.ncp_no + "</div>";
                        imgElem += "<div class='col-sm-4' id='desc" + s + "'>" + e.probdef.split('<')[2].split('>')[1] + "</div>";
                        if (e.probdef.includes('<img') == true) {
                            imgElem += "<div class='col-sm-4'><img src='" + e.probdef.split('"')[7] + "' style='width:200px;height:200px' id='img" + s + "' ></div></div><hr style='width:100%;border: 1px solid;'>"
                        } else {
                            imgElem += "<div class='col-sm-4' id='img" + s + "' ></div></div><hr style='width:100%;border: 1px solid;'>"
                        }
                        s++;
                    }
                });
                $("#bodyData3").html(tblhtml);
                $("#imgElem").html(imgElem);

            },
            complete: function (e) {
                // $(".loader").fadeOut(1000);
                $('#loader').removeClass('loader')
            }
        });
    } catch (err) {
        console.log(err);
    }
};

window.getChartJS_pies = function (DIV_ID, DATA, LABEL, HEADING, COLOR, BORDERCOLOR, BORDERWIDTH, TOOLTIP_LABEL, stype) {
    //  

    var canvas = document.getElementById(DIV_ID);
    var ctx = canvas.getContext('2d');
    // Global Options:
    Chart.defaults.global.defaultFontColor = 'black';
    //Chart.defaults.global.defaultFontSize = 16;

    Chart.defaults.global.legend.labels.usePointStyle = true;
    var data = {
        labels: LABEL,
        datasets: [{
            fill: true,
            backgroundColor: COLOR,
            data: DATA,
            // Notice the borderColor 
            borderColor: BORDERCOLOR,
            borderWidth: BORDERWIDTH
        }
        ]
    };
    var options = {
        responsive: true,
        maintainAspectRatio: false,

        tooltips: {
            callbacks: {
                label: function (tooltipItem, data) {

                    var indice = tooltipItem.index;
                    return data.labels[indice] + ': ' + data.datasets[0].data[indice] + '';
                }
            }
        },
        legend: {
            display: true,
            position: "bottom",
            align: "center",
            labels: {
                fontColor: "black",
                fontSize: 14
            }

        },
        title: {
            display: true,
            text: HEADING, //'Ice Cream Truck',
            position: "top",
            align: "center",
            labels: {
                fontColor: "black"
            },
            fontSize: 18
        },
        rotation: -0.7 * Math.PI,
        plugins: {
            labels:
                [{
                    render: 'value',
                    fontSize: 16,
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: '", Monaco, monospace',
                },
                {
                    render: 'label',
                    position: 'outside',
                    fontSize: 14,
                    labelMaxWidth: 100,
                    outsidePadding: 1,
                    textMargin: 2
                }
                ]

        }
    };

    // Chart declaration:
    var myPieChart = new Chart(ctx, {
        type: stype,
        data: data,
        options: options
    });

};

window.getChartJS_doughnut = function (DIV_ID, DATA, LABEL, HEADING, COLOR, BORDERCOLOR, BORDERWIDTH, TOOLTIP_LABEL, stype) {
    //  

    var canvas = document.getElementById(DIV_ID);
    var ctx = canvas.getContext('2d');
    // Global Options:

    Chart.defaults.global.legend.labels.usePointStyle = true;
    var data = {
        labels: LABEL,
        datasets: [{
            fill: true,
            backgroundColor: COLOR,
            data: DATA,
            // Notice the borderColor 
            borderColor: BORDERCOLOR,
            borderWidth: BORDERWIDTH
        }
        ]
    };
    var options = {
        cutoutPercentage: 70,
        responsive: true,
        maintainAspectRatio: false,

        tooltips: {
            callbacks: {
                label: function (tooltipItem, data) {

                    var indice = tooltipItem.index;
                    return data.labels[indice] + ': ' + data.datasets[0].data[indice] + '';
                }
            }
        },
        legend: {
            display: true,
            position: "bottom",
            align: "center",
            labels: {
                fontColor: "black",
                fontSize: 10
            }

        },
        title: {
            display: true,
            text: HEADING, //'Ice Cream Truck',
            position: "top",
            align: "center",
            labels: {
                fontColor: "black"
            }
        },
        rotation: -0.7 * Math.PI,
        plugins: {
            labels:
                [{
                    render: 'value',
                    fontSize: 18,
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: '", Monaco, monospace',
                },
                {
                    render: 'label',
                    position: 'outside',
                    fontSize: 15,
                    labelMaxWidth: 23,
                    outsidePadding: 1,
                    textMargin: 2
                }
                ]

        }
    };

    // Chart declaration:
    var myPieChart = new Chart(ctx, {
        type: stype,
        data: data,
        options: options
    });

};

window.getHorizotalBar = function (DIV_ID, LABEL, DATASETS, CHART_HEADING) {
    //  

    //Chart.defaults.global.legend.labels.usePointStyle = true;
    new Chart(document.getElementById(DIV_ID), {
        type: 'horizontalBar',
        data: {
            labels: LABEL,
            datasets: DATASETS
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                // duration: 5000
            },
            title: {
                display: true,
                text: CHART_HEADING,//'Ice Cream Truck',
                position: "top",
                align: "center",
                /* labels: {
                fontColor: "black",
                
                } */
            },
            /*legend: {
            display: true,
            position: "bottom",
            align: "center",
            labels: {
            fontColor: "black",
            fontSize: 14
            }
            
            },*/

            scales: {
                xAxes: [{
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
                            //return (value / si[i].val).toFixed(digits).replace(rx, "$1") + si[i].symbol;
                            var v = (value / si[i].val).toFixed(2).replace(rx, "$1") + si[i].symbol;
                            if (tag == 1) {
                                v = "-" + v;
                            }
                            tag = 0;
                            return v;
                        }
                    }
                }],
                yAxes: [{
                    //stacked: type,
                    gridLines: { display: false },
                    fontSize: 20
                }]
            }

            /* plugins: {
            labels:
            [{
            render: 'value',
            fontSize: 14,
            fontStyle: 'bold',
            fontColor: '#000',
            fontFamily: '"Lucida Console", Monaco, monospace'
            }]
            } */
        }
    });

};

window.getBarChart_ = function (DIV_ID, LABEL, DATASETS, CHART_HEADING, type) {
    //  

    var canvas = document.getElementById(DIV_ID);
    Chart.defaults.global.legend.labels.usePointStyle = true;
    var data = {
        labels: LABEL,
        datasets: DATASETS
    };
    var option = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            // duration: 3000
        },
        legend: {
            display: true,
            position: "bottom",
            align: "center",
            labels: {
                fontColor: "black",
                fontSize: 14
            }
        },
        title: {
            display: true,
            text: CHART_HEADING, //'Ice Cream Truck',
            position: "top",
            align: "center",
            labels: {
                fontColor: "black"
            },
            fontSize: 18
        },
        scales: {
            xAxes: [{
                stacked: type,
                gridLines: { display: false },
                fontSize: 20
            }],
            yAxes: [{
                stacked: type,
                gridLines: { display: false },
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
                        //return (value / si[i].val).toFixed(digits).replace(rx, "$1") + si[i].symbol;
                        var v = (value / si[i].val).toFixed(2).replace(rx, "$1") + si[i].symbol;
                        if (tag == 1) {
                            v = "-" + v;
                        }
                        tag = 0;
                        return v;
                    }
                },
                fontSize: 20
            }]
        },
        plugins: {
            labels:
                [{
                    render: 'value',
                    fontSize: 14,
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

window.getMixedChart = function (div_id, labels, dataset, btm_heading, CONF) {
    //  
    new Chart(document.getElementById(div_id), {
        type: 'bar',
        data: {
            labels: labels,
            datasets: dataset

        },
        options: {
            responsive: true,
            maintainAspectRatio: false,

            legend: {
                display: true,
                position: CONF["legend"]["position"],
                align: CONF["legend"]["align"],
                labels: {
                    fontColor: CONF["legend"]["fontColor"]
                }

            },
            title: {
                display: true,
                text: btm_heading,
                position: CONF["title"]["position"],
                align: CONF["title"]["align"],
                labels: {
                    fontColor: CONF["title"]["fontColor"]
                }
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
                            //return (value / si[i].val).toFixed(digits).replace(rx, "$1") + si[i].symbol;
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
                labels: false   // disable plugin 'p1' for this instance
            },
            /* plugins: {
            labels: 
            [{ render: 'value',
            fontSize: 14,
            fontStyle: 'bold',
            fontColor: '#000',
            fontFamily: '"Lucida Console", Monaco, monospace'
            }
            ]
            
            } */

        }
    });
};

window.generatePPT = function () {
    //  

    var year = getCurrentFiscalYear().split("-");
    var canvas = document.querySelector("#chart1");
    var canvas1 = document.querySelector("#chart2");
    var canvas2 = document.querySelector("#chart3");
    var canvas3 = document.querySelector("#chart4");
    var canvas4 = document.querySelector("#chart5");
    var canvas5 = document.querySelector("#chart6");
    var canvas6 = document.querySelector("#chart7");
    var canvas7 = document.querySelector("#chart8");
    var canvas8 = document.querySelector("#chart9");
    //var canvas9 = document.getElementById("#divc10");


    var canvasImg = canvas.toDataURL("image/png", 1.0);
    var canvasImg1 = canvas1.toDataURL("image/png", 1.0);
    var canvasImg2 = canvas2.toDataURL("image/png", 1.0);
    var canvasImg3 = canvas3.toDataURL("image/png", 1.0);
    var canvasImg4 = canvas4.toDataURL("image/png", 1.0);
    var canvasImg5 = canvas5.toDataURL("image/png", 1.0);
    var canvasImg6 = canvas6.toDataURL("image/png", 1.0);
    var canvasImg7 = canvas7.toDataURL("image/png", 1.0);
    var canvasImg8 = canvas8.toDataURL("image/png", 1.0);
    //var canvasImg9 = canvas9.toDataURL("image/png", 1.0);


    var pptx = new PptxGenJS();
    pptx.title = 'Cutomer Quality Presentation';
    pptx.layout = 'LAYOUT_WIDE';

    pptx.defineSlideMaster({
        title: 'IMAGE_SLIDE',
        margin: [0.5, 0.25, 1.00, 0.25],
        bkgd: 'FFFFFF',
        objects: [
            { image: { path: "../../../img/Capture.JPG", x: 0, y: 0, w: '100%', h: 0.8 } },
            { image: { path: '../../../img/Background.png', x: 0, y: 0.7, w: '100%', h: 6.8 } },
            { image: { path: "../../../img/Picture1.jpg", x: 0, y: 7.3, w: '100%', h: 0.2 } },
            { 'rect': { x: 0, y: 1, w: '100%', h: 0.75, fill: 'F1F1F1' } },
            { 'text': { text: 'Notification Number', options: { x: 0, y: 1, w: 5.5, h: 0.75 } } },
            { 'text': { text: 'Detail Description', options: { x: 4, y: 1, w: 5.5, h: 0.75 } } },
            { 'text': { text: 'Images', options: { x: 9, y: 1, w: 5.5, h: 0.75 } } }
        ],
    });

    pptx.defineSlideMaster({
        title: 'MASTER_SLIDE',
        margin: [0.5, 0.25, 1.00, 0.25],
        bkgd: 'FFFFFF',
        objects: [
            { image: { path: "../../../img/Capture.JPG", x: 0, y: 0, w: '100%', h: 0.8 } },
            { image: { path: '../../../img/Background.png', x: 0, y: 0.7, w: '100%', h: 6.8 } },
            { image: { path: "../../../img/Picture1.jpg", x: 0, y: 7.3, w: '100%', h: 0.2 } },
        ]
    });

    // Slide 1
    var slide1 = pptx.addSlide('MASTER_SLIDE');
    slide1.addText("Customer Complaints � Trend and Closure % ", { shape: pptx.ShapeType.rectangle, x: 0.2, y: 0.1, w: 12, h: 0.4, align: 'left', fontFace: 'Verdana', color: 'ffffff', fontSize: 20 });
    slide1.addImage({ data: canvasImg6, x: 0.7, y: 1.0, w: 12, h: 3.0 });
    slide1.addImage({ data: canvasImg7, x: 0.7, y: 4, w: 6, h: 3.0 });
    slide1.addImage({ data: canvasImg8, x: 7, y: 4, w: 6, h: 3.0 });

    // Slide 2
    var slide = pptx.addSlide('MASTER_SLIDE');
    slide.addText("Customer Complaints � Trend according to Process type -MTD ", { shape: pptx.ShapeType.rectangle, x: 0.2, y: 0.1, w: 12, h: 0.4, align: 'left', fontFace: 'Verdana', color: 'ffffff', fontSize: 20 });
    slide.addText("MTD Trend", { shape: pptx.ShapeType.rectangle, x: 0.0, y: 0.7, w: 1.4, h: 0.3, align: 'center', color: 'ffffff', fill: '0000b3', fontFace: 'Verdana', fontSize: 12 });
    slide.addImage({ data: canvasImg, x: 0.7, y: 1.0, w: 12, h: 3.0 });
    slide.addImage({ data: canvasImg1, x: 0.7, y: 4, w: 6, h: 3.0 });
    slide.addImage({ data: canvasImg2, x: 7, y: 4, w: 6, h: 3.0 });

    // Slide 3
    var slides = pptx.addSlide('MASTER_SLIDE');
    slides.addText("Customer Complaints � Trend according to Process type -YTD ", { shape: pptx.ShapeType.rectangle, x: 0.2, y: 0.1, w: 12, h: 0.4, align: 'left', fontFace: 'Verdana', color: 'ffffff', fontSize: 20 });
    slides.addText("YTD Trend", { shape: pptx.ShapeType.rectangle, x: 0.0, y: 0.7, w: 1.4, h: 0.3, align: 'center', color: 'ffffff', fill: '0000b3', fontFace: 'Verdana', fontSize: 12 });
    slides.addText("Data is available from '01-04-" + year[0] + "' to '31-03-" + year[1] + "'", { shape: pptx.ShapeType.rectangle, x: 0.1, y: 1.0, w: 4.9, h: 0.2, align: 'left', fontSize: 12, fontFace: 'Verdana' });
    slides.addImage({ data: canvasImg3, x: 0.7, y: 1.0, w: 12, h: 3.0 });
    slides.addImage({ data: canvasImg4, x: 0.7, y: 4, w: 6, h: 3.0 });
    slides.addImage({ data: canvasImg5, x: 7, y: 4, w: 6, h: 3.0 });

    if (document.querySelector("#divid0") == null) {
        var slide21 = pptx.addSlide('MASTER_SLIDE');
        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 20 });
        pptx.writeFile();
        return false;
    } else {

        html2canvas(document.querySelector("#img0")).then(canvas => {
            var dataURL = canvas.toDataURL();
            var slide2 = pptx.addSlide('IMAGE_SLIDE');
            slide2.addImage({ data: dataURL, x: 9, y: 2, w: 4, h: 2 });
            var txt = document.querySelector("#num0").innerText;
            var description = document.querySelector("#desc0").innerText;
            slide2.addText(
                [
                    { text: txt, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                ],
                { x: 0, y: 1.0, w: 4.0, h: 3.0 }
            );
            slide2.addText(
                [
                    { text: description, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                ],
                { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
            );

            if (document.querySelector("#divid1") == null) {
                var slide21 = pptx.addSlide('MASTER_SLIDE');
                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                pptx.writeFile();
                return false;
            } else {
                if (document.querySelector("#img1") != null) {
                    html2canvas(document.querySelector("#img1")).then(canvas => {
                        var dataURL1 = canvas.toDataURL();
                        slide2.addImage({ data: dataURL1, x: 9, y: 5, w: 4, h: 2 });
                        var txt1 = document.querySelector("#num1").innerText;
                        var description1 = document.querySelector("#desc1").innerText;
                        slide2.addText(
                            [
                                { text: txt1, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                            ],
                            { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                        );
                        slide2.addText(
                            [
                                { text: description1, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                            ],
                            { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                        );

                        if (document.querySelector("#divid2") == null) {
                            var slide21 = pptx.addSlide('MASTER_SLIDE');
                            slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                            /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                            pptx.writeFile();
                            return false;
                        } else {
                            if (document.querySelector("#img2") != null) {
                                html2canvas(document.querySelector("#img2")).then(canvas => {
                                    var dataURL2 = canvas.toDataURL();
                                    var slide3 = pptx.addSlide('IMAGE_SLIDE');
                                    slide3.addImage({ data: dataURL2, x: 9, y: 2, w: 4, h: 2 });
                                    var txt2 = document.querySelector("#num2").innerText;
                                    var description2 = document.querySelector("#desc2").innerText;
                                    slide3.addText(
                                        [
                                            { text: txt2, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                        ],
                                        { x: 0, y: 1, w: 4.0, h: 3.0 }
                                    );
                                    slide3.addText(
                                        [
                                            { text: description2, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                        ],
                                        { x: 4.0, y: 1, w: 4.0, h: 3.0 }
                                    );

                                    if (document.querySelector("#divid3") == null) {
                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                        pptx.writeFile();
                                        return false;
                                    } else {
                                        html2canvas(document.querySelector("#img3")).then(canvas => {
                                            var dataURL3 = canvas.toDataURL();
                                            slide3.addImage({ data: dataURL3, x: 9, y: 5, w: 4, h: 2 });
                                            var txt3 = document.querySelector("#num3").innerText;
                                            var description3 = document.querySelector("#desc3").innerText;
                                            slide3.addText(
                                                [
                                                    { text: txt3, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                ],
                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                            );
                                            slide3.addText(
                                                [
                                                    { text: description3, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                ],
                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                            );

                                            if (document.querySelector("#divid4") == null) {
                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                pptx.writeFile();
                                                return false;
                                            } else {
                                                html2canvas(document.querySelector("#img4")).then(canvas => {
                                                    var dataURL4 = canvas.toDataURL();
                                                    var slide4 = pptx.addSlide('IMAGE_SLIDE');
                                                    slide4.addImage({ data: dataURL4, x: 9, y: 2, w: 4, h: 2 });
                                                    var txt4 = document.querySelector("#num4").innerText;
                                                    var description4 = document.querySelector("#desc4").innerText;
                                                    slide4.addText(
                                                        [
                                                            { text: txt4, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                        ],
                                                        { x: 0, y: 1, w: 4.0, h: 3.0 }
                                                    );
                                                    slide4.addText(
                                                        [
                                                            { text: description4, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                        ],
                                                        { x: 4.0, y: 1, w: 4.0, h: 3.0 }
                                                    );

                                                    if (document.querySelector("#divid5") == null) {
                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                        pptx.writeFile();
                                                        return false;
                                                    } else {
                                                        html2canvas(document.querySelector("#img5")).then(canvas => {
                                                            var dataURL5 = canvas.toDataURL();
                                                            slide4.addImage({ data: dataURL5, x: 9, y: 5, w: 4, h: 2 });
                                                            var txt5 = document.querySelector("#num5").innerText;
                                                            var description5 = document.querySelector("#desc5").innerText;
                                                            slide4.addText(
                                                                [
                                                                    { text: txt4, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                ],
                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                            );
                                                            slide4.addText(
                                                                [
                                                                    { text: description4, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                ],
                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                            );

                                                            if (document.querySelector("#divid6") == null) {
                                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                pptx.writeFile();
                                                                return false;
                                                            } else {
                                                                html2canvas(document.querySelector("#img6")).then(canvas => {
                                                                    var dataURL6 = canvas.toDataURL();
                                                                    var slide5 = pptx.addSlide('IMAGE_SLIDE');
                                                                    slide5.addImage({ data: dataURL6, x: 9, y: 2, w: 4, h: 2 });
                                                                    var txt6 = document.querySelector("#num6").innerText;
                                                                    var description6 = document.querySelector("#desc6").innerText;
                                                                    slide5.addText(
                                                                        [
                                                                            { text: txt6, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                        ],
                                                                        { x: 0, y: 1.0, w: 4.0, h: 3.0 }
                                                                    );
                                                                    slide5.addText(
                                                                        [
                                                                            { text: description6, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                        ],
                                                                        { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
                                                                    );

                                                                    if (document.querySelector("#divid7") == null) {
                                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                        pptx.writeFile();
                                                                        return false;
                                                                    } else {
                                                                        html2canvas(document.querySelector("#img7")).then(canvas => {
                                                                            var dataURL7 = canvas.toDataURL();
                                                                            slide5.addImage({ data: dataURL7, x: 9, y: 5, w: 4, h: 2 });
                                                                            var txt7 = document.querySelector("#num7").innerText;
                                                                            var description7 = document.querySelector("#desc7").innerText;
                                                                            slide5.addText(
                                                                                [
                                                                                    { text: txt7, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                ],
                                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                                            );
                                                                            slide5.addText(
                                                                                [
                                                                                    { text: description7, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                ],
                                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                                            );


                                                                            if (document.querySelector("#divid8") == null) {
                                                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                pptx.writeFile();
                                                                                return false;
                                                                            } else {
                                                                                html2canvas(document.querySelector("#img8")).then(canvas => {
                                                                                    var dataURL8 = canvas.toDataURL();
                                                                                    var slide6 = pptx.addSlide('IMAGE_SLIDE');
                                                                                    slide6.addImage({ data: dataURL8, x: 9, y: 2, w: 4, h: 2 });
                                                                                    var txt8 = document.querySelector("#num8").innerText;
                                                                                    var description8 = document.querySelector("#desc8").innerText;
                                                                                    slide6.addText(
                                                                                        [
                                                                                            { text: txt8, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                        ],
                                                                                        { x: 0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                    );
                                                                                    slide6.addText(
                                                                                        [
                                                                                            { text: description8, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                        ],
                                                                                        { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                    );

                                                                                    if (document.querySelector("#divid9") == null) {
                                                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                        pptx.writeFile();
                                                                                        return false;
                                                                                    } else {
                                                                                        html2canvas(document.querySelector("#img9")).then(canvas => {
                                                                                            var dataURL9 = canvas.toDataURL();
                                                                                            slide6.addImage({ data: dataURL9, x: 9, y: 5, w: 4, h: 2 });
                                                                                            var txt9 = document.querySelector("#num9").innerText;
                                                                                            var description9 = document.querySelector("#desc9").innerText;
                                                                                            slide6.addText(
                                                                                                [
                                                                                                    { text: txt9, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                ],
                                                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                            );
                                                                                            slide6.addText(
                                                                                                [
                                                                                                    { text: description9, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                ],
                                                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                            );

                                                                                            if (document.querySelector("#divid10") == null) {
                                                                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                pptx.writeFile();
                                                                                                return false;
                                                                                            } else {
                                                                                                html2canvas(document.querySelector("#img10")).then(canvas => {
                                                                                                    var dataURL10 = canvas.toDataURL();
                                                                                                    var slide7 = pptx.addSlide('IMAGE_SLIDE');
                                                                                                    slide7.addImage({ data: dataURL10, x: 9, y: 2, w: 4, h: 2 });
                                                                                                    var txt10 = document.querySelector("#num10").innerText;
                                                                                                    var description10 = document.querySelector("#desc10").innerText;
                                                                                                    slide7.addText(
                                                                                                        [
                                                                                                            { text: txt10, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                        ],
                                                                                                        { x: 0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                    );
                                                                                                    slide7.addText(
                                                                                                        [
                                                                                                            { text: description10, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                        ],
                                                                                                        { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                    );

                                                                                                    if (document.querySelector("#divid11") == null) {
                                                                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                        pptx.writeFile();
                                                                                                        return false;
                                                                                                    } else {
                                                                                                        html2canvas(document.querySelector("#img11")).then(canvas => {
                                                                                                            var dataURL11 = canvas.toDataURL();
                                                                                                            slide7.addImage({ data: dataURL11, x: 9, y: 5, w: 4, h: 2 });
                                                                                                            var txt11 = document.querySelector("#num11").innerText;
                                                                                                            var description11 = document.querySelector("#desc11").innerText;
                                                                                                            slide7.addText(
                                                                                                                [
                                                                                                                    { text: txt11, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                ],
                                                                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                            );
                                                                                                            slide7.addText(
                                                                                                                [
                                                                                                                    { text: description11, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                ],
                                                                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                            );


                                                                                                            if (document.querySelector("#divid12") == null) {
                                                                                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                pptx.writeFile();
                                                                                                                return false;
                                                                                                            } else {
                                                                                                                html2canvas(document.querySelector("#img12")).then(canvas => {
                                                                                                                    var dataURL12 = canvas.toDataURL();
                                                                                                                    var slide8 = pptx.addSlide('IMAGE_SLIDE');
                                                                                                                    slide8.addImage({ data: dataURL12, x: 9, y: 2, w: 4, h: 2 });
                                                                                                                    var txt12 = document.querySelector("#num12").innerText;
                                                                                                                    var description12 = document.querySelector("#desc12").innerText;
                                                                                                                    slide8.addText(
                                                                                                                        [
                                                                                                                            { text: txt12, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                        ],
                                                                                                                        { x: 0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                    );
                                                                                                                    slide8.addText(
                                                                                                                        [
                                                                                                                            { text: description12, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                        ],
                                                                                                                        { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                    );

                                                                                                                    if (document.querySelector("#divid13") == null) {
                                                                                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                        pptx.writeFile();
                                                                                                                        return false;

                                                                                                                    } else {
                                                                                                                        html2canvas(document.querySelector("#img13")).then(canvas => {
                                                                                                                            var dataURL13 = canvas.toDataURL();
                                                                                                                            slide8.addImage({ data: dataURL13, x: 9, y: 5, w: 4, h: 2 });
                                                                                                                            var txt13 = document.querySelector("#num13").innerText;
                                                                                                                            var description13 = document.querySelector("#desc13").innerText;
                                                                                                                            slide8.addText(
                                                                                                                                [
                                                                                                                                    { text: txt13, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                ],
                                                                                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                            );
                                                                                                                            slide8.addText(
                                                                                                                                [
                                                                                                                                    { text: description13, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                ],
                                                                                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                            );

                                                                                                                            if (document.querySelector("#divid14") == null) {
                                                                                                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                pptx.writeFile();
                                                                                                                                return false;
                                                                                                                            } else {
                                                                                                                                html2canvas(document.querySelector("#img14")).then(canvas => {
                                                                                                                                    var dataURL14 = canvas.toDataURL();
                                                                                                                                    var slide9 = pptx.addSlide('IMAGE_SLIDE');
                                                                                                                                    slide9.addImage({ data: dataURL14, x: 9, y: 2, w: 4, h: 2 });
                                                                                                                                    var txt14 = document.querySelector("#num14").innerText;
                                                                                                                                    var description14 = document.querySelector("#desc14").innerText;
                                                                                                                                    slide9.addText(
                                                                                                                                        [
                                                                                                                                            { text: txt14, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                        ],
                                                                                                                                        { x: 0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                                    );
                                                                                                                                    slide9.addText(
                                                                                                                                        [
                                                                                                                                            { text: description14, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                        ],
                                                                                                                                        { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                                    );

                                                                                                                                    if (document.querySelector("#divid15") == null) {
                                                                                                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                        pptx.writeFile();
                                                                                                                                        return false;

                                                                                                                                    } else {
                                                                                                                                        html2canvas(document.querySelector("#img15")).then(canvas => {
                                                                                                                                            var dataURL15 = canvas.toDataURL();
                                                                                                                                            slide9.addImage({ data: dataURL15, x: 9, y: 5, w: 4, h: 2 });
                                                                                                                                            var txt15 = document.querySelector("#num15").innerText;
                                                                                                                                            var description15 = document.querySelector("#desc15").innerText;
                                                                                                                                            slide9.addText(
                                                                                                                                                [
                                                                                                                                                    { text: txt15, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                ],
                                                                                                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                                            );
                                                                                                                                            slide9.addText(
                                                                                                                                                [
                                                                                                                                                    { text: description15, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                ],
                                                                                                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                                            );


                                                                                                                                            if (document.querySelector("#divid16") == null) {
                                                                                                                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                                pptx.writeFile();
                                                                                                                                                return false;
                                                                                                                                            } else {
                                                                                                                                                html2canvas(document.querySelector("#img16")).then(canvas => {
                                                                                                                                                    var dataURL16 = canvas.toDataURL();
                                                                                                                                                    var slide10 = pptx.addSlide('IMAGE_SLIDE');
                                                                                                                                                    slide10.addImage({ data: dataURL16, x: 9, y: 2, w: 4, h: 2 });
                                                                                                                                                    var txt16 = document.querySelector("#num16").innerText;
                                                                                                                                                    var description16 = document.querySelector("#desc16").innerText;
                                                                                                                                                    slide10.addText(
                                                                                                                                                        [
                                                                                                                                                            { text: txt16, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                        ],
                                                                                                                                                        { x: 0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                                                    );
                                                                                                                                                    slide10.addText(
                                                                                                                                                        [
                                                                                                                                                            { text: description16, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                        ],
                                                                                                                                                        { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                                                    );

                                                                                                                                                    if (document.querySelector("#divid17") == null) {
                                                                                                                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                                        pptx.writeFile();
                                                                                                                                                        return false;

                                                                                                                                                    } else {
                                                                                                                                                        html2canvas(document.querySelector("#img17")).then(canvas => {
                                                                                                                                                            var dataURL17 = canvas.toDataURL();
                                                                                                                                                            slide10.addImage({ data: dataURL17, x: 9, y: 5, w: 4, h: 2 });
                                                                                                                                                            var txt17 = document.querySelector("#num17").innerText;
                                                                                                                                                            var description17 = document.querySelector("#desc17").innerText;
                                                                                                                                                            slide10.addText(
                                                                                                                                                                [
                                                                                                                                                                    { text: txt17, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                ],
                                                                                                                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                                                            );
                                                                                                                                                            slide10.addText(
                                                                                                                                                                [
                                                                                                                                                                    { text: description17, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                ],
                                                                                                                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                                                            );


                                                                                                                                                            if (document.querySelector("#divid18") == null) {
                                                                                                                                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                                                pptx.writeFile();
                                                                                                                                                                return false;
                                                                                                                                                            } else {
                                                                                                                                                                html2canvas(document.querySelector("#img18")).then(canvas => {
                                                                                                                                                                    var dataURL18 = canvas.toDataURL();
                                                                                                                                                                    var slide11 = pptx.addSlide('IMAGE_SLIDE');
                                                                                                                                                                    slide11.addImage({ data: dataURL18, x: 9, y: 2, w: 4, h: 2 });
                                                                                                                                                                    var txt18 = document.querySelector("#num18").innerText;
                                                                                                                                                                    var description18 = document.querySelector("#desc18").innerText;
                                                                                                                                                                    slide11.addText(
                                                                                                                                                                        [
                                                                                                                                                                            { text: txt18, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                        ],
                                                                                                                                                                        { x: 0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                                                                    );
                                                                                                                                                                    slide11.addText(
                                                                                                                                                                        [
                                                                                                                                                                            { text: description18, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                        ],
                                                                                                                                                                        { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                                                                    );

                                                                                                                                                                    if (document.querySelector("#divid19") == null) {
                                                                                                                                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                                                        pptx.writeFile();
                                                                                                                                                                        return false;

                                                                                                                                                                    } else {
                                                                                                                                                                        html2canvas(document.querySelector("#img19")).then(canvas => {
                                                                                                                                                                            var dataURL19 = canvas.toDataURL();
                                                                                                                                                                            slide11.addImage({ data: dataURL19, x: 9, y: 5, w: 4, h: 2 });
                                                                                                                                                                            var txt19 = document.querySelector("#num19").innerText;
                                                                                                                                                                            var description19 = document.querySelector("#desc19").innerText;
                                                                                                                                                                            slide11.addText(
                                                                                                                                                                                [
                                                                                                                                                                                    { text: txt19, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                                ],
                                                                                                                                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                                                                            );
                                                                                                                                                                            slide11.addText(
                                                                                                                                                                                [
                                                                                                                                                                                    { text: description19, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                                ],
                                                                                                                                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                                                                            );

                                                                                                                                                                            if (document.querySelector("#divid20") == null) {
                                                                                                                                                                                var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                                                                slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                                                                /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                                                                pptx.writeFile();
                                                                                                                                                                                return false;

                                                                                                                                                                            } else {
                                                                                                                                                                                html2canvas(document.querySelector("#img20")).then(canvas => {
                                                                                                                                                                                    var dataURL20 = canvas.toDataURL();
                                                                                                                                                                                    var slide12 = pptx.addSlide('IMAGE_SLIDE');
                                                                                                                                                                                    slide12.addImage({ data: dataURL20, x: 9, y: 2, w: 4, h: 2 });
                                                                                                                                                                                    var txt20 = document.querySelector("#num20").innerText;
                                                                                                                                                                                    var description20 = document.querySelector("#desc20").innerText;
                                                                                                                                                                                    slide12.addText(
                                                                                                                                                                                        [
                                                                                                                                                                                            { text: txt20, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                                        ],
                                                                                                                                                                                        { x: 0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                                                                                    );
                                                                                                                                                                                    slide12.addText(
                                                                                                                                                                                        [
                                                                                                                                                                                            { text: description20, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                                        ],
                                                                                                                                                                                        { x: 4.0, y: 1.0, w: 4.0, h: 3.0 }
                                                                                                                                                                                    );


                                                                                                                                                                                    if (document.querySelector("#divid21") == null) {
                                                                                                                                                                                        var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                                                                        slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                                                                        /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                                                                        pptx.writeFile();
                                                                                                                                                                                        return false;

                                                                                                                                                                                    } else {
                                                                                                                                                                                        html2canvas(document.querySelector("#img21")).then(canvas => {
                                                                                                                                                                                            var dataURL21 = canvas.toDataURL();
                                                                                                                                                                                            slide12.addImage({ data: dataURL21, x: 9, y: 5, w: 4, h: 2 });
                                                                                                                                                                                            var txt21 = document.querySelector("#num21").innerText;
                                                                                                                                                                                            var description21 = document.querySelector("#desc21").innerText;
                                                                                                                                                                                            slide12.addText(
                                                                                                                                                                                                [
                                                                                                                                                                                                    { text: txt21, options: { fontSize: 20, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                                                ],
                                                                                                                                                                                                { x: 0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                                                                                            );
                                                                                                                                                                                            slide12.addText(
                                                                                                                                                                                                [
                                                                                                                                                                                                    { text: description21, options: { fontSize: 12, color: '000000', align: 'left', breakLine: true } }
                                                                                                                                                                                                ],
                                                                                                                                                                                                { x: 4.0, y: 4.0, w: 4.0, h: 3.0 }
                                                                                                                                                                                            );


                                                                                                                                                                                            var slide21 = pptx.addSlide('MASTER_SLIDE');
                                                                                                                                                                                            slide21.addText('Thank You!', { shape: pptx.ShapeType.rectangle, x: 2.4, y: 1.5, w: 7.3, h: 3.76, fontFace: 'Verdana', align: 'center', fontSize: 56 });
                                                                                                                                                                                            /* document.querySelector("#imgElem").getElementsByTagName('img')[i].currentSrc; */
                                                                                                                                                                                            pptx.writeFile();
                                                                                                                                                                                        });
                                                                                                                                                                                    }
                                                                                                                                                                                })
                                                                                                                                                                            }
                                                                                                                                                                        })
                                                                                                                                                                    }
                                                                                                                                                                })
                                                                                                                                                            }
                                                                                                                                                        })
                                                                                                                                                    }
                                                                                                                                                })
                                                                                                                                            }
                                                                                                                                        })
                                                                                                                                    }
                                                                                                                                })
                                                                                                                            }
                                                                                                                        })
                                                                                                                    }
                                                                                                                })
                                                                                                            }
                                                                                                        })
                                                                                                    }
                                                                                                })
                                                                                            }
                                                                                        })
                                                                                    }
                                                                                })
                                                                            }
                                                                        })
                                                                    }
                                                                })
                                                            }
                                                        })
                                                    }
                                                })
                                            }
                                        })
                                    }
                                })
                            }
                        }
                    })
                }
            }
        })
    }

    // Pass table to tableToSlides function to produce 1-N slides
    pptx.tableToSlides("completed_noti_s", {
        y: 0.8,
        w: 12.5,
        autoPage: true,
        newSlideStartY: 0.8,
        autoPageLineWeight: 0.5,
        autoPageCharWeight: -0.6,
        addHeaderToEach: true,
        slideMargin: 1.0,
        //colW:[0.5,6.4,9.5,4.1,8.5,7.7,4.0,9.5,9.0,9.0,10.0,10.0],
        masterSlideName: 'MASTER_SLIDE',
        addText: { text: 'Customer Complaints � Analysis', options: { color: '#ffffff' } }
    });

    /* pptx.tableToSlides("completed_without8D", {
        y: 0.8,
        w: 13.3,
        autoPage: true,
        newSlideStartY: 0.8,
        autoPageLineWeight: 0.5,
        autoPageCharWeight: 0.5,
        addHeaderToEach: true,
        slideMargin: 1.0,
        masterSlideName: 'MASTER_SLIDE',
        addText: { text: 'Customer Complaints � Analysis � Completed Notification without 8D in DMS ' }
    }); */


};

getRegion();