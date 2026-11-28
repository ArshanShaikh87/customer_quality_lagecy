window.getChartJS_pies = function (DIV_ID, DATA, LABEL, HEADING, COLOR, BORDERCOLOR, BORDERWIDTH, TOOLTIP_LABEL, stype, chartlabelSide) {
    
    chartlabelSide = chartlabelSide == undefined ? "bottom" : chartlabelSide;
    var canvas = document.getElementById(DIV_ID);
    var ctx = canvas.getContext('2d');
    // Global Options:
    Chart.defaults.global.defaultFontColor = 'black';
    Chart.defaults.global.defaultFontSize = 10;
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
            position: chartlabelSide,
            align: "center",
            labels: {
                fontColor: "black",
                fontSize: 10,
                fontStyle: 'bold',
                fontColor: '#000',
                fontFamily: 'Verdana, Arial, Helvetica, sans-serif',

            }

        },
        title: {
            display: true,
            text: HEADING, //'Ice Cream Truck',
            position: "left",
            align: "center",
            labels: {
                fontColor: "black",
                fontSize: 10,
                fontStyle: 'bold',
                fontColor: '#000',
                fontFamily: 'Verdana, Arial, Helvetica, sans-serif',
            }
        },
        rotation: -0.7 * Math.PI,
        plugins: {
            labels:
                [{
                    render: 'percentage',
                    position: 'outside',
                    fontSize: 8,
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: 'Verdana, Arial, Helvetica, sans-serif',


                },
                    /* {
                        render: 'label',
                        position: 'outside',
                        fontSize: 10,
                        labelMaxWidth: 100,
                        outsidePadding: 1,
                        textMargin: 2
                    } */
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
                    //console.log(data);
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
                    render: 'percentage',
                    position: 'outside',
                    fontSize: 10,
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: 'Verdana, Arial, Helvetica, sans-serif',
                    labelMaxWidth: 23,
                    outsidePadding: 1,

                },
                {
                    render: 'label',
                    fontSize: 10,
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: 'Verdana, Arial, Helvetica, sans-serif',
                    labelMaxWidth: 23,
                    outsidePadding: 1,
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
    Chart.defaults.global.legend.labels.usePointStyle = true;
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
                duration: 5000
            },
            title: {
                display: true,
                text: CHART_HEADING,//'Ice Cream Truck',
                position: "top",
                align: "center",
                labels: {
                    fontColor: "black",

                }
            },
            legend: {
                display: false,
                position: "bottom",
                align: "center",
                labels: {
                    fontColor: "black",
                    fontSize: 10
                }

            },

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
                }]
            }
        }
    });

};

window.getBarChart_ = function (DIV_ID, LABEL, DATASETS, CHART_HEADING, type, degree) {
    var canvas = document.getElementById(DIV_ID);
    degree = degree == undefined ? 20 : degree;
    Chart.defaults.global.legend.labels.usePointStyle = true;
    
    var data = {
        labels: LABEL,
        datasets: DATASETS
    };
    var option = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 5000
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
            text: CHART_HEADING, //'Ice Cream Truck',
            position: "top",
            align: "center",
            labels: {
                fontColor: "black"
            }
        },
        plugins: {
            labels:
                [
                    {
                        render: 'value',
                        fontSize: 8,
                        fontStyle: 'bold',
                        fontColor: '#000',
                        fontFamily: 'Verdana, Arial, Helvetica, sans-serif',
                        labelMaxWidth: 2,
                        outsidePadding: 1,
                    }
                ]

        },
        scales: {
            xAxes: [{
                stacked: type,
                gridLines: { display: false },
                display: true,
                position: 'center',
                ticks: {
                    display: true,
                    maxTicksLimit: 4,
                    autoSkip: false,
                    maxRotation: degree,//20,
                    minRotation: degree,//20
                }

            }],
            yAxes: [{
                stacked: type,
                gridLines: { display: false },

                ticks: {
                    beginAtZero: true,
                    /* callback: function (value, index, values) {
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
                    } */
                    userCallback: function (label, index, labels) {
                        // when the floored value is the same as the value we have a whole number
                        if (Math.floor(label) === label) {
                            return label;
                        }

                    },
                }
            }]
        },
        /* plugins: {
                  labels: 
                   [{ render: 'value',
                    fontSize: 14,
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: '"Lucida ConsoleVerdana, Arial, Helvetica, sans-serif'
                  }
                   ]
                  
                } */

    };


    var myBarChart = Chart.Bar(canvas, {
        data: data,
        options: option
    });
};


window.getMixedChart = function (div_id, labels, dataset, btm_heading, CONF) {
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
                }],
                xAxes: [{
                    ticks: {
                        autoSkip: false,
                        maxRotation: 50,
                        minRotation: 50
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
                       fontFamily: '"Lucida ConsoleVerdana, Arial, Helvetica, sans-serif'
                     }
                      ]
                     
                   } */

        }
    });
};
window.getLineChart = function (DIV_ID, LABEL, DATASETS, CHART_HEADING, CONF) {
    Chart.defaults.global.legend.labels.usePointStyle = true;
    var canvas = document.getElementById(DIV_ID);
    var data = {
        labels: LABEL,
        datasets: DATASETS
    };
    var option = {
        responsive: true,
        maintainAspectRatio: false,
        datasetStrokeWidth: 3,
        pointDotStrokeWidth: 4,
        animation: {
            duration: 5000
        },
        legend: {
            display: true,
            position: CONF["legend"]["position"],
            align: CONF["legend"]["align"],
            labels: {
                fontColor: CONF["legend"]["fontColor"],
                // fontSize: 12

            }
        },
        title: {
            display: true,
            text: CHART_HEADING,//'Ice Cream Truck', 
            position: CONF["title"]["position"],
            align: CONF["title"]["align"],
            labels: {
                fontColor: CONF["title"]["fontColor"],
                fontSize: "10px",
            }
        },

        scales: {
            yAxes: [{
                ticks: {
                    beginAtZero: false,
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
                        tag = 1;
                        return v;
                    }
                    ,
                    /* userCallback: function(label, index, labels) {
                        // when the floored value is the same as the value we have a whole number
                        if (Math.floor(label) === label) {
                            return label;
                        }
   
                    }, */
                }
            }],
            xAxes: [{
                ticks: {
                    autoSkip: false,
                    maxRotation: 50,
                    minRotation: 50
                }
            }]
        }

    };


    var myBarChart = Chart.Line(canvas, {
        data: data,
        options: option
    });
}

window.DRAW_HORIZENTAL_BAR_CHART = function (DIV_ID, LABEL, DATASETS, CHART_HEADING, TYPE, COLORS) {
    Chart.defaults.global.legend.labels.usePointStyle = true;
    Chart.defaults.global.defaultFontStyle = 'Bold';
    new Chart(document.getElementById(DIV_ID), {
        type: TYPE,//'horizontalBar',
        data: {
            labels: LABEL,
            datasets: [{
                axis: 'y',
                // label: 'My First Dataset',
                data: DATASETS,
                fill: false,
                backgroundColor: [
                    'rgba(0, 99, 132, 0.2)',
                    'rgba(255, 159, 64, 0.2)',
                    'rgba(0, 205, 86, 0.2)',
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(0, 192, 192, 0.2)',
                    'rgb(128,0,128, 0.2)',
                    'rgb(25,25,112, 0.2)',
                    'rgb(0,0,205, 0.2)',
                    'rgb(138,43,226, 0.2)',
                    'rgb(139,0,139, 0.2)'
                ],
                borderColor: [
                    'rgb(0, 99, 132)',
                    'rgb(255, 0, 64)',
                    'rgb(255, 205, 86)',
                    'rgb(255,0,255)',
                    'rgb(255,235,205)',
                    'rgb(128,0,128)',
                    'rgb(25,25,112)',
                    'rgb(0,0,205)',
                    'rgb(138,43,226)',
                    'rgb(139,0,139)'
                ],
                borderWidth: 1
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            /*  plugins: {
                 labels: {
                     render: 'value',
                     fontSize: 30,
                     fontStyle: 'bold',
                     fontColor: '#000',
                     fontFamily: 'Verdana, Arial, Helvetica, sans-serif',
                 }
             }, */
            animation: {
                duration: 5000
            },
            title: {
                display: true,
                text: CHART_HEADING,//'Ice Cream Truck',
                position: "top",
                align: "center",
                labels: {
                    fontColor: "black",

                }
            },
            legend: {
                display: false,
                position: "bottom",
                align: "center",
                labels: {
                    // fontColor: "black",
                    fontSize: 10,
                }

            },
            scales: {
                xAxes: [{
                    "gridLines": {
                        "display": false,
                        "drawTicks": true,
                        "drawBorder": true
                    },
                    ticks: {
                        beginAtZero: true,
                        callback: function (value, index, values) {
                            if (Math.floor(value) === value) {
                                return value;
                            }
                        }
                    }
                }],

                yAxes: [{
                    gridLines: { display: false },
                    ticks: { mirror: true },
                    display: true
                }]
            },

        },

    });
};


window.PROGRESS_CIRCULAR_BAR = function (ID, LABELS, DATA, TEXT_IN_PERCENT) {
    var chartProgress = document.getElementById(ID);
    if (chartProgress) {
        if (chartProgress) {
            var myChartCircle = new Chart(chartProgress, {
                type: 'doughnut',
                data: {
                    labels: ["Africa", 'null'],
                    datasets: [{
                        backgroundColor: ["#5283ff"],
                        data: DATA
                    }]
                },
                plugins: [{
                    beforeDraw: function (chart) {
                        var width = chart.chart.width,
                            height = chart.chart.height,
                            ctx = chart.chart.ctx;

                        ctx.restore();
                        var fontSize = (height / 150).toFixed(2);
                        ctx.font = fontSize + "em sans-serif";
                        ctx.fillStyle = "#9b9b9b";
                        ctx.textBaseline = "middle";

                        var text = TEXT_IN_PERCENT,
                            textX = Math.round((width - ctx.measureText(text).width) / 2),
                            textY = height / 2;
                        ctx.fillText(text, textX, textY);
                        ctx.save();
                    }
                }],
                options: {
                    tooltips: {
                        enabled: false
                    },
                    legend: {
                        display: false,
                    },
                    responsive: true,
                    maintainAspectRatio: false,
                    cutoutPercentage: 70
                }

            });


        }
    }
}
