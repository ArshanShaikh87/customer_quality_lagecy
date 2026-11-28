window.getChartJS_pies = function (DIV_ID, DATA, LABEL, HEADING, COLOR, BORDERCOLOR, BORDERWIDTH, TOOLTIP_LABEL, stype) {

    var canvas = document.getElementById(DIV_ID);
    var ctx = canvas.getContext('2d');
    // Global Options:
    Chart.defaults.global.defaultFontColor = 'black';
    Chart.defaults.global.defaultFontSize = 16;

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
                    fontSize: 10,
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: '", Monaco, monospace',


                },
                {
                    render: 'label',
                    position: 'outside',
                    fontSize: 10,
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
                    fontSize: 10,
                    fontStyle: 'bold',
                    fontColor: '#000',
                    fontFamily: '", Monaco, monospace',


                },
                {
                    render: 'label',
                    position: 'outside',
                    fontSize: 10,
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
                display: true,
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
window.getBarChart_ = function (DIV_ID, LABEL, DATASETS, CHART_HEADING, type) {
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
            labels: false,
            // disable plugin 'p1' for this instance
        },
        scales: {
            /* xAxes: [{
                stacked: type,
                gridLines: { display: false },

            }], */
            xAxes: [{
                stacked: type,
                gridLines: { display: false },
                display: true,
                position: 'center',
                ticks: {
                    autoSkip: false,
                    maxRotation: 20,
                    minRotation: 20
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
                    fontFamily: '"Lucida Console", Monaco, monospace'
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
