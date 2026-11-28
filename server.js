const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const ldap = require('ldapjs');
const formidable = require('formidable'),
  http = require('http');
const cmd = require('node-command-line'),
  Promise = require('bluebird');
const fs = require('fs');


const xmlfile = require("xml"); // This is use under the expense code 
//Prising tool/
const util = require('util');
const excel = require("exceljs");
const xlsxpopulate = require('xlsx-populate');
const pathExists = require('path-exists');
const PythonShell = require('python-shell');	
var schedule = require('node-schedule');
var xlsx = require('node-xlsx');
var shell = require('shelljs');
//require('es6-module');
/*var j = schedule.scheduleJob('1 * * * * *', function(){
console.log('The answer to life, the universe, and everything!');
}); */

const converter = require('json-2-csv'); // Convert JSON to CSV

//morgan = require('morgan');
//jwt = require('jsonwebtoken');

// This is For BusBoy File Uploading
const fss = require('fs-extra');
var path = require('path');
const busboy = require('connect-busboy'); // Middleware to handle the file upload https://github.com/mscdex/connect-busboy


ntlm = require('express-ntlm');

const app = express();

app.use(busboy({ // This is BusBoy File Uploadiing MiddelWare
  highWaterMark: 2 * 1024 * 1024, // Set 2MiB buffer
})); // Insert the busboy middle-ware



//app.set('views', __dirname + '/public');

// NTLM (Windows integrated auth) disabled for local/dev access.
// On a non-domain-joined machine (WORKGROUP) the browser cannot complete the
// NTLM handshake, so every request returned 401 + "WWW-Authenticate: NTLM"
// and Chrome showed "This site can't be reached".
// app.use('/', ntlm());

// app.all('/', ntlm());


/*app.use('/', ntlm({
    debug: function() {
        var args = Array.prototype.slice.apply(arguments);
        console.log.apply(null, args);
    },
    domain: 'esselpropack.esselgroup.com',
    domaincontroller: 'ldap://192.168.10.13:389',

    // use different port (default: 389)
    // domaincontroller: 'ldap://myad.example:3899',
}));

app.all('/', ntlm({
    debug: function() {
        var args = Array.prototype.slice.apply(arguments);
        console.log.apply(null, args);
    },
    domain: 'esselpropack.esselgroup.com',
    domaincontroller: 'ldap://192.168.10.13:389',

    // use different port (default: 389)
    // domaincontroller: 'ldap://myad.example:3899',
})); */


var config = require('./config/config.js'); //this is server configuration file.
var con = config.connection; // DB conectivity 
const mailserver = config.mailserver; // Mail server Connectivity 

// Database migration for D6 Reminders
con.query("ALTER TABLE tbl_qlty_details_table ADD COLUMN IF NOT EXISTS d_status_updated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP", function(err) {
    if (err) console.log("Column d_status_updated_date might already exist or error:", err.message);
});
con.query("ALTER TABLE tbl_qlty_details_table ADD COLUMN IF NOT EXISTS d_last_reminder_sent TIMESTAMP NULL", function(err) {
    if (err) console.log("Column d_last_reminder_sent might already exist or error:", err.message);
});

/* // REAL LOGIC: 48 Hours then 24 Hours
var rule_d5_reminder = new schedule.RecurrenceRule();
rule_d5_reminder.hour = 9; // Run every day at 9 AM
rule_d5_reminder.minute = 0;
var d5ReminderJob = schedule.scheduleJob(rule_d5_reminder, function () {
    console.log('Running D5 Pending Reminder Task');
    
    var queryString = `
        SELECT 
            n_qly_details_no,
            s_ncp_no,
            s_col_1 as corrective_action,
            s_col_3 as responsible_person,
            d_status_updated_date,
            d_last_reminder_sent
        FROM tbl_qlty_details_table 
        WHERE s_type = 'CAL'
        AND (s_col_2 IS NULL OR s_col_2 = '' OR s_col_2 = '-' OR s_col_8 = '0')
        AND (
            (d_last_reminder_sent IS NULL AND TIMESTAMPDIFF(HOUR, d_status_updated_date, NOW()) >= 48)
            OR 
            (d_last_reminder_sent IS NOT NULL AND TIMESTAMPDIFF(HOUR, d_last_reminder_sent, NOW()) >= 24)
        )
    `;

    con.query(queryString, function (err, results) {
        if (err) {
            console.error("D5 Reminder Query Error:", err);
            return;
        }

        if (results && results.length > 0) {
            results.forEach(record => {
                if (record.responsible_person) {
                    var emailData = {
                        s_ncp_no: record.s_ncp_no,
                        responsible_person: record.responsible_person,
                        corrective_action: record.corrective_action,
                        email_id: record.responsible_person + "@eplglobal.com"
                    };

                    customer_coplantemailService.sendD5PendingReminder(emailData)
                        .then(() => {
                            var updateQuery = "UPDATE tbl_qlty_details_table SET d_last_reminder_sent = NOW() WHERE n_qly_details_no = " + record.n_qly_details_no;
                            con.query(updateQuery, function(uErr) {
                                if (uErr) console.error("Update last reminder error:", uErr);
                            });
                        })
                        .catch(e => console.error("Send D5 email failed:", e));
                }
            });
        }
    });
});
*/

// TESTING LOGIC: 2 Minutes then 1 Minute (Currently Active for validation)
var d5ReminderJob_Testing = schedule.scheduleJob('*/5 * * * *', function () { // Changed to every 5 mins to avoid spam during testing
    console.log('--- CRON TRIGGERED: Running D5 Pending Reminder TESTING Task ---');
    
    var queryString = `
        SELECT 
            n_qly_details_no,
            s_ncp_no,
            s_col_1 as corrective_action,
            s_col_3 as responsible_person,
            d_status_updated_date,
            d_last_reminder_sent
        FROM tbl_qlty_details_table 
        WHERE s_type = 'CAL'
        AND (s_col_2 IS NULL OR s_col_2 = '' OR s_col_2 = '-' OR s_col_8 = '0')
        AND (
            (d_last_reminder_sent IS NULL AND TIMESTAMPDIFF(MINUTE, d_status_updated_date, NOW()) >= 2)
            OR 
            (d_last_reminder_sent IS NOT NULL AND TIMESTAMPDIFF(MINUTE, d_last_reminder_sent, NOW()) >= 1)
        )
    `;

    con.query(queryString, function (err, results) {
        if (err) {
            console.error("D5 Testing Reminder Query Error:", err);
            return;
        }

        console.log(`D5 Pending Reminder Check: Found ${results ? results.length : 0} matching records.`);

        if (results && results.length > 0) {
            results.forEach(record => {
                console.log(`Checking record - NCP: ${record.s_ncp_no}, Responsible: ${record.responsible_person}`);
                if (record.responsible_person) {
                    var emailData = {
                        s_ncp_no: record.s_ncp_no,
                        responsible_person: record.responsible_person,
                        corrective_action: record.corrective_action,
                        email_id: record.responsible_person + "@eplglobal.com"
                    };

                    console.log(`Triggering email for ${record.s_ncp_no} to ${emailData.email_id}...`);

                    customer_coplantemailService.sendD5PendingReminder(emailData)
                        .then(() => {
                            console.log(">>>>>>>> [D5 ALERT] Email Sent to: " + emailData.email_id + " for NCP: " + emailData.s_ncp_no + " <<<<<<<<");
                            var updateQuery = "UPDATE tbl_qlty_details_table SET d_last_reminder_sent = NOW() WHERE n_qly_details_no = " + record.n_qly_details_no;
                            con.query(updateQuery, function(uErr) {
                                if (uErr) console.error("Update last reminder error:", uErr);
                            });
                        })
                        .catch(e => console.error("Send D5 testing email failed:", e));
                } else {
                    console.log(`Skipped record ${record.s_ncp_no} because responsible_person is empty.`);
                }
            });
        } else {
            console.log("No pending D5 records match the time criteria (2 mins since update or 1 min since last reminder).");
        }
    });
});

//code written by me 
// D6 Pending Reminder - runs every hour, 48-hour cycle, consolidated per NCP
var rule_d6_reminder = new schedule.RecurrenceRule();
rule_d6_reminder.minute = 0; // Run every hour at minute 0
var d6ReminderJob = schedule.scheduleJob(rule_d6_reminder, function () {
    console.log('Running D6 Pending Reminder Task (48-hour cycle)');

    var queryString = `
        SELECT 
            dt.n_qly_details_no,
            dt.s_ncp_no,
            dt.s_col_1 as corrective_action,
            dt.s_col_3 as impl_date,
            dt.d_status_updated_date,
            dt.d_last_reminder_sent,
            n.s_created_by as initiator_id,
            CASE
                WHEN dt.d_last_reminder_sent IS NULL AND TIMESTAMPDIFF(HOUR, dt.d_status_updated_date, NOW()) >= 48 THEN 1
                WHEN dt.d_last_reminder_sent IS NOT NULL AND TIMESTAMPDIFF(HOUR, dt.d_last_reminder_sent, NOW()) >= 48 THEN 1
                ELSE 0
            END as is_due
        FROM tbl_qlty_details_table dt
        JOIN tbl_qlt_notifi n ON dt.s_ncp_no = n.s_ncp_no
        WHERE (dt.s_type = 'MEOC' OR dt.s_type = 'meoid')
        AND LOWER(COALESCE(dt.s_status, dt.s_col_6, '')) = 'pending'
        AND dt.d_status_updated_date IS NOT NULL
    `;

    con.query(queryString, function (err, results) {
        if (err) {
            console.error("D6 Reminder Query Error:", err);
            return;
        }

        if (!results || results.length === 0) {
            console.log("D6 Reminder: No pending D6 records found.");
            return;
        }

        // Group all pending rows by NCP (regardless of due) so one mail lists all pending rows
        var groups = {};
        results.forEach(function (record) {
            var ncp = record.s_ncp_no;
            if (!groups[ncp]) {
                groups[ncp] = {
                    initiatorId: record.initiator_id ? String(record.initiator_id).trim() : '',
                    items: [],
                    detailIds: [],
                    hasDue: false
                };
            }
            groups[ncp].items.push({
                corrective_action: record.corrective_action,
                impl_date: record.impl_date,
                pending_since: record.d_status_updated_date
            });
            groups[ncp].detailIds.push(record.n_qly_details_no);
            if (record.is_due === 1) groups[ncp].hasDue = true;
        });

        Object.keys(groups).forEach(function (ncp) {
            var group = groups[ncp];

            // Only send if at least one row in the group is due
            if (!group.hasDue) return;

            if (!group.initiatorId) {
                console.log("D6 Skipped NCP " + ncp + " (" + group.items.length + " pending item(s)) because initiator_id is blank/empty.");
                return;
            }

            var emailData = {
                s_ncp_no: ncp,
                initiator_name: group.initiatorId,
                initiator_email: group.initiatorId + "@eplglobal.com",
                items: group.items
            };

            console.log("D6 Triggering consolidated email for NCP " + ncp + " to " + emailData.initiator_email + " (" + group.items.length + " item(s))...");

            customer_coplantemailService.sendD6PendingReminder(emailData)
                .then(function () {
                    console.log(">>>>>>>> [D6 ALERT] Email Sent to: " + emailData.initiator_email + " for NCP: " + ncp + " <<<<<<<<");
                    var updateQuery = "UPDATE tbl_qlty_details_table SET d_last_reminder_sent = NOW() WHERE n_qly_details_no IN (" + group.detailIds.join(',') + ")";
                    con.query(updateQuery, function (uErr) {
                        if (uErr) console.error("D6 Update last reminder error for NCP " + ncp + ":", uErr);
                    });
                })
                .catch(function (e) {
                    console.error("Send D6 email failed for NCP " + ncp + ":", e);
                });
        });
    });
});

// TESTING LOGIC: 5-minute checks (Currently Active for validation)
// var d6ReminderJob_Testing = schedule.scheduleJob('*/7 * * * *', function () {
//     console.log('--- CRON TRIGGERED: Running D6 Pending Reminder TESTING Task ---');
    
//     var queryString = `
//         SELECT 
//             dt.n_qly_details_no,
//             dt.s_ncp_no,
//             dt.s_col_1 as corrective_action,
//             dt.s_col_3 as impl_date,
//             dt.s_col_6 as current_status,
//             dt.d_status_updated_date,
//             dt.d_last_reminder_sent,
//             n.s_created_by as initiator_id,
//             DATEDIFF(NOW(), dt.d_status_updated_date) as days_pending
//         FROM tbl_qlty_details_table dt
//         JOIN tbl_qlt_notifi n ON dt.s_ncp_no = n.s_ncp_no
//         WHERE (dt.s_type = 'MEOC' OR dt.s_type = 'meoid')
//         AND LOWER(COALESCE(dt.s_status, dt.s_col_6, '')) NOT IN ('completed', 'complete', 'completed but not effective', 'complete but not effective')
//         AND (
//             (dt.d_last_reminder_sent IS NULL AND TIMESTAMPDIFF(MINUTE, dt.d_status_updated_date, NOW()) >= 7)
//             OR 
//             (dt.d_last_reminder_sent IS NOT NULL AND TIMESTAMPDIFF(MINUTE, dt.d_last_reminder_sent, NOW()) >= 7)
//         )
//     `;

//     con.query(queryString, function (err, results) {
//         if (err) {
//             console.error("D6 Testing Reminder Query Error:", err);
//             return;
//         }

//         console.log(`D6 Pending Reminder Check: Found ${results ? results.length : 0} matching records.`);

//         if (results && results.length > 0) {
//             results.forEach(record => {
//                 console.log(`D6 Checking record - NCP: ${record.s_ncp_no}, Initiator: ${record.initiator_id}, Status: ${record.current_status}`);
//                 if (record.initiator_id) {
//                     var emailData = {
//                         s_ncp_no: record.s_ncp_no,
//                         initiator_name: record.initiator_id,
//                         initiator_email: record.initiator_id + "@eplglobal.com",
//                         corrective_action: record.corrective_action,
//                         impl_date: record.impl_date,
//                         days_pending: record.days_pending
//                     };

//                     console.log(`D6 Triggering email for ${record.s_ncp_no} to ${emailData.initiator_email}...`);

//                     customer_coplantemailService.sendD6PendingReminder(emailData)
//                         .then(() => {
//                             console.log(">>>>>>>> [D6 ALERT] Email Sent to: " + emailData.initiator_email + " for NCP: " + emailData.s_ncp_no + " <<<<<<<<");
//                             var updateQuery = "UPDATE tbl_qlty_details_table SET d_last_reminder_sent = NOW() WHERE n_qly_details_no = " + record.n_qly_details_no;
//                             con.query(updateQuery, function(uErr) {
//                                 if (uErr) console.error("D6 Update last reminder error:", uErr);
//                             });
//                         })
//                         .catch(e => console.error("Send D6 testing email failed:", e));
//                 } else {
//                     console.log(`D6 Skipped record ${record.s_ncp_no} because initiator_id is empty.`);
//                 }
//             });
//         } else {
//             console.log("No pending D6 records match the time criteria (7 mins since update or 7 mins since last reminder).");
//         }
//     });
// });

// ============================================================
// D6 Pending Reminder - 7 Days recurring (PRODUCTION)
// Consolidates all pending items under the same NCP into ONE
// email per initiator.
// ============================================================
// var rule_d6_reminder = new schedule.RecurrenceRule();
// rule_d6_reminder.hour = 9; // Run every day at 9 AM
// rule_d6_reminder.minute = 0;
// var d6ReminderJob = schedule.scheduleJob(rule_d6_reminder, function () {
//     console.log('Running D6 Pending Reminder Task (7-day cycle)');

//     var queryString = `
//         SELECT 
//             dt.n_qly_details_no,
//             dt.s_ncp_no,
//             dt.s_col_1 as corrective_action,
//             dt.s_col_3 as impl_date,
//             dt.s_col_6 as current_status,
//             dt.d_status_updated_date,
//             dt.d_last_reminder_sent,
//             n.s_created_by as initiator_id,
//             DATEDIFF(NOW(), dt.d_status_updated_date) as days_pending
//         FROM tbl_qlty_details_table dt
//         JOIN tbl_qlt_notifi n ON dt.s_ncp_no = n.s_ncp_no
//         WHERE (dt.s_type = 'MEOC' OR dt.s_type = 'meoid')
//         AND LOWER(COALESCE(dt.s_status, dt.s_col_6, '')) = 'pending'
//         AND (
//             (dt.d_last_reminder_sent IS NULL AND DATEDIFF(NOW(), dt.d_status_updated_date) >= 7)
//             OR 
//             (dt.d_last_reminder_sent IS NOT NULL AND DATEDIFF(NOW(), dt.d_last_reminder_sent) >= 7)
//         )
//     `;

//     con.query(queryString, function (err, results) {
//         if (err) {
//             console.error("D6 Reminder Query Error:", err);
//             return;
//         }

//         if (!results || results.length === 0) {
//             return;
//         }

//         // Group all pending rows by s_ncp_no so ONE email covers
//         // ALL pending items under the same NCP for the same initiator.
//         var groups = {};

//         results.forEach(record => {
//             var initiatorId = record.initiator_id ? String(record.initiator_id).trim() : '';
//             var ncp = record.s_ncp_no;

//             if (!groups[ncp]) {
//                 groups[ncp] = {
//                     initiatorId: initiatorId,
//                     items: [],
//                     detailIds: []
//                 };
//             }
//             groups[ncp].items.push({
//                 corrective_action: record.corrective_action,
//                 impl_date: record.impl_date,
//                 days_pending: record.days_pending
//             });
//             groups[ncp].detailIds.push(record.n_qly_details_no);
//         });

//         Object.keys(groups).forEach(ncp => {
//             var group = groups[ncp];

//             if (!group.initiatorId) {
//                 console.log("D6 Skipped NCP " + ncp + " because initiator_id is blank/empty.");
//                 return;
//             }

//             var emailData = {
//                 s_ncp_no: ncp,
//                 initiator_name: group.initiatorId,
//                 initiator_email: group.initiatorId + "@eplglobal.com",
//                 items: group.items
//             };

//             customer_coplantemailService.sendD6PendingReminder(emailData)
//                 .then(() => {
//                     var updateQuery = "UPDATE tbl_qlty_details_table SET d_last_reminder_sent = NOW() WHERE n_qly_details_no IN (" + group.detailIds.join(',') + ")";
//                     con.query(updateQuery, function (uErr) {
//                         if (uErr) console.error("D6 Update last reminder error for NCP " + ncp + ":", uErr);
//                     });
//                 })
//                 .catch(e => console.error("Send D6 email failed for NCP " + ncp + ":", e));
//         });
//     });
// });

// TESTING LOGIC: 7-minute checks (uncomment to validate quickly)
// var d6ReminderJob_Testing = schedule.scheduleJob('*/7 * * * *', function () {
//     console.log('--- CRON TRIGGERED: Running D6 Pending Reminder TESTING Task ---');
// });



app.use(function (req, res, next) {

  // Website you wish to allow to connect
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Request methods you wish to allow
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');

  // Request headers you wish to allow
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');

  // Set to true if you need the website to include cookies in the requests sent
  // to the API (e.g. in case you use sessions)
  res.setHeader('Access-Control-Allow-Credentials', true);

  // Pass to next layer of middleware
  next();
});
app.set('views', __dirname + '/public'); // Main Entrance of project     
app.use(express.static(__dirname + "/public")); // Main Entrance of Doctor
app.use(express.static(__dirname + "/views")); // Main Entrance of Doctor
app.use(express.static(__dirname + "/Viewer")); // Main Entrance of Doctor
app.use(express.static(__dirname + "/utils")); // Main Entrance of Doctor
// Main Entrance of for Uplload 
app.use(express.static(__dirname + "/uploads"));


app.set('view engine', 'ejs'); //extension of views
app.use(bodyParser({
  limit: '50mb'
}));
app.use(bodyParser.json({
  limit: '500mb'
})); // this is 4 Json Data
app.use(bodyParser.urlencoded({
  limit: '50mb',
  extended: false,
  parameterLimit: 100000000000
}));
//app.use(bodyParser.urlencoded({ extended: false }));
app.use(session({
  secret: 'ssshhhhh'
}));

/*let sec_key = {
  secret: "iamshwetagaikwad"
}
app.set('Secret', sec_key.secret);
app.use(morgan('dev'));*/

app.use(function (req, res, next) {
//console.log("Hello from 63");
  // Website you wish to allow to connect
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Request methods you wish to allow
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');

  // Request headers you wish to allow
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');

  // Set to true if you need the website to include cookies in the requests sent
  // to the API (e.g. in case you use sessions)
  res.setHeader('Access-Control-Allow-Credentials', true);

  // Pass to next layer of middleware
  next();
});

//var auth_token = db.connect('config/json', ['auth_token']);


// global variable 
var sess;
var sesss;
var resid;
var userid = "";
var date = Date.now();
/******************Login Page*******************/

//______C&I _________//
const dbStages = require("./CNI/sql/dbStages.js");
//const dbStage0 = require("./CNI/sql/dbStage0.js");
const dbStage2 = require("./CNI/sql/dbStage2.js");
const dbGate_a = require("./CNI/sql/dbGate_a.js");
const dbGateB = require("./CNI/sql/dbGateB.js");
const dbStage3 = require("./CNI/sql/dbStage3.js");
const dbGateC = require("./CNI/sql/dbGateC.js");
const dbStage4 = require("./CNI/sql/dbStage4.js");
const dbGateD = require("./CNI/sql/dbGateD.js");
const dbStage5 = require("./CNI/sql/dbStage5.js");
const dbGateE = require("./CNI/sql/dbGateE.js");
const dbReport = require("./CNI/sql/dbReport.js");
const dbReguAttach = require("./CNI/sql/dbReguAttach.js");
//______Legal WOrkflow _________//

//__________
var dbqyeryexecute = require("./utils/dbqyeryexecute.js"); // this is for Query execution phase
var dbValidation = require("./utils/dbValidation.js"); // this is contain all Validation part 

const extraCode = require("./utils/extraCode.js"); // this is for Extra Query phase


var legalEmail = require("./routes/legalController/legalEmailService");
var expenseEmail = require("./routes/expenseController/expenseEmailService");
var UsaexpenseEmail = require("./routes/UsaexpenseController/UsaexpenseEmailService");
var pricingEmail = require("./routes/pricing_toolController/pricingEmailService");

var globalRoutes = require('./routes/globalController/globalRoutes.js');
var legalRoutes = require('./routes/legalController/legalRoutes.js');
var expenseRoutes = require('./routes/expenseController/expenseRoutes'); // Press Ctrl and click
var UsaexpenseRoutes = require('./routes/UsaexpenseController/UsaexpenseRoutes');
var engDrawingRoutes = require('./routes/EngDrawingController/engDrawingRoutes');
var dbInsurance_claim = require("./routes/insurance_cliam/dbInsurance_claim.js");
var insuaranceclaimRoutes = require('./routes/insurance_cliam/insurance_claimRoutes.js');
var BDRoutes = require('./routes/bdController/BDRoutes.js'); // BDRoutes module export here
var dbNBD_stage1 = require("./routes/bdController/dbNBD_stage1.js");
var scnRoutes = require('./routes/scnController/scnRoutes'); //  this is Litigation Project Route
var qlProRoutes = require('./routes/qlProController/qpRoutes'); //  this is Quality Process Project Route
var customer_coplantemailService = require('./routes/qlProController/qpEmailService'); // QUality Mail serviceJS

/*-------------------Safety Routes------------------------*/

var safetyRoutes=require('./routes/safety_portal/safetyRoutes');
app.use('/sftyRoutes', safetyRoutes);

var atrctrol = require("./routes/ATR_portal/AtrController.js");
var AtrRoute = require('./routes/ATR_portal/AtrRoute.js');
app.use('/AtrRoute', AtrRoute);


var vendorRoute = require('./routes/vendor_management/vendorRoute.js');
var Venctrol = require("./routes/vendor_management/vendorController.js");
app.use('/vendorRoute', vendorRoute);

var ProjectRoute = require('./routes/project_initiation/ProjectRoute.js');
app.use('/ProjectRoute', ProjectRoute);

const npdRoutes=require('./routes/npdcontroller/npdRoutes');
app.use('/npd', npdRoutes);


var dbquality_process = require("./routes/qlProController/dbquality_process.js");
var PricingRoutes = require('./routes/pricing_toolController/pricing_toolRoutes.js');
var pricing_usa_file = require("./routes/pricing_toolController/Pric_usa_fileupload.js");
var pricing_poland_file = require("./routes/pricing_toolController/Pric_poland_fileupload.js");
var pricing_china_new_file = require("./routes/pricing_toolController/Pric_china_new_fileupload.js");
var ccTrackRoutes = require('./routes/ccTrackController/ccTrackRoutes.js');

var auditRoutes = require("./routes/AuditTrackerController/auditRoutes.js");
var dbauditSqlc = require("./routes/AuditTrackerController/dbauditSqlc.js");
var qlProAuditRoutes = require('./routes/qlProController/qlProAuditController/qpAuditRoutes');
var dbqlpAuditfile = require('./routes/qlProController/qlProAuditController/dbqlpAuditfile');

var dbsddmodulefile = require('./routes/sddController/dbsddController1/dbsddmodulefile');
var sddModuleRoutes = require('./routes/sddController/sddModuleRoutes.js');

var HosurveyRoute = require('./routes/surveyController/surveyRoutes');

var major_devRoute = require('./routes/major_devController/major_devRoute');

var CNI_lami_reqRoutes = require('./routes/CNI_lami_reqController/CNI_lami_reqRoutes.js');// devlop by sushant

var queryRoutes = require('./routes/queryController/queryRoutes'); //  this is Litigation Project Route

var qlproHmpRoute = require('./routes/qlProHmpController/qlproHmpRoute');
var dbHMPauditSqlc = require("./routes/qlProHmpController/dbhmpauditSqlc.js");

var CustomerComplaintctrol = require("./routes/Customer_Complaint/ComplaintController.js"); // nazneen

var qlsupplierRoute = require('./routes/supplierQualityController/supplir_complntRoutes');
var dbraiseComplaintSql=require('./routes/supplierQualityController/dbraisecomplaintSqlc');
var supplir_complnt_mail_service = require('./routes/supplierQualityController/supplir_complntEmailService');

var HcRoute = require('./routes/HCController/hcRoutes');
var hc_process=require("./routes/HCController/hc_file.js");

 var globalCtrl = require("./routes/globalController/globalController");

var otProRoutes = require('./routes/otProController/otRoutes'); //  this is OT Process Project Route
var otctrol = require("./routes/otProController/otController");

//var testotctrol = require("./routes/otProController/otEmailService");


var rmdmRoutes = require('./routes/rmdmController/rmdmRoutes'); //for rmdm route

var user_profileRoute = require('./routes/userProfileController/userProfileRoutes'); // dev by kaushal
var cqueries = require('./routes/queryController/queryRoutes'); // dev by kaushal


var IdeaRoutes = require("./routes/IdeaController/IdeaRoutes"); // shweta code

var doeRoutes = require('./routes/DOEController/doeRoutes');//dev by Kaushal
var meetSOProutes = require('./routes/meet_SOP/meetSOPRoutes');//dev by kaushal



// ----------------- ESS --------------------------
var essRoutes = require("./ESS_ADMIN/routes/essController/essRoutes");
var ess_task_Routes = require("./ESS_ADMIN/routes/ess_task_Controller/ess_task_Routes");

var ComplaintRoutes = require("./routes/Customer_Complaint/ComplaintRoutes.js");



/**-----------------------pricing of china code added on 17-12-18----------------------------- */
//*--------------------------------------------------------------------------------------------*//
var db = "local";
db = require('diskdb');
var reg_log = db.connect('./diskDB', ['regulatorylog']);

var tbl_attributes = db.connect('public/Pricing_tool/json_db/usa', ['tbl_attributes']);
var tbl_attributes_calc = db.connect('public/Pricing_tool/json_db/usa', ['tbl_attributes_calc']);
var tbl_hot_foil = db.connect('public/Pricing_tool/json_db/usa', ['tbl_hot_foil']);
var tbl_ink = db.connect('public/Pricing_tool/json_db/usa', ['tbl_ink']);
var tbl_mat = db.connect('public/Pricing_tool/json_db/usa', ['tbl_mat']);
var tbl_packing_cost = db.connect('public/Pricing_tool/json_db/usa', ['tbl_packing_cost']);
var tbl_rm_caps = db.connect('public/Pricing_tool/json_db/usa', ['tbl_rm_caps']);
var tbl_rm_laminate = db.connect('public/Pricing_tool/json_db/usa', ['tbl_rm_laminate']);
var tbl_shoulder = db.connect('public/Pricing_tool/json_db/usa', ['tbl_shoulder']);
var tbl_silk_screen = db.connect('public/Pricing_tool/json_db/usa', ['tbl_silk_screen']);
var tbl_topseal_cost = db.connect('public/Pricing_tool/json_db/usa', ['tbl_topseal_cost']);
var tbl_volume_charge = db.connect('public/Pricing_tool/json_db/usa', ['tbl_volume_charge']);


var tbl_china_attributes = db.connect('public/Pricing_tool/json_db/china', ['tbl_china_attributes']);
var tbl_attributes_calc_china = db.connect('public/Pricing_tool/json_db/china', ['tbl_attributes_calc_china']);
var tbl_varnish = db.connect('public/Pricing_tool/json_db/china', ['tbl_varnish']);
var tbl_color = db.connect('public/Pricing_tool/json_db/china', ['tbl_color']);
var tbl_rev_color = db.connect('public/Pricing_tool/json_db/china', ['tbl_rev_color']);
var tbl_seam = db.connect('public/Pricing_tool/json_db/china', ['tbl_seam']);
var tbl_printcr = db.connect('public/Pricing_tool/json_db/china', ['tbl_printcr']);
var tbl_plate = db.connect('public/Pricing_tool/json_db/china', ['tbl_plate']);
var tbl_webdata = db.connect('public/Pricing_tool/json_db/china', ['tbl_webdata']);
var tbl_scrapdata = db.connect('public/Pricing_tool/json_db/china', ['tbl_scrapdata']);
var tbl_shoulder_wt_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_shoulder_wt_data']);
var tbl_shoulder_resin_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_shoulder_resin_data']);
var tbl_shoulder_mb_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_shoulder_mb_data']);
var tbl_cap_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_cap_data']);
var tbl_seal_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_seal_data']);
var tbl_freight_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_freight_data']);
var tbl_radiation_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_radiation_data']);
var tbl_carton_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_carton_data']);
var tbl_silkScreen_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_silkScreen_data']);
var tbl_silkScreenColor_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_silkScreenColor_data']);
var tbl_stamp_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_stamp_data']);
var tbl_tube_mc = db.connect('public/Pricing_tool/json_db/china', ['tbl_tube_mc']);
var tbl_tube_spcl_shape = db.connect('public/Pricing_tool/json_db/china', ['tbl_tube_spcl_shape']);
var tbl_liner_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_liner_data']);
var tbl_piller_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_piller_data']);
var tbl_transportion_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_transportion_data']);
var tbl_croral_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_croral_data']);
var tbl_crbdchina_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_crbdchina_data']);
var tbl_crexport_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_crexport_data']);
var tbl_decoration_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_decoration_data']);
var tbl_pcscarton_data = db.connect('public/Pricing_tool/json_db/china', ['tbl_pcscarton_data']);

var tbl_query_header = db.connect('public/Query_Resolution/json_qry_resol_db', ['tbl_query_header']);
 var tbl_query_assigner = db.connect('public/Query_Resolution/json_qry_resol_db', ['tbl_query_assigner']);

/* --------------------PRicing New China-------------------------*/

/*Regulatory DB*/
var reg_log= db.connect('./project_log/Regulatory/',['log'])


app.use('/global', globalRoutes);
app.use('/legal', legalRoutes); // 
app.use('/expense', expenseRoutes); //  this is route all call came from ctrl is here
app.use('/usaexpense', UsaexpenseRoutes);
app.use('/engdrawing', engDrawingRoutes);
app.use('/claim', insuaranceclaimRoutes);
app.use('/nbd', BDRoutes);
app.use('/scn', scnRoutes);
app.use('/qlPro', qlProRoutes);
app.use('/pricing', PricingRoutes);
app.use('/ccTrack', ccTrackRoutes);
app.use('/track', auditRoutes);
app.use('/query', queryRoutes); // Query Resolution

app.use('/qlProAudit', qlProAuditRoutes);

var supplier_resp_Routes = require('./routes/supplier_comp_resp/supplier_Routes.js'); // BDRoutes module export her
app.use('/supp', supplier_resp_Routes);
app.use('/major_dev',major_devRoute);

app.use('/cnilamireq',CNI_lami_reqRoutes);// develop by sushant

app.use('/hmp', qlproHmpRoute);
app.use('/sddModule', sddModuleRoutes);
app.use('/ql_supplir', qlsupplierRoute);

app.use('/hosurvey', HosurveyRoute);
app.use('/hc',HcRoute);

app.use('/otPro', otProRoutes);
app.use('/rmdm', rmdmRoutes);//route for rmdm process

app.use('/uPro', user_profileRoute); // dev by kaushal
app.use('/cqueries',cqueries); // dev by kaushal

app.use('/idea-api', IdeaRoutes);// shweta code


var stream_routes = require('./routes/Streamline_controller/streamRoutes.js');

var streamCntr =require("./routes/Streamline_controller/streamController.js");
app.use('/streamline', stream_routes);



var AccoutCtrl=require("./routes/AccountDigitalizationcntroller/accountsController.js");

const accountRoutes=require('./routes/AccountDigitalizationcntroller/accountRoutes.js');
app.use('/accountDigital',accountRoutes);

// ----------------- ESS TASK MANAGEMENT ----------------------------------
app.use('/ess', essRoutes);
app.use('/task', ess_task_Routes);

//DOE 
app.use('/doe',doeRoutes) // dev by Kaushal

//MEeting Management System
app.use('/meetSOP',meetSOProutes);

var phoenixroute = require('./routes/phoenixController/phoenixRoutes'); // Develop by kamalkant
const phoenixController = require('./routes/phoenixController/phoenixController.js');

app.use('/api-phoenix', phoenixroute);


var pi_eval_Route = require('./routes/pi_evalController/pi_eval_route');
app.use('/pi_eval', pi_eval_Route);

app.use('/ComplaintRoutes', ComplaintRoutes);



/*----------------------------------------------------------------DEMO PURPOSE ONLY-------------------------------------------------------*/
app.get('/Demo', function (req, res) {
  sess = req.session;
  if(sess.user_name == undefined){
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/demo.html');

  } else {
    res.sendfile('./public/index.html');
  }
});
/*----------------------------------------------------------------DEMO PURPOSE ONLY-------------------------------------------------------*/




/* shweta code */

/* cron.schedule('* * * * *', () => {
  console.log('running a task every minute');
}); */
var rule_insur1 = new schedule.RecurrenceRule();

  rule_insur1.hour = 10
  rule_insur1.minute= 1
  var p15Day = schedule.scheduleJob(rule_insur1, function () {  /* ('* * * * *', function () { */
  
    console.log('running insurance schedule');
    var queryString = 'SELECT *,getInsuranceNmById(s_insurace_type) as insurance_name,(select s_spoc from tbl_insur_company_details_master where n_company_code = s_co_code) as SPOC,(select s_rfc from tbl_insur_company_details_master where n_company_code = s_co_code) as RFC FROM bpmn_dev.tbl_insurance_policy where s_prd_to=DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 15 day),"%Y-%m-%d") and n_cnt is null';
    con.query(queryString, function (error, results, res) {
      try {
        if (err) {
          console.log(err)
        }
        else {
          if(result.length >0){
            prop = "s_co_code";
            const map = new Map(Array.from(result, obj => [obj[prop], []]));
            result.forEach(obj => map.get(obj[prop]).push(obj));
      arr_list = Array.from(map.values());
         
      arr_list.forEach((element,i) => {
    
        var to_email = '';
        var cc_email = '';
    var html = "Hi,";
    html += "<br>Please note that the following policy(ies) will expire shortly";
    html += "<br><br><table border='1'>";
    html += "<tr><th>Policy #</th><th>Insurance Type</th><th>Start Date</th><th>End Date</th><th>Premium Amount</th></tr>";
    
        element.forEach((ele,i) => {
        to_email = ele.SPOC;
        cc_email = ele.RFC;
          var policy = '';
          if(ele.s_policy_no_to_show == '' || ele.s_policy_no_to_show == null || ele.s_policy_no_to_show == 'null'){
            policy = ele.s_policy_no;
        }
        else{
            policy = ele.s_policy_no_to_show;
        }
          html += "<tr><th>"+policy+"</th><th>"+ele.insurance_name+"</th><th>"+ele.s_prd_from+"</th><th>"+ele.s_prd_to+"</th><th>"+ele.n_total_premium+"</th></tr>";
      
        });
        html += "</table>";
        html += "<p>Hope you have initiated the renewal process."
        html += "<br>Please ,update the renewed policy details on the portal along with the held-cover letter or policy copy once you receive the same.</p>";
        html += "<br>Regards,";
        html += "<br>Aparajita";
        html += "<br>+919650554949";
        
      emailSendInsur(html,to_email,cc_email); 
        });
    
    
    
            
          async function emailSendInsur(html,to_email,cc_email){
            console.log(to_email);
            console.log(cc_email)
            body = '', subject = '';
    subject="Insurance Policy - Near Expiry";
    
    const promise = new Promise((resolve, reject) => {
      config.outermailserver.send({
        from: "shwetagaikwad134@gmail.com",
        to: 'shwetagaikwad134@gmail.com',//to_email,
        // cc: cc_email + "aparajita.jain@eplglobal.com",
        subject: subject,
        attachment:
            [
                { data: html, alternative: true }
            ]
    },
                function (err, message) {
                    console.log(err || message);
                });
            });
            
            const result = await promise;
          }
    
          }
        }
      } catch (err) {
        console.log("Json Error : " + err)
      }
    });
  });

var rule_insur2 = new schedule.RecurrenceRule();
  rule_insur2.hour = 10
  rule_insur2.minute= 15
  var q1Month = schedule.scheduleJob(rule_insur2, function () {  /* ('* * * * *', function () { */
  
    console.log('running insurance schedule');
    var queryString = 'SELECT *,getInsuranceNmById(s_insurace_type) as insurance_name,(select s_spoc from tbl_insur_company_details_master where n_company_code = s_co_code) as SPOC,(select s_rfc from tbl_insur_company_details_master where n_company_code = s_co_code) as RFC FROM bpmn_dev.tbl_insurance_policy where s_prd_to=DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 1 month),"%Y-%m-%d") and n_cnt is null';
    con.query(queryString, function (error, results, res) {
      try {
        if (err) {
          console.log(err)
        }
        else {
          if(result.length >0){
            prop = "s_co_code";
            const map = new Map(Array.from(result, obj => [obj[prop], []]));
            result.forEach(obj => map.get(obj[prop]).push(obj));
      arr_list = Array.from(map.values());
         
      arr_list.forEach((element,i) => {
    
        var to_email = '';
        var cc_email = '';
    var html = "Hi,";
    html += "<br>Please note that the following policy(ies) will expire shortly";
    html += "<br><br><table border='1'>";
    html += "<tr><th>Policy #</th><th>Insurance Type</th><th>Start Date</th><th>End Date</th><th>Premium Amount</th></tr>";
    
        element.forEach((ele,i) => {
        to_email = ele.SPOC;
        cc_email = ele.RFC;
          var policy = '';
          if(ele.s_policy_no_to_show == '' || ele.s_policy_no_to_show == null || ele.s_policy_no_to_show == 'null'){
            policy = ele.s_policy_no;
        }
        else{
            policy = ele.s_policy_no_to_show;
        }
          html += "<tr><th>"+policy+"</th><th>"+ele.insurance_name+"</th><th>"+ele.s_prd_from+"</th><th>"+ele.s_prd_to+"</th><th>"+ele.n_total_premium+"</th></tr>";
      
        });
        html += "</table>";
        html += "<p>Hope you have initiated the renewal process."
        html += "<br>Please ,update the renewed policy details on the portal along with the held-cover letter or policy copy once you receive the same.</p>";
        html += "<br>Regards,";
        html += "<br>Aparajita";
        html += "<br>+919650554949";
        
      emailSendInsur(html,to_email,cc_email); 
        });
    
    
    
            
          async function emailSendInsur(html,to_email,cc_email){
            console.log(to_email);
            console.log(cc_email)
            body = '', subject = '';
    subject="Insurance Policy - Near Expiry";
    
    const promise = new Promise((resolve, reject) => {
      config.outermailserver.send({
        from: "shwetagaikwad134@gmail.com",
        to: 'shwetagaikwad134@gmail.com',//to_email,
        // cc: cc_email + "aparajita.jain@eplglobal.com",
        subject: subject,
        attachment:
            [
                { data: html, alternative: true }
            ]
    },
                function (err, message) {
                    console.log(err || message);
                });
            });
            
            const result = await promise;
          }
    
          }
        }
      } catch (err) {
        console.log("Json Error : " + err)
      }
    });
  });

var rule_insur3 = new schedule.RecurrenceRule();
  rule_insur3.hour = 10
  rule_insur3.minute= 30
  var r2Month = schedule.scheduleJob(rule_insur3, function () {  /* ('* * * * *', function () { */
    
      console.log('running insurance schedule');
      var queryString = 'SELECT *,getInsuranceNmById(s_insurace_type) as insurance_name,(select s_spoc from tbl_insur_company_details_master where n_company_code = s_co_code) as SPOC,(select s_rfc from tbl_insur_company_details_master where n_company_code = s_co_code) as RFC FROM bpmn_dev.tbl_insurance_policy where s_prd_to=DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 2 month),"%Y-%m-%d") and n_cnt is null';
      con.query(queryString, function (error, results, res) {
        try {
          if (err) {
            console.log(err)
          }
          else {
            if(result.length >0){
              prop = "s_co_code";
              const map = new Map(Array.from(result, obj => [obj[prop], []]));
              result.forEach(obj => map.get(obj[prop]).push(obj));
        arr_list = Array.from(map.values());
           
        arr_list.forEach((element,i) => {
      
          var to_email = '';
          var cc_email = '';
      var html = "Hi,";
      html += "<br>Please note that the following policy(ies) will expire shortly";
      html += "<br><br><table border='1'>";
      html += "<tr><th>Policy #</th><th>Insurance Type</th><th>Start Date</th><th>End Date</th><th>Premium Amount</th></tr>";
      
          element.forEach((ele,i) => {
          to_email = ele.SPOC;
          cc_email = ele.RFC;
            var policy = '';
            if(ele.s_policy_no_to_show == '' || ele.s_policy_no_to_show == null || ele.s_policy_no_to_show == 'null'){
              policy = ele.s_policy_no;
          }
          else{
              policy = ele.s_policy_no_to_show;
          }
            html += "<tr><th>"+policy+"</th><th>"+ele.insurance_name+"</th><th>"+ele.s_prd_from+"</th><th>"+ele.s_prd_to+"</th><th>"+ele.n_total_premium+"</th></tr>";
        
          });
          html += "</table>";
          html += "<p>Hope you have initiated the renewal process."
          html += "<br>Please ,update the renewed policy details on the portal along with the held-cover letter or policy copy once you receive the same.</p>";
          html += "<br>Regards,";
          html += "<br>Aparajita";
          html += "<br>+919650554949";
          
        emailSendInsur(html,to_email,cc_email); 
          });
      
      
      
              
            async function emailSendInsur(html,to_email,cc_email){
              console.log(to_email);
              console.log(cc_email)
              body = '', subject = '';
      subject="Insurance Policy - Near Expiry";
      
      const promise = new Promise((resolve, reject) => {
        config.outermailserver.send({
          from: "shwetagaikwad134@gmail.com",
          to: 'shwetagaikwad134@gmail.com',//to_email,
          // cc: cc_email + "aparajita.jain@eplglobal.com",
          subject: subject,
          attachment:
              [
                  { data: html, alternative: true }
              ]
      },
                  function (err, message) {
                      console.log(err || message);
                  });
              });
              
              const result = await promise;
            }
      
            }
          }
        } catch (err) {
          console.log("Json Error : " + err)
        }
      });
    });



/*
const job = schedule.scheduleJob('13 * * * *', function()
{

 // testotctrol.emailForwardToReviewer();


});

*/

/**************************************shweta code*********************************************/

/* ---------------------------------QUERY RESOLUTION------------------------------- */
app.post('/postaskquey', function(req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
 console.log(req.body);

  for (i in req.body.data) 
{
  tbl_query_header.tbl_query_header.save(req.body.data[i]);
}

res.status(201).json("success");
//res.json(db.todos.save(req.body));
});
app.post('/checkQuery', function (req, res) {
  var newRec = req.body;
  const oldString = newRec.query.split(' ')
  const newString = sw.removeStopwords(oldString);



  var data = tbl_query_header.tbl_query_header.find();
  //  console.log(data);
  var AnsData = [], arryQuery = [];
  var wordA = '', wordB = '';

  /*   for (i in data) 
  {
    for(k in newString){
      
      var findDistance= natural.LevenshteinDistance(newString[k].toUpperCase(), data[i].s_query.toUpperCase(), {search: true});
      if(findDistance.distance == 0){
       AnsData.push(data[i]);
      }
    }
  
  }
   */
  for (i in data) {
    arryQuery.push(data[i].s_query);
  }

  var mainString = newString.toString();
  var firstMatchtest = stringSimilarity.findBestMatch(mainString, arryQuery);
  AnsData.push(tbl_query_header.tbl_query_header.find({ s_query: firstMatchtest.bestMatch.target })[0]);
  arryQuery.splice(arryQuery.indexOf(firstMatchtest.bestMatch.target), 1);


  var secondMatchtest = stringSimilarity.findBestMatch(mainString, arryQuery);
  AnsData.push(tbl_query_header.tbl_query_header.find({ s_query: secondMatchtest.bestMatch.target })[0]);
  arryQuery.splice(arryQuery.indexOf(secondMatchtest.bestMatch.target), 1);


  var thirdMatchtest = stringSimilarity.findBestMatch(mainString, arryQuery);
  AnsData.push(tbl_query_header.tbl_query_header.find({ s_query: thirdMatchtest.bestMatch.target })[0]);
  arryQuery.splice(arryQuery.indexOf(thirdMatchtest.bestMatch.target), 1);

  console.log(AnsData); 
  res.status(201).json(AnsData);
  // Use Machine Lean=rning TO solve the Issue like Banch to banch to 
  //SELECT trim(replace(replace(s_query,"what is",""),"?","")) as gg,count(*) FROM  tbl_query_header a  group by trim(replace(replace(s_query,"what is",""),"?",""));
  /* var queryString = "SELECT * FROM  tbl_query_header where s_query like ('%"+newRec.query+"%')"
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json({AnsData:AnsData,results:results});
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({ msg: err });
    }
  }); */
  
});
app.post('/postqueyassign', function(req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
 console.log(req.body);

  for (i in req.body.data) 
{
  tbl_query_assigner.tbl_query_assigner.save(req.body.data[i]);
}

res.status(201).json("success");
//res.json(db.todos.save(req.body));
});

/* ---------------------------------QUERY RESOLUTION------------------------------- */
app.get('/reboot_system',function(req,res){
  shell.exec('systemctl restart nodechat.service');
 res.redirect("/main");
});

// Query resolution Process

app.get('/upload_master', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Query_Resolution/views/abcd.html');
  } else {
    // res.redirect("/login");
    res.redirect("/login");
  }
})

app.get('/assigner_master', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Query_Resolution/views/query_assign.html');
  } else {
    res.redirect("/login");
  }
})
app.get('/query_resolution', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Query_Resolution/views/query_resolution.html');
  } else {
    res.redirect("/login");
  }
})

app.get('/query_remrk', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Query_Resolution/views/query_remrk.html');
  } else {
    res.redirect("/login");
  }
})



/* -----------------------------------Quality Forms------------------------*/
app.get('/quality_main', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/quality_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/customer_quality', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/status_noti.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/p&g_page', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/wusi_wug.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.post('/download', (req, res) => {
  try {
      const { htmlContent, filename } = req.body;

      // Set the appropriate headers for a Word document download
      res.setHeader('Content-Disposition', `attachment; filename=${filename || 'document.doc'}`);
      res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );

      // Send the HTML content as the response
      res.send(htmlContent);
  } catch (error) {
      console.error('Download error:', error);
      res.status(500).send('An error occurred while trying to download the document.');
  }
});

app.get('/appr_noti', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/appr_noti.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/uploadCustForm', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/uploadCustForm.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/src_display', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/src_display.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/upload_display', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/upload_display.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/pro_report_display', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/pro_report_display.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/pro_report_without8D', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/pro_report_without8D.html');
  } else {
    res.redirect('/');
  }
})


app.get('/quality_process', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Customer/views/sprReport.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

/* *************************** developed by Saddam Shaikh *********************** */

app.get('/streamline', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Streamline/views/streamline.html');
  } else {
   
    // res.sendfile('./public/index.html');
    res.redirect("/bpmn");
  }
})

/* *************************** developed by Saddam Shaikh*********************** */

// ********************Safety Portal STARTS***************************************

app.get('/safety', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/home.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/logincident', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/logincident.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/logincident/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/logincident.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/allincident', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/allincident.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/safetytips', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/safetytips.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/safetymanual', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/safetymanual.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/report2', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/report2.html');
  } else {
       res.sendfile('/');
  }
});

app.get('/myloggedincident', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/myloggedincident.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/readmoredata', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/readmoredata.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/myreview', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/myreview.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/myreview/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/myreview.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/myinvestigations', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/myinvestigations.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/myinvestigations/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/myinvestigations.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/unitsafetyhead', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/unitsafetyhead.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/investigation', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/investigation.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/review', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/review.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

// app.get('/atrform', function (req, res) {
//   sess = req.session;
//   if (sess.user_name && sess.pass) {
//     res.sendfile('./public/ATR_portal/views/Atrform.html');
    
//   } else {
//     res.sendfile('./public/index.html');
//   }
// });

app.get('/atrform', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendFile(__dirname + '/public/ATR_portal/views/Atrform.html');
  } else {
    // Save original URL so we can redirect back after login
    req.session.redirectTo = req.originalUrl;
    res.redirect('/');
  }
});

// app.get('/atrform', (req, res) => {
//   const sess = req.session;
//   if (sess.user_name && sess.pass) {
//     res.sendFile('./public/ATR_portal/views/Atrform.html', { root: __dirname });
//   } else {
//     res.sendFile('./public/index.html', { root: __dirname });
//   }
// });

app.get('/dashboard', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/ATR_portal/views/Atr_dashboard.html');
  } else {
    res.sendfile('./public/index.html');
  }
});

app.get('/uploadCSVfile', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/ATR_portal/views/uploadCSVfile.html');
  } else {
    res.sendfile('./public/index.html');
  }
});
 
app.get('/charts', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/ATR_portal/views/Atr_chart.html');
  } else {
    res.sendfile('./public/index.html');
  }
});

//===========Vendor management==========
 
app.get('/vendor_form', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/vendor_management/views/vendor_form.html');
  } else {
    res.redirect('/');
  }
});
 
app.get('/vendor_form/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/vendor_management/views/vendor_form.html');
  } else {
    res.redirect('/');
  }
});
 
app.get('/vendor_dashboard', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    // res.sendfile('./public/vendor_management/views/vendor_dashboard.html');
    res.sendfile('./public/vendor_management/views/vendor_dashboard.html');
  } else {
    res.sendfile('/bpmn');
  }
});



app.get('/project_initiation', function (req, res) {
    sess = req.session;
    if (sess.user_name && sess.pass) {
      res.sendfile('./public/project_initiation/views/project_initiation.html');
    } else {
      res.sendfile('./public/index.html');
    }
  });
  
  app.get('/project_initiation/:id', function (req, res) {
    sess = req.session;
    if (sess.user_name && sess.pass) {
      res.sendfile('./public/project_initiation/views/project_initiation.html');
    } else {
      res.sendfile('./public/index.html');
    }
  });


app.get('/addnew', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/addnew.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/addnew/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/addnew.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/addquicklink/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/addquicklink.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/announce_read_more/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/announce_read_more.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/readall/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/readall.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/readall', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/readall.html');
  } else {
       res.sendfile('./public/index.html');
  }
});


app.get('/monthlyreport', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/monthlyreport.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/addquicklink', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/addquicklink.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/viewlink', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/viewlink.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/viewannouncement', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/viewannouncement.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/add_announce', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/add_announce.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/getForPDF', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/getForPDF.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/getForPDF/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/getForPDF.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/add_quick', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/add_quick.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/index', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/safety_portal/views/index.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/readmoreannounce', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/readmoreannounce.html');
  } else {
       res.sendfile('./public/readmoreannounce.html');
  }
});

app.get('/clickhere_data', function (req, res) {
  sess = req.session;
  // if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/EP_connect/clickhere_data.html');
  // } else {
      //  res.sendfile('./public/clickhere_data.html');
  // }
});
app.get('/EPconnect', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/EP_connect/EPconnect.html');
  } else {
       res.sendfile('./public/index.html');
  }
});
app.get('/md_readmore', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/EP_connect/md_readmore.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/archieve', function (req, res) {
  sess = req.session;
  // if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/EP_connect/archieve.html');
  // } else {
      //  res.sendfile('./public/clickhere_data.html');
  // }
});

app.get('/loginpage', function (req, res) {
// sess = req.session;
// if (sess.user_name && sess.pass) {
  // res.redirect('/main');
  res.sendfile('./public/loginpage.html');
// } else {
  // res.sendfile('./public/index.html');
// }
})

// ********************Safety Portal END***************************************


app.get('/Action', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/customer_complaint/views/Action.html');
  } else {
       res.sendfile('./public/index.html');
  }
});
app.get('/Add_new_cust', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/customer_complaint/views/Add_new_cust.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

// nazneen start
app.get('/cust_complaint', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/customer_complaint/views/Customer_Complaint.html');
  } else {
    res.sendfile('./public/index.html');
  }
});

app.get('/customer_dashboard', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/customer_complaint/views/Dashboard.html');
  } else {
       res.sendfile('./public/index.html');
  }
});
 
app.get('/customer_complaint_bulk_upload', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/customer_complaint/views/Customer_uploadCSVfile.html');
  } else {
       res.sendfile('./public/index.html');
  }
});
// nazneen end

app.get('/Custormer_Main', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/customer_complaint/views/Custormer_Main.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

/* -----------------------------------Quality Forms------------------------*/

/************************************ Quality  Supplier Start ******************************************/

var Qult_supplr_Path = path.join(__dirname, './uploads/Qlty_supplierFiles'); // Register the upload path
fss.ensureDir(Qult_supplr_Path); // Make sure that he upload path exits

app.get('/supplier_quality', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Supplier/views/supplier_notifi.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/supplier_raisecomplaint', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Supplier/views/raisecomplaint.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/supplier_raisecomplaint?:s_noti_no', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Supplier/views/raisecomplaint.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/ncr_supplier_capa_form?:s_noti_no', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/Supplier/views/ncr.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


/*app.post('/supplir_MOMFile_upload',function(req,res){
  var fields = {}, 
  files = [], 
  fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
     console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    file.on('data', function (data) {
      console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      fileSize.push(data.length)
    });

    file.on('end', function () {
      console.log('File [' + fieldname + '] Finished');
    });

    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = 'MOM_'+ date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Qlty_supplierFiles', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(Qult_supplr_Path, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      if((fields.s_noti !="" || fields.s_supplr_visit_date !="") && files[0].oginame != ""){
        dbraiseComplaintSql.save_supplierMOM(fields, files, req, res, con);
      }else{
        res.status(200).json({message:'Unsuccess'});
      }
      
    });
  });
});*/

/************************************** Quality Supplier END ********************************************/


/**------------------------------------------- Quality HMP Start --------------------------------------*/
app.get('/HmpAudit', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Quality/HMP/views/hmp_audit_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.post('/UploadHMP_Temp', function (req, res) {
  try {
    var files = [],newPath='', fields = {}, UPLOADdIRS = '';
    var date = new Date();
    const HmpUploadPath = path.join(__dirname, './public/HMP_Attachment'); // Register the upload path
    fss.ensureDir(HmpUploadPath);

    req.pipe(req.busboy); // Pipe it trough busboy
    //console.log(lmsUploadPath);

    req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields[fieldname] = val;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      console.log(`Upload of '${filename}' started`);
      
        newPath = "/HMP_Attachment";
        UPLOADdIRS = HmpUploadPath

      //  var str = Date.now() + "_" + file.name;
      var replaceName = filename.replace(/-[&\/\\#,+()$~%'":*?<>{}]/g, '_');
      var filenm = date.getTime() + '_' + replaceName;


      files.push({ "ogfile": filename, "renme": filenm , "newpath": newPath +'/'+ filenm  });

      const fstream = fs.createWriteStream(path.join(UPLOADdIRS, filenm));
      file.pipe(fstream);

      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        dbHMPauditSqlc.hmp_auditAttach(fields, files, req, res, con);
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
})

/*********************   Code added by shweta *********************** */
app.post('/UploadHMP_AreaImpr_pillerFile', function (req, res) {
  try {
    var files = [],newPath='', fields = {}, UPLOADdIRS = '';
    var date = new Date();
    var cnt =0;
    const HmpUploadPath = path.join(__dirname, './public/HMP_Attachment'); // Register the upload path
    fss.ensureDir(HmpUploadPath);

    req.pipe(req.busboy); // Pipe it trough busboy
    //console.log(lmsUploadPath);

    req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields[fieldname] = val;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      console.log(`Upload of '${filename}' started`);
      
        newPath = "/HMP_Attachment";
        UPLOADdIRS = HmpUploadPath

      //  var str = Date.now() + "_" + file.name;
      var replaceName = filename.replace(/-[&\/\\#,+()$~%'":*?<>{}]/g, '_');
      var filenm = date.getTime() + '_' + replaceName;

      // Create a write stream of the new file
      //  files.push({ name: filenm, path: '/LitigationUpload', oginame: filename });

      files.push({ "ogfile": filename, "renme": filenm , "newpath": newPath +'/'+ filenm  });

      const fstream = fs.createWriteStream(path.join(UPLOADdIRS, filenm));
      file.pipe(fstream);
      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        var query1= '';
        cnt ++;
        query1 += 'insert into tbl_audit_attach(s_ogi_name,s_new_name,s_path,s_piller_name,s_uploaded_by,s_upload_date,n_survey_plant_id)values';
        files.forEach((e,i) => {
           query1 += "('" + e.ogfile + "','" + e.renme + "','" + e.newpath + "','"+fields.current_piller+"','" + fields.uids + "',now(),'" + fields.survey_plant_id + "')"
           if(i == files.length-1){
               query1 += ';' 
           }else{
               query1 += ','
           }
       }); 
       if(cnt == 1){
        dbHMPauditSqlc.hmp_auditAttach_areaImpr(fields, files, req, res, con,query1);
      }
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
})

/**------------------------------------------ Quality HMP End ------------------------------------------*/



/**---------------------------------------------- HUMAN Capital ------------------------------------ */

var HcuploadDir = './public/HC_file';// Register the upload path
fss.ensureDir(HcuploadDir); // Make sure that he upload path exits

app.get('/hc_main', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/HCapital/hc_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.post('/humancomplete', function (req, res) 
{
  try 
  {
    var fields = {}, files = [];
    req.pipe(req.busboy); // Pipe it trough busboy
  
    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });
  
    req.busboy.on('file', (fieldname, file, filename) => 
    {
  
      var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      var filenm = date + '_' + replaceName;
  
      // Create a write stream of the new file
      files.push({ name: filenm, path: '/HC_file', oginame: replaceName });
      const fstream = fs.createWriteStream(path.join(HcuploadDir, filenm));
      // Pipe it trough
      file.pipe(fstream);
  
      // On finish of the upload
      fstream.on('close', () => 
      {
        console.log(`Upload of '${filename}' finished`);

        // if (fields.empexist_id!="" || fields.empexist_id!=undefined) 
        // {
        //   hc_process.save_hc_file1(fields, files, req, res, con);

        // } else 
        // {
        //   hc_process.save_hc_file(fields, files, req, res, con);

        // }

        hc_process.save_hc_file(fields, files, req, res, con);
      
      });
    });
  
  } catch (err) {
    console.log("Json Error : " + err)
  }
  });


/**---------------------------------------------- HUMAN Capital ------------------------------------ */

/**--------------------------------------- OT Process Start ----------------------------------------- */
app.get('/ot_main', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
	res.sendfile('./public/overtime/views/ot_detail_new.html');
    //res.sendfile('./public/overtime/views/ot_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/ot_requisition', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/overtime/views/OT_new_form.html');//Overtime_Requistion
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/ot_requisition?', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/overtime/views/OT_new_form.html');//Overtime_Requistion
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/ot_fixour_data', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/overtime/views/Overtime_fixhour.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/ot_report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/overtime/views/ot_report.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/ot_approvaldetailview', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/overtime/views/ot_detailview.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/employee_process_data?', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/overtime/views/employee_process.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/ot_master', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/overtime/views/ot_master.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


var rule = new schedule.RecurrenceRule();
//rule.dayOfWeek = [0, new schedule.Range(4, 6)];
//rule.hour = 17;
rule.minute = 15;
 
var j = schedule.scheduleJob('*/5 * * * *', function () {
  //app.get("/getcall" , function (req,res) {
  console.log('Today is recognized by Rebecca Black! HOD');
  var queryString = "select * from (SELECT a.*,b.n_level,b.s_name,c.n_OT_header_id as id,c.n_application_id,c.s_plant_name,c.s_department,c.s_OT_date,ADDDATE(a.d_created_date, INTERVAL 2 DAY) as next_day FROM tbl_ot_child a, tbl_ot_workflow b, tbl_ot_header c where a.n_child_id=b.n_child_id and a.n_OT_header_id=c.n_OT_header_id and b.n_level='HOD' and isNull(b.n_status)) as innertable where next_day <= now()";
  con.query(queryString, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results.length >0){
          //otctrol.auto_approveHOD(results, res);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });
});

var j = schedule.scheduleJob('*/6 * * * *', function () {
//app.get("/getcall" , function (req,res) {
  console.log('Today is recognized by Rebecca Black! Unit Head');
  var queryString = "select * from (SELECT a.*,b.n_level,b.s_name,c.n_OT_header_id as id,c.n_application_id,c.s_plant_name,c.s_department,c.s_OT_date,ADDDATE(a.d_created_date, INTERVAL 4 DAY) as next_day FROM tbl_ot_child a, tbl_ot_workflow b, tbl_ot_header c where a.n_child_id=b.n_child_id and a.n_OT_header_id=c.n_OT_header_id and b.n_level='Unit Head' and isNull(b.n_status)) as innertable where next_day <= now()";
  con.query(queryString, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results.length >0){
          //otctrol.auto_approveUnitHead(results, res);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });
});


//csv file upload for speak up // date : 11/02/2023
app.post('/uploadfile_speak', function (req, res) {
    try {

        var uploadss = './uploads/manual_speakup_data';
        if (!fs.existsSync(uploadss)) {
            fs.mkdirSync(uploadss);
        }
        req.pipe(req.busboy); // Pipe it through busboy
        var uploadPath_ = path.join('./uploads/manual_speakup_data'); // Register the upload path

        var fields = {}, files = [];

        req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
            console.log('Field [' + fieldname + ']: value: ' + val);
            fields[fieldname] = val;
        });

        req.busboy.on('file', (fieldname, file, filename) => {




            // if (filename == '' && filename.split('.')[1] != 'csv') *******************OLD SUSHANT CODE*************************
            if (filename == '' && filename['filename'].split('.')[1] != 'csv') {
                console.log("File Not selected or wrong file selected");
                res.send("File not selected or wrong file selected");

            }
            else {
                file.on('end', function () {
                    console.log('File [' + fieldname + '] Finished');
                });

                console.log('Upload of  started'+filename);
                console.log('Upload of  started'+filename['filename']);
                // var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
               // var replaceName = filename['filename'].replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
                  var replaceName = filename.replace(/ /g, "_");
                var filenm = Date.now() + '_' + replaceName;
                //fs.rename(file.path, form.uploadDir + '/' + filenm);
                // Create a write stream of the new file
                files.push({ name: filenm, path: './uploads/manual_speakup_data', oginame: replaceName });

                const fstream = fs.createWriteStream(path.join(uploadPath_, filenm));

                file.pipe(fstream);

                //On finish of the upload
                fstream.on('close', () => {
                    // console.log(fileSize);
                    console.log(`Upload of '${filename}' finished`);
                    const file_path = fstream.path;
                    globalCtrl.add_emp_csv_test_data(req, res,file_path,fields);
                });
            }

        });

    } catch (error) {
        console.log(error);
        res.status(500).send('Error is' + error);
    }
});


app.post('/uploadfile', function (req, res) {
  try {

    var uploadss = './uploads/csv_file';
    if (!fs.existsSync(uploadss)) {
      fs.mkdirSync(uploadss);
    }
    req.pipe(req.busboy); // Pipe it through busboy
    var uploadPath_ = path.join('./uploads/csv_file'); // Register the upload path

    var fields = {}, files = [];
    
    req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields[fieldname] = val;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      // file.on('data', function (data) {
      //     console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      //     // fileSize += data.length;
      // });
      if (filename == '' && filename.split('.')[1] != 'csv') {
        console.log("File Not selected or wrong file selected");
        res.send("File not selected or wrong file selected");

      } else {
        file.on('end', function () {
          console.log('File [' + fieldname + '] Finished');
        });

        console.log(`Upload of '${filename}' started`);
        var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
        var filenm = Date.now() + '_' + replaceName;
        //fs.rename(file.path, form.uploadDir + '/' + filenm);
        // Create a write stream of the new file
        files.push({ name: filenm, path: './uploads/csv_file', oginame: replaceName });

        const fstream = fs.createWriteStream(path.join(uploadPath_, filenm));

        file.pipe(fstream);

        //On finish of the upload
        fstream.on('close', () => {
          // console.log(fileSize);
          console.log(`Upload of '${filename}' finished`);
          const file_path = fstream.path;
          otctrol.add_emp_csv_data(file_path, req, res);
        });
      }

    });

  } catch (error) {
    console.log(error);
    res.status(500).send('Error is' + error);
  }
});

/* ---------------------------------------------------- OT Process END ---------------------------------------------------------- */  


/** ------------------------------------- Supplier Reminder Schedule Start ------------------------------------------- */

var supplir_remider_mail1 = schedule.scheduleJob('*/4 * * * *', function(){
  var Query="SET SESSION group_concat_max_len = 1000000;SELECT * FROM (SELECT a.*,if(a.s_sytem_created=0,a.s_noti_no,a.s_dms_supplr_cmplt_no) as noti_no,getLocationName(a.s_plant) AS Plant,nature_defect(a.s_natur_complnt) AS s_natur_complnts,ADDDATE(a.d_created_date, INTERVAL 7 DAY) AS day_7th,group_concat(b.s_type,',',b.s_file_orignal_name,',',b.s_file_new_name,',',b.s_path SEPARATOR ';') as attachs FROM tbl_qlty_supplir_noti a JOIN sq_view_attch b ON (a.s_noti_no = b.s_noti_no OR a.s_dms_supplr_cmplt_no=b.s_noti_no) WHERE a.n_status = 2 AND b.s_type='customer' group by a.s_dms_supplr_cmplt_no order by a.s_noti_no) as innerTable where day_7th = now()";

  con.query(Query, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results[1].length >0){
	    //supplir_complnt_mail_service.Remindr_7day_supplir(results[1], res);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });

});

var supplir_remider_mail2_old = schedule.scheduleJob('*/7 * * * *', function(){
  var Query="SET SESSION group_concat_max_len = 1000000;SELECT * FROM (SELECT a.*,if(a.s_sytem_created=0,a.s_noti_no,a.s_dms_supplr_cmplt_no) as noti_no,getLocationName(a.s_plant) AS Plant,nature_defect(a.s_natur_complnt) AS s_natur_complnts,ADDDATE(a.d_created_date, INTERVAL 14 DAY) AS day_14th,group_concat(b.s_type,',',b.s_file_orignal_name,',',b.s_file_new_name,',',b.s_path SEPARATOR ';') as attachs FROM tbl_qlty_supplir_noti a JOIN sq_view_attch b ON (a.s_noti_no = b.s_noti_no OR a.s_dms_supplr_cmplt_no=b.s_noti_no) WHERE a.n_status = 2 AND b.s_type='customer' group by a.s_dms_supplr_cmplt_no order by a.s_noti_no) as innerTable where day_14th = now()";

  con.query(Query, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results[1].length >0){
          //supplir_complnt_mail_service.Remindr_14day_supplir(results[1], res);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });

});

var supplir_remider_mail2 = schedule.scheduleJob('*/7 * * * *', function(){
  var Query="SET SESSION group_concat_max_len = 1000000;SELECT * FROM (SELECT a.*,if(a.s_sytem_created=0,a.s_noti_no,a.s_dms_supplr_cmplt_no) as noti_no,getLocationName(a.s_plant) AS Plant,nature_defect(a.s_natur_complnt) AS s_natur_complnts,ADDDATE(a.d_created_date, INTERVAL 14 DAY) AS day_14th,group_concat(b.s_type,',',b.s_file_orignal_name,',',b.s_file_new_name,',',b.s_path SEPARATOR ';') as attachs FROM tbl_qlty_supplir_noti a LEFT JOIN sq_view_attch b ON (a.s_noti_no = b.s_noti_no OR a.s_dms_supplr_cmplt_no=b.s_noti_no) WHERE a.n_status = 2 group by a.s_dms_supplr_cmplt_no order by a.s_noti_no) as innerTable where day_14th = now()";

  con.query(Query, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results[1].length >0){
          //supplir_complnt_mail_service.Remindr_14day_supplir(results[1], res);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });

});

var supplir_remider_mail3 = schedule.scheduleJob('*/9 * * * *', function(){
  var Query="SET SESSION group_concat_max_len = 1000000;SELECT * FROM (SELECT a.*,if(a.s_sytem_created=0,a.s_noti_no,a.s_dms_supplr_cmplt_no) as noti_no,getLocationName(a.s_plant) AS Plant,nature_defect(a.s_natur_complnt) AS s_natur_complnts,ADDDATE(a.d_created_date, INTERVAL 21 DAY) AS day_21th,group_concat(b.s_type,',',b.s_file_orignal_name,',',b.s_file_new_name,',',b.s_path SEPARATOR ';') as attachs FROM tbl_qlty_supplir_noti a JOIN sq_view_attch b ON (a.s_noti_no = b.s_noti_no OR a.s_dms_supplr_cmplt_no=b.s_noti_no) WHERE a.n_status = 2 AND b.s_type='customer' group by a.s_dms_supplr_cmplt_no order by a.s_noti_no) as innerTable where day_21th = now()";

  con.query(Query, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results[1].length >0){
          //supplir_complnt_mail_service.Remindr_21day_supplir(results[1], res);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });

});

/** ------------------------------------- Supplier Reminder Schedule Start ------------------------------------------- */

/* --------------------------------- Customer Reminder mail start ----------------------------------- */

var qlty_mail_15day_reminder = schedule.scheduleJob('*/1 * * * *', function (params) {
  console.log("SUSHANT");
  var queryString = `select s_loc_no,getLocationName(s_loc_no) as Plant_name, count(s_ncp_no) as cnt, coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ("DELETED") then n_status  end), 0) as Clos_Noti_8D, coalesce(count(case when n_status =9 and s_sap_noti_status NOT IN ("DELETED") then n_status end), 0) as Clos_Noti_No8D, coalesce(count(case when n_status =1 and qlty_date_difference(d_cmplt_rcv_date) < 15 then n_status end), 0) as lessthan15, coalesce(count(case when n_status =1 and qlty_date_difference(d_cmplt_rcv_date) > 15 then n_status end), 0) as greterthan15 from tbl_qlt_notifi where s_region= 'AMESA' AND s_year= Year(curdate()) group by s_loc_no order by s_year;Select * from tbl_custqulity_access where S_REGION='AMESA' and (N_TYPE=1 or N_TYPE=2 or N_TYPE=3);SELECT s_ncp_no as 'Notification No',s_cust_name as 'Customer Name', d_cmplt_rcv_date as 'Complaint Date',s_region as 'Region',getLocationName(s_loc_no) as 'Plant Name', s_compl_on_mat_desc as 'Material Name', s_defect_text as 'Complaint Description', if(n_status = 1,'Open','') as 'DMS Status' FROM tbl_qlt_notifi where s_region= 'AMESA' AND s_year= Year(curdate()) AND n_status=1`;
  con.query(queryString, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results[0].length >0){
          // convert JSON array to CSV string
          converter.json2csv(results[2], (err, csv) => {
            if (err) {
                throw err;
            }
            var date = new Date();
            var dates=`${date.getDay()}_${date.getMonth()+1}_${date.getFullYear()}`;
            // print CSV string
            //console.log(csv);

            // write CSV to a file
            fs.writeFileSync(`./uploads/8D_open_noti_AMESA/open_noti_amesa_${dates}.csv`, csv);
            setTimeout(() => {
              //customer_coplantemailService.region_AMESA_mail(results);
            }, 2000);
          });
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });
});

var qlty_mail_15day_reminder2 = schedule.scheduleJob('*/2 * * * *', function (params) {
  //console.log("SUSHANT");
  var queryString = `select s_loc_no,getLocationName(s_loc_no) as Plant_name, count(s_ncp_no) as cnt, coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ("DELETED") then n_status  end), 0) as Clos_Noti_8D, coalesce(count(case when n_status =9 and s_sap_noti_status NOT IN ("DELETED") then n_status end), 0) as Clos_Noti_No8D, coalesce(count(case when n_status =1 and qlty_date_difference(d_cmplt_rcv_date) < 15 then n_status end), 0) as lessthan15, coalesce(count(case when n_status =1 and qlty_date_difference(d_cmplt_rcv_date) > 15 then n_status end), 0) as greterthan15 from tbl_qlt_notifi where s_region= 'AMERICAS' AND s_year= Year(curdate()) group by s_loc_no order by s_year;Select * from tbl_custqulity_access where S_REGION='AMERICAS' and (N_TYPE=1 or N_TYPE=2 or N_TYPE=3);SELECT s_ncp_no as 'Notification No',s_cust_name as 'Customer Name', d_cmplt_rcv_date as 'Complaint Date',s_region as 'Region',getLocationName(s_loc_no) as 'Plant Name', s_compl_on_mat_desc as 'Material Name', s_defect_text as 'Complaint Description', if(n_status = 1,'Open','') as 'DMS Status' FROM tbl_qlt_notifi where s_region= 'AMERICAS' AND s_year= Year(curdate()) AND n_status=1`;
  con.query(queryString, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results[0].length >0){
	  // convert JSON array to CSV string
          converter.json2csv(results[2], (err, csv) => {
            if (err) {
                throw err;
            }
            var date = new Date();
            var dates=`${date.getDay()}_${date.getMonth()+1}_${date.getFullYear()}`;
            // print CSV string
            //console.log(csv);

            // write CSV to a file
            fs.writeFileSync(`./uploads/8D_open_noti_AMERICA/open_noti_america_${dates}.csv`, csv);
            setTimeout(() => {
              //customer_coplantemailService.region_AMERICA_mail(results);
            }, 2000);
          });
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });
});

var qlty_mail_15day_reminder3 = schedule.scheduleJob('*/3 * * * *', function (params) {
  //console.log("SUSHANT");
  var queryString = `select s_loc_no,getLocationName(s_loc_no) as Plant_name, count(s_ncp_no) as cnt, coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ("DELETED") then n_status  end), 0) as Clos_Noti_8D, coalesce(count(case when n_status =9 and s_sap_noti_status NOT IN ("DELETED") then n_status end), 0) as Clos_Noti_No8D, coalesce(count(case when n_status =1 and qlty_date_difference(d_cmplt_rcv_date) < 15 then n_status end), 0) as lessthan15, coalesce(count(case when n_status =1 and qlty_date_difference(d_cmplt_rcv_date) > 15 then n_status end), 0) as greterthan15 from tbl_qlt_notifi where s_region= 'EAP' AND s_year= Year(curdate()) group by s_loc_no order by s_year;Select * from tbl_custqulity_access where S_REGION='EAP' and (N_TYPE=1 or N_TYPE=2 or N_TYPE=3);SELECT s_ncp_no as 'Notification No',s_cust_name as 'Customer Name', d_cmplt_rcv_date as 'Complaint Date',s_region as 'Region',getLocationName(s_loc_no) as 'Plant Name', s_compl_on_mat_desc as 'Material Name', s_defect_text as 'Complaint Description', if(n_status = 1,'Open','') as 'DMS Status' FROM tbl_qlt_notifi where s_region= 'EAP' AND s_year= Year(curdate()) AND n_status=1`;
  con.query(queryString, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results[0].length >0){
	  // convert JSON array to CSV string
          converter.json2csv(results[2], (err, csv) => {
            if (err) {
                throw err;
            }
            var date = new Date();
            var dates=`${date.getDay()}_${date.getMonth()+1}_${date.getFullYear()}`;
            // print CSV string
            //console.log(csv);

            // write CSV to a file
            fs.writeFileSync(`./uploads/8D_open_noti_EAP/open_noti_eap_${dates}.csv`, csv);
            setTimeout(() => {
             // customer_coplantemailService.region_EAP_mail(results);
            }, 2000);
          });
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });
});

var qlty_mail_15day_reminder4 = schedule.scheduleJob('*/4 * * * *', function (params) {
  //console.log("SUSHANT");
  var queryString = `select s_loc_no,getLocationName(s_loc_no) as Plant_name, count(s_ncp_no) as cnt, coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ("DELETED") then n_status  end), 0) as Clos_Noti_8D, coalesce(count(case when n_status =9 and s_sap_noti_status NOT IN ("DELETED") then n_status end), 0) as Clos_Noti_No8D, coalesce(count(case when n_status =1 and qlty_date_difference(d_cmplt_rcv_date) < 15 then n_status end), 0) as lessthan15, coalesce(count(case when n_status =1 and qlty_date_difference(d_cmplt_rcv_date) > 15 then n_status end), 0) as greterthan15 from tbl_qlt_notifi where s_region= 'EUROPE' AND s_year= Year(curdate()) group by s_loc_no order by s_year;Select * from tbl_custqulity_access where S_REGION='EUROPE' and (N_TYPE=1 or N_TYPE=2 or N_TYPE=3);SELECT s_ncp_no as 'Notification No',s_cust_name as 'Customer Name', d_cmplt_rcv_date as 'Complaint Date',s_region as 'Region',getLocationName(s_loc_no) as 'Plant Name', s_compl_on_mat_desc as 'Material Name', s_defect_text as 'Complaint Description', if(n_status = 1,'Open','') as 'DMS Status' FROM tbl_qlt_notifi where s_region= 'EUROPE' AND s_year= Year(curdate()) AND n_status=1`;
  con.query(queryString, function (error, results, res) {
    try {
      if (error) {
        throw error;
      } else {
        if(results[0].length >0){
	   // convert JSON array to CSV string
          converter.json2csv(results[2], (err, csv) => {
            if (err) {
                throw err;
            }
            var date = new Date();
            var dates=`${date.getDay()}_${date.getMonth()+1}_${date.getFullYear()}`;
            // print CSV string
            //console.log(csv);

            // write CSV to a file
            fs.writeFileSync(`./uploads/8D_open_noti_EUROPE/open_noti_europe_${dates}.csv`, csv);
            setTimeout(() => {
              //customer_coplantemailService.region_EUROPE_mail(results);
            }, 2000);
          });
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
  });
});

/* --------------------------------- Customer Reminder mail End ----------------------------------- */


/* ------------------------------- CLIENT QUERIES START ------------------------------------------ */
app.get('/ESS',function(req,res){
  //sess = req.session;
  //if (sess.user_name && sess.pass) {
    res.sendfile('./ESS_ADMIN/public/views/main.html');
  //} else {
    //res.sendfile('./public/index.html');
  //}
})

/* ---------------------------------------------- CLIENT QUERIES END -------------------------------------- */

app.get('/Insurance_policy', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Insurance_policy/insurance_main.html');

    // res.sendfile('./public/views/Insurance_policy/insurance_claim.html');
    //sendfile('./public/views/Insurance_policy/policy_details.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/policy_details', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Insurance_policy/policy_details.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/insurance_claim', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Insurance_policy/insurance_claim.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/view_insur_rprt', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Insurance_policy/View_insur_report.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

/* shweta */

app.get('/renew_policy_details', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Insurance_policy/renew_policy_details.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

/* app.get('/insurance_claim/:id', function (req, res) {
sess = req.session;
if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Insurance_policy/insurance_claim.html');
} else {
  res.sendfile('./public/index.html');
}
})
*/

app.get('/report_insurance_claim', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Insurance_policy/report_insurance_claim.html');

    // res.sendfile('./public/views/Insurance_policy/insurance_claim.html');
    //sendfile('./public/views/Insurance_policy/policy_details.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/insur_surveyor_details', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Insurance_policy/insur_surveyor_details.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/view_policy', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/Insurance_policy/view_policy.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


const newLocal = "/new";
app.use(newLocal, function (req, res, next) {
  console.log("Hi");


  var out =
    'Hello ' +
    req.connection.user +
    '! Your sid is ' +
    req.connection.userSid +
    ' and you belong to following groups:<br/><ul>'
  if (req.connection.userGroups) {
    for (var i in req.connection.userGroups) {
      out += '<li>' + req.connection.userGroups[i] + '</li><br/>\n'
    }
  }
  out += '</ul>' + req.ntlm.UserName;
  //  res.send(out)
  console.log(req.ntlm.UserName);
  if (req.ntlm.UserName != undefined) {
    userid = req.ntlm.UserName;
    console.log(req.ntlm.UserName);
    res.redirect("/login");

  } 

})


/*for production deployment */
/*
app.post("/login", function(req, res) {
console.log(req.body.user+"hi");
var url = "ldap://192.168.10.13:389";
var userPrincipalName = req.body.user+"@esselpropack.esselgroup.com";
var passwd = req.body.paswd;

//  var userPrincipalName = req.body.username"rajesh.tulsiani@esselpropack.esselgroup.com";
//var passwd = "Pass$321";

if (passwd === "") {
res.send("The empty password trick does not work here.");
return ;
}



var url = "ldap://192.168.10.13:389";	
var adClient = ldap.createClient({ url: url,reconnect: false });	

adClient.on('error', function(err) {
console.warn('LDAP connection failed, but fear not, it will reconnect OK', err);

});

// Bind as the user



adClient.bind(userPrincipalName, passwd, function(err) {

if (err != null) {
res.status(200).json("Credential error"); 
} else
{




sql = "SELECT * FROM tbl_employee WHERE S_EMAIL_ID ='" + req.body.user + "'";
con.query(sql, function (err, result, field) {
try {
if (err) throw err;
if (result.length === 0) {
res.send("failed")
} else {
res.status(200).json(result);
sesss = result
}
} catch (err) {
console.log("Json Error : " + err)
var errMess = '';
res.status(200).json({ errMess: err });
}
});
}

});

});	
//ldap authenication//
*/
/** sso authentication */


/**
 * ------------------------------------------
 * 
 var fs= require('fs');
var express = require("express");
var path = require("path");
var bodyParser = require("body-parser");
var methodOverride = require('method-override');
var http = require("http");


var ldap = require('ldapjs');
var methodOverride = require('method-override');
 var app = express();

app.use(bodyParser.json()); // parse application/json
app.use(bodyParser.json({ type: 'application/vnd.api+json' })); // parse application/vnd.api+json as json
app.use(bodyParser.urlencoded({ extended: true })); // parse application/x-www-form-urlencoded

app.use(methodOverride('X-HTTP-Method-Override')); // override with the

app.use(express.static(__dirname + "/www"));

app.listen(5050).on('error', console.log);


app.post("/login", function(req, res) {
	console.log(req.body.user+"hi");
    var url = "ldap://192.168.10.13:389";
    var userPrincipalName = req.body.user+"@esselpropack.esselgroup.com";
    var passwd = req.body.paswd;

  //  var userPrincipalName = req.body.username"rajesh.tulsiani@esselpropack.esselgroup.com";
    //var passwd = "Pass$321";

    if (passwd === "") {
        res.send("The empty password trick does not work here.");
        return ;
    }

 var url = "ldap://192.168.10.13:389";
var adClient = ldap.createClient({ url: url,reconnect: false });

  adClient.on('error', function(err) {
    console.warn('LDAP connection failed, but fear not, it will reconnect OK', err);
});

    // Bind as the user

    adClient.bind(userPrincipalName, passwd, function(err) {
        if (err != null) {
           res.status(200).json("Credential error");
        } else{
res.status(200).json(req.body.user);
}
    });
});

 app.get('/', function(req, res) {
  res.sendfile('./www/index.html');
 });

 app.get('/main', function(req, res) {
    res.sendfile('./www/main.html');
 });


app.post('/login', function(req, res) {
	    var user_name=req.body.user;

		var password=req.body.pass;
		console.log("User name = "+user_name+", password is "+password);
		//res.end("yes");
		//{ $and:[{"user_name":"abhi"},{"pwd":"123"}]})
		db.collection(CONTACTS_COLLECTION).findOne({$and:[{'S_USERID': user_name},{'S_PWD':password}]}, function(err, dta){
				if(dta===null)
				{
				 res.send("failed")
				 console.log('into mongoose findone'+dta);
				}
				else{
					console.log('into mongoose findone'+dta);
					res.send("success")
					}
			});
 });
 -------------------------------------------------------*/
/* var url = "ldap://192.168.10.13:389";
var adClient = ldap.createClient({ url: url, reconnect: false });

adClient.on('error', function (err) {
  console.warn('LDAP connection failed, but fear not, it will reconnect OK', err);
});

adClient.bind(userPrincipalName, passwd, function (err) {
  if (err != null) {
    res.status(200).json("Credential error");
  } else
    res.status(200).json(req.body.user);
});

app.get('/login', function (req, res) {
  //sess = req.session;
  var user_name = req.body.user;
  var pass = "11";

  console.log("User name = " + req.body.user + ", Password is " + pass);
  user_name = user_name.replace("ESSELPROPACK\\", "");
  sql = "SELECT * FROM tbl_employee WHERE S_LOGIN_ID ='" + user_name + "' AND n_status='ACTIVE' ";
console.log(sql);
  con.query(sql, function (err, result, field) {
    try {
      if (err) throw err;
      if (result.length === 0) {
        res.send("failed")
      } else {
        sesss = result;
        res.status(200).json(result);

      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({ errMess: err });
    }
  });
}) */

/*------------------ Original Code-----------------------*/
app.post('/login', function (req, res) {
  sess = req.session;
  var user_name = req.body.user;
  var pass = "11";
console.log(user_name)

  console.log("User name = " + req.body.user + ", Password is " + pass);
  user_name = user_name.replace("ESSELPROPACK\\", "");
console.log(user_name)
  sql = "SELECT * FROM tbl_employee WHERE S_LOGIN_ID ='" + user_name + "' ";
console.log(sql)
  con.query(sql, function (err, result, field) {
    try {
      if (err) throw err;
      if (result.length === 0) {
        res.send("failed")
      } else {
        //  Save login info in session
        sess.user_name = user_name;
        sess.pass = pass;
sesss = result;

        //  Also send result to frontend to store in localStorage
        res.status(200).json({
          redirectTo: sess.redirectTo || '/main',  // send the next path too
          userData: result
        });

        // Optional: clear redirect after sending
        delete sess.redirectTo;
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})
/*--------------------------------------------------------------*/
//sso authentication 

/*for testing deployment 
app.post('/login', function (req, res) {
var user_name = req.body.user;
var pass = "11";

sql = "SELECT * FROM tbl_employee WHERE S_EMAIL_ID ='" + user_name + "'";
con.query(sql, function (err, result, field) {
  try {
    if (err) throw err;
    if (result.length === 0) {
      res.send("failed")
    } else {
      sesss = result;
      res.status(200).json(result);
    }
  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
});
})

*/

app.post('/main', function (req, res) {
  sess = req.session;
  sess.user_name = req.body.user;
  console.log(sess.user_name);
  sess.pass = req.body.pass;
  sess.islglAdmin = sesss[0].N_LEGAL_ADMIN;
  sess.dept = sesss[0].S_DEPT_NAME;
  sess.loc = sesss[0].S_LOCATION;
  sess.N_AUDIT_HEAD = sesss[0].N_AUDIT_HEAD;
  sess.uid = sesss[0].S_EMAIL_ID; // Fix for UID auth mismatch
  res.status(200).json(sesss);
})



app.get('/main', function (req, res) {
  sess = req.session;
//console.log("main");
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/main.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/Speakup', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) 
  {
     //console.log("Speak up");
    res.sendfile('./public/views/speakUp.html');

  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/Speakup_list', function (req, res) 
{
  sess = req.session;
  if (sess.user_name && sess.pass) 
  {
  
    res.sendfile('./public/views/speakUp_list.html');

  } else {
    res.sendfile('./public/index.html');
  }
});


app.get('/194Q_Dash', function (req, res) 
{
  sess = req.session;
  if (sess.user_name && sess.pass) 
  {
  
    res.sendfile('./public/194Q_Dashboard.html');

  } else {
    res.sendfile('./public/index.html');
  }
});


app.get('/main-admin', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    if (sess.islglAdmin == 1) {
      res.sendfile('./public/views/main-admin.html');
    } else {
      res.sendfile('./public/views/main.html');
    }
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/task-main', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/taskMain.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/regultoryAuthorize', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/CNI/views/authorize.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/regulatory_dashboard', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/CNI/views/regulatory_dashboard.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/main-report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.redirect('/task-workflow#/filter-report');
   // res.sendfile('./public/views/reportMain.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/task-workflow', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
   // res.sendfile('./public/LEGAL/views/main-Task-Workflow.html');
    res.sendfile('./public/eAIMS/views/main-Task-Workflow.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/cni-workflow', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/CNI/views/main_cni_form.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/nbd_taskList', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/nbd/nbd_taskList.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/npdtrack_landing_page', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/landing5.html');
  } else {
       res.sendfile('./public/index.html');
  }
});


app.get('/npdtrack', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/npdtrack.html');
  } else {
       res.sendfile('./public/index.html');
  }
});
app.get('/npd_summary', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/npdtrack_summary.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/npdsinglepageprojectview', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/details.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/npd-dashboard', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/npddashboard.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

//for project display
app.get('/npdprojectview', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/npd_project.html');
  } else {
       res.sendfile('./public/index.html');
  }
});



app.get('/npd_admin_option', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/npdtrack_setting.html');
  } else {
       res.sendfile('./public/index.html');
  }
});


app.get('/npd_reginal_admin_option', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/npdtrack_setting_region_admin.html');
  } else {
       res.sendfile('./public/index.html');
  }
});



app.get('/MBR_dash', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/NPD_TRACKING_TOOL/views/npd_mbr_dash.html');
  } else {
       res.sendfile('./public/index.html');
  }
});


// nazneen start
app.post('/customer_complaint_upload', function (req, res) {
  try {
    const uploadDir = './uploads/CustomerComplain/file_uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
 
    req.pipe(req.busboy);
 
    let fields = {}, files = [];
 
    req.busboy.on('field', (fieldname, val) => {
      fields[fieldname] = val;
    });
 
    req.busboy.on('file', (fieldname, file, filename) => {
      if (!filename) {
        return res.status(400).send("No file selected");
      }
 
      const ext = path.extname(filename).toLowerCase();
      if (!['.csv', '.xlsx', '.xls'].includes(ext)) {
        return res.status(400).send("Only CSV, XLS, and XLSX files are allowed");
      }
 
      console.log(`Upload of '${filename}' started`);
 
      const safeName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      const finalName = Date.now() + '_' + safeName;
      const filePath = path.join(uploadDir, finalName);
 
      files.push({ name: finalName, path: filePath, originalName: safeName });
 
      const fstream = fs.createWriteStream(filePath);
      file.pipe(fstream);
 
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        // Call your controller to process CSV/XLS
        CustomerComplaintctrol.add_complaint_csv_data(filePath, req, res, fields);
      });
    });
 
    req.busboy.on('finish', () => {
      console.log("All fields and files processed");
      res.status(200).send('All File uploaded');
    });
 
  } catch (error) {
    console.error(error);
    res.status(500).send('Error: ' + error.message);
  }
});

// nazneen end

const projDashRoutes = require('./routes/project_dashboard/project_dash_Routes');
app.use('/project_dash', projDashRoutes);


app.get('/project_dashboard', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/Project_dashboard/views/projct_dashboard.html');
  // public\Project_dashboard\views\projct_dashboard.html
  } else {
    // Project_dashboard\views\project_dashboard
       res.sendfile('./public/index.html');
  }
});


app.get('/projectview', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/Project_dashboard/views/project_view.html');
  } else {
       res.sendfile('./public/index.html');
  }
});














app.get('/sddmodule', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/SDD/sdd.html');
  } else {
    res.sendfile('./public/index.html');
  }
});


//file upload SDD
app.post('/uploadsddfile', function (req, res) 
{
  try 
  {
    var files = [], fields = {};
    var form = new formidable.IncomingForm();
  
    form.uploadDir = './public/sddfiles';
    form.on('file', function (name, file) {
      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm, (err) => {
        if (err) 
        {
          console.log(err)
        }
        else
        {
  
        }
  
      });
      files.push({ name: filenm, path: '/sddfiles', oginame: replaceName });
    })
  
    form.on('field', function (name, field) {
      fields[name] = field;
    })
  
    form.on('end', function () {
     
      if (fields.mainid!='') 
      {
        dbsddmodulefile.update_sdd(fields, files, req, res, con);

      } else 
      {
        dbsddmodulefile.file_save(fields, files, req, res, con);
      }
    
  
    });

    form.parse(req);
    

  } catch (err) 
  {
    console.log(err)
  }
 
});


/* app.get('/major_dev', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/major_dev/major_dev_process_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
}) */

app.get('/major_dev_process', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/major_dev/major_dev_process.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/major_dev_report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/major_dev/major_dev_report.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/calender_view', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/nbd/week_view.html');
    /* res.sendfile('./public/views/nbd/calender_view.html'); */
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/pricing_main', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/pricing_landing_page.html');
    /* res.sendfile('./public/Pricing_tool/views/main_Pricing_form1.html'); */
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/PricingTool_china', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/main_Pricing_form1.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/PricingTool_china_new', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/main_Pricing_form_china.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
//-------------------code of pricing added on 17-12-18-------------------------------//
app.get('/price_new', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/china_index.html');
    //res.sendfile('./public/Pricing_tool/views/pricing_index.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/price_new/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/china_index.html');
    //res.sendfile('./public/Pricing_tool/views/pricing_index.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
/* app.get('/quotations', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/china/quotations.html');
		//res.sendfile('./public/Pricing_tool/views/pricing_index.html');
  } else {
    res.sendfile('./public/index.html');
  }
}) */
//-------------------------------------------------------------------//
app.get('/ViewPricingDetail/:id', function (req, res) { // http://127.0.0.1:9000/ViewPricingDetail/id?id=90
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/ViewPricingDetail.html');
    /* res.sendfile('./public/Pricing_tool/views/ViewPricingDetail.html'); */
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/PricingTool_usa', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/main_pricing_form_usa_new.html');
    //res.sendfile('./public/Pricing_tool/views/main_Pricing_form_usa.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/ViewPricingDetail_usa_new/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/pricing_usa_new_view.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/PricingTool_poland', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/main_Pricing_form_poland.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/price_poland_view/:id', function (req, res) { // http://127.0.0.1:9000/price_poland_view/id?id=90
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/price_poland_view.html');
    /* res.sendfile('./public/Pricing_tool/views/ViewPricingDetail.html'); */
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/view_china_new/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Pricing_tool/views/view_china_new.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/litigation-epp', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Litigation/views/main_Litigation_manage.html');
  } else {
    res.sendfile('./public/index.html');
  }
})



app.get('/dms', function (req, res) {
  res.redirect('http://192.168.10.62/epdms/out/out.Login.php');
})
/*
app.get('/login', function (req, res) {
sess = req.session;
if (sess.user_name && sess.pass) {
  res.redirect('/main');
} else {
  res.sendfile('./public/index.html');
}
})

app.get('/logout', function (req, res) {
req.session.destroy(function (err) {
  if (err) {
    console.log(err);
  } else {
    res.redirect('/login');
  }
})
})
*/

app.get('/logout', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.redirect('/main');
  } else {
    res.sendfile('./public/index.html');
  }
})

//___________________________ADMIN  Start Hare______________________________________________//

/* PROFILE PAGE*/
app.get('/profile',function(req,res){
  sess = req.session;
  if(sess.user_name && sess.pass){
    res.sendFile(__dirname +'/public/User_Profile/views/profile.html')
  }else{
    res.sendFile(__dirname +'/public/index.html')
  }
})

app.get('/adduser',function(req,res){
  sess = req.session;
  if(sess.user_name && sess.pass){
    res.sendFile(__dirname +'/public/User_Profile/views/add_user.html')
  }else{
    res.sendFile(__dirname +'/public/index.html')
  }
})

app.get('/users',function(req,res){
  sess = req.session;
  if(sess.user_name && sess.pass){
    res.sendFile(__dirname +'/public/User_Profile/views/users.html')
  }else{
    res.sendFile(__dirname +'/public/index.html')
  }
})

app.post('/addprofilepic', function (req, res) {
  try {
    var sql = '';
    var obj={
      queryString:'',
      arr:[]
    };
    var uploadss = './uploads/profile_image';
    if (!fs.existsSync(uploadss)) {
        fs.mkdirSync(uploadss);
    }
    req.pipe(req.busboy); // Pipe it through busboy
    var uploadPath_ = path.join('./uploads/profile_image'); // Register the upload path

    var fields = {},
        files = [],
        fileSize = null;
    var date = new Date();
    req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
        console.log('Field [' + fieldname + ']: value: ' + val);
        fields[fieldname] = val;
    });

    req.busboy.on('file', (fieldname,file, filename) => {
        
        file.on('end', function () {
            console.log('File [' + fieldname + '] Finished');
        });

        console.log(`Upload of '${filename}' started`);
        var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
        var filenm = Date.now() + '_' + replaceName;
        //fs.rename(file.path, form.uploadDir + '/' + filenm);
        // Create a write stream of the new file
        files.push({ name: filenm, path: './uploads/profile_image', oginame: replaceName });

        const fstream = fs.createWriteStream(path.join(uploadPath_, filenm));
        file.pipe(fstream);
        var queryString = '';
        try {
          //On finish of the upload
          fstream.on('close', () => {
            // console.log(fileSize);
            console.log(`Upload of '${filename}' finished`);
            const fpath = '/profile_image' + '/' + filenm;
            var status = '';
            if(Object.getOwnPropertyNames(fields).length == 1 && queryString == ''){
              queryString += "update tbl_employee set S_PROFILE_PATH='"+fpath+"' where N_EMP_AUTO_ID='"+fields.auto_id+"'";
              status = 'pupdated';
            } 
            else if (queryString == '' && fields.user_auto_id == '') {
              queryString += "insert into tbl_employee(S_EMP_NAME,S_EMP_ID,S_DESIGNATION,S_OFFICE,S_DEPT_NAME,S_COMPANY,N_MOBILE_NO,S_EMAIL_ID,S_USER_TYPE,S_REPORTING_1,S_REPORTING_2,S_REPORTING_3,N_MOBILE_NO2,S_GENDER,S_MARRITAL_STATUS,S_PF_NO,S_PAN_NO,N_AADHAR_NO,S_BLOOD_GROUP,S_DOB,S_JOIN_DATE,S_ADDRESS,S_PROFILE_PATH,S_REGION,S_PLANT_NAME) values ('" + fields.ename + "', '" + fields.eid + "','" + fields.designation + "','" + fields.office + "','" + fields.depart + "','" + fields.comp + "','" + fields.mobno + "','" + fields.email + "','" + fields.utype + "','" + fields.report1 + "','" + fields.report2 + "','" + fields.report3 + "','" + fields.mobno2 + "','" + fields.gender + "','" + fields.mstatus + "','" + fields.pfno + "','" + fields.panno + "','" + fields.adno + "','" + fields.bloodgrp + "','" + fields.dob + "','" + fields.jdate + "','" + fields.address + "','" + fpath + "','" + fields.region + "','" + fields.plant + "')";

              status = 'inserted';
            }
            else {
              queryString += "update tbl_employee set S_EMP_NAME='" + fields.ename + "',S_EMP_ID='" + fields.eid + "',S_DESIGNATION='" + fields.designation + "',S_OFFICE='" + fields.office + "',S_DEPT_NAME='" + fields.depart + "',S_COMPANY='" + fields.comp + "',N_MOBILE_NO='" + fields.mobno + "',S_EMAIL_ID='" + fields.email + "',S_USER_TYPE='" + fields.utype + "',S_REPORTING_1='" + fields.report1 + "',S_REPORTING_2='" + fields.report2 + "',S_REPORTING_3='" + fields.report3 + "',N_MOBILE_NO2='" + fields.mobno2 + "',S_GENDER='" + fields.gender + "',S_MARRITAL_STATUS='" + fields.mstatus + "',S_PF_NO='" + fields.pfno + "',S_PAN_NO='" + fields.panno + "',N_AADHAR_NO='" + fields.adno + "',S_BLOOD_GROUP='" + fields.bloodgrp + "',S_DOB='" + fields.dob + "',S_JOIN_DATE='" + fields.jdate + "',S_ADDRESS='" + fields.address + "',S_PROFILE_PATH='" + fpath + "',S_REGION='" + fields.region + "',S_PLANT_NAME='" + fields.plant + "' where N_EMP_AUTO_ID='" + fields.user_auto_id + "'";

              status = 'updated';
            }
            dbqyeryexecute.executeSelect(queryString, con).then(data => {
              if(status === 'inserted'){
                res.send('Data Inserted Successfully');
              } else if(status ==='pupdated'){
                res.send('Profile Photo Updated Successfully');
              } else if(status === 'updated'){
                res.send('Data Updated Successfully');
              }
            })
              .catch(err => {
                res.send(err.message);
              })

          });
        } catch (error) {
          console.log(error);
        }
       
    });

  } catch (error) {
    console.log(error);
    res.status(500).send('Error is'+error);
  }
});

/* PROFILE PAGE END*/

app.get('/DisplayUsers', function (req, res) {
  var queryString = "SELECT * FROM tbl_employee";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });

})

app.get("/getReportingEMPEmailId", function (req, res) {
  var queryString = "SELECT `S_EMAIL_ID` FROM `tbl_employee`";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})


app.get("/get_user_by_id/:id", function (req, res) {
  var queryString = "select  S_EMP_ID, S_EMP_NAME,	S_DEPT_NAME, S_EMAIL_ID, S_REPORTING_1 ,S_REPORTING_2 , S_REPORTING_3	,	S_LOCATION, S_PASS,	N_MOBILE_NO, 	S_DESIGNATION,a.N_GROUP_AUTO_ID as N_GROUP_AUTO_ID,b.S_GROUP_NAME as  S_GROUP_NAME from tbl_employee a,tbl_group b where a.N_GROUP_AUTO_ID=b.N_GROUP_AUTO_ID and N_EMP_AUTO_ID ='" + req.params.id + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

app.post('/CrerateUser', function (req, res) {

  var queryString = "INSERT INTO tbl_employee(S_EMP_ID,S_EMP_NAME,S_DEPT_NAME,S_EMAIL_ID,S_REPORTING_1, S_REPORTING_2 ,S_REPORTING_3,S_LOCATION,S_PASS,N_MOBILE_NO,S_DESIGNATION , N_GROUP_AUTO_ID) VALUES('" + req.body.S_EMP_ID + "', '" + req.body.S_EMP_NAME + "','" + req.body.S_DEPT_NAME + "','" + req.body.S_EMAIL_ID + "','" + req.body.S_REPORTING_1 + "','" + req.body.S_REPORTING_2 + "','" + req.body.S_REPORTING_3 + "','" + req.body.S_LOCATION + "','" + req.body.S_PASS + "','" + req.body.N_MOBILE_NO + "','" + req.body.S_DESIGNATION + "'," + req.body.N_GROUP_AUTO_ID + ")";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(200).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });

    }
  });

})



app.put("/updatUser/:id", function (req, res) {

  var queryString = "UPDATE tbl_employee SET S_EMP_NAME='" + req.body.S_EMP_NAME + "', S_DEPT_NAME='" + req.body.S_DEPT_NAME + "',	S_EMAIL_ID='" + req.body.S_EMAIL_ID + "'  ,S_REPORTING_1='" + req.body.S_REPORTING_1 + "'    ,S_REPORTING_2	='" + req.body.S_REPORTING_2 + "'     ,S_REPORTING_3='" + req.body.S_REPORTING_3 + "' , S_LOCATION='" + req.body.S_LOCATION + "' ,N_MOBILE_NO='" + req.body.N_MOBILE_NO + "',S_PASS='" + req.body.S_PASS + "', S_DESIGNATION='" + req.body.S_DESIGNATION + "' , S_EMP_ID = '" + req.body.S_EMP_ID + "' , N_GROUP_AUTO_ID = " + req.body.N_GROUP_AUTO_ID + " WHERE N_EMP_AUTO_ID = " + req.params.id + "";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})

// Delete The User record
app.delete("/deleteUser/:id", function (req, res) {
  var queryString = "DELETE FROM `tbl_employee` WHERE N_EMP_AUTO_ID = " + req.params.id;

  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });

})
// Delete Group
app.delete("/deleteGroup/:id", function (req, res) {
  var queryString = "DELETE FROM `tbl_group` WHERE `N_GROUP_AUTO_ID` = " + req.params.id;

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})


// Delete Authorization
app.delete("/deleteauthorization/:id", function (req, res) {
  var queryString = "DELETE FROM `tbl_authorization` WHERE `S_AUTH_ID` = " + req.params.id;

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }

    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})
// Group save
app.post('/saveGroup', function (req, res) {
  var queryString = "INSERT INTO tbl_group(S_GROUP_ID,S_GROUP_NAME) VALUES('" + req.body.S_GROUP_ID + "', '" + req.body.S_GROUP_NAME + "')";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})

//get Group List;


app.get('/grpLists', function (req, res) {
  var queryString = "SELECT * FROM  tbl_group";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})
// get Grp by iD

app.get("/getGrpById/:id", function (req, res) {
  var queryString = "select * from tbl_group where N_GROUP_AUTO_ID ='" + req.params.id + "'";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})
//UPDATE A NEW RECORD 

app.put("/updatGroup/:id", function (req, res) {
  var queryString = "UPDATE  tbl_group SET S_GROUP_ID='" + req.body.S_GROUP_ID + "', S_GROUP_NAME='" + req.body.S_GROUP_NAME + "' WHERE N_GROUP_AUTO_ID = " + req.params.id + "";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})

app.get('/Displayauthorization', function (req, res) {
  var queryString = "SELECT * FROM tbl_authorization";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }

    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})


/* app.post('/saveTask', function (req, res) {
var sdt = req.body.D_DUE_DATE.substr(0, 10);
var queryString1 = "INSERT INTO tbl_task(S_TASK_NAME,D_CREATED_DATE,D_DUE_DATE,S_TASK_DESP,S_OWNER_BY , S_STATUS , S_TYPE_USER) VALUES('" + req.body.S_TASK_NAME + "', NOW(),'" + sdt + "','" + req.body.S_TASK_DESP + "','" + req.body.S_OWNER_BY + "' ,' Pending' ,'" + req.body.S_TYPE_USER + "')";
con.query(queryString1, function (error, results) {
  try {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
});
})
*/
// get Task againts Login Emailod And TAsk id
app.post('/getTaskByEmailid', function (req, res) {
  var queryString = "SELECT a.*  ,b.*,CASE a.S_TYPE_USER " +
    "when 'G'  then getGroupName(b.S_ASSIGN_NAME) " +
    "when 'I'  then b.S_ASSIGN_NAME " +

    "END as S_ASSIGN_NAME " +
    " from tbl_task a, tbl_task_assigner b WHERE a.`S_TASK_ID`='" + req.body.taskId + "' AND b.S_TASK_ID =  a.S_TASK_ID  ";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
        //  console.log(results[0])
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})


// get Task Attchment againts Login Emailod And TAsk id
app.post('/getTaskAttchmentByEmailid', function (req, res) {
  var queryString = "SELECT * from tbl_task_attechment  WHERE `S_TASK_ID`='" + req.body.taskId + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})


// get Task Caomments againts Login Emailod And TAsk id
app.post('/getTaskCammntByEmailid', function (req, res) {
  var queryString = "SELECT * from tbl_task_comment  WHERE `S_TASK_ID`='" + req.body.taskId + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})


// list of tasks
//assign new task
app.post('/assigntask', function (req, res) {
  var queryString = "SELECT a.*  ,b.* from tbl_task a, tbl_task_assigner b WHERE a.`S_TASK_ID`=b.S_TASK_ID AND b.S_ASSIGN_NAME ='" + req.body.emailid + "' and b.S_TYPE_USER='I'  AND S_STATUS <> 'Approve'";

  /*UNION SELECT a.*  ,b.* from tbl_task a, tbl_task_assigner b WHERE a.`S_TASK_ID`=b.S_TASK_ID AND .S_TYPE_USER='G' and S_STATUS <> 'Approve' AND b.S_ASSIGN_NAME IN (SELECT N_GROUP_AUTO_ID from tbl_employee where S_EMAIL_ID='" + req.body.emailid + "') ";*/
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})








//gettaskFromTask_tbl

app.post('/gettaskFromTask_tbl', function (req, res) {
  var queryString = "SELECT MAX(S_TASK_ID) AS maxTaskId FROM `tbl_task` WHERE `S_OWNER_BY` ='" + req.body.emailId + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

//SELECT DATEDIFF(NOW(),'2017-12-17 09:12:20')
app.post('/gettaskFilter', function (req, res) {
  var queryString = "SELECT  *  FROM `tbl_filter` WHERE `OWNER_` ='" + req.body.emailId + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})


app.post('/getTaskByFilter', function (req, res) {
  var queryString = "SELECT  *  FROM vw_task_wf_detail WHERE S_OWNER_BY ='" + req.body.ownerId + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})

app.get("/authorization_by_id/:id", function (req, res) {
  var queryString = "select * from tbl_authorization  where S_AUTH_ID ='" + req.params.id + "'";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }

    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

app.post('/SaveAuthorization', function (req, res) {
  var queryString = "INSERT INTO tbl_authorization(S_AUTH_TYPE,S_PERMISSION,S_RESOURCE_ID,S_GRUP_AND_USER) VALUES('" + req.body.S_AUTH_TYPE + "', '" + req.body.S_PERMISSION + "','" + req.body.S_RESOURCE_ID + "','" + req.body.S_GRUP_AND_USER + "')";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

app.put("/updateauthorization/:id", function (req, res) {
  var queryString = "UPDATE tbl_authorization SET S_AUTH_TYPE='" + req.body.S_AUTH_TYPE + "', S_PERMISSION='" + req.body.S_PERMISSION + "',	S_GRUP_AND_USER='" + req.body.S_GRUP_AND_USER + "'  ,S_RESOURCE_ID='" + req.body.S_RESOURCE_ID + "'  WHERE S_AUTH_ID = '" + req.body.S_AUTH_ID + "'";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }

    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})


// update Task from section 3

app.put("/updateTaskFromSection3_/:id", function (req, res) {

  var sdt = req.body.D_DUE_DATE.substr(0, 10);

  var queryString = "UPDATE tbl_task SET S_STATUS='" + req.body.S_STATUS + "',	N_PRIORITY = " + req.body.N_PRIORITY + " , D_DUE_DATE = '" + sdt + "' WHERE  S_TASK_ID = '" + req.params.id + "' ";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        saveLog(req.body.S_TASK_ID, req.body.S_OWNER_BY, 'Updated');
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

// save Attachment section3

app.post('/saveAttachment', function (req, res) {
  var queryString = "INSERT INTO tbl_task_attechment (S_ATTACHMENT_FILE, S_ATTACHMENT_FILE_NAME,S_ATTACHMENT_MIME_TYPE,S_TASK_ID , S_OWNER_BY) VALUES('" + req.body.S_ATTACHMENT_FILE + "', '" + req.body.S_ATTACHMENT_FILE_NAME + "','" + req.body.S_ATTACHMENT_MIME_TYPE + "','" + req.body.S_TASK_ID + "', '" + req.body.S_OWNER_BY + "')";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        saveLog(req.body.S_TASK_ID, req.body.S_OWNER_BY, req.body.S_ATTACHMENT_FILE_NAME + ' :File attached');
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})
//User Record In dropdown in section 3


app.get("/getEpmDetail", function (req, res) {
  var queryString = "SELECT `S_EMP_NAME`,`S_EMAIL_ID` FROM `tbl_employee`";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})


app.get("/getEpmDetailByids", function (req, res) {

  var queryString = "SELECT S_GROUP_NAME as  S_EMP_NAME ,N_GROUP_AUTO_ID as S_EMAIL_ID FROM tbl_group ";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

app.get("/getdatafile/:S_TASK_ID", function (req, res) {
  var queryString = "SELECT S_ATTACHMENT_FILE , S_ATTACHMENT_FILE_NAME   FROM `tbl_task_attechment` WHERE S_TASK_ID = '" + req.params.S_TASK_ID + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {

      res.status(201).json(results);
    }
  });
})

// save Assign form detailin section 3

app.post('/saveAssign', function (req, res) {
  var queryString = "INSERT INTO tbl_task_assigner (S_TASK_ID, S_ASSIGN_NAME,S_TYPE_USER,S_REMARK , S_OWNER_BY) VALUES('" + req.body.S_TASK_ID + "', '" + req.body.S_ASSIGN_NAME + "','" + req.body.S_TYPE_USER + "','" + req.body.S_REMARK + "', '" + req.body.S_OWNER_BY + "')";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})


//history in section 3
function saveLog(taskid, uid, desc) {
  console.log("hi save log");
  var queryString = "INSERT INTO tbl_task_log(S_TASK_ID,S_BY_ID,S_DESC,D_CREATED_DATE) VALUES ('" + taskid + "','" + uid + "','" + desc + "',CURDATE())";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      null;
    }
  });
}

// Save comments in section form 3

app.post('/saveComment', function (req, res) {
  var queryString = "INSERT INTO tbl_task_comment (S_TASK_ID, S_COMMENT,S_COMMENTED_BY ) VALUES('" + req.body.S_TASK_ID + "', '" + req.body.S_COMMENT + "', '" + req.body.S_OWNER_BY + "')";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      saveLog(req.body.S_TASK_ID, req.body.S_OWNER_BY, 'Comment :' + req.body.S_COMMENT);
      res.status(201).json(results);
    }
  });
})

// Get history by task id

app.get("/gethistoryByTaskId/:S_TASK_ID", function (req, res) {
  var queryString = "SELECT `S_BY_ID`,`S_DESC`,`D_CREATED_DATE` FROM `tbl_task_log` WHERE `S_TASK_ID`='" + req.params.S_TASK_ID + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {

      res.status(201).json(results);
    }
  });
})


// autho


app.post('/saveWorkFlowUser', function (req, res) {
  var queryString = "INSERT INTO tbl_workflow_map_master(S_WORKFLOW_MAP_NAME,S_WORKFLOW_MAP_LOCATION,N_REPORTING_ELG,N_ANOTHER_ELG , S_OWNER_BY , S_WORKFLOW_NOTIFICATION_DAYS) VALUES('" + req.body.S_WORKFLOW_MAP_NAME + "', '" + req.body.S_WORKFLOW_MAP_LOCATION + "' , " + req.body.N_REPORTING_ELG + " ," + req.body.N_ANOTHER_ELG + " , '" + req.body.S_OWNER_BY + "'  , '" + req.body.S_WORKFLOW_NOTIFICATION_DAYS + "')";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

// get Marp Reporting Details 

app.get("/getWorkMapreportingDetails/:id", function (req, res) {
  var queryString = "select S_REPORTING_NAME,N_LEVEL,S_REPORTING_TAG , S_CONDITION from tbl_workflow_reporting_master where S_WORKFLOW_MAP_ID ='" + req.params.id + "'";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

// Delete From Reporting 
// Delete Group
app.post("/searchFromReportingMaster", function (req, res) {
  var queryString = "SELECT `N_WORKFLOW_REPORTING_ID` FROM `tbl_workflow_reporting_master` WHERE `S_WORKFLOW_MAP_ID` ='" + req.body.workmapid + "'  AND  `S_REPORTING_NAME` ='" + req.body.id.S_REPORTING_NAME + "' AND `N_LEVEL`= " + req.body.id.N_LEVEL + "  AND  `S_REPORTING_TAG` ='" + req.body.id.S_REPORTING_TAG + "'";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})
// delete 
app.delete("/deleteFromReportingMaster/:id", function (req, res) {
  var queryString = "DELETE FROM `tbl_workflow_reporting_master` WHERE  `N_WORKFLOW_REPORTING_ID` = " + req.params.id;

  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });

})
// get Current  WorkFlow MAp Id 
app.post('/getWorkFlowSqnId', function (req, res) {
  var queryString = "SELECT MAX(`S_WORKFLOW_MAP_ID`) AS maxWorkFlowMapId FROM `tbl_workflow_map_master` WHERE `S_OWNER_BY` = '" + req.body.emailId + "' AND S_WORKFLOW_MAP_NAME = '" + req.body.workFlowName + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

// save Repoting Detail by using WOrkflow MAp Id

app.post('/saveReportingDetails', function (req, res) {

  var queryString = "INSERT INTO `tbl_workflow_reporting_master`(`S_WORKFLOW_MAP_ID`, `S_REPORTING_NAME`, `N_LEVEL`, `S_REPORTING_TAG` , S_CONDITION) VALUES ";
  for (i = 0; i < req.body.reportDetails.length; i++) {
    queryString += "('" + req.body.workflowId + "' , '" + req.body.reportDetails[i].S_REPORTING_NAME + "' , " + req.body.reportDetails[i].N_LEVEL + " , '" + req.body.reportDetails[i].S_REPORTING_TAG + "', '" + req.body.reportDetails[i].S_CONDITION + "')";
    if (i < (req.body.reportDetails.length - 1)) {
      queryString += ",";
    }
  }

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})


// save Repoting Detail by using WOrkflow MAp Id

app.put('/updateReportingDetails/:id', function (req, res) {
  var queryString = "SELECT `S_REPORTING_NAME`, N_LEVEL FROM `tbl_workflow_reporting_master` WHERE  `S_WORKFLOW_MAP_ID`=" + req.params.id;
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        // console.log(results)
        for (i = 0; i < req.body.reportDetails.length; i++) {
          if (results[i] != undefined) {
            if (results[i].S_REPORTING_NAME == req.body.reportDetails[i].S_REPORTING_NAME) {

              var queryString_ = "UPDATE `tbl_workflow_reporting_master` SET S_REPORTING_NAME ='" + req.body.reportDetails[i].S_REPORTING_NAME + "', S_REPORTING_TAG ='" + req.body.reportDetails[i].S_REPORTING_TAG + "' , S_CONDITION ='" + req.body.reportDetails[i].S_CONDITION + "' , N_LEVEL = " + req.body.reportDetails[i].N_LEVEL + " WHERE S_WORKFLOW_MAP_ID =" + req.params.id;

              con.query(queryString_, function (error, results) {
                try {
                  if (error) {
                    throw error;
                  } else {
                    //  console.log(results);
                  }
                } catch (err) {
                  console.log("Json Error : " + err)
                  var errMess = '';
                  res.status(200).json({
                    errMess: err
                  });
                }
              });
            } else {

              var queryString__ = "INSERT INTO `tbl_workflow_reporting_master`(`S_WORKFLOW_MAP_ID`, `S_REPORTING_NAME`, `N_LEVEL`, `S_REPORTING_TAG` , S_CONDITION) VALUES ('" + req.params.id + "' , '" + req.body.reportDetails[i].S_REPORTING_NAME + "'," + req.body.reportDetails[i].N_LEVEL + " , '" + req.body.reportDetails[i].S_REPORTING_TAG + "' , '" + req.body.reportDetails[i].S_CONDITION + "');"
              get__(queryString__)
            }
          } else {
            var queryString__ = "INSERT INTO `tbl_workflow_reporting_master`(`S_WORKFLOW_MAP_ID`, `S_REPORTING_NAME`, `N_LEVEL`, `S_REPORTING_TAG`, S_CONDITION) VALUES ('" + req.params.id + "' , '" + req.body.reportDetails[i].S_REPORTING_NAME + "'," + req.body.reportDetails[i].N_LEVEL + " , '" + req.body.reportDetails[i].S_REPORTING_TAG + "' , '" + req.body.reportDetails[i].S_CONDITION + "');"
            get__(queryString__)
          }
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

function get__(queryString) {
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        //  console.log(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
}


// delete WorkMap Details
// Delete Group
app.delete("/deleteworkflow/:id", function (req, res) {
  var queryString = "DELETE FROM `tbl_workflow_map_master` WHERE `S_WORKFLOW_MAP_ID` = " + req.params.id;

  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });

})

app.delete("/deleteReportingDetails/:id", function (req, res) {
  var queryString = "DELETE FROM `tbl_workflow_reporting_master` WHERE `S_WORKFLOW_MAP_ID` = " + req.params.id;

  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });

})


//save authorization

app.get('/getWorkflow', function (req, res) {
  var queryString = "SELECT * FROM `tbl_workflow_map_master` ";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });

})



app.get("/gey-work-flow-by-id/:id", function (req, res) {
  var queryString = "select * from tbl_workflow_map_master where S_WORKFLOW_MAP_ID ='" + req.params.id + "'";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})


app.put("/update-workflow/:id", function (req, res) {

  var queryString = "UPDATE tbl_workflow_map_master SET S_WORKFLOW_MAP_NAME='" + req.body.S_WORKFLOW_MAP_NAME + "', S_WORKFLOW_MAP_LOCATION='" + req.body.S_WORKFLOW_MAP_LOCATION + "',	S_WORKFLOW_MAP_REPORTING_1	='" + req.body.S_WORKFLOW_MAP_REPORTING_1 + "'  ,S_WORKFLOW_MAP_REPORTING_2='" + req.body.S_WORKFLOW_MAP_REPORTING_2 + "' , S_WORKFLOW_MAP_REPORTING_3	='" + req.body.S_WORKFLOW_MAP_REPORTING_3 + "'  ,S_WORKFLOW_MAP_TEAM	='" + req.body.S_WORKFLOW_MAP_TEAM + "' , S_WORKFLOW_MAP_TEAM	='" + req.body.S_WORKFLOW_MAP_TEAM + "'   WHERE S_WORKFLOW_MAP_ID = '" + req.body.S_WORKFLOW_MAP_ID + "'";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})

app.post('/Type_of_aggrement', function (req, res) {

  var queryString = "INSERT INTO tbl_agreement_type_master(S_TYPE_OF_AGREMENT,S_AGREEMENT_TYPE,S_AGREEMENT_FILE,S_AGREEMENT_FILE_NAME) VALUES('" + req.body.S_TYPE_OF_AGREMENT + "','" + req.body.S_AGREEMENT_TYPE + "','" + req.body.S_AGREEMENT_FILE + "', '" + req.body.S_AGREEMENT_FILE_NAME + "')";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})

// Save  a Start Process 


/* app.post('/saveProcess', function (req, res) {
var queryString = "INSERT INTO tbl_workflow_legal(S_PURPOSE,S_TENURE,S_WORKFLOW_NAME , D_END_DATE , D_START_DATE) VALUES('" + req.body.S_PURPOSE + "','" + req.body.S_TENURE + "', '" + req.body.S_WORKFLOW_NAME + "' , '" + req.body.D_END_DATE + "'  , '" + req.body.D_START_DATE + "')";
con.query(queryString, function (error, results) {
  if (error) {
    throw error;
  } else {
    res.status(201).json(results);
  }
});

})
*/

app.post('/deleteAggreRec', function (req, res) {
  var queryString = "Delete FROM `tbl_agreement_type_master` WHERE `N_AGREEMENT_TYPE_ID` = '" + req.body.id + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})



//___________________________ADMIN  end Hare______________________________________________//

// Get Expense WorkFLow Map Details
/* app.post('/getLegalWorkflowMAPDetailEX', function (req, res) {
var queryString = "SELECT S_REPORTING_NAME FROM `tbl_workflow_reporting_master` WHERE `S_WORKFLOW_MAP_ID` ='" + req.body.workflowMapId + "' AND S_LOCATION='" + req.body.loc + "'";
con.query(queryString, function (error, results) {
  try {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
});
})
*/


/// __ THIS IS TASKLIST Start____//
app.post('/getMyAssignTask', function (req, res) {
  console.log("inside me");
  var queryString = "SELECT * FROM tbl_task WHERE S_OWNER_BY ='" + req.body.emailid + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

//___________________________Legal WOrk flow Start Hare______________________________________________//

// Save Leagl WorkFlow Attachment
app.post('/saveWorklowLegalAttchmnt', function (req, res) {
  try {
    var flg = req.body.legalWorkflow.N_ASSIGN_FLAG == undefined ? 0 : req.body.legalWorkflow.N_ASSIGN_FLAG;
    var assignworkid = req.body.legalWorkflow.N_ASSIGN_BY_WORKFLOW_ID == undefined ? 0 : req.body.legalWorkflow.N_ASSIGN_BY_WORKFLOW_ID;

    console.log("lAST CALL");

    var intm = "",
      assigner = "";
    if (req.body.legalWorkflow.S_INTIMATION_NAME != undefined || req.body.legalWorkflow.S_INTIMATION_NAME != null) {
      intm = req.body.legalWorkflow.S_INTIMATION_NAME;
    }

    if (req.body.legalWorkflow.N_STATUS > 0) {
      var loginId = req.body.S_UPLOADED_BY;
      if (req.body.legalWorkflow.N_ASSIGN_FLAG == 1 && req.body.legalWorkflow.N_ASSIGN_BY_WORKFLOW_ID) {
        var flag = 'assignToLegalhead';
        var emails = req.body.emailId;
        console.log("Mail to Leagl Approval : " + emails);
      } else {
        if (req.body.legalWorkflow.N_APPROVAL_STATUS == 1) {
          var flag = 'LegalToOwner';
          var emails = req.body.legalWorkflow.S_OWNER_BY;
          console.log("Mail to Owner : " + emails);
        } else {
          var flag = 'Approval';
          var emails = req.body.legalWorkflow.S_APPROVAL_ID;
          console.log("Mail to Approver ID : " + emails);
        }
      }

      legalEmail.trg_mail_to_legal(req.body.S_WORKFLOW_ID, req.body.legalWorkflow.S_TYPE_OF_AGREMENT, req.body.legalWorkflow.S_OTHER_PARTY_NAME, req.body.legalWorkflow.S_APPROVAL_ID, req.body.legalWorkflow.S_OWNER_REMARK, req.body.legalWorkflow.S_OWNER_BY, emails, req.body.legalWorkflow.S_REMARK, loginId, '', '', intm, flag);

      res.status(201).json({
        results: "Okay this is all good"
      });
    } else {
      if (req.body.legalWorkflow.S_NEW_ASSIGNER != undefined || req.body.legalWorkflow.S_NEW_ASSIGNER != null) {
        //do add assigner here..
        assigner = req.body.legalWorkflow.S_NEW_ASSIGNER;
        var emails = assigner;
        console.log("Mail to Assigner : " + emails);
        var flag = 'assign';
        var loginId = req.body.S_UPLOADED_BY;
        legalEmail.trg_mail_to_legal(req.body.S_WORKFLOW_ID, req.body.legalWorkflow.S_TYPE_OF_AGREMENT, req.body.legalWorkflow.S_OTHER_PARTY_NAME, req.body.legalWorkflow.S_APPROVAL_ID, req.body.legalWorkflow.S_OWNER_REMARK, req.body.legalWorkflow.S_OWNER_BY, emails, req.body.legalWorkflow.S_REMARK, loginId, '', '', intm, flag);
        res.status(201).json({
          results: "Okay this is all good"
        });
      }
    }
  } catch (err) {
    console.log("Json Error : " + err);
  }
})


// UPdate Status In tbl_workflow _legal in Legalworkflow 
app.post('/updateRecordLegalTbl', function (req, res) {

  var S_INTIMATION_NAME = req.body.S_INTIMATION_NAME == undefined ? '' : req.body.S_INTIMATION_NAME;
  var S_BEHALF_OF = req.body.legalWorkflow.S_BEHALF_OF == undefined ? '' : req.body.legalWorkflow.S_BEHALF_OF;
  if (req.body.N_LEVEL == undefined) {
    var queryString = "UPDATE `tbl_workflow_legal` SET S_BEHALF_OF  = '" + S_BEHALF_OF + "' ,  N_STATUS = " + req.body.N_STATUS + ",N_PROCESS_TAG=0 , S_INTIMATION_NAME = '" + S_INTIMATION_NAME + "' WHERE S_WORKFLOW_ID = '" + req.body.S_WORKFLOW_ID + "'";
  } else {
    var queryString = "UPDATE `tbl_workflow_legal` SET  S_BEHALF_OF  = '" + S_BEHALF_OF + "' ,N_PROCESS_TAG=0 , N_STATUS = " + req.body.N_LEVEL + " , S_INTIMATION_NAME = '" + S_INTIMATION_NAME + "'  WHERE S_WORKFLOW_ID = '" + req.body.S_WORKFLOW_ID + "'";

  }
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        if (req.body.N_STATUS == 0) {
          var loginId = req.body.emailId;
          legalEmail.trg_mail_to_legal(req.body.S_WORKFLOW_ID, req.body.legalWorkflow.S_AGREEMENT_TYPE, req.body.legalWorkflow.S_OTHER_PARTY_NAME, req.body.legalWorkflow.S_APPROVAL_ID, req.body.legalWorkflow.S_OWNER_REMARK, req.body.emailId, req.body.leglhed[0].S_REPORTING_NAME, loginId, '', '', '', '');
          res.status(201).json(results);
        } else if (req.body.legalWorkflow.S_NEW_ASSIGNER != undefined || req.body.legalWorkflow.S_NEW_ASSIGNER != null) {
          addAssignerdata(req.body, res);
          res.status(201).json(results);
        } else {
          getRecordFroUpdate(req.body, res)
          res.status(201).json(results);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

function getRecordFroUpdate(data, res) {
  if (data.legalWorkflow.N_ASSIGN_BY_WORKFLOW_ID == 0);
  var legalid = '';
  legalid = data.legalWorkflow.S_APPROVAL_NAME == "LEGAL-GROUP" ? data.emailId : '';
  var queryString = "UPDATE `tbl_workflow_assigner` SET N_STATUS =  " + data.N_STATUS + ", S_REMARK = '" + dbValidation.replace(data.S_REMARK) + "',D_UPDATE_DATE=now() ,S_LG_APPROVED_BY = '" + legalid + "'   WHERE S_WORKFLOW_ID = '" + data.S_WORKFLOW_ID + "' AND (S_APPROVAL_NAME =  '" + data.emailId + "'  OR S_APPROVAL_NAME  IN(select S_GROUP_NAME from tbl_group where  N_GROUP_AUTO_ID in (select N_GROUP_AUTO_ID from tbl_employee where s_email_id= '" + data.emailId + "' ))) AND N_LEVEL = " + data.N_LEVEL

  // This query will help to update the group Member's Status  
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {

        var queryString = "UPDATE `tbl_workflow_legal` SET S_PENDING_WITH = '" + data.S_WORKFLOW_ID + "'  ,N_PROCESS_TAG=0 WHERE S_WORKFLOW_ID = '" + data.S_WORKFLOW_ID + "'";
        con.query(queryString, function (error, results) {
          console.log("Why This query is used here.");
        });
      }
    } catch (err) {
      console.log("Json Error : " + err);
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
}


//make it function and call this funtion in updatelegalworkflow...
function addAssignerdata(data, res) {
  try {
    var queryString_ = ''; //"UPDATE `tbl_workflow_assigner` SET ";
    var queryString = '';
    var req = '';
    var update = 0;
    for (i = 0; i < data.reportingLists.length; i++) {
      var level = '';
      var queryString_ = '';
      var queryString = '';

      level = data.N_LEVEL + i + 1;

      if (data.reportingLists.indexOf('LEGAL-GROUP') <= i) { //
        if ('LEGAL-GROUP' == data.reportingLists[i]) {
          if (update == 0) {
            update = 1;

            queryString_ = "UPDATE `tbl_workflow_assigner` SET  N_STATUS = 2 ,D_UPDATE_DATE = now(),S_REMARK='" + dbValidation.replace(data.S_REMARK) + "', S_LG_APPROVED_BY = '" + data.emailId + "'  WHERE N_WORKFLOW_ASSIGN_ID = '" + data.assied_by + "';";

            var insertqueryString = "INSERT INTO `tbl_workflow_assigner`(`S_WORKFLOW_ID`, `S_APPROVAL_NAME`, `N_STATUS`, `N_LEVEL`, `S_TAG`) VALUES('" + data.S_WORKFLOW_ID + "' , '" + data.reportingLists[i] + "', 0 , " + level + ",'" + data.S_TAG + "' ); ";
            get_(insertqueryString, req, res);
          }
        } else {
          queryString_ = "UPDATE `tbl_workflow_assigner` SET  N_STATUS = 0 , N_LEVEL = " + level + ",D_UPDATE_DATE = now(),S_REMARK='" + dbValidation.replace(data.S_REMARK) + "' , S_LG_APPROVED_BY = '" + data.emailId + "' WHERE S_WORKFLOW_ID = '" + data.S_WORKFLOW_ID + "' AND S_APPROVAL_NAME = '" + data.reportingLists[i] + "';";
        }
        con.query(queryString_, function (error, result) {
          try {
            if (error) {
              throw error;
            } else {
              console.log("Query is executed.");
            }
          } catch (err) {
            console.log("Json Error : " + err)
            var errMess = '';
            res.status(200).json({
              errMess: err
            });
          }
        });
      } else {
        queryString = "INSERT INTO `tbl_workflow_assigner`(`S_WORKFLOW_ID`, `S_APPROVAL_NAME`, `N_STATUS`, `N_LEVEL` , N_ASSIGN_FLAG , N_ASSIGN_BY_WORKFLOW_ID , S_TAG ) VALUES('" + data.S_WORKFLOW_ID + "' , '" + data.reportingLists[i] + "', 0 , " + level + " , 1 ,'" + data.assied_by + "','Assigner' ); ";
        get_(queryString, req, res); // function
      }
    }
  } catch (err) {
    console.log("error : " + err);
  }
}

function get_(queryString, req, res) {
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        if (resid == 1) {
          res.status(200).json(results);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
}

//___________________________Legal WOrk flow End Hare______________________________________________//
//___________________________Expense Reimbursement flow Start Hare___________________________________//


app.post('/updateRecordExpenseTbl', function (req, res) {
  var sts = req.body.N_LEVEL;
  if (req.body.S_TAG == 'Accounts Dept') {
    sts = 91;
  } else {
    sts = req.body.N_STATUS;
  }
  var queryStrings = "UPDATE `tbl_expense_head` SET N_STATUS = " + sts + ", S_COST_CENTER = '" + req.body.S_COST_CENTER + "',S_VENDOR_CODE='" + req.body.S_VENDOR_CODE + "',S_OWNER_REMARK='" + req.body.S_OWNER_REMARK + "'  WHERE S_EXPENSE_HEAD_ID = '" + req.body.S_EXPENSE_HEAD_ID + "'";
  console.log(queryStrings)
  con.query(queryStrings, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        getRecordFroUpdateEX(req.body, res);
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})

function getRecordFroUpdateEX(data, res) {
  var queryString__ = "UPDATE `tbl_workflow_assigner` SET N_STATUS = " + data.N_STATUS + " , S_REMARK = '" + data.S_REMARK + "',D_UPDATE_DATE = now()  WHERE S_WORKFLOW_ID = '" + data.S_EXPENSE_HEAD_ID + "' AND S_APPROVAL_NAME = '" + data.emailId + "'";
  if (data.N_LEVEL != undefined) {
    queryString__ += "And N_LEVEL=" + data.Max_LEVEL;
  }
  con.query(queryString__, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        try {
          if (data.N_STATUS != 0 && data.N_LEVEL == undefined || data.N_LEVEL == null) {
            var lvl = 1;
          } else {
            var lvl = data.N_LEVEL + 1;
          }
          if (data.N_LEVEL != undefined || data.N_LEVEL != null) {
            var querystring = "SELECT S_APPROVAL_NAME FROM  tbl_workflow_assigner where S_WORKFLOW_ID='" + data.S_EXPENSE_HEAD_ID + "' and N_LEVEL=" + lvl;
            con.query(querystring, function (error, results) {
              try {
                if (error) {
                  throw error;
                } else {
                  if (data.N_STATUS > 0) {
                    if (results.length == 0) {
                      console.log(data);
                      expenseEmail.trg_mail_to_expense(data.emailId, data.S_OWNER_BY, "Expense Statement", data.S_EXPENSE_DESC, data.S_EXPENSE_HEAD_ID, data.TotalExp, data.TotalApr, '');
                    } else {
                      expenseEmail.trg_mail_to_expense(data.emailId, results[0].S_APPROVAL_NAME, "Expense Statement", data.S_EXPENSE_DESC, data.S_EXPENSE_HEAD_ID, data.TotalExp, data.TotalApr, data.S_OWNER_BY);
                    }


                  } else if (data.N_STATUS == -2) {
                    expenseEmail.trg_mail_to_reg_expense(data.emailId, data.S_OWNER_BY, "Expense Statement", data.S_EXPENSE_DESC, data.S_EXPENSE_HEAD_ID, data.TotalExp, data.TotalApr, '', data.N_STATUS);
                  }
                }
              } catch (err) {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({
                  errMess: err
                });
              }
            });
          }
        } catch (err) {
          console.log("Json Error : " + err)
        }

      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

}



// Update Attachment 
app.put("/updateExpenseTblAttchmnet/:id", function (req, res) {
  var queryString = "SELECT `S_EXPENSE_ID` FROM `tbl_expense_attachment` WHERE `S_EXPENSE_HEAD_ID`='" + req.params.id + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        for (i = 0; i < req.body.ExpenseAttach.length; i++) { // B_EXPENSE_ATTACH_FILE 
          if (results[i] == undefined) {
            var queryString___ = "INSERT INTO `tbl_expense_attachment`(`S_EXPENSE_HEAD_ID`, `S_EXPENSE_ATTACH_FILE_NAME`, `S_MIME_TYPE`, `S_UPLOADED_BY` , `B_EXPENSE_ATTACH_FILE`) VALUES ('" + req.params.id + "' , '" + req.body.ExpenseAttach[i].S_EXPENSE_ATTACH_FILE_NAME + "' , '" + req.body.ExpenseAttach[i].S_MIME_TYPE + "', '" + req.body.S_UPLOADED_BY + "', '" + req.body.ExpenseAttach[i].B_EXPENSE_ATTACH_FILE + "')";
            con.query(queryString___, function (error, results) {
              try {
                if (error) {
                  throw error;
                } else {
                  if (i > (req.body.ExpenseAttach.length - 1)) {
                    res.status(201).json(results);
                  }
                  //console.log(results)
                }
              } catch (err) {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({
                  errMess: err
                });
              }
            });
          }
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  })
})
//delete save draft 





// Update EX Details Wn It is in Draft 
app.put('/updateExpenseDetails/:id', function (req, res) {
  var total_camnt = 0;
  var queryString_ = "delete from tbl_expense_detail  where S_EXPENSE_HEAD_ID = '" + req.params.id + "'";
  con.query(queryString_, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {

        var queryString = "INSERT INTO `tbl_expense_detail`(`S_EXPENSE_HEAD_ID`, `D_DATE_OF_INVOICE`, `S_INVOICE_NO`, `S_EXPENSE_DETAIL`, `S_GL_ACCOUNT_NO`, `S_COST_CENTER`, `N_AMOUNT_CLAIMED`, `N_SUPPORTING`, `N_DELAY_DAYS`,N_APPROVAL_AMOUNT)" + "VALUES ";

        for (i = 0; i < req.body.details.length; i++) {
          total_camnt = total_camnt + req.body.details[i].N_AMOUNT_CLAIMED;
          console.log(total_camnt);
          queryString += "('" + req.params.id + "','" + req.body.details[i].D_DATE_OF_INVOICE + "', '" + req.body.details[i].S_INVOICE_NO + "' , '" + req.body.details[i].S_EXPENSE_DETAIL + "' , '" + req.body.details[i].S_GL_ACCOUNT_NO + "' ,'" + req.body.details[i].S_COST_CENTER + "' , '" + req.body.details[i].N_AMOUNT_CLAIMED + "', " + req.body.details[i].N_SUPPORTING + ", '" + req.body.details[i].N_DELAY_DAYS + "','" + req.body.details[i].N_AMOUNT_CLAIMED + "' )";
          if (i < req.body.details.length - 1) {
            queryString += ",";
          }
        }

        con.query(queryString, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              if (req.body.ExpenseReimbursement.N_STATUS >= 0) {
                expenseEmail.trg_mail_to_expense(req.body.ExpenseReimbursement.S_OWNER_BY, req.body.ExpenseReimbursement.S_REPORTING_MANAGER, "Expense Statement", req.body.ExpenseReimbursement.S_EXPENSE_DESC, req.body.ExpenseReimbursement.S_EXPENSE_HEAD_ID, total_camnt, 0, '');
                res.status(201).json(results);
              }
            }
          } catch (err) {
            console.log("Json Error : " + err)
            var errMess = '';
            res.status(200).json({
              errMess: err
            });
          }
        });
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  })
})



// get WorkFlow task Counmt by EMP Uid Or EmailID 
app.post('/getTaskCountbyUid', function (req, res) {
  //var queryString = "SELECT COUNT(*) as taskCOunt FROM `tbl_workflow_assigner` WHERE `N_STATUS` = 0 AND `S_APPROVAL_NAME` ='"+req.body.emailid+"'";
  var queryString = "SELECT COUNT(*) as taskCOunt FROM tbl_workflow_legal where `N_STATUS` >= 0 and `S_WORKFLOW_ID` in (select S_WORKFLOW_ID from tbl_workflow_assigner a where a.n_status=0 and a.S_APPROVAL_NAME='" + req.body.emailid + "' and n_level=(select min(b.n_level) from tbl_workflow_assigner b where b.n_status = 0 and a.S_WORKFLOW_ID = b.S_WORKFLOW_ID))";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})

// get Expense task Counmt by EMP Uid Or EmailID 
//expense get count
app.post('/ExpenseCount', function (req, res) {
  // var queryString = "SELECT COUNT(*) AS ExpanseCount FROM `tbl_workflow_assigner` WHERE `N_STATUS` = 0 AND `S_APPROVAL_NAME`='"+req.body.emailId+"'";
  var queryString = "SELECT COUNT(*) AS ExpanseCount FROM tbl_expense_head where `N_STATUS` >= 0 and S_EXPENSE_HEAD_ID in (select S_WORKFLOW_ID from tbl_workflow_assigner a where a.n_status=0 and a.S_APPROVAL_NAME='" + req.body.emailId + "' and n_level=(select min(b.n_level) from tbl_workflow_assigner b where b.n_status = 0 and a.S_WORKFLOW_ID = b.S_WORKFLOW_ID))";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})

// Configuration Daeatils Save here

//____________________________________Usa Expense Flow Start Here___________________________________________//


app.post('/UsaupdateRecordExpenseTbl', function (req, res) {
  var sts = req.body.N_LEVEL;
  if (req.body.S_TAG == 'Accounts Dept') {
    sts = 91;
  } else {
    sts = req.body.N_STATUS;
  }
  var queryStrings = "UPDATE `tbl_usa_expense_head` SET N_STATUS = " + sts + ", S_COST_CENTER = '" + req.body.S_COST_CENTER + "',S_VENDOR_CODE='" + req.body.S_VENDOR_CODE + "',S_OWNER_REMARK='" + req.body.S_OWNER_REMARK + "'  WHERE S_EXPENSE_HEAD_ID = '" + req.body.S_EXPENSE_HEAD_ID + "'";
  console.log(queryStrings)
  con.query(queryStrings, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        getUsaRecordFroUpdateEX(req.body, res);
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})

function getUsaRecordFroUpdateEX(data, res) {
  var queryString__ = "UPDATE `tbl_workflow_assigner` SET N_STATUS = " + data.N_STATUS + " , S_REMARK = '" + data.S_REMARK + "',D_UPDATE_DATE = now()  WHERE S_WORKFLOW_ID = '" + data.S_EXPENSE_HEAD_ID + "' AND S_APPROVAL_NAME = '" + data.emailId + "'";
  if (data.N_LEVEL != undefined) {
    queryString__ += "And N_LEVEL=" + data.Max_LEVEL;
  }
  con.query(queryString__, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        try {
          if (data.N_STATUS != 0 && data.N_LEVEL == undefined || data.N_LEVEL == null) {
            var lvl = 1;
          } else {
            var lvl = data.N_LEVEL + 1;
          }
          if (data.N_LEVEL != undefined || data.N_LEVEL != null) {
            var querystring = "SELECT S_APPROVAL_NAME FROM  tbl_workflow_assigner where S_WORKFLOW_ID='" + data.S_EXPENSE_HEAD_ID + "' and N_LEVEL=" + lvl;
            con.query(querystring, function (error, results) {
              try {
                if (error) {
                  throw error;
                } else {
                  if (data.N_STATUS > 0) {
                    if (results.length == 0) {
                      console.log(data);
                      UsaexpenseEmail.trg_mail_to_expense(data.emailId, data.S_OWNER_BY, "Expense Statement", data.S_EXPENSE_DESC, data.S_EXPENSE_HEAD_ID, data.TotalExp, data.TotalApr, '');
                    } else {
                      UsaexpenseEmail.trg_mail_to_expense(data.emailId, results[0].S_APPROVAL_NAME, "Expense Statement", data.S_EXPENSE_DESC, data.S_EXPENSE_HEAD_ID, data.TotalExp, data.TotalApr, data.S_OWNER_BY);
                    }


                  } else if (data.N_STATUS == -2) {
                    UsaexpenseEmail.trg_mail_to_reg_expense(data.emailId, data.S_OWNER_BY, "Expense Statement", data.S_EXPENSE_DESC, data.S_EXPENSE_HEAD_ID, data.TotalExp, data.TotalApr, '', data.N_STATUS);
                  }
                }
              } catch (err) {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({
                  errMess: err
                });
              }
            });
          }
        } catch (err) {
          console.log("Json Error : " + err)
        }

      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

}



// Update Attachment 
app.put("/updateUsaExpenseTblAttchmnet/:id", function (req, res) {
  var queryString = "SELECT `S_EXPENSE_ID` FROM `tbl_usa_expense_attachment` WHERE `S_EXPENSE_HEAD_ID`='" + req.params.id + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        for (i = 0; i < req.body.ExpenseAttach.length; i++) { // B_EXPENSE_ATTACH_FILE 
          if (results[i] == undefined) {
            var queryString___ = "INSERT INTO `tbl_usa_expense_attachment`(`S_EXPENSE_HEAD_ID`, `S_EXPENSE_ATTACH_FILE_NAME`, `S_MIME_TYPE`, `S_UPLOADED_BY` , `B_EXPENSE_ATTACH_FILE`) VALUES ('" + req.params.id + "' , '" + req.body.ExpenseAttach[i].S_EXPENSE_ATTACH_FILE_NAME + "' , '" + req.body.ExpenseAttach[i].S_MIME_TYPE + "', '" + req.body.S_UPLOADED_BY + "', '" + req.body.ExpenseAttach[i].B_EXPENSE_ATTACH_FILE + "')";
            con.query(queryString___, function (error, results) {
              try {
                if (error) {
                  throw error;
                } else {
                  if (i > (req.body.ExpenseAttach.length - 1)) {
                    res.status(201).json(results);
                  }
                  //console.log(results)
                }
              } catch (err) {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({
                  errMess: err
                });
              }
            });
          }
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  })
})
//delete save draft 





// Update EX Details Wn It is in Draft 
app.put('/updateUsaExpenseDetails/:id', function (req, res) {
  var total_camnt = 0;
  var queryString_ = "delete from tbl_usa_expense_detail  where S_EXPENSE_HEAD_ID = '" + req.params.id + "'";
  con.query(queryString_, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {

        var queryString = "INSERT INTO `tbl_usa_expense_detail`(`S_EXPENSE_HEAD_ID`, `D_DATE_OF_INVOICE`, `S_INVOICE_NO`, `S_EXPENSE_DETAIL`, `S_GL_ACCOUNT_NO`, `S_COST_CENTER`, `N_AMOUNT_CLAIMED`, `N_SUPPORTING`, `N_DELAY_DAYS`,N_APPROVAL_AMOUNT)" + "VALUES ";

        for (i = 0; i < req.body.details.length; i++) {
          total_camnt = total_camnt + req.body.details[i].N_AMOUNT_CLAIMED;
          console.log(total_camnt);
          queryString += "('" + req.params.id + "','" + req.body.details[i].D_DATE_OF_INVOICE + "', '" + req.body.details[i].S_INVOICE_NO + "' , '" + req.body.details[i].S_EXPENSE_DETAIL + "' , '" + req.body.details[i].S_GL_ACCOUNT_NO + "' ,'" + req.body.details[i].S_COST_CENTER + "' , '" + req.body.details[i].N_AMOUNT_CLAIMED + "', " + req.body.details[i].N_SUPPORTING + ", '" + req.body.details[i].N_DELAY_DAYS + "','" + req.body.details[i].N_AMOUNT_CLAIMED + "' )";
          if (i < req.body.details.length - 1) {
            queryString += ",";
          }
        }

        con.query(queryString, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              if (req.body.ExpenseReimbursement.N_STATUS >= 0) {
                UsaexpenseEmail.trg_mail_to_expense(req.body.ExpenseReimbursement.S_OWNER_BY, req.body.ExpenseReimbursement.S_REPORTING_MANAGER, "Expense Statement", req.body.ExpenseReimbursement.S_EXPENSE_DESC, req.body.ExpenseReimbursement.S_EXPENSE_HEAD_ID, total_camnt, 0, '');
                res.status(201).json(results);
              }
            }
          } catch (err) {
            console.log("Json Error : " + err)
            var errMess = '';
            res.status(200).json({
              errMess: err
            });
          }
        });
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  })
});


// get Expense task Counmt by EMP Uid Or EmailID 
//expense get count
app.post('/UsaExpenseCount', function (req, res) {
  // var queryString = "SELECT COUNT(*) AS ExpanseCount FROM `tbl_workflow_assigner` WHERE `N_STATUS` = 0 AND `S_APPROVAL_NAME`='"+req.body.emailId+"'";
  var queryString = "SELECT COUNT(*) AS ExpanseCount FROM tbl_usa_expense_head where `N_STATUS` >= 0 and S_EXPENSE_HEAD_ID in (select S_WORKFLOW_ID from tbl_workflow_assigner a where a.n_status=0 and a.S_APPROVAL_NAME='" + req.body.emailId + "' and n_level=(select min(b.n_level) from tbl_workflow_assigner b where b.n_status = 0 and a.S_WORKFLOW_ID = b.S_WORKFLOW_ID))";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})

//_______________________________________END USA EXPENSE FLOW___________________________________//
//Insert configuration LDAP & AD
app.post('/SaveConfig', function (req, res) {
  var queryString = "INSERT INTO `tbl_email_config`(`S_LDAP_URL`, `N_LDAP_PORT`, `S_LDAP_EMAIL_ID`, `S_LDAP_EMAIL_PASSWORD`, `S_AD_URL`, `N_AD_PORT`, `S_AD_EMAIL_ID`, `S_AD_EMAIL_PASSWORD`) VALUES('" + req.body.S_LDAP_URL + "','" + req.body.N_LDAP_PORT + "', '" + req.body.S_LDAP_EMAIL_ID + "' , '" + req.body.S_LDAP_EMAIL_PASSWORD + "', '" + req.body.S_AD_URL + "', '" + req.body.N_AD_PORT + "', '" + req.body.S_AD_EMAIL_ID + "', '" + req.body.S_AD_EMAIL_PASSWORD + "')";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }

    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

// get File by Id In Type of agrrement
app.post('/getAggrementDetails', function (req, res) {
  var queryString = "SELECT * FROM `tbl_agreement_type_master` WHERE `N_AGREEMENT_TYPE_ID` = " + req.body.id;
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})

// get Task etails from TAsk Attachment

// get File by Id In Type of agrrement
app.post('/getTaskDetails', function (req, res) {

  var queryString = "SELECT * FROM `tbl_task_attechment` WHERE S_TASK_ID = '" + req.body.id + "'";
  console.log(queryString)
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

// update Status 

app.put("/UpdateTaskStatus/:id", function (req, res) {
  var queryString = " UPDATE `tbl_task` SET `S_STATUS`= '" + req.body.S_STATUS + "' WHERE S_TASK_ID='" + req.params.id + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        getRemark(req.body, req.params.id, res);
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });

})

function getRemark(data, id, res) {
  var queryString = " UPDATE `tbl_task_assigner` SET `S_REMARK`='" + data.S_REMARK + "' WHERE S_TASK_ID='" + id + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        console.log('update');
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
}

// Get Attachment By Id and Workflow Id 
app.post('/getAggrementDetailsWithWorkflowId', function (req, res) {
  var queryString = "SELECT  a.* , b.N_STATUS FROM  `tbl_workflow_legal_attachment` a , tbl_workflow_assigner b WHERE a.`N_LEGAL_ATTACH_ID` = " + req.body.id + " and a.`S_WORKFLOW_ID` = b.`S_WORKFLOW_ID` AND a.S_WORKFLOW_ID = '" + req.body.Workflowid + "' and S_APPROVAL_NAME = '" + req.body.uid + "'  AND b.N_LEVEL IN (SELECT  MAX(N_LEVEL)  FROM  tbl_workflow_assigner  WHERE S_WORKFLOW_ID =  '" + req.body.Workflowid + "' )";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        console.log(" 1st queryString result :" + results.length)
        if (results.length == 0) {
          var queryString = "SELECT a.*, b.N_STATUS FROM `tbl_workflow_legal_attachment` a, tbl_workflow_legal b WHERE  a.`S_WORKFLOW_ID` = b.`S_WORKFLOW_ID` AND a.`N_LEGAL_ATTACH_ID` =  " + req.body.id + " AND a.S_WORKFLOW_ID = '" + req.body.Workflowid + "'  AND  b.S_OWNER_BY = '" + req.body.uid + "' ";

          con.query(queryString, function (error, results) {
            try {
              if (error) {
                throw error;
              } else {

                console.log(" 2nd queryString result :" + results.length)
                if (results.length == 0) {
                  var queryString = "SELECT a.*, b.N_APPROVAL_STATUS as N_STATUS FROM `tbl_workflow_legal_attachment` a,   tbl_workflow_legal b WHERE  a.`N_LEGAL_ATTACH_ID` =  " + req.body.id + "   AND a.`S_WORKFLOW_ID` = b.`S_WORKFLOW_ID` AND a.S_WORKFLOW_ID = '" + req.body.Workflowid + "'   AND  S_APPROVAL_ID = '" + req.body.uid + "' ";

                  con.query(queryString, function (error, results) {
                    try {
                      if (error) {
                        throw error;
                      } else {
                        //    console.log(" 3rd queryString result :" + results.length);
                        res.status(201).json(results);
                      }
                    } catch (err) {
                      console.log("Json Error : " + err)
                      var errMess = '';
                      res.status(200).json({
                        errMess: err
                      });
                    }
                  });
                } else {
                  res.status(201).json(results);
                }

              }
            } catch (err) {
              console.log("Json Error : " + err)
              var errMess = '';
              res.status(200).json({
                errMess: err
              });
            }
          })

        } else {
          res.status(201).json(results);
        }
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})


// Get Attachment By Id and Workflow Id 
app.post('/getAttchfileByid', function (req, res) {
  var queryString = "SELECT * FROM `tbl_workflow_legal_attachment` WHERE `N_LEGAL_ATTACH_ID` = " + req.body.id + " AND S_WORKFLOW_ID = '" + req.body.Workflowid + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        var uid = req.body.uid.replace(".", "_");
        var BLOBfile_ = results[0].B_LEGAL_ATTACH_FILE;
        var BLOBfile = BLOBfile_.split(",");
        var str = results[0].S_LEGAL_ATTACH_FILE_NAME; //  replaceFile Name
        var filename__ = str.replace(/ /g, "");
        var filename = filename__.replace(/[&\/\\#,+()$~%'":*?<>{}]/g, '_');
        var filetype_ = results[0].S_MIME_TYPE;
        var filetype = filetype_.split("/");
        var data = BLOBfile[1]
        var buf = new Buffer(data, 'base64');
        var file = uid + "_" + filename.split(".")
        fs.writeFile("./public/ViewerJS/document/" + uid + "_" + filename, buf);
        //        runSingleCommandWithWait(uid + "_" + filename, req, res);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})

/*
function runSingleCommandWithWait(filename_, req, res) {
Promise.coroutine(function* () {
// setTimeout(function(){ alert("Hello"); }, 3000);
try {
var cmnd = "/opt/libreoffice6.0/program/soffice --headless -convert-to pdf ./public/ViewerJS/document/" + filename_ + " -outdir ./public/ViewerJS/document"
var response = yield cmd.run(cmnd);

if (response.success) {
console.log('Executed your command :)');
var file = filename_.split(".")           // need to take file without "dot(.)extation"
res.status(201).json({
fileName: file[0]
});
} else {
console.log("Smthng wnt wrong in file conversion : 1st")
}
}
catch (err) {
conslo.log(" Error in converting file ")
conslo.log(err)
}
fs.unlink("./public/ViewerJS/document/" + filename_, function (errr) {
try {
if (errr) {
throw errr;
console.log(filename_ + ' has been deleted! v.');
}
} catch (err) {
console.log("No file in directory")
}
});
})();
}
*/


app.post('/getVersionDetailForViewDoc', function (req, res) {
  console.log(req.body)
  var queryString = "SELECT * FROM `tbl_document_version` WHERE `N_DOC_VERSION_ID` = " + req.body.N_DOC_VERSION_ID + " AND S_WORKFLOW_ID = '" + req.body.Workflowid + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      var uid = req.body.uid.replace(".", "_");
      var BLOBfile_ = results[0].B_LEGAL_ATTACH_FILE;
      var BLOBfile = BLOBfile_.split(",");
      var str = results[0].S_LEGAL_ATTACH_FILE_NAME; //  replaceFile Name
      var filename = str.replace(/ /g, "");
      var filetype_ = results[0].S_MIME_TYPE;
      var filetype = filetype_.split("/");
      var data = BLOBfile[1]
      var buf = new Buffer(data, 'base64');
      fs.writeFile("./public/ViewerJS/document/" + uid + "_" + filename, buf);
      //runSingleCmdFileName(uid + "_" + filename, req, res);
    }
  });
})

/*
// This  is for Version File Name only.
function runSingleCmdFileName(fileName, req, res) {
Promise.coroutine(function* () {
try {
var cmnd = "/opt/libreoffice6.0/program/soffice --headless -convert-to pdf ./public/ViewerJS/document/" + fileName + " -outdir ./public/ViewerJS/document"
var response = yield cmd.run(cmnd);

if (response.success) {
console.log('Executed your command For File Name :)');
var file = fileName.split(".")           // need to take file without "dot(.)extation"
res.status(201).json({
filenamee: file[0]
});


} else {
console.log("Smthng wnt wrong")
}

fs.unlink("./public/ViewerJS/document/" + fileName, function (err) {
try {
if (err) throw err;
console.log(fileName + ' has been File deleted! ');
} catch (err) {
console.log("Json Error : " + err)
// var errMess = '';
// res.status(200).json({errMess : err});
}
});
} catch (err) {
console.log("Json Error : " + err)
var errMess = '';
res.status(200).json({ errMess: err });

}
})();
}
*/

// Get all Version of Attachment By Id and Workflow Id 
app.post('/getAggrementDetailsVersion', function (req, res) {
  var queryString = "SELECT `N_DOC_VERSION_ID`,`S_WORKFLOW_ID`,`S_LEGAL_ATTACH_FILE_NAME`,`S_MIME_TYPE`,`S_UPLOADED_BY`,`N_CURRENT_VERSION`,`D_CURRENT_DATE_TIME` ,`S_TYPE`  FROM `tbl_document_version` WHERE   S_WORKFLOW_ID = '" + req.body.Workflowid + "' and N_LEGAL_ATTACH_ID = " + req.body.id;
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})

//get All Attchment herer

// Get all Version of Attachment By Id and Workflow Id 
app.post('/getAggrementAttchment', function (req, res) {
  var queryString = "SELECT * FROM `tbl_workflow_legal_attachment` WHERE   S_WORKFLOW_ID = '" + req.body.Workflowid + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})

// Save Commennt 

app.post('/UpdaetAttchmnetComment', function (req, res) {
  var queryString = "update  tbl_workflow_legal_attachment set S_COMMENT='" + req.body.S_COMMENT + "',S_COMMENTED_BY =  '" + req.body.S_COMMENTED_BY + "' where N_LEGAL_ATTACH_ID	='" + req.body.comntId + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})

//Get Attchnet legal Commennt 

app.post('/GETAttchmnetComment', function (req, res) {
  var queryString = "Select S_COMMENT from tbl_workflow_legal_attachment where N_LEGAL_ATTACH_ID	='" + req.body.id + "'";
  con.query(queryString, function (error, results) {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  });
})
//Check Out Here

app.post('/checkOutDone', function (req, res) {

  //S_UPLOADED_BY ='" + req.body.S_UPLOADED_BY + "'
  var queryString = "UPDATE `tbl_workflow_legal_attachment` SET N_CHECKED = 1 ,  s_checkout_by='" + req.body.s_checkout_by + "' WHERE   S_WORKFLOW_ID='" + req.body.S_WORKFLOW_ID + "' AND N_LEGAL_ATTACH_ID =" + req.body.N_LEGAL_ATTACH_ID;
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });

    }
  });
})

//Check Out Here

//UPDATE A NEW RECORD 

app.put("/updateAttachmentById/:id", function (req, res) {
  var queryString = " UPDATE `tbl_workflow_legal_attachment` SET `N_CURRENT_VERSION`=" + req.body.N_CURRENT_VERSION + ",`S_LEGAL_ATTACH_FILE_NAME`='" + req.body.S_LEGAL_ATTACH_FILE_NAME + "' ,`S_MIME_TYPE`='" + req.body.S_MIME_TYPE + "',`N_CHECKED`=0 ,  S_UPLOADED_BY ='" + req.body.S_UPLOADED_BY + "',  B_LEGAL_ATTACH_FILE ='" + req.body.B_LEGAL_ATTACH_FILE + "' WHERE N_LEGAL_ATTACH_ID =" + req.params.id + " AND S_WORKFLOW_ID='" + req.body.S_WORKFLOW_ID + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });

    }
  });

})







// Get Attachment By Id and Workflow Id 
app.post('/getTypeOfagrmntView', function (req, res) {
  try {
    var id = req.body.id;
    var queryString = "SELECT * FROM `tbl_workflow_legal_attachment` WHERE `N_LEGAL_ATTACH_ID` = " + id;
    con.query(queryString, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          // console.log(results)
          if (results.length == 0) {
            return res.send(result = {
              'alert': 'No record found.'
            });
          }
          /*   Promise.coroutine(function* () {
          var str = results[0].s_new_file_name;
          //	  console.log(str );
          var cmnd = "/opt/libreoffice6.0/program/soffice --headless -convert-to pdf ./public" + results[0].s_attach_path + str + " -outdir ./public/ViewerJS/document"
          var response = yield cmd.run(cmnd);
          
          if (response.success) {
          console.log('Executed your command :) ' + results[0].s_new_file_name);
          var file = results[0].s_new_file_name.split(".")           // need to take file without "dot(.)extation"
          res.status(201).json({
          fileName: file[0]
          });
          } else {
          console.log("Smthng wnt wrong in file conversion Upadte Attachment.")
          }
          })();
          */
        }
      } catch (err) {
        console.log("Json Error : " + err)
        var errMess = '';
        res.status(200).json({
          errMess: err
        });
      }
    });
  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({
      errMess: err
    });
  }
})

/*
function runSingleCommandforAggrmntType(filename_, req, res, results) {
Promise.coroutine(function* () {
var cmnd = "/opt/libreoffice6.0/program/soffice --headless -convert-to pdf ./public/ViewerJS/document/" + filename_ + " -outdir ./public/ViewerJS/document"
var response = yield cmd.run(cmnd);

if (response.success) {
console.log('Executed your command :)');
var file = filename_.split(".")           // need to take file without "dot(.)extation"
res.status(201).json({
results: results,
fileName: file[0]
});
} else {
console.log("Smthng wnt wrong in file conversion")
}
fs.unlink("./public/ViewerJS/document/" + filename_, function (errr) {
try {
if (errr) {
throw errr;
console.log(filename_ + ' has been deleted!');
}
} catch (err) {
console.log("Json Error : " + err)
}
});
})();
}

*/

/* app.post('/getUpdateViewser', function (req, res) {
var queryString = "SELECT * FROM tbl_location_master";
con.query(queryString, function (error, results) {
try {
if (error) {
throw error;
} else {
res.status(201).json(results);
}scccccccccccccccccccxxxxxxx
} catch (err) {
console.log("Json Error : " + err)
var errMess = '';
res.status(200).json({ errMess: err });
}
});

}) */

//// get location from location master
/* app.get('/getlocation', function (req, res) {
var queryString = "SELECT * FROM tbl_location_master";
con.query(queryString, function (error, results) {
  try {
    if (error) {
      throw error;
    } else {
      res.status(201).json(results);
    }
  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
});

}) */
app.post('/getWorkflowIds', function (req, res) {
  var queryString = "SELECT S_WORKFLOW_ID , n_status FROM tbl_workflow_legal ";
  //var queryString = "SELECT  n_status, COUNT(*) as cntStatus FROM tbl_workflow_legal  GROUP BY n_status;";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      //res.status(200).json({ errMess: err });
    }
  });

})

app.post('/getAllLocationRecord', function (req, res) {

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      //res.status(200).json({ errMess: err });
    }
  });
})


app.get('/getAllLocation', function (req, res) {

  var queryString = "SELECT DISTINCT s_location FROM tbl_workflow_legal ";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      //res.status(200).json({ errMess: err });
    }
  });
})

//



//// get ARN NUMBER BY Approver name//


//// get ARN NUMBER BY Assigner  name//
app.post('/getarnAss', function (req, res) {
  var queryString = "SELECT S_WORKFLOW_ID FROM tbl_workflow_legal where S_APPROVAL_ID= '" + req.body.S_NEW_ASSIGNER + "'";
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(201).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})



// Legal Workflow Uploading 
var newPath; 

app.post('/UploadAttachInTbl_Temp', function (req, res) {
  try {
    var files = [],
      fields = {}, newPath = '';
    var natureOf = '', UPLOADdIRS = '';
    var date = new Date();
    const DUploadPath = path.join(__dirname, './public/DraftAttachment'); // Register the upload path
    fss.ensureDir(DUploadPath);
    const OUploadPath = path.join(__dirname, './public/OtherAttachment'); // Register the upload path
    fss.ensureDir(OUploadPath);
    const D_A_UploadPath = path.join(__dirname, './public/Draft_A_Attachment'); // Register the upload path
    fss.ensureDir(D_A_UploadPath);
    const O_A_UploadPath = path.join(__dirname, './public/Other_A_Attachment'); // Register the upload path
    fss.ensureDir(O_A_UploadPath);


    req.pipe(req.busboy); // Pipe it trough busboy
    //console.log(lmsUploadPath);

    req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields[fieldname] = val;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      console.log(`Upload of '${filename}' started`);
      if (fields.type == 'O' && (fields.amend == 0 || fields.amend == "true" || fields.amend == "")) {
        newPath = "/OtherAttachment/";
        UPLOADdIRS = OUploadPath;
      } else if (fields.type == 'D' && (fields.amend == 0 || fields.amendd == "true" || fields.amend == "")) {
        newPath = "/DraftAttachment/";
        UPLOADdIRS = DUploadPath;
      } else if (fields.type == 'O' && fields.amend == 1) {
        fields.type = 'O_A'
        newPath = "/Other_A_Attachment";
        UPLOADdIRS = O_A_UploadPath
      } else if (fields.type == 'D' && fields.amend == 1) {
        fields.type = 'D_A'
        newPath = "/Draft_A_Attachment";
        UPLOADdIRS = D_A_UploadPath
      } else if (fields.type == 'A') {
        newPath = "/OtherAttachment/";
        UPLOADdIRS = OUploadPath;
      } else {
        console.log("New Path Is not define.");
      }

      //  var str = Date.now() + "_" + file.name;
      var replaceName = filename.replace(/-[&\/\\#,+()$~%'":*?<>{}]/g, '_');
      var filenm = date.getTime() + '_' + replaceName;

      // Create a write stream of the new file
      //  files.push({ name: filenm, path: '/LitigationUpload', oginame: filename });

      files.push({ "ogfile": filename, "renme": filenm /* , "newpath": newPath + filename  */ });

      const fstream = fs.createWriteStream(path.join(UPLOADdIRS, filenm));
      file.pipe(fstream);

      // On finish of the upload
      fstream.on('close', () => {


        for (i = 0; i < files.length; i++) {
          var natureOf = fields.S_NATURE_OF_ATTACHMENT == '' ? ' - ' : dbValidation.replace(fields.S_NATURE_OF_ATTACHMENT);

          var queryString = "INSERT INTO tbl_temporary_record (`s_owner_id`,   `s_attach_path` , s_ogi_file_name , S_NATURE_OF_ATTACHMENT , s_new_file_name , s_type) VALUES ('" + fields.uids + "' , '" + newPath + "' , '" + dbValidation.replace(files[i].ogfile) + "' , '" + natureOf + "' , '" + dbValidation.replace(files[i].renme) + "' , '" + fields.type + "' )";


          console.log(queryString)
          con.query(queryString, function (error, results) {
            try {
              if (error) {
                throw error;
              } else {
                res.status(200).json(results);
                console.log("File Is Uploaded successfully.")
              }
            } catch (err) {
              console.log("Json Error : " + err)
            }
          });
        }
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
})
 

app.post('/UploadScanAttachInTbl_Temp', function (req, res) {
  try {
    // parse a file upload
    var form = new formidable.IncomingForm();

    var newPath = "./public/OtherAttachment"
    form.uploadDir = newPath;
    form.parse(req, function (err, fields, files) {
      var date = new Date();

      var FileRname = Date.now() + "_" + files.scanCopy.name;

      // fs.rename(files.scanCopy.path, form.uploadDir + "/" + FileRname);
      fs.rename(files.scanCopy.path, form.uploadDir + "/" + FileRname, function (err) {
        if (err) { console.log(err); } else { console.log('File Renamed!'); }
      });
      if (fields.amend == 0) {
        var s_type = 'F';
      } else if (fields.amend == 1) {
        var s_type = 'F_A';
      }
      var queryString = "select N_LEGAL_ATTACH_ID from tbl_workflow_legal_attachment where S_UPLOADED_BY = '" + fields.uids + "' and  S_WORKFLOW_ID = '" + fields.workflowid + "' and s_type='" + s_type + "'";

      con.query(queryString, function (error, results) {
        try {
          if (error) {
            throw error;
          } else {
            if (results.length == 0) {
              var queryString1 = "INSERT INTO tbl_workflow_legal_attachment (`S_WORKFLOW_ID`,`S_UPLOADED_BY`,   `s_attach_path` , S_LEGAL_ATTACH_FILE_NAME  , s_new_file_name,s_type) VALUES ('" + fields.workflowid + "','" + fields.uids + "' , '/OtherAttachment/' , '" + files.scanCopy.name + "' ,   '" + FileRname + "','" + s_type + "')";
            } else {
              var queryString1 = "update tbl_workflow_legal_attachment set s_type='" + s_type + "', `S_UPLOADED_BY` = '" + fields.uids + "',  `s_attach_path` = '/OtherAttachment/'  , S_LEGAL_ATTACH_FILE_NAME = '" + files.scanCopy.name + "' , s_new_file_name = '" + FileRname + "'  where `N_LEGAL_ATTACH_ID` = '" + results[0].N_LEGAL_ATTACH_ID + "'";
            }
            con.query(queryString1, function (error, results) {
              try {
                if (error) {
                  throw error;
                } else {
                  res.status(200).json(results);
                }
              } catch (err) {
                console.log("Json Error : " + err)
              }
            });
          }
        } catch (err) {
          console.log("Json Error : " + err)
        }
      });
    });

    return;
  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
})


// get Count As per Status 

/* app.post('/saveOtherAttch', function (req, res) {
var queryString = "SELECT * FROM tbl_temporary_record where s_owner_id = '"+req.body.s_owner_id+"'";
con.query(queryString, function (error, results) {
try {
if (error) {
throw error;
} else {
// console.log(results);
}
} catch (err) {
console.log("Json Error : " + err)
var errMess = '';
res.status(200).json({ errMess: err });
}
});
}) */

//////////expense///////////////////////



///////////////////XML START HERE//////////////////////////////

app.post('/XMLForExpense', function (req, res) {
  var loc = "MUMBAI";
  var today = new Date();
  var dd = today.getDate();
  var mm = today.getMonth() + 1; //January is 0!
  var yyyy = today.getFullYear();
  if (dd < 10) {
    dd = '0' + dd;
  }
  if (mm < 10) {
    mm = '0' + mm;
  }
  today = dd + '.' + mm + '.' + yyyy;
  var fiscal = eval(yyyy);
  if (mm > 3) {
    fiscal = eval(eval(yyyy) + 1);
  }

  var xml = '<?xml version="1.0" encoding="UTF-8"?>'; //first line
  xml += '<expenses>'
  var len = 0;

  var queryString = "SELECT A.*,B.*,C.*,DATE_FORMAT(A.D_DATE,'%d.%m.%Y') as s_date FROM tbl_expense_head A, tbl_location_master B, tbl_expense_detail C where N_POST=0 AND A.S_LOCATION=B.S_LOCATION " +
    " AND A.S_EXPENSE_HEAD_ID=C.S_EXPENSE_HEAD_ID AND A.N_STATUS=91 ORDER BY A.S_LOCATION,A.S_EXPENSE_HEAD_ID";
  console.log(queryString)
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        console.log(results.length)
        var eid = "",
          peid = "";
        for (i = 0; i < results.length; i++) {
          eid = results[i].S_EXPENSE_HEAD_ID;
          len = len++;

          //update query
          var update_query = "update tbl_expense_head set N_POST=1 where S_EXPENSE_HEAD_ID='" + results[i].S_EXPENSE_HEAD_ID + "'";
          console.log("rr" + results[i].S_EXPENSE_HEAD_ID);
          con.query(update_query, function (error, results) {
            try {
              if (error) {
                throw error;
              } else {
                console.log(results.length)
              }
            } catch (err) {
              console.log("Json Error : " + err)

            }
          })
          if (peid != eid) {
            if (i > 0) {
              xml += '</linedetails>';
              xml += '</expensedetail>';
            }
            xml += '<expensedetail>'
            xml += '<slno>' + results[i].S_EXPENSE_HEAD_ID + '</slno>'
            xml += '<headertxt>' + results[i].S_EXPENSE_DESC + '</headertxt>'
            xml += '<ccode>' + results[i].S_COMPANY_CODE + '</ccode>' //link from location table
            xml += '<docdt>' + results[i].s_date + '</docdt>' //format:yyyymmdd
            xml += '<postdt>' + today + '</postdt>' //format:yyyymmdd
            xml += '<fiscal>' + fiscal + '</fiscal>' //logic : if month is less than 4 than year is same,else add 1
            xml += '<ref>-</ref>' //blank
            xml += '<doctype>KR</doctype>' //hardcode
            xml += '<vcode>' + results[i].S_VENDOR_CODE + '</vcode>'
            xml += '<costcenter>' + results[i].S_COST_CENTER + '</costcenter>'
            xml += '<bplace>' + results[i].S_BUS_PLACE + '</bplace>' //link from location table
            xml += '<taxcode>' + results[i].S_TAX_CODE + '</taxcode>' //link from location table
            xml += '<linedetails>'
          }
          xml += '<lineitem>'
          xml += '<glcode>' + results[i].S_GL_ACCOUNT_NO + '</glcode>' //link from GL table
          xml += '<itemtext>' + results[i].S_EXPENSE_DETAIL + '</itemtext>' //link from GL table
          xml += '<currency>' + String(results[i].S_CURRENCY).toLowerCase() + '</currency>' //link from location table
          xml += '<amt>' + results[i].N_APPROVAL_AMOUNT + '</amt>' //link from GL table
          xml += '</lineitem>'

          peid = eid;
        }
        xml += '</linedetails>';
        xml += '</expensedetail>';
        xml += '</expenses>';
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
    res.status(201).json(xml);
  });
});


// USA xml eND hERE////

app.post('/usaXMLForExpense', function (req, res) {
  var loc = "MUMBAI";
  var today = new Date();
  var dd = today.getDate();
  var mm = today.getMonth() + 1; //January is 0!
  var yyyy = today.getFullYear();
  if (dd < 10) {
    dd = '0' + dd;
  }
  if (mm < 10) {
    mm = '0' + mm;
  }
  today = dd + '.' + mm + '.' + yyyy;
  var fiscal = eval(yyyy);
  if (mm > 3) {
    fiscal = eval(eval(yyyy) + 1);
  }

  var xml = '<?xml version="1.0" encoding="UTF-8"?>'; //first line
  xml += '<expenses>'
  var len = 0;

  var queryString = "SELECT A.*,B.*,C.*,DATE_FORMAT(A.D_DATE,'%d.%m.%Y') as s_date FROM tbl_usa_expense_head A, tbl_location_master B, tbl_usa_expense_detail C where N_POST=0 AND A.S_LOCATION=B.S_LOCATION " +
    " AND A.S_EXPENSE_HEAD_ID=C.S_EXPENSE_HEAD_ID AND A.N_STATUS=91 ORDER BY A.S_LOCATION,A.S_EXPENSE_HEAD_ID";
  console.log(queryString)
  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        console.log(results.length)
        var eid = "",
          peid = "";
        for (i = 0; i < results.length; i++) {
          eid = results[i].S_EXPENSE_HEAD_ID;
          len = len++;

          //update query
          var update_query = "update tbl_expense_head set N_POST=1 where S_EXPENSE_HEAD_ID='" + results[i].S_EXPENSE_HEAD_ID + "'";
          console.log("rr" + results[i].S_EXPENSE_HEAD_ID);
          con.query(update_query, function (error, results) {
            try {
              if (error) {
                throw error;
              } else {
                console.log(results.length)
              }
            } catch (err) {
              console.log("Json Error : " + err)

            }
          })
          if (peid != eid) {
            if (i > 0) {
              xml += '</linedetails>';
              xml += '</expensedetail>';
            }
            xml += '<expensedetail>'
            xml += '<slno>' + results[i].S_EXPENSE_HEAD_ID + '</slno>'
            xml += '<headertxt>' + results[i].S_EXPENSE_DESC + '</headertxt>'
            xml += '<ccode>' + results[i].S_COMPANY_CODE + '</ccode>' //link from location table
            xml += '<docdt>' + results[i].s_date + '</docdt>' //format:yyyymmdd
            xml += '<postdt>' + today + '</postdt>' //format:yyyymmdd
            xml += '<fiscal>' + fiscal + '</fiscal>' //logic : if month is less than 4 than year is same,else add 1
            xml += '<ref>-</ref>' //blank
            xml += '<doctype>KR</doctype>' //hardcode
            xml += '<vcode>' + results[i].S_VENDOR_CODE + '</vcode>'
            xml += '<costcenter>' + results[i].S_COST_CENTER + '</costcenter>'
            xml += '<bplace>' + results[i].S_BUS_PLACE + '</bplace>' //link from location table
            xml += '<taxcode>' + results[i].S_TAX_CODE + '</taxcode>' //link from location table
            xml += '<linedetails>'
          }
          xml += '<lineitem>'
          xml += '<glcode>' + results[i].S_GL_ACCOUNT_NO + '</glcode>' //link from GL table
          xml += '<itemtext>' + results[i].S_EXPENSE_DETAIL + '</itemtext>' //link from GL table
          xml += '<currency>' + String(results[i].S_CURRENCY).toLowerCase() + '</currency>' //link from location table
          xml += '<amt>' + results[i].N_APPROVAL_AMOUNT + '</amt>' //link from GL table
          xml += '</lineitem>'

          peid = eid;
        }
        xml += '</linedetails>';
        xml += '</expensedetail>';
        xml += '</expenses>';
      }
    } catch (err) {
      console.log("Json Error : " + err)
    }
    res.status(201).json(xml);
  });
});


//USA xml eND hERE////
////////////////////update status///////////////////////////////
app.post("/updateStatus", function (req, res) {
  var lvl = req.body.Expensedata.N_LEVEL - 1;
  var queryString = "select S_APPROVAL_NAME from tbl_workflow_assigner where S_WORKFLOW_ID='" + req.body.S_WORKFLOW_ID + "' and N_LEVEL='" + lvl + "'";

  con.query(queryString, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        var appr = results[0].S_APPROVAL_NAME;
        var uplvl = req.body.Expensedata.N_LEVEL + 1;
        var queryString1 = "insert into tbl_workflow_assigner(S_WORKFLOW_ID,S_APPROVAL_NAME,N_STATUS,N_LEVEL,S_TAG) values('" + req.body.S_WORKFLOW_ID + "','" + results[0].S_APPROVAL_NAME + "',0," + uplvl + ",'Approver')";

        con.query(queryString1, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              console.log(req.body);
              console.log(appr);
              var nlvl = uplvl + 1;
              var queryString_ = "update tbl_workflow_assigner set N_STATUS =" + req.body.N_STATUS + ", S_REMARK='" + req.body.Expensedata.S_REMARK + "' where S_WORKFLOW_ID='" + req.body.S_WORKFLOW_ID + "' and S_APPROVAL_NAME='" + req.body.Expensedata.S_APPROVAL_NAME + "'";
              con.query(queryString_, function (error, results) {
                try {
                  if (error) {
                    throw error;
                  } else {

                    var insertquery = "insert into tbl_workflow_assigner(S_WORKFLOW_ID,S_APPROVAL_NAME,N_STATUS,N_LEVEL,S_TAG) values('" + req.body.S_WORKFLOW_ID + "','" + req.body.emailid + "',0," + nlvl + ",'Accounts Dept')";
                    resid = 1;
                    get_(insertquery, req, res);
                    expenseEmail.trg_mail_to_reg_expense(req.body.Expensedata.emailid, appr, "Expense Statement", req.body.Expensedata.S_EXPENSE_DESC, req.body.Expensedata.S_EXPENSE_HEAD_ID, req.body.TotalExp, req.body.TotalApr, req.body.Expensedata.S_OWNER_BY, req.body.N_STATUS);
                  }
                } catch (err) {
                  console.log("Json Error : " + err)
                  var errMess = '';
                  // res.status(200).json({ errMess: err });
                }
              });

            }
          } catch (err) {
            console.log("Json Error : " + err)
            var errMess = '';

          }
        });

      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({
        errMess: err
      });
    }
  });
})


////////////////////update status End////////////////////////////

app.get('/main-Ex-report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/reportExMain.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

/* app.get('/main-Ex-report', function (req, res) {
sess = req.session;
if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/reportUsaExMain.html');
} else {
  res.sendfile('./public/index.html');
}
}) */








//****Expense MAiling List *///


//___________________________Expense Reimbursement flow End Hare___________________________________//
//___________________________CNI PROCESS flow Start Hare___________________________________________//

// Stage Table Records start here 
app.post('/db/readAllstageData', function (req, res) {
  dbStages.getAllRec(req, res, con);
});

app.post('/db/readAllstageDataBYID', function (req, res) {
  dbStages.getById(req, res, con);
});
app.post('/db/pendngApprovlDataset', function (req, res) {
  dbStages.pendngApprovlDataset(req, res, con);
});

app.post('/db/pendngCNIAPprovalData', function (req, res) {
  dbStages.pendngCNIAPprovalData(req, res, con);
});
app.post('/db/readAllstageData_cfi', function (req, res) {
  dbStages.readAllstageData_cfi(req, res, con);
});
// new Change
app.post('/db/readAllstageData_cfi_approved', function (req, res) {
  dbStages.readAllstageData_cfi_approved(req, res, con);
});

app.post('/db/AuditTrailByID', function (req, res) {
  dbStages.AuditTrailByID(req, res, con);
});

// Stage Table Records end here 
// Creating Cni Stage Project Start here
app.post('/db/createNewProject', function (req, res) { // Create cni Stage here 
  dbStages.createNewProject(req, res, con);
});

app.post('/db/getTempFileInStage1', function (req, res) { // Save File Details In Temp Table 
  dbStages.getTempFileInStage1(req, res, con);
});

app.post('/db/deleteTempFileInStage1', function (req, res) { // Delete File Details From Temp Table 
  dbStages.deleteTempFileInStage1(req, res, con);
});

// Creating Cni Stage Project End here
// View Initiator Project Start Here
app.post('/db/ViewProById', function (req, res) {
  dbStages.ViewProById(req, res, con);
});

app.post('/db/getProS1AttchById', function (req, res) {
  dbStage2.getProS1AttchById(req, res, con);
});

// View Initiator Project End Here
// Stage 1 Start Here
app.post('/db/getProById', function (req, res) {
  dbStage2.getProById(req, res, con);
});

app.post('/db/getApprovelDetetail', function (req, res) { // Get approval detail
  dbStages.getApprovelDetetail(req, res, con);
});

app.post('/db/Updatestage1Remark', function (req, res) { // update The tbl_Project_PPROVAL REMARK  
  dbStages.Updatestage1Remark(req, res, con);
});

app.post('/db/goAheadByCNIHead', function (req, res) {
  dbStages.goAheadByCNIHead(req, res, con); //  Go Ahead THe Project Flow. (By Cni Head)
  dbStage2.InsertForLogStagelevel(req, res, con); // Inserting the record for Audit trail.
});

// SCRAP The Project and Maintane the Log sheet here 
app.post('/db/scrapProject', function (req, res) {
  dbStages.scrapProjectupdateProStagelevel(req, res, con);
  dbStages.scrapProjectInsertForLogStagelevel(req, res, con);
});

//This is CIF Automation

app.post('/db/geticifempData', function (req, res) {
  dbStages.geticifEmpData(req, res, con);
});
 app.post('/db/geticifData', function (req, res) {
  dbStages.geticifData(req, res, con);
});
app.post('/db/getiProById', function (req, res) {
  dbStage0.getiProById(req, res, con);
});
app.post('/db/getProStaAttchById', function (req, res) {
  dbStage2.getProStaAttchById(req, res, con);
});
app.post('/db/getstagewiseRemark', function (req, res) {
  dbStage2.getStagewisRemark(req, res, con);
}) 

app.post('/db/getProApp1Remark', function (req, res) {
  dbStage2.getProApp1Remark(req, res, con);
});

app.post('/db/goAheadByApprver1', function (req, res) {
  dbStages.goAheadByApprover1(req, res, con); //  Go Ahead THe Project Flow. (By Approver)
  dbStage2.InsertForLogStagelevel1(req, res, con); // Inserting the record for Audit trail.
});

app.post('/db/approveBydeligate', function (req, res) {
  dbStages.approveBydeligate(req, res, con); //  Go Ahead THe Project Flow. (By Approver)
  dbStage2.InsertForLog(req, res, con); // Inserting the record for Audit trail.
});

app.post('/db/backProject', function (req, res) {
  dbStages.sendbackupdateProStagelevel(req, res, con);
  dbStages.sendbackInsertForLogStagelevel(req, res, con);
});

app.post('/db/AddApprovalMAil1', function (req, res) {
  try {
    dbStages.addApprovalEmail1(req, res, con, dbValidation);
    
  } catch (err) {
    console.log(err)
  }
});
// This is for gate A.
app.post("/db/getEpmDetail", function (req, res) {
  dbStages.getEpmDetail(req, res, con)
})
app.post("/db/getEpmDetailByEmpId", function (req, res) {
  dbStages.getEpmDetailByEmpId(req, res, con)
})

app.post('/db/getApprovelDetetailCNI_2_', function (req, res) {
  dbStages.getApprovelDetetailCNI_2_(req, res, con);
});

app.post('/db/updateProStagelevel', function (req, res) {
  dbStage2.updateProStagelevel(req, res, con);
  dbStage2.InsertForLogStagelevel(req, res, con, dbValidation);
});
app.post('/db/AddApprovalMAil', function (req, res) {
  try {
    // if (req.body.proTeam.length != 0) {
    dbStages.addApprovalEmail(req, res, con, dbValidation);
    // } else {
    //   res.redirect("/cni-workflow#/stageTbl");
    // }
  } catch (err) {
    console.log(err)
  }
});

/***------gate A---------------***/
app.post('/db/addGateA', function (req, res) {
  dbGate_a.addRecord(req, res, con, dbValidation);
});


app.post('/db/shelveProject', function (req, res) {
  dbStages.shelveProjectupdateProStagelevel(req, res, con);
  dbStages.shelveProjectInsertForLogStagelevel(req, res, con);
});

/***------gate A---------------***/
// Stage 1 End Here
// Stage 2 Start here
app.post('/db/updateProStage2', function (req, res) {
  dbStage2.updateProStage2(req, res, con);
  dbStage2.InsertForLogStagelevel(req, res, con, dbValidation);
});

app.post('/db/addProjectDetail', function (req, res) {
  dbStage2.addProjectDetail(req, res, con, dbValidation);
});
app.post('/db/addBusiRow', function (req, res) {
  //dbStage2.addBusiRow(req, res, con, dbValidation);
  try {
    if (req.body.prodata.length != 0) {
      dbStage2.addBusiRow(req, res, con, dbValidation);
    } else {
      res.redirect("/cni-workflow#/stageTbl");
    }
  } catch (err) {
    console.log(err)
  }
});


app.post('/db/getProS2AttchById', function (req, res) {
  dbStage2.getProS2AttchById(req, res, con);
});

app.post('/db/getdetailsStage2', function (req, res) {
  dbStage2.getdetailsStage2(req, res, con);
});
app.post('/db/getdetailsStage2_', function (req, res) {
  dbStage2.refres_product_sage_2_(req, res, con);
});
/**--------------gateB------------ */
app.post('/db/addGateB', function (req, res) {
  dbGateB.addGateB(req, res, con);
});
/**--------------gateBend------------ */
// Stage 2 End here

// Stage 3 Start here
app.post('/db/getRawMaterialListById', function (req, res) {
  dbStage3.getRawMaterialListById(req, res, con);
});

app.post('/db/editrowbyid', function (req, res) {
  dbStage3.editrowbyid(req, res, con);
});

app.post('/db/deleteRawMaterial_File_ById', function (req, res) {
  dbStage3.deleteRawMaterial_File_ById(req, res, con);
});


app.post('/db/getRawMaterialListById_old', function (req, res) {
  dbStage3.getRawMaterialListById_old(req, res, con);
});
app.post('/db/getCandILabListById', function (req, res) {
  dbStage3.getCandILabListById(req, res, con);
});
app.post('/db/getCandILabListById_old', function (req, res) {
  dbStage3.getCandILabListById_old(req, res, con);
});
app.post('/db/deleteRawMaterialListById', function (req, res) {
  dbStage3.deleteRawMaterialListById(req, res, con);
});

app.post('/db/deleteC_n_i_labListById', function (req, res) {
  dbStage3.deleteC_n_i_labListById(req, res, con);
});
app.post('/db/getCNIStageFileInTable', function (req, res) {
  dbStages.getCNIStageFileInTable(req, res, con);
});

app.post('/db/updateProStage3', function (req, res) {
  dbStage3.updateProStage3(req, res, con, dbValidation);
  dbStage2.InsertForLogStagelevel(req, res, con, dbValidation);
});

app.post('/db/getRawProductListById', function (req, res) {
  dbStage3.getRawProductListById(req, res, con);
});
app.post('/db/getRawProductListById_old', function (req, res) {
  dbStage3.getRawProductListById_old(req, res, con);
});
// app.post('/db/getProS3AttchById', function (req, res) {
//   dbStage3.getProS3AttchById(req, res, con);
// });
app.post('/db/getProS3AttchById_old', function (req, res) {
  dbStage3.getProS3AttchById_old(req, res, con);
});
/**--------------gate c------------ */
app.post('/db/addGateC', function (req, res) {
  dbGateC.addGateC(req, res, con);
});
/**--------------gatecend------------ */

// Stage 3 End here
// Stage 4 Start here
app.post('/db/updateProStage4', function (req, res) {
  dbStage4.updateProStage4(req, res, con, dbValidation);
  dbStage2.InsertForLogStagelevel(req, res, con, dbValidation);
});
app.post('/db/addCustVDetail', function (req, res) {
  //dbStage4.addCustVDetail(req, res, con, dbValidation);
  try {
    if (req.body.prodata.length != 0) {
      dbStage4.addCustVDetail(req, res, con, dbValidation);
    } else {
      res.redirect("/cni-workflow#/stageTbl");
    }
  } catch (err) {
    console.log(err)
  }
});

app.post('/db/deleteStageFileInStage', function (req, res) {
  dbStages.deleteStageFileInStage(req, res, con);
});
app.post('/db/getRawStg4MaterialListById', function (req, res) {
  dbStage4.getRawStg4MaterialListByIds(req, res, con);
});

app.post('/db/getProS4AttchById', function (req, res) {
  dbStage4.getProS4AttchById(req, res, con);
});
/**--------------gateD------------ */
app.post('/db/addGateD', function (req, res) {
  dbGateD.addGateD(req, res, con, dbValidation);
});
/**--------------gateDend------------ */

// Stage 4 End here

// Stage 5 Start here

app.post('/db/getGate5ApprvalsDetails', function (req, res) {
  dbGateE.getGate5ApprvalsDetails(req, res, con);
});
app.post('/db/getProTechnoDetailsById', function (req, res) {
  dbStage5.getProTechnoDetailsById(req, res, con);
});
app.post('/db/getProS5AttchById', function (req, res) {
  dbStage5.getProS5AttchById(req, res, con);
});

app.post('/db/getPreProductionListById', function (req, res) {
  dbStage5.getPreProductionListById(req, res, con);
});
app.post('/db/deleteListDataByIds', function (req, res) {
  dbStage5.deleteListDataByIds(req, res, con);
});
app.post('/db/updateProStage5', function (req, res) {
  dbStage5.updateProStage5(req, res, con);
  dbStage2.InsertForLogStagelevel(req, res, con, dbValidation);
});
app.post('/db/addApprovalsForGate5', function (req, res) {
  // dbGateE.addApprovalsForGate5(req, res, con);
  try {
    // if (req.body.Approvals.length != 0) {
    dbGateE.addApprovalsForGate5(req, res, con);
    // } else {
    //   res.redirect("/cni-workflow#/stageTbl");
    // }
  } catch (err) {
    console.log(err)
  }
});

/**--------------dbGateE------------ */
app.post('/db/addGateEDetail', function (req, res) {
  dbGateE.addGateEDetail(req, res, con, dbValidation);
});
/**--------------dbGateE------------ */
// Stage 5 End here

// Print And View Start Here 
/* views */
app.post('/db/viewPrevious', function (req, res) {
  dbStages.viewPrevious(req, res, con);
});

app.post('/db/getGateADetailById', function (req, res) {
  dbGate_a.getGateADetailById(req, res, con);
});

app.post('/db/getGateBDetailById', function (req, res) {
  dbGateB.getGateBDetailById(req, res, con);
});
app.post('/db/getGateCDetailById', function (req, res) {
  dbGateC.getGateCDetailById(req, res, con);
});

app.post('/db/getGateDDetailById', function (req, res) {
  dbGateD.getGateDDetailById(req, res, con);
});

// Print And View End Here 
app.post('/db/getGateEDetailById', function (req, res) {
  dbGateE.getGateEDetailById(req, res, con);
});
app.post('/db/getcniattachmentpcif_cif', function (req, res) {
  dbGateE.getcniattachmentpcif_cif(req, res, con);
});

// CNI Report Start Here
app.post('/db/getcniall_project', function (req, res) {
  dbGateE.getcniall_project(req, res, con);
});
app.post('/db/getlatest_doe', function (req, res) {
  dbGateE.getlatest_doe(req, res, con);
});

app.post('/db/getCniReportDetail', function (req, res) {
  dbReport.getCniReportDetail(req, res, con);
});

// CNI Report End Here


// CIF Approval Start Here

app.post('/db/cfiProjectById', function (req, res) {
  dbStages.cfiProjectById(req, res, con);
});
app.post('/db/ApprovedCFIProjectById', function (req, res) {
  dbStages.ApprovedCFIProjectById(req, res, con);
  dbStage2.InsertForLogStagelevel(req, res, con, dbValidation);
});
//kamal
// CIF Approval ENd Here



app.post('/db/Updatestage1', function (req, res) {
  dbStages.Updatestage1(req, res, con);
});

app.post('/db/updateTblProject', function (req, res) {    // Create cni Stage here 
  dbStages.updateTblProject(req, res, con);
  dbStage2.InsertForLogStagelevel(req, res, con, dbValidation);
});

/*-----------dbstages 2-------------*/

/**--------------dbStage3------------ */

app.post('/db/addRawDetail', function (req, res) {
  dbStage3.addRawDetail(req, res, con);
});


app.post('/db/reportData_list', function (req, res) {
  dbStages.reportData_list(req, res, con);
});
app.post('/db/saveRouteCni', function (req, res) {
  dbStages.saveRouteCni(req, res, con);
});
app.post('/db/getRouteCniDetById', function (req, res) {
  dbStages.getRouteCniDetById(req, res, con);
});
app.post('/db/updateRouteCniDetById', function (req, res) {
  dbStages.updateRouteCniDetById(req, res, con);
});
app.post('/db/getRouteCni', function (req, res) {
  dbStages.getRouteCni(req, res, con);
});
app.post('/db/editfile',function(req,res){
  dbReguAttach.editfile(req,res,con);
});

// ********************** All change in dev server  made for log managment and disk db***************************************

app.post('/db/clickOn_tds', function (req, res) {
    dbReguAttach.clickOn_tds(req, res, con);
});
app.post('/db/clickOn_GhsSds', function (req, res) {
    dbReguAttach.clickOn_GhsSds(req, res, con);
});
app.post('/db/getverify', function (req, res) {
    dbReguAttach.getverify(req, res, con);
});

app.post('/db/get_reguAccessName', function (req, res) {
    dbReguAttach.get_reguAccessName(req, res, con);
});
app.post('/db/get_regu_Dept_Loc', function (req, res) {
  dbReguAttach.get_regu_Dept_Loc(req, res, con);
});

app.post('/db/genreport', function (req, res) {

    console.log("genreport " + __dirname + '/diskDB')
    let arr_file;

    try {
        const jsonsInDir = fs.readdirSync(__dirname + '/diskDB').filter(file => path.extname(file) === '.json');
        console.log("jsonsInDir  " + jsonsInDir)

        jsonsInDir.forEach(file => {
            const fileData = fs.readFileSync(path.join(__dirname + '/diskDB', file));
            const json = JSON.parse(fileData.toString());
            arr_file = json;

            console.log("json  " + json)
        });
        console.log("arr_file  " + arr_file)

        res.status(200).json({
            "status": 200,
            "mess": "Success !",
            "mess_body": "Backup files Found",
            data: arr_file
        });
    } catch (error) {
        console.log(error)
    }
});

//***************************************Log End ******************************************

/* app.post('/uploadStage3_CandI_lab_Details', function (req, res) { // used
  try {
    var fields = [],
      files = [],
      fileSize = [];
    var form = new formidable.IncomingForm();
    form.uploadDir = './public/cniupload';
    form.on('file', function (name, file) {
      fileSize.push(file.size);
      var filenm = date + '_' + file.name;
      fs.rename(file.path, form.uploadDir + '/' + filenm, function (err) {
        if (err) { console.log(err); } else { console.log('File Renamed!'); }
      });
      files.push({
        name: filenm,
        path: '/cniupload',
        oginame: file.name
      });
    })
    form.on('field', function (name, field) {
      fields.push(field);
    })
    form.on('end', function () {
      if (fileSize[0] > 10000000) {
        dbValidation.delete_file(form.uploadDir, files[0].name);
        console.log('Size is more then 10 mb stage 3-2');
        res.end();
      } else if (files[0].oginame == '' || fields[0] == '' || fields[1] == '' || fields[2] == '' || fields[3] == '') {
        dbValidation.delete_file(form.uploadDir, files[0].name);
        console.log('Field  is missing.');
        res.end();
      } else {
        dbStage3.addCIRow(fields, files, res, con, dbValidation);
      }
    });
    form.parse(req);
  } catch (error) {
    console.log(error);
    res.status("500").send({
      result: "Field  is missing."
    });
  }
}); */

app.post('/uploadStage3_CandI_lab_Details', function (req, res) { // used
  try {
    var form = new formidable.IncomingForm();
    var datetime = Date.now();
    arrayVals = [], files = [],
      fileSize = [], fieldss = {};
    form.uploadDir = './public/cniupload';
    form.parse(req);
    form.once('error', () => {
      res.status(500).json({
        "code": 500,
        "status": 500,
        "mess": "Error !",
        "mess_body": `Error Uploading file.`
      });
    });
  
    form.on('fileBegin', (filename, file) => {
      file.path = __dirname + '/public/cniupload/' + datetime + "_" + file.name;
      if (file.size > 10000000) {
        dbValidation.delete_file(form.uploadDir, file.name);
        console.log('Size is more then 10 mb.');
        res.status(500).json({  "code": 500, "status": 500, "mess": "Error !", "mess_body": `${file.name} = Size is more then 10 mb.` });
        return;
      } 
      files.push({
        "ogi_name": file.name,
        "new_name": datetime + "_" + file.name,
        "path": '/cniupload',
        fieldname: filename
      }) 
    });
  
    form.on('file', (filename, file) => {
      form.emit('data', { name: 'file', key: filename, value: file });
    });
  
    form.on('field', (fieldName, fieldValue) => {
      fieldss[fieldName] = fieldValue;
    });
  
    form.once('end', () => { 
      var Obj = { queryString: "", arr: [] }
      Obj.queryString = `INSERT INTO tbl_project_develop_proto_c_i_detail(
        s_project_id,s_path,s_doe_attach_newname_file,s_doe_attach_og_file,
        s_sealant_tr,s_sealant_tr_attach_newname_file,s_sealant_tr_attach_og_file,
        s_middle_tr,s_middle_tr_attach_newname_file,s_middle_tr_attach_og_file,
        s_print_tr,s_print_tr_attach_newname_file,s_print_tr_attach_og_file,
        s_printing_tr,s_printing_tr_attach_newname_file,s_printing_tr_attach_og_file,
        s_lamination_tr,s_lamination_tr_attach_newname_file,s_lamination_tr_attach_og_file,
        s_tubing_tr,s_tubing_tr_attach_newname_file,s_tubing_tr_attach_og_file)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
      Obj.arr.push(fieldss['pid'], '/cniupload');
      for (let i = 0; i < files.length; i++) {
        const element = files[i];
        if (element.fieldname == "s_doe_attach") {
          Obj.arr.push(element.new_name, element.ogi_name)
        } else if (element.fieldname == "s_sealant_tr_attach") {
          Obj.arr.push(fieldss['s_sealant_tr'])
          Obj.arr.push(element.new_name, element.ogi_name)
        } else if (element.fieldname == "s_middle_tr_attach") {
          Obj.arr.push(fieldss['s_middle_tr'])
          Obj.arr.push(element.new_name, element.ogi_name)
        } else if (element.fieldname == "s_print_tr_attach") {
          Obj.arr.push(fieldss['s_print_tr'])
          Obj.arr.push(element.new_name, element.ogi_name)
        } else if (element.fieldname == "s_printing_tr_attach") {
          Obj.arr.push(fieldss['s_printing_tr'])
          Obj.arr.push(element.new_name, element.ogi_name)
        } else if (element.fieldname == "s_lamination_tr_attach") {
          Obj.arr.push(fieldss['s_lamination_tr'])
          Obj.arr.push(element.new_name, element.ogi_name)
        } else if (element.fieldname == "s_tubing_tr_attach") {
          Obj.arr.push(fieldss['s_tubing_tr'])
          Obj.arr.push(element.new_name, element.ogi_name)
        }
  
      } 
      dbStage3.addCIRow(Obj, res, con, dbValidation)
    });
  } catch (error) {
    console.log(error);
    res.status("500").send({
      result: "Field  is missing."
    });
  }
});

app.post('/uploadStages_in_temp', function (req, res) { // used
  try {
    var fields = [], files = [], fileSize = [];
    var progress;
    var form = new formidable.IncomingForm();
    form.uploadDir = './public/cniupload';
    form.on('file', function (name, file) {
      fileSize.push(file.size);
      var replaceName = file.name.replace(/ /g, "_");
      var filenm = date + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm, function (err) {
        if (err) { console.log(err); } else { console.log('File Renamed!'); }
      });
      files.push({
        name: filenm,
        path: '/cniupload',
        oginame: replaceName
      });
    })

    form.on('field', function (name, field) {
      fields.push(field);
    })
    form.on('end', function () {
      if (fileSize[0] > 10000000) {
        console.log('Size is more then 10 mb in stage 3 , 4 , 5');
        dbValidation.delete_file(form.uploadDir, files[0].name);
        res.send("KMAL");
      } else {
        dbStages.addattchmnt(fields, files, res, con, progress);
      }
    });
    form.parse(req);
  } catch (error) {
    console.log(error);
  }
});

/* function delete_file(main_Dir, fileS_detail) {
  try {
    var filePath = main_Dir + "/" + fileS_detail.name;
    fs.unlink(filePath, function (err) {
      if (err) { console.log(err) };
      console.log('File deleted!');
      return;
    });
  } catch (error) {
    console.log(error);
  }
} */

app.post('/uploadStages_in_temp1', function (req, res) { // Used
  try {

    var fields = [],
      files = [],
      fileSize = [];
    var form = new formidable.IncomingForm();
    form.uploadDir = './public/cniupload';

    form.on('file', function (name, file) {
      fileSize.push(file.size);
      console.log(file.size);
      var replaceName = file.name.replace(/ /g, "_");
      var filenm = date + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm, function (err) {
        if (err) { console.log(err); } else { console.log('File Renamed!'); }
      })
      files.push({
        name: filenm,
        path: '/cniupload',
        oginame: replaceName
      });
    })

    form.on('field', function (name, field) {
      fields.push(field);
    })

    form.on('end', function () {
      if (fileSize[0] > 10000000) {
        dbValidation.delete_file(form.uploadDir, files[0].name);
        console.log('Size is more then 10 mb.');
      } else {
        console.log('Working create');
        dbStages.addattchmnt_temp(fields, files, res, con);
      }
    });

    form.parse(req);
  } catch (error) {
    console.log(error);
    res.status(500).send({ result: error });
  }
});

/* app.post('/uploadStage3RowDetails', function (req, res) { // used
  try {
    var fields = [],
      files = [],
      fileSize = [];
    var form = new formidable.IncomingForm();
    form.uploadDir = './public/cniupload';
    form.on('file', function (name, file) {
      fileSize.push(file.size);
      var filenm = date + '_' + file.name;
      files.push({
        name: filenm,
        path: '/cniupload',
        oginame: file.name
      });
      fs.rename(file.path, form.uploadDir + '/' + filenm, function (err) {
        if (err) { console.log(err); } else { console.log('File Renamed!'); }
      });
    })
    form.on('field', function (name, field) {
      fields.push(field);
    })

    form.on('end', function () {
      if (fileSize[0] > 10000000) {
        dbValidation.delete_file(form.uploadDir, files[0].name);
        console.log('Size is more then 10 mb.');
      } else if (files[0].oginame == '' || fields[0] == '' || fields[1] == '' || fields[2] == '') {
        dbValidation.delete_file(form.uploadDir, files[0].name);
        res.status("200").send({
          result: "Field  is missing."
        });
        console.log('Field  is missing.');
      } else {
        dbStages.uploadStage3RowDetails(fields, files, res, con, dbValidation);
      }
    });
    form.parse(req);
  } catch (error) {
    console.log(error);
    res.status("500").send({
      "result": error
    });
  }
}); */
app.post('/uploadStage3RowDetails_16_03', function (req, res) { // used
  // try {
  var form = new formidable.IncomingForm();
  var datetime = Date.now();
  arrayVals = [], files = [],
    fileSize = [], fieldss = {};
  form.uploadDir = './public/cniupload';
  form.parse(req);
  form.once('error', () => {
    res.status(500).json({
      "code": 500,
      "status": 500,
      "mess": "Error !",
      "mess_body": `Error Uploading file.`
    });
  });

  form.on('fileBegin', (filename, file) => {
    file.path = __dirname + '/public/cniupload/' + datetime + "_" + file.name;
    if (file.size > 10000000) {
      dbValidation.delete_file(form.uploadDir, file.name);
      console.log('Size is more then 10 mb.');
      res.status(500).json({  "code": 500, "status": 500, "mess": "Error !", "mess_body": `${file.name} = Size is more then 10 mb.` });
      return;
    } 
    files.push({
      "ogi_name": file.name,
      "new_name": datetime + "_" + file.name,
      "path": '/cniupload',
      fieldname: filename
    }) 
  });

  form.on('file', (filename, file) => {
    form.emit('data', { name: 'file', key: filename, value: file });
  });

  form.on('field', (fieldName, fieldValue) => {
    fieldss[fieldName] = fieldValue;
  });

  form.once('end', () => { 
    var Obj = { queryString: "", arr: [] }
    Obj.queryString = `INSERT INTO tbl_project_develop_proto_row_detail(
      s_project_id,s_path,s_doe_attach_newname_file,s_doe_attach_og_file,
      s_sealant_pp,s_sealant_pp_attach_newname_file,s_sealant_pp_attach_og_file,
      s_middle_pp,s_middle_pp_attach_newname_file,s_middle_pp_attach_og_file,
      s_print_pp,s_print_pp_attach_newname_file,s_print_pp_attach_og_file,
      s_printing_pp,s_printing_pp_attach_newname_file,s_printing_pp_attach_og_file,
      s_lamination_pp,s_lamination_pp_attach_newname_file,s_lamination_pp_attach_og_file,
      s_tubing_pp,s_tubing_pp_attach_newname_file,s_tubing_pp_attach_og_file)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
    Obj.arr.push(fieldss['pid'], '/cniupload');
    for (let i = 0; i < files.length; i++) {
      const element = files[i];
      if (element.fieldname == "s_doe_attach") {
        Obj.arr.push(element.new_name, element.ogi_name)
      } else if (element.fieldname == "s_sealant_pp_attach") {
        Obj.arr.push(fieldss['s_sealant_pp'])
        Obj.arr.push(element.new_name, element.ogi_name)
      } else if (element.fieldname == "s_middle_pp_attach") {
        Obj.arr.push(fieldss['s_middle_pp'])
        Obj.arr.push(element.new_name, element.ogi_name)
      } else if (element.fieldname == "s_print_pp_attach") {
        Obj.arr.push(fieldss['s_print_pp'])
        Obj.arr.push(element.new_name, element.ogi_name)
      } else if (element.fieldname == "s_printing_pp_attach") {
        Obj.arr.push(fieldss['s_printing_pp'])
        Obj.arr.push(element.new_name, element.ogi_name)
      } else if (element.fieldname == "s_lamination_pp_attach") {
        Obj.arr.push(fieldss['s_lamination_pp'])
        Obj.arr.push(element.new_name, element.ogi_name)
      } else if (element.fieldname == "s_tubing_pp_attach") {
        Obj.arr.push(fieldss['s_tubing_pp'])
        Obj.arr.push(element.new_name, element.ogi_name)
      }

    }
    dbStages.uploadStage3RowDetails(Obj, res, con, dbValidation);
    /* con_mul(Obj).then(data => {
      res.status(200).json({ "status": 200, "mess": "Inserted !", "mess_body": `Image Uploaded Successfully.` });
    }).catch(err => {
      res.status(500).json({ "code": 500, "status": 500, "mess": "Error !", "mess_body": `Error Uploading file.` });
    }); */
  });
});

app.post('/uploadStage3RowDetails_new', function (req, res) { // used
  // try {
  var form = new formidable.IncomingForm();
  var datetime = Date.now();
  arrayVals = [], files = [],
    fileSize = [], fieldss = {};
  form.uploadDir = './public/cniupload';
  form = formidable({ multiples: true });

  form.parse(req);
  form.once('error', () => {
    res.status(500).json({
      "code": 500,
      "status": 500,
      "mess": "Error !",
      "mess_body": `Error Uploading file.`
    });
  });


  form.on('fileBegin', (filename, file) => {

    file.filepath = __dirname + '/public/cniupload/' + datetime + "_" + file.name

    if (file.size > 10000000) {
      dbValidation.delete_file(form.uploadDir, file.name);
      console.log('Size is more then 10 mb.');
      res.status(500).json({ "code": 500, "status": 500, "mess": "Error !", "mess_body": `${file.name} = Size is more then 10 mb.` });
      return;
    }
    files.push({
      "ogi_name": file.name,
      "new_name": datetime + "_" + file.name,
      "path": '/cniupload',
      fieldname: filename
    })
  });

  form.on('file', (filename, file) => {
    form.emit('data', { name: 'file', key: filename, value: file });
  });

  form.on('field', (fieldName, fieldValue) => {
    fieldss[fieldName] = fieldValue;
  });

  form.once('end', () => {

    var Obj = { queryString: "", arr: [] }

    Obj.queryString = `INSERT INTO tbl_project_develop_proto_row_detail1 (s_project_id,s_path,s_seq_tag, s_type,s_prototyping_desc,s_attach_newname_file, s_attach_og_file) VALUES ?`

    var queryString1 = '';
    var insertupdate = 0;
    for (let i = 0; i < files.length; i++) 
    {

      var bind_DOE = '', bind_SEALENT = '', bind_MPP = '', bind_PP = '', bind_LPP = '', bind_PP1 = '', bind_TPP = '';
      const element = files[i];

      var newar = [];
      // newar.push(fieldss['pid'], '/cniupload', parseInt(fieldss['s_seq_tag']));

      if (fieldss['s_raw_id'] != '') 
      {
        // && element.ogi_name != ''
        newar.push(fieldss['pid'], '/cniupload', parseInt(fieldss['n_seq_i']));

        insertupdate = 1;
        const element = files[i];
        if (element.fieldname == "s_doe_attach" && element.ogi_name != '') 
        {
          newar.push('DOE', '', element.new_name, element.ogi_name)
          //  Obj.queryString = `update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='' where  s_seq_tag='' and s_project_id='' and  s_type='';`

        }
        else if (element.fieldname == "s_sealant_pp_attach" && element.ogi_name != '') 
        {

          newar.push('SEALENT', fieldss['s_sealant_pp'], element.new_name, element.ogi_name)
        }
        else if (element.fieldname == "s_middle_pp_attach" && element.ogi_name != '') {
          newar.push('MPP', fieldss['s_middle_pp'], element.new_name, element.ogi_name)

        }
        else if (element.fieldname == "s_print_pp_attach" && element.ogi_name != '') {
          newar.push('PP', fieldss['s_print_pp'], element.new_name, element.ogi_name)
        }
        else if (element.fieldname == "s_printing_pp_attach" && element.ogi_name != '') {
          newar.push('PP1', fieldss['s_printing_pp'], element.new_name, element.ogi_name)
        }
        else if (element.fieldname == "s_lamination_pp_attach" && element.ogi_name != '') {

          newar.push('LPP', fieldss['s_lamination_pp'], element.new_name, element.ogi_name)
        }
        else if (element.fieldname == "s_tubing_pp_attach" && element.ogi_name != '') {
          newar.push('TPP', fieldss['s_tubing_pp'], element.new_name, element.ogi_name)
        }
        Obj.arr.push(newar);

        // queryString1 += `update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_sealant_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='SEALENT';update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_middle_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='MPP';update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_print_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='PP';update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_printing_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='PP1';update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_lamination_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='LPP'; update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_tubing_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='TPP';`

      }

      else if (fieldss['s_raw_id'] == '') 
      {
        // console.log(fieldss['s_seq_tag']+"  ==>  "+(fieldss['s_seq_tag']+1))
        newar.push(fieldss['pid'], '/cniupload', (parseInt(fieldss['s_seq_tag']) + 1));
        console.log(newar);
        const element = files[i];
        if (element.fieldname == "s_doe_attach") 
        {
          newar.push('DOE', '', element.new_name, element.ogi_name)

        }
        else if (element.fieldname == "s_sealant_pp_attach") {

          newar.push('SEALENT', fieldss['s_sealant_pp'], element.new_name, element.ogi_name)

        }
        else if (element.fieldname == "s_middle_pp_attach") {
          newar.push('MPP', fieldss['s_middle_pp'], element.new_name, element.ogi_name)

        }
        else if (element.fieldname == "s_print_pp_attach") {
          newar.push('PP', fieldss['s_print_pp'], element.new_name, element.ogi_name)

        }
        else if (element.fieldname == "s_printing_pp_attach") {
          newar.push('PP1', fieldss['s_printing_pp'], element.new_name, element.ogi_name)

        }
        else if (element.fieldname == "s_lamination_pp_attach") {

          newar.push('LPP', fieldss['s_lamination_pp'], element.new_name, element.ogi_name)

        }
        else if (element.fieldname == "s_tubing_pp_attach") {
          newar.push('TPP', fieldss['s_tubing_pp'], element.new_name, element.ogi_name)

        }
        Obj.arr.push(newar);
      }
      console.log(queryString1)


    }

    if (fieldss['s_raw_id'] != '') 
    {

      queryString1 += `update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_sealant_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='SEALENT';update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_middle_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='MPP';update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_print_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='PP';update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_printing_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='PP1';update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_lamination_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='LPP'; update tbl_project_develop_proto_row_detail1 set s_prototyping_desc='${fieldss['s_tubing_pp']}' where  s_seq_tag=${fieldss['n_seq_i']} and s_project_id=${fieldss['pid']} and  s_type='TPP';`

      dbStages.uploadStage3RowDetailsOnly(res, con, queryString1)
    }

    
     console.log(Obj.queryString);
     console.log(Obj.arr);
    dbStages.uploadStage3RowDetails(Obj, res, con, dbValidation, insertupdate, queryString1)


  });
});


app.post('/uploadStage5PreProductionRowDetails', function (req, res) { // used
  try {
    var fields = [], files = [], fileSize = [];
    var form = new formidable.IncomingForm();
    form.uploadDir = './public/cniupload';
    form.on('file', function (name, file) {
      fileSize.push(file.size)
      var filenm = date + '_' + file.name;
      fs.rename(file.path, form.uploadDir + '/' + filenm, function (err) {
        if (err) { console.log(err); } else { console.log('File Renamed!'); }
      });
      files.push({
        name: filenm,
        path: '/cniupload',
        oginame: file.name
      });
    })
    form.on('field', function (name, field) {
      fields.push(field);
    })
    form.on('end', function () {
      if (fileSize[0] > 10000000) {
        console.log('Size is more then 10 mb stage 3-2');
        dbValidation.delete_file(form.uploadDir, files[0].name)
        res.status("200").send({
          result: "okay"
        });
      } else if (files[0].oginame == '' || fields[0] == '' || fields[1] == '' || fields[2] == '' || fields[3] == '') {
        console.log('Field  is missing.');
        res.status("200").send({
          result: "Field  is missing."
        });
      } else {
        dbStages.uploadStage5PreProductionRowDetails(fields, files, res, con, dbValidation)
      }
    });
    form.parse(req);
  } catch (error) {
    console.log(error);
    res.status(500).send({ result: error });
  }
});


app.post('/db/deleteRouteCniDetById', function (req, res) {
  dbReport.deleteRouteCniDetById(req, res, con);
});


app.post('/uploadRegltryDocmnt', function (req, res) { // used
  try {

    user= req.session.user_name;
      dept= req.session.dept;
      loc= req.session.loc;
      ip = req.connection.remoteAddress;
      URL= req.url;


    var cniupload_ra = path.join(__dirname, './uploads/cni_ra');
    var fields = [], files = [], fileSize = [];
    var form = new formidable.IncomingForm();
    form.uploadDir = cniupload_ra;
    form.on('file', function (name, file) {
      fileSize.push(file.size);
      var filenm = date + '_' + file.name;
       if (file.name) {
        files.push({
          name: filenm,
          path: '/cni_ra',
          oginame: file.name,
          fieldnm:name,
        });
        fs.rename(file.path, form.uploadDir + '/' + filenm, function (err) {
          if (err) { console.log(err); } else { console.log('File Renamed!'); }
        });
      }
    })
    /*  form.on('field', function (name, field) {
       fields.push(field);
     }) */
    form.on('field', function (name, field) {
      fields[name] = field;
    });

    form.on('end', function () {
      if (fileSize[0] > 15000000 && fileSize[1] > 15000000) 
      {
        dbValidation.delete_file(form.uploadDir, files[0].name);
        console.log('Size is more then 15 mb.');
      } 
      else if ( fields.s_gsm == '' || fields.s_source_name == '' || fields.s_struture_name == '' || fields.s_thikness == '' || fields.s_type == '' || fields.s_type_doc == '' || fields.s_optics == '' || fields.s_moisture == '' || fields.s_oxygen_barrier == '' || fields.s_sustanable_cert == '') 
      {
        dbValidation.delete_file(form.uploadDir, files[0].name);
        dbValidation.delete_file(form.uploadDir, files[1].name);
        res.status("500").send({
          result: "Field  is missing.", "code": 9837
        });
      } else {
        dbReguAttach.uploadRegAttach(fields, files, res, con, req);
      }
    });
    form.parse(req);
  } catch (error) {
    res.status("500").send({ "result": error, "code": 9837 });
  }
});


/************************ NITESH code start safety portal file upload*******************************/
app.post('/sfty_invest_fileupload', function (req, res) { // used
  try {
    var safety_upload = path.join(__dirname, '/public/safety_invest_files');
    var fields = [], files = [], fileSize = [];
    var form = new formidable.IncomingForm();
    form.uploadDir = safety_upload;
    form.on('file', function (name, file) {
      fileSize.push(file.size);
      var filenm = date + '_' + file.name;
      if (file.name) {
        files.push({
          name: filenm,
          path: '/safety_invest_files',
	        fieldnm:name,
          oginame: file.name
        });
        fs.rename(file.path, form.uploadDir + '/' + filenm, function (err) {
          if (err) { console.log(err); } else { console.log('File Renamed!'); }
        });
      }
      
    })
    form.on('field', function (name, field) {
      fields[name] = field;
      console.log(field)
    });

    form.on('end', function () {
      /* if (fileSize[0] > 15000000 && fileSize[1] > 15000000) {
        dbValidation.delete_file(form.uploadDir, files[0].name);
        fileSize[0] = 0;
        fileSize[1] = 0;
        console.log('Size is more then 15 mb.');
      } else if (fileSize[0] > 15000000) {  //  for tds report
        dbValidation.delete_file(form.uploadDir, files[0].name);
        fileSize[0] = 0;
        console.log('Size is more then 15 mb.');
      } else */

      dbReguAttach.safety_prtal_saveAttach(fields, files, res, con,req);

    });
    form.parse(req);
  } catch (error) {
    res.status("500").send({ "result": error, "code": 9837 });
  }
});

app.post('/db/getAllRecord', function (req, res) {
  dbReguAttach.getAllRecord(req, res, con);
});

app.post('/db/removefile', function (req, res) {
  dbReguAttach.removefile(req, res, con);
});

//regulatoryAccess
app.post('/db/regulatoryAccess', function (req, res) {
  console.log('ss');
  dbReguAttach.regulatoryAccess(req, res, con);
});

app.post('/db/regulatoryAuthorizeUsers', function (req, res) {
  dbReguAttach.regulatoryAuthorizeUsers(req, res, con);
});

app.post('/db/getUsersData', function (req, res) {
  dbReguAttach.getUsersData(req, res, con);
});

// getAthorizeAccessData
app.post('/db/getAthorizeAccessData', function (req, res) {
  dbReguAttach.getAthorizeAccessData(req, res, con);
});


app.post('/db/getFilterAllRecord', function (req, res) {
  dbReguAttach.getFilterAllRecord(req, res, con);
});


// return to one step back
app.post('/db/returnProject', function (req, res) {
  dbStages.returnProjectupdateProStagelevel(req, res, con);
  dbStages.returnProjectInsertForLogStagelevel(req, res, con);
}); 

//___________________________CNI PROCESS flow End Hare___________________________________________//


//****************************Quality File Upload ******************************/

var QualityuploadDir = './public/Quality_files';// Register the upload path
fss.ensureDir(QualityuploadDir); // Make sure that he upload path exits

app.post('/uploadQltyFile', function (req, res) {
  try {
    var fields = {}, files = [];
    req.pipe(req.busboy); // Pipe it trough busboy

    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });

    req.busboy.on('file', (fieldname, file, filename) => {

      var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      var filenm = date + '_' + replaceName;

      // Create a write stream of the new file
      files.push({ name: filenm, path: '/Quality_files', oginame: replaceName });
      const fstream = fs.createWriteStream(path.join(QualityuploadDir, filenm));
      // Pipe it trough
      file.pipe(fstream);

      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        dbquality_process.quality_processfile(fields, files, req, res, con);
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
  }
});

app.post('/quality_D6_File_upload', function (req, res) {
  var fields = {}, files = [];

  req.pipe(req.busboy);

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
    console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });
  req.busboy.on('file', (fieldname, file, filename) => {

    file.on('end', function () {
      console.log('File [' + fieldname + '] Finished');
    });

    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = 'D6_file' + date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Quality_files', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(QualityuploadDir, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      if (file.name != "") {
        dbquality_process.D6_file_upload(fields, files, req, res, con);
      } else {
        res.status(200).json({ message: 'Unsuccess' });
      }

    });
  });
});

app.post('/quality_D5_File_upload', function (req, res) {
  var fields = {}, files = [];

  req.pipe(req.busboy);

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
    console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });
  req.busboy.on('file', (fieldname, file, filename) => {

    file.on('end', function () {
      console.log('File [' + fieldname + '] Finished');
    });

    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = 'D5_file' + date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Quality_files', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(QualityuploadDir, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      if (file.name != "") {
        dbquality_process.D5_file_upload(fields, files, req, res, con);
      } else {
        res.status(200).json({ message: 'Unsuccess' });
      }

    });
  });
});

app.post('/quality_D7_File_upload', function (req, res) {
  var fields = {}, files = [];

  req.pipe(req.busboy);

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
    console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });
  req.busboy.on('file', (fieldname, file, filename) => {

    file.on('end', function () {
      console.log('File [' + fieldname + '] Finished');
    });

    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = 'D7_file' + date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Quality_files', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(QualityuploadDir, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      if (file.name != "") {
        dbquality_process.D7_file_upload(fields, files, req, res, con);
      } else {
        res.status(200).json({ message: 'Unsuccess' });
      }

    });
  });
});

//****************************Quality File Upload End*****************************/


app.post('/saveAccountFile', function (req, res) {
  try {
    var files = [], fields = {};
    var form = new formidable.IncomingForm();

    form.uploadDir = './public/Account_digital_docs';
    if (!fs.existsSync(form.uploadDir)) {
      fs.mkdirSync(form.uploadDir);
    }
    form.multiples = true;
    form.on('file', function (name, file) {
      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm, (err) => {
        if (err) {
          console.log(err)
        }
        else {
        }
      });
      files.push({ name: filenm, path: '/Account_digital_docs', oginame: replaceName });
    })

    form.on('field', function (name, field) {
      fields[name] = field;
    })

    form.on('end', function () {
      // phoenixController.file_save(req, res, files, fields);
      AccoutCtrl.file_save(req, res, files, fields);
    });


    form.parse(req);


  } catch (err) {
    console.log(err)
  }

});

app.post('/uploadqlpAuditFile', function (req, res) {
  var files = [],
    fields = {};
  var form = new formidable.IncomingForm();

  form.uploadDir = './public/qlpAuditfile';
  form.on('file', function (name, file) {
    var replaceName = file.name.replace(/ /g, "_");
    var filenm = Date.now() + '_' + replaceName;
    fs.rename(file.path, form.uploadDir + '/' + filenm)
    files.push({
      name: filenm,
      path: '/qlpAuditfile',
      oginame: replaceName
    });
  })

  form.on('field', function (name, field) {
    fields[name] = field;
  })

  form.on('end', function () {
    dbqlpAuditfile.file_save(fields, files, req, res, con);
  });

  form.parse(req);
});

/*******************************************NPD Tracking tool************************************************/
const Qlty_supplierFiles = path.join(__dirname, './uploads/Qlty_supplierFiles'); // Register the upload path
fss.ensureDir(Qlty_supplierFiles); // Make sure that he upload path exits
console.log("Litigation Folder is ready for Use : " + Qlty_supplierFiles);


app.post('/uploadNpd_dataold', function (req, res) {
  console.log('tested');
  let query = '';
  let fields = {};
  let files = [];
  let fileSize = [];

  req.pipe(req.busboy); // Pipe it through busboy

  // Handle form fields
  req.busboy.on('field', function (fieldname, val) {
    console.log(`Field [${fieldname}]: value: ${val}`);
    fields[fieldname] = val;
  });

  // Handle file uploads
  req.busboy.on('file', (fieldname, file, filename) => {
    file.on('data', (data) => {
      console.log(`File [${fieldname}] got ${data.length} bytes`);
      fileSize.push(data.length);
    });

    file.on('end', () => {
      console.log(`File [${fieldname}] Finished`);
    });

    console.log(`Upload of '${filename}' started`);

    // Clean the filename by replacing special characters
    const replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    const date = new Date().toISOString().slice(0, 10); // Current date in YYYY-MM-DD format
    const filenm = `npd_${date}_${replaceName}`;
    const uploadPath = '/Qlty_supplierFiles';

    // Store file details in the array for later use
    files.push({ name: filenm, path: uploadPath, oginame: replaceName });

    // Create a write stream for saving the file
    const fstream = fs.createWriteStream(path.join(Qlty_supplierFiles, filenm));
    file.pipe(fstream); // Pipe file data to the stream

    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
    
      query="Update tbl_npd_track set  s_path='" + files[0].path+"',s_npd_og_file_name='" + files[0].oginame+"',s_npd_new_file_name='" + files[0].name+"' where n_npdtracking_id='" + fields.n_npdtracking_id1+"'";
      
      con.query(query,(error, results) => {
        if (error) {
          console.error('Error executing query: ', error);
          res.status(500).json({ error: 'Database query failed' });
        } else {
          console.log('Success');
          res.status(200).json({ results, message: 'Success' });
        }
      });
    });
  });

  req.busboy.on('finish', function () {
    console.log('All files processed successfully');
  });
});

/*******************************************Quality  Supplier************************************************/
app.post('/supplir_File_upload', function (req, res) {
  
  var fields = {};
  var query = ''; 
  files = [], 
  fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
     console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    file.on('data', function (data) {
      //console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      fileSize.push(data.length)
    });

    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Qlty_supplierFiles', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(Qult_supplr_Path, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      var data = files;
      if(query==''){
      for (var i = 0; i < files.length; i++) {
          if (fields.typeoffile != '') {
              if (fields.typeoffile == "TEMP") {
                  query += "update tbl_qlty_supplirtemp_img set s_file_desciption='" + fields.file_desci + "' where n_id='" + fields.updtid + "' and s_type='customer';";
                  query += " select * from tbl_qlty_supplirtemp_img where s_upload_by='" + fields.name + "' and s_type='customer';";
              } else if (fields.typeoffile == "MAIN") {
                  query = "update tbl_qlty_supplir_noti_img set s_file_desciption='" + fields.file_desci + "'   where n_qlty_supplr_file_id='" + fields.updtid + "' and s_type='customer';";
              }
          }
          else {
       
            if (fields.suplir_noti_idchild != "") {
                  query+= "insert into tbl_qlty_supplir_noti_img(s_noti_no,s_file_orignal_name,s_file_new_name,s_path,s_file_desciption,s_upload_by,d_upload_date,s_type)values('" + fields.suplir_noti_idchild + "','" + data[i].oginame + "','" + data[i].name + "','" + data[i].path + "','" + fields.file_desci + "','" + fields.name + "',now(),'customer');";
                  query += "select * from tbl_qlty_supplir_noti_img where s_noti_no='" + fields.suplir_noti_idchild + "' and s_type='customer';";
              }
              else {
                  query+= "insert into tbl_qlty_supplirtemp_img(s_file_orignal_name,s_file_new_name,s_type,s_path,s_file_desciption,s_upload_by,d_upload_date)values('" + data[i].oginame + "','" + data[i].name + "','customer','" + data[i].path + "','" + fields.file_desci + "','" + fields.name + "',now());";
                  query+= "select * from tbl_qlty_supplirtemp_img where s_upload_by='" + fields.name + "' and s_type='customer';";
              }
          }
      }
    
       con.query(query, function (error, results) {
          try {
            if (error) { 
            res.status(500).json({ "mess": "Failed" });
            } else {

              res.status(200).json({results,mess:"Success"});
            }
          } catch (err) {
            console.log("Json Error : " + err);
            res.status(500).json({ "mess": "Failed" });
          }
        });
    }
    // dbraiseComplaintSql.save_supplierImg(fields, files, req, res, con);
  });
  });

  

});
/*app.post('/supplir_File_upload', function (req, res) {
  //_____________________________________

  var fields = {}, 
  files = [], 
  fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
     console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    file.on('data', function (data) {
      console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      fileSize.push(data.length)
    });

    file.on('end', function () {
      console.log('File [' + fieldname + '] Finished');
    });

    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Qlty_supplierFiles', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(Qult_supplr_Path, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      dbraiseComplaintSql.save_supplierImg(fields, files, req, res, con);
    });
  });
});
*/


/* *****************Suplier File MOM  Upload****************************************** */

app.post('/supplir_MOMFile_upload',function(req,res){
  var query='';
  var fields = {},
   
  files = [], 
  fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
     console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    file.on('data', function (data) {
      console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      fileSize.push(data.length)
    });

    file.on('end', function () {
      console.log('File [' + fieldname + '] Finished');
    });

    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = 'MOM_'+ date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Qlty_supplierFiles', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(Qult_supplr_Path, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
     
      if(fields.s_noti !=""  && files[0].oginame != "" && query==''){
        var data = files;
      for (var i = 0; i < files.length; i++) 
       {
         if (fields.type=="mom" && files[i].oginame!="") 
         {
          query +="insert into tbl_qlty_supplir_mom(s_noti_no,s_type,s_supplr_visit_date,s_email_list,s_file_orignal_name,s_file_new_name,s_path,s_upload_by,d_upload_date)values('"+fields.s_noti+"','"+fields.type+"','"+fields.s_supplr_visit_date+"','"+fields.emaillist+"','"+data[i].oginame+"','"+data[i].name+"','"+data[i].path+"','"+fields.name+"',now());"
         } 
         else if (fields.type=="credit" && files[i].oginame!="") 
         {
          query +="insert into tbl_qlty_supplir_mom(s_noti_no,s_type,s_email_list,s_file_orignal_name,s_file_new_name,s_path,s_upload_by,d_upload_date)values('"+fields.s_noti+"','"+fields.type+"','"+fields.emaillist+"','"+data[i].oginame+"','"+data[i].name+"','"+data[i].path+"','"+fields.name+"',now());"
         } 
        }
       
        con.query(query, function (error, results) 
        {
            try {
                if (error) 
                {
                    throw error;
                } else {
		console.log("successs")
 
                   res.status(200).json({results, "mess": "Success"});
                }
            }catch(err){
                console.log("Json Error : " + err)
            }
        });
      
        // dbraiseComplaintSql.save_supplierMOM(fields, files, req, res, con);
      }
      
    });
  });
});
/*******************************************Quality Supplier*************************************************/


//_________________-Policy FOrm DAta_____________________________________//
/* shweta code */
var InsuranceuploadDir = './public/Insurance_claim';

app.post('/savedata', function (req, res) {
  try {
    var fields = {},
      files = [];
    req.pipe(req.busboy); // Pipe it trough busboy
    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });
    req.busboy.on('file', (fieldname, file, filename) => {
      var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      var filenm = date + '_' + replaceName;
      // Create a write stream of the new file
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
      const fstream = fs.createWriteStream(path.join(InsuranceuploadDir, filenm));
      // Pipe it trough
      file.pipe(fstream);
      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        dbInsurance_claim.savePolicyAttach(fields, files, req, res, con);
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
  }
});

app.post('/renewPolicydata', function (req, res) {
  try {
    var fields = {},
      files = [];
    req.pipe(req.busboy); // Pipe it trough busboy
    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });
    req.busboy.on('file', (fieldname, file, filename) => {
      var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      var filenm = date + '_' + replaceName;
      // Create a write stream of the new file
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
      const fstream = fs.createWriteStream(path.join(InsuranceuploadDir, filenm));
      // Pipe it trough
      file.pipe(fstream);
      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        dbInsurance_claim.savePolicyAttach_renewal(fields, files, req, res, con);
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
  }
});

app.post('/claimSavedata', function (req, res) {
  try {
    var fields = {},
      files = [];
      validators = '';
    req.pipe(req.busboy); // Pipe it trough busboy
    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });
    req.busboy.on('file', (fieldname, file, filename) => {
      var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      var filenm = date + '_' + replaceName;
      // Create a write stream of the new file
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
      const fstream = fs.createWriteStream(path.join(InsuranceuploadDir, filenm));
      // Pipe it trough
      file.pipe(fstream);
      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        validators = fields.s_policy_no;
        if (validators == undefined || validators == '' || validators == 'Select Policy No') {
          res.status(200).json({
            alert: "Please Select Policy No"
          });
        } else {
          dbInsurance_claim.claimSavedata(fields, files, req, res, con);
        }
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
  }
});

app.post('/policyfileupload', function (req, res) {
  try {
    var fields = {},
      files = [];
      validators = '';
    req.pipe(req.busboy); // Pipe it trough busboy
    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });
    req.busboy.on('file', (fieldname, file, filename) => {
      var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      var filenm = date + '_' + replaceName;
      // Create a write stream of the new file
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
      const fstream = fs.createWriteStream(path.join(InsuranceuploadDir, filenm));
      // Pipe it trough
      file.pipe(fstream);
      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        dbInsurance_claim.policyfileupload(fields, files, req, res, con);
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
  }
});

app.post('/fileupload1', function (req, res) {
  try {
    var fields = {},
      files = [];
    req.pipe(req.busboy); // Pipe it trough busboy
    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });
    req.busboy.on('file', (fieldname, file, filename) => {
      var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      var filenm = date + '_' + replaceName;
      // Create a write stream of the new file
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
      const fstream = fs.createWriteStream(path.join(InsuranceuploadDir, filenm));
      // Pipe it trough
      file.pipe(fstream);
      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        dbInsurance_claim.fileupload1(fields, files, req, res, con);
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
  }
});

/*
app.post('/savedata', function (req, res) {
  //alert(ok);
  var fields = {},
    files = [];
  var form = new formidable.IncomingForm();

  form.uploadDir = './public/Insurance_claim';
  form.on('file', function (name, file) {
    if (file.name != "") {

      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm)
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
    }
  })

  form.on('field', function (name, field) {
    fields[name] = field;
    console.log(fields);
  })

  form.on('end', function () {
    dbInsurance_claim.savePolicyAttach(fields, files, req, res, con);
  });

  form.parse(req);
});

app.post('/claimSavedata', function (req, res) {

  var fields = {},
    files = [],
    validators = '';
  var form = new formidable.IncomingForm();

  form.uploadDir = './public/Insurance_claim';
  form.on('file', function (name, file) {
    if (file.name != "") {

      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm)
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
    }
  })

  form.on('field', function (name, field) {
    fields[name] = field;
    //  console.log(fields);
  })

  form.on('end', function () {
    validators = fields.s_policy_no;
    if (validators == undefined || validators == '' || validators == 'Select Policy No') {
      res.status(200).json({
        alert: "Please Select Policy No"
      });
    } else {
      dbInsurance_claim.claimSavedata(fields, files, req, res, con);
    }
  });

  form.parse(req);
});

app.post('/policyfileupload', function (req, res) {

  var fields = {},
    files = [];
  var form = new formidable.IncomingForm();

  form.uploadDir = './public/Insurance_claim';
  form.on('file', function (name, file) {
    if (file.name != "") {

      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm)
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
    }
  })

  form.on('field', function (name, field) {
    fields[name] = field;
    //console.log(fields);
  })

  form.on('end', function () {
    dbInsurance_claim.policyfileupload(fields, files, req, res, con);
  });

  form.parse(req);
});
app.post('/fileupload1', function (req, res) {

  var fields = {},
    files = [];
  var form = new formidable.IncomingForm();

  form.uploadDir = './public/Insurance_claim';
  form.on('file', function (name, file) {
    if (file.name != "") {

      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm)
      files.push({
        name: filenm,
        path: '/Insurance_claim',
        oginame: replaceName
      });
    }
  })

  form.on('field', function (name, field) {
    fields[name] = field;
    //console.log(fields);
  })

  form.on('end', function () {
    dbInsurance_claim.fileupload1(fields, files, req, res, con);
  });

  form.parse(req);
});
*/
var NBDuploadDir = './public/NBDfile'; // Register the upload path
fss.ensureDir(NBDuploadDir); // Make sure that he upload path exits

app.post('/uploadnbdFile', function (req, res) {
  try {
    var fields = {},
      files = [];
    req.pipe(req.busboy); // Pipe it trough busboy

    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });

    req.busboy.on('file', (fieldname, file, filename) => {

      var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
      var filenm = date + '_' + replaceName;


      // Create a write stream of the new file
      files.push({
        name: filenm,
        path: '/NBDfile',
        oginame: replaceName
      });
      const fstream = fs.createWriteStream(path.join(NBDuploadDir, filenm));
      // Pipe it trough
      file.pipe(fstream);

      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        dbNBD_stage1.stage1_file_save(fields, files, req, res, con);
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
  }
});
/* app.post('/uploadnbdFile', function (req, res) {
  var files = [], fields = {};
  var form = new formidable.IncomingForm();

  form.uploadDir = './public/NBDfile';
  form.on('file', function (name, file) {
    var replaceName = file.name.replace(/ /g, "_");
    var filenm = Date.now() + '_' + replaceName;
    fs.rename(file.path, form.uploadDir + '/' + filenm)
    files.push({ name: filenm, path: '/NBDfile', oginame: replaceName });
  })

  form.on('field', function (name, field) {
    fields[name] = field;
  })

  form.on('end', function () {
    dbNBD_stage1.stage1_file_save(fields, files, req, res, con);
  });

  form.parse(req);
}); */


//_________________-Policy FOrm DAta_____________________________________//

/*****************************************************************************/
/* Pricing tool start*/

app.use(express.static('public'));
const path_ = __dirname + '/public/Pricing_tool/views/';
app.get("/pricinginput", function (req, res) {
  console.log("in pricing portal");
  res.sendFile(path_ + "dt.html");
});

app.get("/compinput", function (req, res) {
  console.log("enter into company table ");
  res.sendFile(path_ + "compTable.html");
});

app.get("/costingform", function (req, res) {
  console.log("enter into costing Dept ");
  res.sendFile(path_ + "costingform.html");
});


app.get("/costingform_china_new", function (req, res) {
  res.sendFile(path_ + "costingform_china_new.html");
});

app.get("/china_report", function (req, res) {
  res.sendFile(path_ + "china_report.html");
});

app.get("/price_reports", function (req, res) {
  //console.log("enter into company table ");
  res.sendFile(path_ + "price_reports.html");
});

app.get("/viewform", function (req, res) {
  res.sendFile(path_ + "viewform.html");
});

app.get("/workflow", function (req, res) {
  res.sendFile(path_ + "Pricing_Flowchart.html");
});

app.get("/pricing_poland", function (req, res) {
  res.sendFile(path_ + "pricing_poland.html");
});

app.get("/Rfc_poland", function (req, res) {
  res.sendFile(path_ + "Rfc_poland.html");
});

app.get("/view_quote",function (req,res){
  res.sendfile(path_+"view_quote.html");
})

app.get("/view_quote_germany", function (req, res) {
  res.sendfile(path_ + "view_quote_germany.html");
})

/* app.get("/Rfc_poland", function (req, res) {
  res.sendFile(path_ + "price_poland_view.html");
}); */
/*---------------------------------------------------------------------------------------------------------------------------------*/
app.get("/pricing_china_new", function (req, res) {
  res.sendFile(path_ + "pricing_china_new.html");
});
// app.post for file uploading and posting other non-file fields(for costing department/costingform.html/)	
app.post("/api/customers/costpost", function (req, res) {

  var fields = {},
    files = [];
  var fileType;
  var form = new formidable.IncomingForm();
  form.parse(req);

  form.uploadDir = './public/Pricing_tool/uploads/';
  form.on('file', function (name, file) {
    if (file.name != '') {
      //to get file extension
      fileType = file.name.split('.').pop();
      //console.log("File type: " + fileType);
      //accept only excel formats
      if (fileType.toLowerCase() == 'xlsx' || fileType.toLowerCase() == 'xls' || fileType=='xlsm') {
        console.log("correct file type");
        //     file.path = form.uploadDir + file.name; // this is the way to upload the file
        console.log('Uploaded ' + file.name);

        //push file name into array
        var replaceName = file.name.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
        var filenm = date + '_' + replaceName;
        fs.rename(file.path, form.uploadDir + '/' + filenm)
        files.push({
          name: filenm,
          path: '/Pricing_tool/uploads/',
          oginame: file.name
        });
        // files.push(file.name);
      } else {
        console.log('incorrect file type: ' + fileType);
        return;
      }
    }

  });
  //push non file fields into array
  form.on('field', function (name, field) {
    fields[name] = field;
  });

  //insert into database tbl
  form.on('end', function (name, file) {

    if (fileType.toLowerCase() == 'xlsx' || fileType.toLowerCase() == 'xls' || fileType=='xlsm') {

      try {
        var indata = fields;
        console.log(fields)
        // console.log("DATE indata: " + indata[4]);
        var filename = files;
        //console.log("filename: " +filename);
        //console.log("filename: " +filename);

	var tempType = (fields.tempType == undefined) ? "Laminate" : fields.tempType;

        if(fields.passwd!=undefined){
            var query = "insert into tbl_pricing_template(d_from_date,d_to_date,s_type,s_filename,s_new_filename,s_path,s_company_code,s_remarks,s_passwd,s_created_by,d_created_date)values";
            query += "('" + fields.valFrom + "','" + fields.valTo + "','" + tempType + "','" + files[0].oginame + "','" + files[0].name + "','" + files[0].path + "','" + fields.coCode + "','" + fields.comments + "','" + fields.passwd + "','" + req.ntlm.UserName + "',now())";
        }else{
alert('ok');
            var query = "insert into tbl_pricing_template(d_from_date,d_to_date,s_type,s_filename,s_new_filename,s_path,s_company_code,s_remarks,s_created_by,d_created_date)values";
            query += "('" + fields.valFrom + "','" + fields.valTo + "','" + tempType + "','" + files[0].oginame + "','" + files[0].name + "','" + files[0].path + "','" + fields.coCode + "','" + fields.comments + "','" + req.ntlm.UserName + "',now())";
        }

        con.query(query, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              console.log("success");
              if (fields.tempType == undefined) {
                res.redirect('/costingform_china_new');
              } else {
                res.redirect('/costingform');
              }
            }
          } catch (err) {
            console.log("Json Error : " + err);
            //var errMess = '';
            //res.status(200).json({ msg: err });
          }
        });

      } catch (err) {
        console.log('Error in insert' + err);
        return res.status(200).json({
          msg: err
        });
      }
    } else {
      console.log('incorrect file type: ' + fileType);
    }
  });
  // res.sendFile(path + "costingform.html");
});

/* sushant */
var Pric_usa_fileDir = './public/Pricing_tool/uploads/'; // Register the upload path
fss.ensureDir(Pric_usa_fileDir); // Make sure that he upload path exits

app.post('/tabledata', function (req, res) {
  try {
    var fields = {},
      files = [],
      fileType, count = 0,
      cnt = 0;
    req.pipe(req.busboy); // Pipe it trough busboy

    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      try {
        count++;
        fileType = filename.split('.').pop();
        if (fileType == 'xlsx' || fileType == 'xls' || fileType == 'XLSX' || fileType == 'XLS') {
          console.log("correct file type");


          var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
          var filenm = date + '_' + replaceName;

          // Create a write stream of the new file
          files.push({
            name: filenm,
            path: '/Pricing_tool/uploads/',
            oginame: replaceName
          });
          const fstream = fs.createWriteStream(path.join(Pric_usa_fileDir, filenm));
          // Pipe it trough
          file.pipe(fstream);

          // On finish of the upload
          fstream.on('close', () => {
            console.log(`Upload of '${filename}' finished`);
            cnt++;

            if (cnt === files.length) {

              pricing_usa_file.Pric_usa_fileupload(fields, files, req, res, con, count, 1);
            } else {
              pricing_usa_file.Pric_usa_fileupload(fields, files, req, res, con, count, 0);
            }

          });
        } else {
          console.log('incorrect file type: ' + fileType);
        }
      } catch (err) {
        console.log("Json Error : " + err)
      }
    });

  } catch (err) {
    console.log("Json Error : " + err)
  }
});

// app.use(express.static(path.join(__dirname, './public'))); 
// var filename = path.join(__dirname,)
var Excel = require('exceljs');
/*  var workbook = new Excel.Workbook();

 workbook.xlsx.readFile(filename).then(function (data) {

     var ws=workbook.getWorksheet("Price Model");
    var  row=ws.getRow(6).getCell(3).value;
 //    var data=row.getCell(3).value;

     console.log(data) // use workbook
     
 }); */

app.post("/read_file", function (req, res) {

  //pricing_usa_file.Pric_usa_data(req, res);
  var obj = xlsx.parse(Pric_usa_fileDir + req.body.arr[0]); // parses a file
  var obj = xlsx.parse(fs.readFileSync(Pric_usa_fileDir + req.body.arr[0])); // parses a buffer
  console.log(obj);
});

app.get("/pricing_usa_new", function (req, res) {
  res.sendFile(path_ + "pricing_usa_new.html");
});

var Pric_poland_fileDir = './public/Pricing_tool/uploads/poland'; // Register the upload path
fss.ensureDir(Pric_poland_fileDir); // Make sure that he upload path exits

var Pric_china_new_fileDir = './public/Pricing_tool/uploads/china'; // Register the upload path
fss.ensureDir(Pric_china_new_fileDir); // Make sure that he upload path exits

var Pric_usa_new_fileDir = './public/Pricing_tool/uploads/usa'; // Register the upload path
fss.ensureDir(Pric_usa_new_fileDir); // Make sure that he upload path exits

app.post('/poland_file_data', function (req, res) {
  try {
    var fields = {},
      files = [],
      fileType;
    req.pipe(req.busboy); // Pipe it trough busboy

    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });
    req.busboy.on('file', (fieldname, file, filename) => {
      try {
        fileType = filename.split('.').pop();
        if (fileType == 'xlsx' || fileType == 'xls' || fileType == 'XLSX' || fileType == 'XLS') {
          console.log("correct file type");

          var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
          var filenm = date + '_' + replaceName;

          // Create a write stream of the new file
          files.push({
            name: filenm,
            path: '/Pricing_tool/uploads/poland',
            oginame: replaceName
          });
          const fstream = fs.createWriteStream(path.join(Pric_poland_fileDir, filenm));

          // Pipe it trough
          file.pipe(fstream);
          fstream.on('close', () => {
            console.log(`Upload of '${filename}' finished`);
            var row = new Object();
            var workbook = new Excel.Workbook();
            var filename = path.join(Pric_poland_fileDir, filenm)
            workbook.xlsx.readFile(filename).then(function (data) {
              if (fields.selected_co_code == '4600') {
                var ws = workbook.getWorksheet('Cost Model v2');
                if (ws == undefined || ws.name != 'Cost Model v2') {
                  res.status(200).json({ message: "Unsuccess" })
                } else {
                  row.tube_run_size = ws.getRow(9).getCell(5).value;
                  row.annual_busines = ws.getRow(10).getCell(5).value;
                  row.dia = ws.getRow(5).getCell(5).value;
                  row.length = ws.getRow(6).getCell(5).value;
                  row.lami_type = ws.getRow(36).getCell(5).value;
                  row.color = ws.getRow(15).getCell(5).value;
                  row.decoration = ws.getRow(42).getCell(5).value;
                  row.cap_type = ws.getRow(31).getCell(5).value;

                  row.pro_price_per_thousand = ws.getRow(248).getCell(5).value.result;
                  row.GC_percent = ws.getRow(250).getCell(5).value.result;
                  row.gc_per_thousand = ws.getRow(232).getCell(5).value.result

                  row.material = ws.getRow(2).getCell(5).value;
                  row.sholdr_material = ws.getRow(21).getCell(5).value;
                }
              } else if (fields.selected_co_code == '4500') {
                var ws = workbook.getWorksheet('Price Model');
                if (ws == undefined || ws.name != 'Price Model') {
                  res.status(200).json({ message: "Unsuccess" })
                } else {
                  var namee = ws.getRow(2).getCell(2).value;
                  row.segment = ws.getRow(3).getCell(3).value;
                  row.tube_run_size = ws.getRow(6).getCell(3).value;
                  row.annual_busines = ws.getRow(7).getCell(3).value;
                  row.year_of_cont = ws.getRow(8).getCell(3).value;
                  row.dia = ws.getRow(9).getCell(3).value;
                  row.length = ws.getRow(10).getCell(3).value;
                  row.lami_type = ws.getRow(12).getCell(3).value;
                  row.cap_type = ws.getRow(14).getCell(3).value;
                  row.color = ws.getRow(21).getCell(3).value;
                  //row.decoration = ws.getRow(16).getCell(3).value;

                  if (fields.s_currancy == "RUR") {
                    row.pro_price_per_thousand = ws.getRow(29).getCell(6).value.result;
                    row.GC_percent = ws.getRow(31).getCell(6).value.result;
                    row.gc_per_thousand = ws.getRow(32).getCell(6).value.result;
                  }
                  else if (fields.s_currancy == "USD") {
                    row.pro_price_per_thousand = ws.getRow(29).getCell(7).value.result;
                    row.GC_percent = ws.getRow(31).getCell(7).value.result;
                    row.gc_per_thousand = ws.getRow(32).getCell(7).value.result;
                  }
                }
              } else {
                var ws = workbook.getWorksheet('Price Model');
                if (ws == undefined || ws.name != 'Price Model') {
                  res.status(200).json({ message: "Unsuccess" })
                } else {
                  if (fields.tube == 'Laminate') {
                    var namee = ws.getRow(2).getCell(2).value;
                    row.segment = ws.getRow(3).getCell(3).value;
                    row.tube_run_size = ws.getRow(7).getCell(3).value;
                    row.annual_busines = ws.getRow(8).getCell(3).value;
                    row.year_of_cont = ws.getRow(9).getCell(3).value;
                    row.dia = ws.getRow(10).getCell(3).value;
                    row.length = ws.getRow(11).getCell(3).value;
                    row.lami_type = ws.getRow(12).getCell(3).value;
                    row.color = ws.getRow(15).getCell(3).value;
                    row.decoration = ws.getRow(16).getCell(3).value;
                    row.cap_type = ws.getRow(17).getCell(3).value;

                    if (fields.s_currancy == "PLN") {
                      row.pro_price_per_thousand = ws.getRow(30).getCell(6).value.result;
                      row.GC_percent = ws.getRow(31).getCell(6).value.result;
                      row.gc_per_thousand = ws.getRow(32).getCell(6).value.result;
                    }

                    else if (fields.s_currancy == "EUR") {
                      row.pro_price_per_thousand = ws.getRow(30).getCell(7).value.result;
                      row.GC_percent = ws.getRow(31).getCell(7).value.result;
                      row.gc_per_thousand = ws.getRow(32).getCell(7).value.result;
                    }

                    else if (fields.s_currancy == "GBP") {
                      row.pro_price_per_thousand = ws.getRow(30).getCell(8).value.result;
                      row.GC_percent = ws.getRow(31).getCell(8).value.result;
                      row.gc_per_thousand = ws.getRow(32).getCell(8).value.result;
                    }
                  } else {
                    //var ws = workbook.getWorksheet('Price Model');
                    //var namee=ws.getRow(2).getCell(2).value;
                    row.decoration = ws.getRow(4).getCell(2).value;
                    row.tube_run_size = ws.getRow(7).getCell(2).value;
                    row.dia = ws.getRow(9).getCell(2).value;
                    row.length = ws.getRow(10).getCell(2).value;
                    row.sleeve_structure = ws.getRow(12).getCell(2).value;
                    row.offset = ws.getRow(19).getCell(2).value;
                    row.label = ws.getRow(22).getCell(2).value;
                    row.hotfoil = ws.getRow(23).getCell(2).value;
                    row.silk_screen = ws.getRow(24).getCell(2).value;

                    if (fields.s_currancy == "PLN") {
                      row.gc_per_thousand = ws.getRow(17).getCell(6).value.result;
                      row.pro_price_per_thousand = ws.getRow(30).getCell(6).value.result;
                      //row.GC_percent = ws.getRow(32).getCell(6).value.result;
                    }

                    else if (fields.s_currancy == "EUR") {
                      row.gc_per_thousand = ws.getRow(17).getCell(7).value.result;
                      row.pro_price_per_thousand = ws.getRow(30).getCell(7).value.result;
                      // row.GC_percent = ws.getRow(31).getCell(7).value.result;
                    }

                    else if (fields.s_currancy == "GBP") {
                      row.gc_per_thousand = ws.getRow(17).getCell(8).value.result;
                      row.pro_price_per_thousand = ws.getRow(30).getCell(8).value.result;
                      //row.GC_percent = ws.getRow(31).getCell(8).value.result;
                    }

                    else if (fields.s_currancy == "USD") {
                      row.gc_per_thousand = ws.getRow(17).getCell(9).value.result;
                      row.pro_price_per_thousand = ws.getRow(30).getCell(9).value.result;
                    }
                  }
                }
              }
            
              var actual_price = row.pro_price_per_thousand - row.gc_per_thousand;
              var calc_gc = (fields.s_asp - actual_price);

              /* var deviation = (100 - ((calc_gc / fields.s_asp) * 100))*(-1); */
              //var deviation = (calc_gc / fields.s_asp) * 100;
              var deviation = ((calc_gc - row.gc_per_thousand) / row.gc_per_thousand) * 100;

              var sush = JSON.stringify(row)
              console.log(sush) // use workbook

              pricing_poland_file.Pric_poland_fileupload(fields, files, req, res, con, 0, sush, calc_gc, deviation);
            });
          });

        } else {
          console.log('incorrect file type: ' + fileType);
          res.status(200).json({ message: "Unsuccess" })
        }
      } catch (err) {
        console.log("Json Error : " + err)
      }
    });
  } catch (err) {
    console.log("Json Error : " + err)
  }
})


app.post('/china_file_data_new', function (req, res) {
    try {
        var fields = {},
            files = [],
            fileType;
        req.pipe(req.busboy); // Pipe it trough busboy

        req.busboy.on('field', function (name, field) {
            fields[name] = field;
        });

        req.busboy.on('file', (fieldname, file, filename) => {
            try {

                fileType = filename.split('.').pop();
                if (fileType == 'xlsx' || fileType == 'xls' || fileType == 'xlsm' || fileType == 'pdf') {
                    console.log("correct file type");

                    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
                    var filenm = date + '_' + replaceName;

                    // Create a write stream of the new file
                    files.push({
                        name: filenm,
                        path: '/Pricing_tool/uploads/china/',
                        oginame: replaceName
                    });
                    const fstream = fs.createWriteStream(path.join(Pric_china_new_fileDir, filenm));
                    file.pipe(fstream);

                    /* fs.copyFileSync('D:/Essel_Propack/Files/PRICING/China Pricing/China Pricing Cost Copy.xlsx','D:/Essel_Propack/Entgra/bpmn_project(17122018)/public/Pricing_tool/uploads/temp/destination.xlsx');
                      console.log("Successfully Written to File."); */

                    /* if(typeof require !== 'undefined') XLSX = require('xlsx');
                    var workbook = XLSX.readFile('test.xlsx'); */
                    // Pipe it trough


                    // On finish of the upload
                    fstream.on('close', () => {
                        console.log(`Upload of '${replaceName}' finished`);
                        var roww = new Object();
                        //var workbook = new Excel.Workbook();

                        var filename = path.join(Pric_china_new_fileDir, filenm);
                        xlsxpopulate.fromFileAsync(filename,{password: fields.passwd}).then(workbook => {
                        //workbook.xlsx.readFile(filename).then(function (data) {
console.log("1log");
                            if (fields.s_tube_type == 'lamitube') {
console.log("2log");
                                var ws = workbook.sheet('TUBE');
console.log("3log");
                                //if (ws == undefined || ws.name != "TUBE") {
                                //    res.status(200).json({ message: "Unsuccess" })
                               // } else {
console.log("4log");
			roww.price_type=ws.row(12).cell(3)._value;
                  
                  roww.customer = ws.row(17).cell(3)._value;
                  roww.price_ref_no = ws.row(21).cell(3)._value;
                  roww.length = ws.row(28).cell(8)._value;
                  roww.moq = ws.row(20).cell(3)._value;
                  roww.Trget_price = ws.row(80).cell(8)._value;
                  roww.actual_price = ws.row(83).cell(8)._value;
                  roww.sales_manager = ws.row(94).cell(8)._value;
                  roww.sales_head = ws.row(95).cell(8)._value;
                  roww.web_type = ws.row(29).cell(3)._value;
                  roww.print_type = ws.row(30).cell(3)._value;
                  roww.no_print_color = ws.row(31).cell(3)._value;
                  roww.no_silk_scren_color = ws.row(32).cell(3)._value;
                  roww.stamping = ws.row(33).cell(3)._value;
                  roww.decoration = ws.row(35).cell(8)._value;
                  roww.warnish_type = ws.row(36).cell(8)._value;
                  roww.tub_machin = ws.row(37).cell(8)._value;
                  roww.specil_seam = ws.row(38).cell(8)._value;
                  roww.specil_tub_shape = ws.row(39).cell(3)._value;
                  roww.shouldr_color = ws.row(40).cell(3)._value;
                  roww.shouldr_color_resin = ws.row(41).cell(3)._value;
                  roww.ibl = ws.row(42).cell(3)._value;
                  roww.top_saling = ws.row(43).cell(3)._value;
                  roww.top_saling_type = ws.row(44).cell(3)._value;
                  roww.cap_type = ws.row(45).cell(3)._value;
                  roww.distri_channel = ws.row(68).cell(3)._value;
		  if(roww.distri_channel=='EXPORT'){
                      roww.incoterm = ws.row(71).cell(3)._value;
                      if(roww.incoterm=='CIF'){
                        roww.actual_CIF_price = ws.row(86).cell(8)._value;
                      }else{
                        roww.actual_FOB_price = ws.row(86).cell(8)._value;
                      }
                  }else{ 
                      roww.actual_price_with_vat = ws.row(83).cell(8)._value;
                      roww.actual_price_without_vat = ws.row(84).cell(8)._value;
                  }
                  roww.target_cr = ws.row(58).cell(8)._value;
                  roww.ecxhnge_rate = ws.row(68).cell(8)._value;
                  roww.currancy_quatation = ws.row(73).cell(8)._value;
                  roww.actual_actual_price_rmb = ws.row(86).cell(8)._value;
                  roww.realize_cr_extra_rate = ws.row(90).cell(8)._value;

                                    var s_tube_machin = ws.row(37).cell(3)._value;
                                    var dia = ws.row(27).cell(8)._value;
                                    var s_Business_cat = ws.row(14).cell(3)._value;
                                    var s_exp_markt = ws.row(15).cell(3)._value;
                                    var s_bd_industry = ws.row(16).cell(3)._value;
                                    var s_cust_classification = ws.row(18).cell(3)._value;
                                    var vol = ws.row(19).cell(3)._value;
                                    var short_name = ws.row(17).cell(3)._value;
                                    var cr = ws.row(88).cell(8)._value;
				    var sales_manager = ws.row(94).cell(8)._value;
                  		    var sales_head = ws.row(95).cell(8)._value;

                                    /* var x = 100 - ((fields.gc_val / row.gc_per_thousand) * 100); */
                                    console.log(cr)
                                    var sush = JSON.stringify(roww)
                                    console.log(sush) // use workbook

                                    pricing_china_new_file.Pric_china_fileupload(fields, files, req, res, con, 0, sush, vol, cr, dia, s_exp_markt, s_bd_industry, s_cust_classification, s_tube_machin, s_Business_cat, short_name,sales_manager,sales_head);
                                //}
                            }else{
				 res.status(200).json({ message: "Unsuccess" })   
				}

                        });
                    });
                } else {
                    console.log('incorrect file type: ' + fileType);
                }
            } catch (err) {
                console.log("Json Error : " + err)
            }
        });
    } catch (err) {
        console.log("Json Error : " + err)
    }
})


app.post('/usa_new_file_data', function (req, res) {
  try {
    var fields = {},
      files = [],
      fileType;
    req.pipe(req.busboy); // Pipe it trough busboy

    req.busboy.on('field', function (name, field) {
      fields[name] = field;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      try {
        fileType = filename.split('.').pop();
        if (fileType == 'xlsx' || fileType == 'xls' || fileType == 'XLSX' || fileType == 'XLS') {
          console.log("correct file type");

          var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
          var filenm = date + '_' + replaceName;

          // Create a write stream of the new file
          files.push({
            name: filenm,
            path: '/Pricing_tool/uploads/usa',
            oginame: replaceName
          });
          const fstream = fs.createWriteStream(path.join(Pric_usa_new_fileDir, filenm));

          // Pipe it trough
          file.pipe(fstream);

          // On finish of the upload
          fstream.on('close', () => {
            console.log(`Upload of '${filename}' finished`);
            var row = new Object();
            var workbook = new Excel.Workbook();
            var filename = path.join(Pric_usa_new_fileDir, filenm)
            workbook.xlsx.readFile(filename).then(function (data) {

              var ws = workbook.getWorksheet('Price Model');
              if(ws.name=='Price Model'){
                row.segment = ws.getRow(2).getCell(2).value;
                row.spec_tool_need = ws.getRow(3).getCell(2).value;
                row.order_run_size = ws.getRow(5).getCell(2).value;
                row.annual_busines = ws.getRow(6).getCell(2).value;
                row.year_of_cont = ws.getRow(7).getCell(2).value;
                row.dia = ws.getRow(8).getCell(2).value;
                row.length = ws.getRow(9).getCell(2).value;
                row.print_complexcity = ws.getRow(21).getCell(2).value;
                row.min_gc = ws.getRow(25).getCell(5).value.result;
                row.pro_price_per_system = ws.getRow(29).getCell(5).value.result;
  
              var actual_price = row.pro_price_per_system - row.min_gc;
              var calc_gc = (fields.s_manual_asp - actual_price);

              var deviation = ((calc_gc - row.min_gc) / row.min_gc) * 100;
  
                var sush = JSON.stringify(row)
                console.log(sush) // use workbook
                //var filetype=fields.s_tube_type.substring(0,4) 
  
                pricing_usa_file.Pric_usa_new_fileupload(fields, files, req, res, con,sush,deviation,calc_gc);
              }else{
                res.status(200).json({ message: "Unsuccess" })
              }
              
            });
          });
        } else {
          console.log('incorrect file type: ' + fileType);
          res.status(200).json({ message: "Unsuccess" })
        }
      } catch (err) {
        console.log("Json Error : " + err)
      }
    });
  } catch (err) {
    console.log("Json Error : " + err)
  }
})


app.post("/get_file_data", function (req, res) {

  var projectId = "",
    coCode = "";
  projectId = req.body.ProjectId;
  coCode = req.body.co_code;

  try {
    var query = "SELECT a.*,b.s_costing_sheet_id,b.s_company_code FROM tbl_poland_child a,tbl_pricing_header_poland b where a.n_project_id=b.s_costing_sheet_id and a.n_project_id='" + costingid + "'";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          console.log("success");
          res.status(200).json(results)
        }
      } catch (err) {
        console.log("Json Error : " + err);
      }
    });
  } catch (err) {

  }

  /* try {
    var options = { mode: 'text', pythonPath: "", pythonOptions: ['-u'], args: [projectId,coCode] };		
    PythonShell.run('/public/Pricing_tool/poland_data.py', options, function (err, results_f) {
      if (err) throw err;
      else {
        console.log('Step 2');
        console.log('results: %j', results_f);
        var sheet = results_f;
        console.log("sheet id found: " + sheet);
        res.status(200).json(sheet);
      }
    });
  }
  catch (err) {
    console.log('Error 1 ' + err);
    res.status(200).json({ msg: err });
  } */

});

app.post("/get_asp_gc_data_", function (req, res) {

  var projectId = "",
    cocode = "";
  projectId = req.body.ProjectId;
  coCode = req.body.co_code;

  try {
    var options = {
      mode: 'text',
      pythonPath: "",
      pythonOptions: ['-u'],
      args: [projectId, coCode]
    };
    PythonShell.run('/public/Pricing_tool/conn2.py', options, function (err, results_f) {
      if (err) throw err;
      else {
        console.log('Step 2');
        console.log('results: %j', results_f);
        var sheet = results_f;
        console.log("sheet id found: " + sheet);
        res.status(200).json(sheet);
      }
    });
  } catch (err) {
    console.log('Error 1 ' + err);
    res.status(200).json({
      msg: err
    });
  }

});
/* app.post("/tabledata", function (req, res) {

  var fields = {}, files = [];
  // var fields = [];
  var fileType;
  var form = new formidable.IncomingForm();
  form.parse(req);

  form.uploadDir = './public/Pricing_tool/uploads/';
  form.on('file', function (name, file) {
    if (file.name != '') {
      fileType = file.name.split('.').pop();
      //console.log("File type: " + fileType);
      //accept only excel formats

      if (fileType == 'xlsx' || fileType == 'xls' || fileType == 'XLSX' || fileType == 'XLS') {
        console.log("correct file type");
        //     file.path = form.uploadDir + file.name; // this is the way to upload the file
        console.log('Uploaded ' + file.name);

        //push file name into array
        var replaceName = file.name.replace(/[&\/\\#, +()$~%'":*?<>{}]/g, '_');
        var filenm = date + '_' + replaceName;
        fs.rename(file.path, form.uploadDir + '/' + filenm)
        files.push({ name: filenm, path: '/Pricing_tool/uploads/', oginame: file.name });
        // files.push(file.name);
      }
      else {
        console.log('incorrect file type: ' + fileType);
        return;
      }
    }

  });
  //push non file fields into array
  form.on('field', function (name, field) {
    fields[name] = field;
    //fields.push(field);
  });

  //insert into database tbl
  form.on('end', function (name, file) {


    if (fileType == 'xlsx' || fileType == 'xls' || fileType == 'XLSX' || fileType == 'XLS') {
      var col1, col2, col3, col4, col5, col6, col7, col8, col9, seq1 = '';
      var col11, col12, col13, col14, col15, col16, col17, col18, col19, seq11 = '';
      var col21, col22, col23, col24, col25, col26, col27, col28, col29, seq21 = '';
      try {
        if (fields.seq10 == "seq10") {
          col1 = fields.val1, col2 = fields.val2, col3 = fields.val3, col4 = fields.val4, col5 = fields.val5, col6 = fields.val6, col7 = fields.val7, col8 = fields.val8, col9 = fields.val9, seq1 = fields.seq10;
        }

        if (fields.seq20 == "seq20") {
          col11 = fields.val11, col12 = fields.val12, col13 = fields.val13, col14 = fields.val14, col15 = fields.val15, col16 = fields.val16, col17 = fields.val17, col18 = fields.val18, col19 = fields.val19, seq11 = fields.seq20;
        }

        if (fields.seq30 == "seq30") {
          col21 = fields.val21, col22 = fields.val22, col23 = fields.val23, col24 = fields.val24, col25 = fields.val25, col26 = fields.val26, col27 = fields.val27, col28 = fields.val28, col29 = fields.val29, seq21 = fields.seq30;
        }

        // for (i = 0; i < files.length; i++) {

        if (col7 = fields.val7 == '' ? 'NA' : fields.val7);

        var query = "INSERT INTO  `tbl_pricing_child_usa` (s_col1,s_col2,s_col3,s_col4,s_col5,s_col6,s_col7,s_col8,s_col9,n_seq_id,s_col11,s_col12,s_col13,n_project_id)values ";

        if (fields.seq10 == "seq10" && col1 !== '') {
          query += "('" + col1 + "','" + col2 + "','" + col3 + "','" + col4 + "','" + col5 + "','" + col6 + "','" + col6 + "','" + col8 + "','" + col9 + "','" + seq1 + "','" + files[0].oginame + "','" + files[0].name + "','" + files[0].path + "','" + fields.costId + "') ";
        }
        if (fields.seq20 == "seq20" && col11 !== '') {
          query += " ,('" + col11 + "','" + col12 + "','" + col13 + "','" + col14 + "','" + col15 + "','" + col16 + "','" + col16 + "','" + col18 + "','" + col19 + "','" + seq11 + "','','','','" + fields.costId + "') ";
        }
        if (fields.seq30 == "seq30" && col21 !== '') {
          query += "  , ('" + col21 + "','" + col22 + "','" + col23 + "','" + col24 + "','" + col25 + "','" + col26 + "','" + col26 + "','" + col28 + "','" + col29 + "','" + seq21 + "','','','','" + fields.costId + "') ";
        }

        con.query(query, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              console.log("success");
              res.status(200).json(results)
            }
          } catch (err) {
            console.log("Json Error : " + err);
          }
        });
        // }
      } catch (err) {
        console.log('Error in insert' + err);
        return res.status(200).json({ msg: err });
      }
    }
    else {
      console.log('incorrect file type: ' + fileType);
    }
  });
}); */

/*----------------------------------------------------------------------------------------------------------------------------*/

// app.post for inserting into tbl_pricing_company_attribute

app.post("/api/customers/insertcomp", function (req, res) {
  //console.log('Post in company table: ');
  var compCode = "",
    attributeId = "",
    seqNo = "",
    position = "",
    pos_row = "",
    pos_col = "";

  compCode = req.body.compCode;
  attributeId = req.body.attributeId;
  seqNo = req.body.seqNo;
  position = req.body.position;
  pos_col = req.body.pos_col;
  pos_row = req.body.pos_row;


  try {
    var query = "insert into tbl_pricing_company_attribute(s_company_code,n_attribute_id, n_sequence,s_position, s_position_col, s_position_row) values";
    query += "('" + compCode + "','" + attributeId + "','" + seqNo + "','" + position + "','" + pos_col + "','" + pos_row + "')";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          //console.log(results);				
          res.status(200).json({
            msg: "Success"
          });
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in insert' + err);
    res.status(200).json({
      msg: err
    });
  }

});
/*-------------------------------------------------------------------------------------------------*/

//app.post for s_costing_temp_id dropdown (choose temp) based on cocode/dt.html/post_cocode.js

app.post("/api/customers/partnext", function (req, res) {
  var coCode = "";
  coCode = req.body.coCode;

  try {

    var query = "SELECT s_costing_temp_id from tbl_pricing_seq_no where s_status = 'active' AND s_company_code ='" + coCode + "'";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          res.status(200).json(results);
          //console.log(results);
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in update' + err);
    res.status(200).json({
      msg: err
    });
  }

});

/*-------------------------------------------------------------------------------------------------*/

//app.post for getting attributes based on cocode/dt.html/post_cocode.js

app.post("/api/customers/cocode", function (req, res) {

  var coCode = "",
    tempDD = "";
  coCode = req.body.coCode;
  tempDD = req.body.tempDD;

  try {

    var query = "SELECT A.s_attribute_name, A.s_input_type, A.n_attribute_id, A.s_values, B.s_position from tbl_pricing_attribute A, tbl_pricing_company_attribute B where s_company_code ='" + coCode + "' AND B.n_attribute_id = A.n_attribute_id ORDER BY B.n_sequence";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          res.status(200).json(results);
          //console.log(query);
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in update' + err);
    res.status(200).json({
      msg: err
    });
  }

});

/*-------------------------------------------------------------------------------------------------*/

//app.post for posting all client inputs into child table/dt.html/post_cocode.js

app.post("/api/customers/postall", function (req, res) {
  //console.log('Post the Co-code: ' + JSON.stringify(req.body));

  var coCode = "",
    custName = "",
    custCode = "",
    sysdate = "",
    tempDD = "",
    proposalQuote = "";
  var attValues = [];


  custName = req.body.custName;
  custCode = req.body.custCode;
  createdBy = req.body.createdBy;
  coCode = req.body.coCode;
  sysdate = req.body.sysdate;
  console.log("date: " + sysdate);
  tempDD = req.body.tempDD;
  proposalQuote = req.body.proposalQuote;
  qouteCount = req.body.qouteCount;
  attValues = req.body.attValues;

  var result = "";

  for (var n in attValues) {
    if (n == 0)
      result = "";
    else
      result = result + "]";

    for (var i in attValues[n]) {
      if (i == 0)
        result = result + attValues[n][i].id + "-" + attValues[n][i].val;
      else
        result = result + "," + attValues[n][i].id + "-" + attValues[n][i].val;
    }
  }

  try {
    var query = "insert into tbl_pricing_header(s_company_code,s_costing_template_id, s_customer_code,s_cust_name, d_sys_date, s_created_by, s_proposal_quote,n_quote_count, s_attribute_values) values";
    query += "('" + coCode + "','" + tempDD + "'," + custCode + ",'" + custName + "','" + sysdate + "','" + createdBy + "','" + proposalQuote + "', '" + qouteCount + "', '" + result + "')";
    console.log(query)
    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          res.status(200).json({
            msg: "Success"
          });
          // console.log("posted in header");
        }
      } catch (err) {
        console.log("Json Error : " + err)
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in update' + err);
    res.status(200).json({
      msg: err
    });
  }

});

/*-------------------------------------------------------------------------------------------------*
//app.post for getting filename to create its copy /dt.html/post_cocode.js
var sheet = "";
app.post("/api/customers/getfilename", function (req, res) {
//console.log('Data is: ' + JSON.stringify(req.body));
console.log("sheet id: " + sheet);
var tempDD = "", fileName = "";
var source = "", destDir = "";
var path = __dirname, coCode = "";
var destfilename = ""
tempDD = req.body.tempDD;
coCode = req.body.ccode;
id = req.body.id;
try {
  //console.log("in first try");
  var options = { mode: 'text', pythonPath: "", pythonOptions: ['-u'], args: [coCode, id, tempDD] };
  // var npm = spawn('npm', ['install'], { cwd: /public/Pricing tool/conn.py });		
  PythonShell.run('/public/Pricing_tool/conn2.py', options, function (err, results_f) {
    if (err) throw err;
    else {
      console.log('Step 2');
      console.log('results: %j', results_f);
      sheet = results_f[0];
      console.log("sheet id found: " + sheet);
      res.status(200).json(sheet);
    }
  });
}
catch (err) {
  console.log('Error 1 ' + err);
  res.status(200).json({ msg: err });
}

});*/

app.get("/api/customers/displaynineresults", function (req, res) {

  console.log("in display 9 results");
  console.log(sheet);
  try {

    var query = "SELECT * from tbl_pricing_proposals where s_costing_sheet_id = " + sheet;
    // var query = "SELECT * from tbl_pricing_proposals where s_costing_sheet_id = 1";			
    console.log(query);
    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          console.log("results:" + results);
          //console.log("results:"+results[0].col1_1);
          res.status(200).json(results);
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in selecting final results' + err);
    res.status(200).json({
      msg: err
    });
  }
});


/*--------------------------------------------------------------------------------------------*/

app.post("/api/customers/datatable", function (req, res) {
  //console.log("Getting sheet id from header table:" + JSON.stringify(req.body));
  var proposalQuote = "";
  proposalQuote = req.body.proposalQuote;

  try {
    var query = "SELECT s_costing_sheet_id, n_quote_count, s_company_code,s_customer_code, s_costing_template_id from tbl_pricing_header where s_proposal_quote = '" + proposalQuote + "'";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          res.status(200).json(results);
          // console.log(results);
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in insert' + err);
    res.status(200).json({
      msg: err
    });
  }
});


/*-------------------------------------------------------------------------------------------------*/

//app.post for posting attribute details into tbl_attribute/index.html/postrequest.js

app.post("/api/customers/save", function (req, res) {
  //console.log('Post an attribute: ' + JSON.stringify(req.body));

  var attributeName = "",
    attributeType = "",
    attributeVal = "";

  attributeName = req.body.attributeName;
  attributeType = req.body.attributeType;
  attributeVal = req.body.attributeVal;

  attributeName = attributeName.replace(/ /g, '%20d');
  attributeVal = attributeVal.replace(/ /g, '%20d');

  try {

    var query = "insert into tbl_pricing_attribute(s_attribute_name,s_input_type,s_values) values";
    query += "('" + attributeName + "','" + attributeType + "','" + attributeVal + "')";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          res.status(200).json({
            msg: "Success"
          });
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in insert' + err);
    res.status(200).json({
      msg: err
    });
  }

});

/*-------------------------------------------------------------------------------------------------*/

//app.post for updating attribute details into tbl_attribute/index.html/updaterequest.js

app.post("/api/customers/update", function (req, res) {
  //console.log('Update an attribute: ' + JSON.stringify(req.body));

  var attributeName = "",
    attributeType = "",
    attributeVal = "",
    attributeId = "";

  attributeName = req.body.attributeName;
  attributeType = req.body.attributeType;
  attributeVal = req.body.attributeVal;
  attributeId = req.body.attributeId;

  attributeName = attributeName.replace(/ /g, '%20d');
  attributeVal = attributeVal.replace(/ /g, '%20d');

  try {
    var query = " UPDATE tbl_pricing_attribute SET s_attribute_name= '" + attributeName + "', s_input_type='" + attributeType + "',s_values='" +
      attributeVal + "' WHERE n_attribute_id='" + attributeId + "' ";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          res.status(200).json({
            msg: "Success"
          });
          //attlist.json(({ msg: "Success" }));
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
        //attlist.json(({ msg: "Failure" }));
      }
    });

  } catch (err) {
    console.log('Error in update' + err);
    res.status(200).json({
      msg: err
    });
  }

});

/*-------------------------------------------------------------------------------------------------*/

// app.get for displaying all attributes
app.get("/api/customers/all", function (req, res) {
  //console.log("Get All attributes");
  try {
    var query = "SELECT * from tbl_pricing_attribute";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          res.status(200).json(results);
          // console.log(results);
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in insert' + err);
    res.status(200).json({
      msg: err
    });
  }
});

/*-------------------------------------------------------------------------------------------------*/

app.get("/api/customers/getcomp", function (req, res) {
  //console.log("Get dropdown values");
  try {
    var query = "SELECT A.s_attribute_name, A.s_input_type, A.n_attribute_id  from tbl_pricing_attribute A";

    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          // console.log(results);
          res.status(200).json(results);
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in insert' + err);
    res.status(200).json({
      msg: err
    });
  }
});
/*-------------------------------------------------------------------------------------------------*/

/*app.use("/",router);*/
app.get('/report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/nbd/NBD_reports.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/CreateCustomer', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/nbd/CreateCustomer.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.post("/api/customers/noofqoutes", function (req, res) {
  console.log("in no of quotes");
  var created_by = "";
  created_by = req.body.created_by;
  console.log(req.body.created_by);
  try {
    var query = "SELECT * from tbl_pricing_header where s_created_by = '" + created_by + "' ";
    con.query(query, function (error, results) {
      try {
        if (error) {
          throw error;
        } else {
          console.log(query);
          console.log(results);
          res.status(200).json(results);
        }
      } catch (err) {
        console.log("Json Error : " + err);
        var errMess = '';
        res.status(200).json({
          msg: err
        });
      }
    });

  } catch (err) {
    console.log('Error in insert' + err);
    res.status(200).json({
      msg: err
    });
  }
});


/* app.use("*", function (req, res) {
res.sendFile(path + "404.html");
});
*/
//-------------------------------- developed by Sushant Mogare-------------------------------//


/* app.get('/nbd_taskList', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/nbd/nbd_taskList.html');
  } else {
    res.sendfile('./public/index.html');
  }
}) */

/* *************************** developed by Shweta Gaikwad *********************** */

app.get('/enquiry_list', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/ccTracking/enquiry_list.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

const Cust_comlt_UploadPath = path.join(__dirname, './uploads/CustomerComplain'); // Register the upload path
fss.ensureDir(Cust_comlt_UploadPath); // Make sure that he upload path exits
console.log("Litigation Folder is ready for Use : " + Cust_comlt_UploadPath);
//console.log("Litigation Folder is ready for Use : " + fss.ensureDir(Cust_comlt_UploadPath));

app.post('/Cust_comlt_Upload_in_temp1', function (req, res) {
  let fields = [];
  let files = [];
  let fileCount = 0;
  let processedFiles = 0;
  
  req.pipe(req.busboy);

  req.busboy.on('field', function (fieldname, val) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields.push(val);
  });

  req.busboy.on('file', (fieldname, file, filename) => {
      fileCount++;
      console.log(`Upload of '${filename}' started`);
      const replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}] /g, '_');
      const filenm = date + '_' + replaceName;

      files.push({
          name: filenm,
          path: '/CustomerComplain',
          oginame: filename
      });

      const fstream = fs.createWriteStream(path.join(Cust_comlt_UploadPath, filenm));
      file.pipe(fstream);

      fstream.on('close', () => 
          {
          console.log(`Upload of '${filename}' finished`);
          processedFiles++;

          // Insert data only after all files have been processed
          if (processedFiles === fileCount) 
              {
                let queryString="";
                if (fields[3]=='TEMP') 
                {
                   queryString += "INSERT INTO tbl_customer_complain_temp_file (`s_ogi_name`, `s_new_name`, `s_path`, `s_uploaded_by`, `s_attach_type`, `s_bind`) VALUES ";
                  // let values = files.map((file, index) => 
                  // {
                  //     return `('${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[1]}', '${fields[2]}')`;
                  // }).join(", ");
                  let values = files.map((file, index) => {
                    if (file.oginame !== '') {
                        return `('${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[1]}', '${fields[2]}')`;
                    } else {
                        return null; 
                    }
                })
                .filter(value => value !== null) // Filter out null values
                .join(", ");
    
                  queryString += values;
                  queryString += `; SELECT * FROM tbl_customer_complain_temp_file WHERE s_uploaded_by='${fields[0]}'`;
                  
                } else 
                {
                   queryString += "INSERT INTO tbl_customer_complain_file (`n_complaint_id`,`s_ogi_name`, `s_new_name`, `s_path`, `s_uploaded_by`, `s_attach_type`, `s_bind`) VALUES ";
                  // let values = files.map((file, index) => 
                  // {
                  //     return `('${fields[4]}','${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[1]}', '${fields[2]}')`;
                  // }).join(", ");
                  let values = files.map((file, index) => {
                    if (file.oginame !== '') {
                        return `('${fields[4]}','${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[1]}', '${fields[2]}')`;
                    } else {
                        return null; 
                    }
                })
                .filter(value => value !== null) // Filter out null values
                .join(", ");
    
                  queryString += values;
                  // queryString += `; SELECT * FROM tbl_customer_complain_file WHERE s_uploaded_by='${fields[0]}' and n_complaint_id = '${fields[4]}'`;
queryString += `; SELECT * FROM tbl_customer_complain_file WHERE n_complaint_id = '${fields[4]}'`;
                  
                }

              con.query(queryString, function (error, results) {
                  try {
                      if (error) {
                          throw error;
                      } else {
                        res.status(200).json({
                          message: "successfully uploaded",
                          data: results[1] // Second result set contains the SELECT results
                      });                          
                      console.log("File(s) uploaded successfully to temp.");
                      }
                  } catch (err) {
                      console.log("Json Error : " + err);
                  }
              });
          }
      });
  });
});

app.post('/export-document', (req, res) => {
  try {
      const { documentContent, fileName } = req.body;
      
      // Sanitize and validate input
      if (!documentContent) {
          return res.status(400).send('No document content');
      }
      
      // Generate file
      res.setHeader('Content-Type', 'application/msword');
      res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
      res.send(documentContent);
  } catch (error) {
      console.error('Document export error:', error);
      res.status(500).send('Export failed');
  }
});

// lITIGATION aTTACHMENT

const VenAdvPay_UploadPath = path.join(__dirname, './uploads/VenAdvPay_file'); // Register the upload path
fss.ensureDir(VenAdvPay_UploadPath); // Make sure that he upload path exits
console.log("Litigation Folder is ready for Use : " + VenAdvPay_UploadPath);
//console.log("Litigation Folder is ready for Use : " + fss.ensureDir(VenAdvPay_UploadPath));

app.post('/VenAdvPay_Upload_in_temp11', function (req, res) {
  let fields = [];
  let files = [];
  let fileCount = 0;
  let processedFiles = 0;
  
  req.pipe(req.busboy);

  req.busboy.on('field', function (fieldname, val) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields.push(val);
  });

  req.busboy.on('file', (fieldname, file, filename) => {
      fileCount++;
      console.log(`Upload of '${filename}' started`);
      const replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}] /g, '_');
      const filenm = date + '_' + replaceName;

      files.push({
          name: filenm,
          path: '/VenAdvPay_file',
          oginame: filename
      });

      const fstream = fs.createWriteStream(path.join(VenAdvPay_UploadPath, filenm));
      file.pipe(fstream);

      fstream.on('close', () => 
          {
          console.log(`Upload of '${filename}' finished`);
          processedFiles++;

          // Insert data only after all files have been processed
          if (processedFiles === fileCount) 
              {
                let queryString="";
                if (fields[3]=='TEMP') 
                {
                   queryString += "INSERT INTO tbl_ven_adv_pay_temp_file (`s_attach_type`, `s_ogi_name`, `s_new_name`, `s_path`, `s_bind`, `s_uploaded_by`) VALUES ";
                  let values = files.map((file, index) => 
                  {
                      return `( '${fields[1]}', '${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '', '${fields[0]}')`;
                  }).join(", ");
    
                  queryString += values;
                  queryString += `; SELECT * FROM tbl_ven_adv_pay_temp_file WHERE s_uploaded_by='${fields[0]}'`;
                  
                } else 
                {
                   queryString += "INSERT INTO tbl_ven_adv_pay_file (`n_ven_id`,`s_attach_type`, `s_ogi_name`, `s_new_name`, `s_path`, `s_bind`, `s_uploaded_by`) VALUES ";
                  let values = files.map((file, index) => 
                  {
                      return `('${fields[4]}', '${fields[1]}','${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '', '${fields[0]}')`;
                  }).join(", ");
    
                  queryString += values;
                  queryString += `; SELECT * FROM tbl_ven_adv_pay_file WHERE s_uploaded_by='${fields[0]}' and n_ven_id = '${fields[4]}'`;
                  // queryString += `; SELECT * FROM tbl_ven_adv_pay_file WHERE n_ven_id = '${fields[4]}'`;
                  
                }

              con.query(queryString, function (error, results) {
                  try {
                      if (error) {
                          throw error;
                      } else {
                        res.status(200).json({
                          message: "successfully uploaded",
                          data: results[1] // Second result set contains the SELECT results
                      });                          
                      console.log("File(s) uploaded successfully to temp.");
                      }
                  } catch (err) {
                      console.log("Json Error : " + err);
                  }
              });
          }
      });
  });
});


////_________lITIGATION ________________________//

const lmsUploadPath = path.join(__dirname, './uploads/LitigationUpload'); // Register the upload path
fss.ensureDir(lmsUploadPath); // Make sure that he upload path exits
console.log("Litigation Folder is ready for Use : " + lmsUploadPath);
//console.log("Litigation Folder is ready for Use : " + fss.ensureDir(lmsUploadPath));


app.post('/uploadLitigation_in_temp1', function (req, res) { // Used
  var fields = [],
    files = [],
    fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy
  //console.log(lmsUploadPath);

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
    console.log('Field [' + fieldname + ']: value: ' + val);
    //   fields.push(inspect(val));
    fields.push(val);
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}] /g, '_');
    var filenm = date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({
      name: filenm,
      path: '/LitigationUpload',
      oginame: filename
    });
    const fstream = fs.createWriteStream(path.join(lmsUploadPath, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      for (i = 0; i < files.length; i++) {
        var queryString = "INSERT INTO tbl_temp_file_upload (`s_ogi_name`,   `s_new_name` , s_path , s_uid , s_attach_type) VALUES ('" + dbValidation.replace(files[i].oginame) + "' , '" + files[i].name + "' , '" + files[i].path + "' , '" + fields[0] + "' , '" + fields[1] + "')";
        con.query(queryString, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              res.status(200).json(results);
              console.log("File Is Uploaded successfully in temp.")
            }
          } catch (err) {
            console.log("Json Error : " + err)
          }
        });
      }
    });
  });
});

const ATR_UploadPath = path.join(__dirname, './uploads/ATR_attach'); // Register the upload path
fss.ensureDir(ATR_UploadPath); // Make sure that he upload path exits
console.log("Litigation Folder is ready for Use : " + ATR_UploadPath);
//console.log("Litigation Folder is ready for Use : " + fss.ensureDir(ATR_UploadPath));

app.post('/uploadATR_file1', function (req, res) {
  let fields = [];
  let files = [];
  let fileCount = 0;
  let processedFiles = 0;
  
  req.pipe(req.busboy);

  req.busboy.on('field', function (fieldname, val) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields.push(val);
  });

  req.busboy.on('file', (fieldname, file, filename) => {
      fileCount++;
      console.log(`Upload of '${filename}' started`);
      const replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}] /g, '_');
      const filenm = date + '_' + replaceName;

      files.push({
          name: filenm,
          path: '/ATR_attach',
          oginame: filename
      });

      const fstream = fs.createWriteStream(path.join(ATR_UploadPath, filenm));
      file.pipe(fstream);

      fstream.on('close', () => 
          {
          console.log(`Upload of '${filename}' finished`);
          processedFiles++;

          // Insert data only after all files have been processed
          if (processedFiles === fileCount) 
              {
                let queryString="";
                
                   queryString += "INSERT INTO tbl_atr_file (`n_Atr_id`, `s_attach_type`, `s_ogi_name`, `s_new_name`, `s_path`, `s_uploaded_by`) VALUES ";
                  
                  let values = files.map((file, index) => {
                    if (file.oginame !== '') {
                        return `('${fields[2]}', '${fields[1]}', '${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}')`;
                    } else {
                        return null; 
                    }
                })
                .filter(value => value !== null) // Filter out null values
                .join(", ");
    
                  queryString += values;
                  // queryString += `; SELECT * FROM tbl_atr_file WHERE s_uploaded_by='${fields[0]}' and n_complaint_id = '${fields[4]}'`;
                  queryString += `; SELECT * FROM tbl_atr_file WHERE n_Atr_id = '${fields[2]}'`;
                 

              con.query(queryString, function (error, results) {
                  try {
                      if (error) {
                          throw error;
                      } else {
                        res.status(200).json({
                          message: "successfully uploaded",
                          data: results[1] // Second result set contains the SELECT results
                      });                          
                      console.log("File(s) uploaded successfully to temp.");
                      }
                  } catch (err) {
                      console.log("Json Error : " + err);
                  }
              });
          }
      });
  });
});

app.post('/atr_uploadfile', function (req, res) {
  try {

    var uploadss = './uploads/atrUpload_file';
    if (!fs.existsSync(uploadss)) {
      fs.mkdirSync(uploadss);
    }
    req.pipe(req.busboy); // Pipe it through busboy
    var uploadPath_ = path.join('./uploads/atrUpload_file'); // Register the upload path

    var fields = {}, files = [];
    
    req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields[fieldname] = val;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      // file.on('data', function (data) {
      //     console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      //     // fileSize += data.length;
      // });
      if (filename == '' && filename.split('.')[1] != 'csv') {
        console.log("File Not selected or wrong file selected");
        res.send("File not selected or wrong file selected");

      } else {
        file.on('end', function () {
          console.log('File [' + fieldname + '] Finished');
        });

        console.log(`Upload of '${filename}' started`);
        var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
        var filenm = Date.now() + '_' + replaceName;
        //fs.rename(file.path, form.uploadDir + '/' + filenm);
        // Create a write stream of the new file
        files.push({ name: filenm, path: './uploads/atrUpload_file', oginame: replaceName });

        const fstream = fs.createWriteStream(path.join(uploadPath_, filenm));

        file.pipe(fstream);

        //On finish of the upload
        fstream.on('close', () => {
          // console.log(fileSize);
          console.log(`Upload of '${filename}' finished`);
          const file_path = fstream.path;
          atrctrol.add_atr_csv_data(file_path, req, res, fields);
        });
      }

    });

  } catch (error) {
    console.log(error);
    res.status(500).send('Error is' + error);
  }
});


// ==========Atr reminder mail==============

var Atr_reminder_15day_after_mail = schedule.scheduleJob('0 0 * * *', function () {

  var Query = `SELECT a.n_Atr_id, a.n_level, a.n_status, a.s_group, a.s_location, a.n_count, a.s_area, a.s_broadTheme, a.s_observation, a.s_actionPlanned, a.s_rating, a.s_dept, a.s_primeResponsibility, a.s_targetDate, a.s_revised_targetDate, a.s_status, a.s_remarks, a.s_created_by, a.d_created_date, a.s_updated_by, a.d_updated_date, DATE_SUB(a.s_revised_targetDate, INTERVAL 15 DAY) AS day_15_before, (SELECT GROUP_CONCAT(CONCAT('s_unit_finance_head: ', s_unit_finance_head, ', s_unit_head: ', s_unit_head,' s_regional_head: ', s_regional_head)) FROM tbl_atr_plant_master WHERE s_plant_name = a.s_location AND s_department = a.s_dept) AS management_info, (SELECT t.s_approver FROM tbl_atr_workflow_trail t WHERE t.n_Atr_id = a.n_Atr_id AND t.n_level = a.n_level ORDER BY t.d_created_date DESC LIMIT 1) AS s_approver, (SELECT t.d_created_date FROM tbl_atr_workflow_trail t WHERE t.n_Atr_id = a.n_Atr_id AND t.n_level = a.n_level ORDER BY t.d_created_date DESC LIMIT 1) AS d_created_date FROM tbl_atr a ORDER BY a.n_Atr_id`;
 
  con.query(Query, function (error, results) {
    if (error) {
        console.error("Database query error:", error);
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    results.forEach(data => {
let targetDate = new Date(data.s_targetDate);
targetDate.setDate(targetDate.getDate() + 15);  

let today = new Date();

// Set the time of both dates to midnight for accurate comparison
today.setHours(0, 0, 0, 0);
targetDate.setHours(0, 0, 0, 0);

// Check if today is the 15th day after the target date
if (today.getTime() === targetDate.getTime()) {
    AtrEmailService.Remindr_15day_after_Atr(data);
}

        // }
    });
});
 
});
  var Atr_reminder_15day_before_mail = schedule.scheduleJob('0 0 * * *', function () {
 
  var Query = `SELECT a.n_Atr_id, a.n_level, a.n_status, a.s_group, a.s_location, a.n_count, a.s_area, a.s_broadTheme, a.s_observation, a.s_actionPlanned, a.s_rating, a.s_dept, a.s_primeResponsibility, a.s_targetDate, a.s_revised_targetDate, a.s_status, a.s_remarks, a.s_created_by, a.d_created_date, a.s_updated_by, a.d_updated_date, DATE_SUB(a.s_revised_targetDate, INTERVAL 15 DAY) AS day_15_before, (SELECT GROUP_CONCAT(CONCAT('s_unit_finance_head: ', s_unit_finance_head, ', s_unit_head: ', s_unit_head,' s_regional_head: ', s_regional_head)) FROM tbl_atr_plant_master WHERE s_plant_name = a.s_location AND s_department = a.s_dept) AS management_info, (SELECT t.s_approver FROM tbl_atr_workflow_trail t WHERE t.n_Atr_id = a.n_Atr_id AND t.n_level = a.n_level ORDER BY t.d_created_date DESC LIMIT 1) AS s_approver, (SELECT t.d_created_date FROM tbl_atr_workflow_trail t WHERE t.n_Atr_id = a.n_Atr_id AND t.n_level = a.n_level ORDER BY t.d_created_date DESC LIMIT 1) AS d_created_date FROM tbl_atr a ORDER BY a.n_Atr_id`;
 
  con.query(Query, function (error, results) {
      if (error) {
          console.error("Database query error:", error);
          return;
      }
 
      const today = new Date();
      today.setHours(0, 0, 0, 0);
 
      results.forEach(data => {
let targetDate = new Date(data.s_targetDate);
let createdDate = new Date(data.d_created_date);

// Calculate the difference in milliseconds
let diffInMilliseconds = targetDate - createdDate;

// Convert the difference from milliseconds to days
let diffInDays = diffInMilliseconds / (1000 * 60 * 60 * 24);

// Check if the difference is less than or equal to 15 days
if (diffInDays <= 15) {
    AtrEmailService.Remindr_15day_before_Atr(data);
}
          // }
      });
  });
});
  
var Atr_reminder_7day_before_mail = schedule.scheduleJob('0 0 * * *', function () {
 
  var Query = `SELECT a.n_Atr_id, a.n_level, a.n_status, a.s_group, a.s_location, a.n_count, a.s_area, a.s_broadTheme, a.s_observation, a.s_actionPlanned, a.s_rating, a.s_dept, a.s_primeResponsibility, a.s_targetDate, a.s_revised_targetDate, a.s_status, a.s_remarks, a.s_created_by, a.d_created_date, a.s_updated_by, a.d_updated_date, DATE_SUB(a.s_revised_targetDate, INTERVAL 7 DAY) AS day_15_before, (SELECT GROUP_CONCAT(CONCAT('s_unit_finance_head: ', s_unit_finance_head, ', s_unit_head: ', s_unit_head,' s_regional_head: ', s_regional_head)) FROM tbl_atr_plant_master WHERE s_plant_name = a.s_location AND s_department = a.s_dept) AS management_info, (SELECT t.s_approver FROM tbl_atr_workflow_trail t WHERE t.n_Atr_id = a.n_Atr_id AND t.n_level = a.n_level ORDER BY t.d_created_date DESC LIMIT 1) AS s_approver, (SELECT t.d_created_date FROM tbl_atr_workflow_trail t WHERE t.n_Atr_id = a.n_Atr_id AND t.n_level = a.n_level ORDER BY t.d_created_date DESC LIMIT 1) AS d_created_date FROM tbl_atr a ORDER BY a.n_Atr_id`;
 
  con.query(Query, function (error, results) {
    if (error) {
        console.error("Database query error:", error);
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    results.forEach(data => {
let targetDate = new Date(data.s_targetDate);
let createdDate = new Date(data.d_created_date);

// Calculate the difference in milliseconds
let diffInMilliseconds = targetDate - createdDate;

// Convert the difference from milliseconds to days
let diffInDays = diffInMilliseconds / (1000 * 60 * 60 * 24);

// Check if the difference is less than or equal to 7 days
if (diffInDays <= 7) {
    AtrEmailService.Remindr_7day_before_Atr(data);
}

    });
});
 
});
 
var Atr_reminder_7day_after_mail = schedule.scheduleJob('0 0 * * *', function () {

  var Query = `SELECT a.n_Atr_id, a.n_level, a.n_status, a.s_group, a.s_location, a.n_count, a.s_area, a.s_broadTheme, a.s_observation, a.s_actionPlanned, a.s_rating, a.s_dept, a.s_primeResponsibility, a.s_targetDate, a.s_revised_targetDate, a.s_status, a.s_remarks, a.s_created_by, a.d_created_date, a.s_updated_by, a.d_updated_date, DATE_SUB(a.s_revised_targetDate, INTERVAL 7 DAY) AS day_15_before, (SELECT GROUP_CONCAT(CONCAT('s_unit_finance_head: ', s_unit_finance_head, ', s_unit_head: ', s_unit_head,' s_regional_head: ', s_regional_head)) FROM tbl_atr_plant_master WHERE s_plant_name = a.s_location AND s_department = a.s_dept) AS management_info, (SELECT t.s_approver FROM tbl_atr_workflow_trail t WHERE t.n_Atr_id = a.n_Atr_id AND t.n_level = a.n_level ORDER BY t.d_created_date DESC LIMIT 1) AS s_approver, (SELECT t.d_created_date FROM tbl_atr_workflow_trail t WHERE t.n_Atr_id = a.n_Atr_id AND t.n_level = a.n_level ORDER BY t.d_created_date DESC LIMIT 1) AS d_created_date FROM tbl_atr a ORDER BY a.n_Atr_id`;
 
  con.query(Query, function (error, results) {
    if (error) {
        console.error("Database query error:", error);
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    results.forEach(data => {
let targetDate = new Date(data.s_targetDate);
targetDate.setDate(targetDate.getDate() + 7);  // Add 7 days to the target date

// Get today's date
let today = new Date();

// Set the time of both dates to midnight for accurate comparison
today.setHours(0, 0, 0, 0);
targetDate.setHours(0, 0, 0, 0);

// Check if today is the 7th day after the target date
if (today.getTime() === targetDate.getTime()) {
    AtrEmailService.Remindr_7day_after_Atr(data);
}

    });
});
 
});



var meetDisscPath = path.join(__dirname, './uploads/Project_initiation'); // Register the upload path
fss.ensureDir(meetDisscPath); // Make sure that he upload path exits

app.post('/project_file123', function (req, res) {
  let fields = [];
  let files = [];
  let fileCount = 0;
  let processedFiles = 0;
 
  req.pipe(req.busboy);
 
  req.busboy.on('field', function (fieldname, val) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields.push(val);
  });
 
  req.busboy.on('file', (fieldname, file, filename) => {
      fileCount++;
      console.log(`Upload of '${filename}' started`);
      const replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}] /g, '_');
      const filenm = date + '_' + replaceName;
 
      files.push({
          name: filenm,
          path: '/Project_initiation',
          oginame: filename
      });
 
      const fstream = fs.createWriteStream(path.join(meetDisscPath, filenm));
      file.pipe(fstream);
 
      fstream.on('close', () =>
          {
          console.log(`Upload of '${filename}' finished`);
          processedFiles++;
 
          // Insert data only after all files have been processed
          if (processedFiles === fileCount)
              {
                let queryString="";
                if (fields[3]=='TEMP')
                {
                   queryString += "INSERT INTO tbl_project_initiation_temp_file (`s_ogi_name`, `s_new_name`, `s_path`, `s_uploaded_by`) VALUES ";
                  // let values = files.map((file, index) =>
                  // {
                  //     return `('${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[1]}', '${fields[2]}')`;
                  // }).join(", ");
                  let values = files.map((file, index) => {
                    if (file.oginame !== '') {
                        return `('${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}')`;
                    } else {
                        return null;
                    }
                })
                .filter(value => value !== null) // Filter out null values
                .join(", ");
   
                  queryString += values;
                  queryString += `; SELECT * FROM tbl_project_initiation_temp_file WHERE s_uploaded_by='${fields[0]}'`;
                 
                } else
                {
                   queryString += "INSERT INTO tbl_project_initiation_file (`n_proj_id`,`s_ogi_name`, `s_new_name`, `s_path`, `s_uploaded_by`) VALUES ";
                  // let values = files.map((file, index) =>
                  // {
                  //     return `('${fields[4]}','${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[1]}', '${fields[2]}')`;
                  // }).join(", ");
                  let values = files.map((file, index) => {
                    if (file.oginame !== '') {
                        return `('${fields[3]}','${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}')`;
                    } else {
                        return null;
                    }
                })
                .filter(value => value !== null) // Filter out null values
                .join(", ");
   
                  queryString += values;
                  // queryString += `; SELECT * FROM tbl_customer_complain_file WHERE s_uploaded_by='${fields[0]}'`;
                  queryString += `; SELECT * FROM tbl_project_initiation_file WHERE n_proj_id = '${fields[3]}'`;
 
                 
                }
 
              con.query(queryString, function (error, results) {
                  try {
                      if (error) {
                          throw error;
                      } else {
                        res.status(200).json({
                          message: "successfully uploaded",
                          data: results[1] // Second result set contains the SELECT results
                      });                          
                      console.log("File(s) uploaded successfully to temp.");
                      }
                  } catch (err) {
                      console.log("Json Error : " + err);
                  }
              });
          }
      });
  });
});

app.post('/uploadLitigation_in_lms_SCNH', function (req, res) { // Used
  var fields = [],
    files = [],
    fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy
  //console.log(lmsUploadPath);

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
    console.log('Field [' + fieldname + ']: value: ' + val);
    //   fields.push(inspect(val));
    fields.push(val);
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}]/g, '_');
    var filenm = date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({
      name: filenm,
      path: '/LitigationUpload',
      oginame: filename
    });
    const fstream = fs.createWriteStream(path.join(lmsUploadPath, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      for (i = 0; i < files.length; i++) {
        var queryString = "INSERT INTO tbl_lms_attachment (`s_filename`,   `s_file_new_name` , s_path , n_lms_scn_id , s_module_type) VALUES ('" + dbValidation.replace(files[i].oginame) + "' , '" + files[i].name + "' , '" + files[i].path + "' , " + fields[0] + " , '" + fields[1] + "')";
        con.query(queryString, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              res.status(200).json(results);
              console.log("File Is Uploaded successfully.")
            }
          } catch (err) {
            console.log("Json Error : " + err)
          }
        });
      }
    });
  });

});

/* app.post("/api/nbd/getCust", function (req, res) {
try {
  var query = "SELECT * from tbl_customer";

  con.query(query, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(200).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({ msg: err });
    }
  });

} catch (err) {
  console.log('Error in insert' + err);
  res.status(200).json({ msg: err });
}
});
*/
/* app.post("/api/nbd/getsegment", function (req, res) {
try {
  var query = "SELECT * from tbl_segment";

  con.query(query, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(200).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({ msg: err });
    }
  });

} catch (err) {
  console.log('Error in insert' + err);
  res.status(200).json({ msg: err });
}
});

app.post("/api/nbd/getKAM", function (req, res) {
try {
  var query = "select S_EMP_NAME,S_EMP_ID from tbl_employee";

  con.query(query, function (error, results) {
    try {
      if (error) {
        throw error;
      } else {
        res.status(200).json(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      res.status(200).json({ msg: err });
    }
  });

} catch (err) {
  console.log('Error in insert' + err);
  res.status(200).json({ msg: err });
}
});
*/

/* app.post('/uploadnbdFile', function (req, res) {
var files = [], fields=[];
var form = new formidable.IncomingForm();

form.uploadDir = './public/NBDfile';
form.on('file', function (name, file) {
  var replaceName = file.name.replace(/ /g, "_");
  var filenm = Date.now() + '_' + replaceName;
  fs.rename(file.path, form.uploadDir + '/' + filenm)
  files.push({ name: filenm, path: '/NBDfile', oginame: replaceName });
})

form.on('field', function (name, field) {
  fields.push(field);
})

form.on('end', function () {
  dbNBD_stage1.stage1_file_save(fields,files, req, res, con);
});

form.parse(req);
}); */



//-------------------------------- developed by Sushant Mogare-------------------------------//

/* Pricing tool end*/

/* 
var executeSelect = function (query) {
return new Promise(function (resolve, reject) {
  con.query(query, function (error, results) {
    try {
      if (error) {
        reject(error);
      } else {
        resolve(results);
      }
    } catch (err) {
      console.log("Json Error : " + err)
      var errMess = '';
      reject(err);

    }
  })
});
}
*/



/* 
function executeSelect111(query) {
try {

  return new Promise((resolve, reject) => {
    resolve(con.query(query, function (error, results) {
      try {
        if (error) {
          reject(error);
        } else {
          console.log('get data')

        }
      } catch (err) {
        console.log("Json Error : " + err)
        var errMess = '';
        reject(err);
      }
    }));

  });

}
catch (err) {
  console.log("Json Error : " + err);
  var errMess = '';
  return res.status(400).json({ errMess: err });
}
}; */


//+++++++++++++++++++++++++ Audit Tracker +++++++++++++++++++++++++++++++





app.get('/Audit_tracker', function (req, res) {
  sess = req.session;
  if (sess.user_name == undefined) {
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Audit_tracker/views/Auditmain.html');

  } else {
    res.sendfile('./public/index.html');
  }
})



app.get('/Audit_tracker/:id', function (req, res) {
  sess = req.session;
  if(sess.user_name == undefined){
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Audit_tracker/views/Auditmain.html');

  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/auditview/:id', function (req, res) {
  sess = req.session;
  if(sess.user_name == undefined){
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass && req.params.id) {
    res.sendfile('./public/Audit_tracker/views/newaudit.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/Audit_header', function (req, res) {
  sess = req.session;
  if (sess.user_name == undefined) {
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Audit_tracker/views/audit-tracker-form.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/audit-form/:id', function (req, res) {
  sess = req.session;
  if(sess.user_name == undefined){
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass && req.params.id) {
    res.sendfile('./public/Audit_tracker/views/audit-tracker-form.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/audit-report', function (req, res) {
  sess = req.session;
  if (sess.user_name == undefined) {
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass && sess.N_AUDIT_HEAD == 1) {
    res.sendfile('./public/Audit_tracker/views/audit-report.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/adminReportView/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name == undefined) {
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass && req.params.id) {
    res.sendfile('./public/Audit_tracker/views/adminReportView.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/audit_report/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name == undefined) {
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass && req.params.id) {
    res.sendfile('./public/Audit_tracker/views/audit_report.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/audit_header/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name == undefined) {
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass && req.params.id) {
    res.sendfile('./public/Audit_tracker/views/edit_audit_tracker_form.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/audit_report/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name == undefined) {
    res.redirect("/logout")
  }
  if (sess.user_name && sess.pass && req.params.id) {
    res.sendfile('./public/Audit_tracker/views/audit_report.html');
  } else {
    res.sendfile('./public/index.html');
  }
});

var AudituploadPath = path.join(__dirname, './uploads/Auditfile'); // Register the upload path
fss.ensureDir(AudituploadPath); // Make sure that he upload path exits

app.post('/uploadauditFile', function (req, res) {
  //_____________________________________

  var fields = [], files = [], fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
    fields.push(val);
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    file.on('data', function (data) {
      console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      fileSize.push(data.length)
    });

    file.on('end', function () {
      console.log('File [' + fieldname + '] Finished');
    });

    console.log(`Upload of '${filename}' started`);
    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Auditfile', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(AudituploadPath, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      dbauditSqlc.auditupload(fields, files, req, res, con);
    });
  });
});

app.post('/UploadHMP_Temp', function (req, res) {
  try {
    var files = [],newPath='', fields = {}, UPLOADdIRS = '';
    var date = new Date();
    const HmpUploadPath = path.join(__dirname, './public/HMP_Attachment'); // Register the upload path
    fss.ensureDir(HmpUploadPath);

    req.pipe(req.busboy); // Pipe it trough busboy
    //console.log(lmsUploadPath);

    req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields[fieldname] = val;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      console.log(`Upload of '${filename}' started`);
      
        newPath = "/HMP_Attachment";
        UPLOADdIRS = HmpUploadPath

      //  var str = Date.now() + "_" + file.name;
      var replaceName = filename.replace(/-[&\/\\#,+()$~%'":*?<>{}]/g, '_');
      var filenm = date.getTime() + '_' + replaceName;

      // Create a write stream of the new file
      //  files.push({ name: filenm, path: '/LitigationUpload', oginame: filename });

      files.push({ "ogfile": filename, "renme": filenm , "newpath": newPath +'/'+ filenm  });

      const fstream = fs.createWriteStream(path.join(UPLOADdIRS, filenm));
      file.pipe(fstream);

      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        dbHMPauditSqlc.hmp_auditAttach(fields, files, req, res, con);
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
})


/*********************   Code added by shweta *********************** */
app.post('/UploadHMP_AreaImpr_pillerFile', function (req, res) {
  try {
    var files = [],newPath='', fields = {}, UPLOADdIRS = '';
    var date = new Date();
    var cnt =0;
    const HmpUploadPath = path.join(__dirname, './public/HMP_Attachment'); // Register the upload path
    fss.ensureDir(HmpUploadPath);

    req.pipe(req.busboy); // Pipe it trough busboy
    //console.log(lmsUploadPath);

    req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
      console.log('Field [' + fieldname + ']: value: ' + val);
      fields[fieldname] = val;
    });

    req.busboy.on('file', (fieldname, file, filename) => {
      console.log(`Upload of '${filename}' started`);
      
        newPath = "/HMP_Attachment";
        UPLOADdIRS = HmpUploadPath

      //  var str = Date.now() + "_" + file.name;
      var replaceName = filename.replace(/-[&\/\\#,+()$~%'":*?<>{}]/g, '_');
      var filenm = date.getTime() + '_' + replaceName;

      // Create a write stream of the new file
      //  files.push({ name: filenm, path: '/LitigationUpload', oginame: filename });

      files.push({ "ogfile": filename, "renme": filenm , "newpath": newPath +'/'+ filenm  });

      const fstream = fs.createWriteStream(path.join(UPLOADdIRS, filenm));
      file.pipe(fstream);
      // On finish of the upload
      fstream.on('close', () => {
        console.log(`Upload of '${filename}' finished`);
        var query1= '';
        cnt ++;
        query1 += 'insert into tbl_audit_attach(s_ogi_name,s_new_name,s_path,s_piller_name,s_uploaded_by,s_upload_date,n_survey_plant_id)values';
        files.forEach((e,i) => {
           query1 += "('" + e.ogfile + "','" + e.renme + "','" + e.newpath + "','"+fields.current_piller+"','" + fields.uids + "',now(),'" + fields.survey_plant_id + "')"
           if(i == files.length-1){
               query1 += ';' 
           }else{
               query1 += ','
           }
       }); 
       if(cnt == 1){
        dbauditSqlc.hmp_auditAttach_areaImpr(fields, files, req, res, con,query1);
      }
      });
    });

  } catch (err) {
    console.log("Json Error : " + err)
    var errMess = '';
    res.status(200).json({ errMess: err });
  }
})




//----------------------code of pricing added on 17-12-18--------------------------//
app.get('/gethotfoil', function (req, res) {
  res.sendfile('./public/main.html');
});

app.post('/posthotfoil', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_hot_foil.tbl_hot_foil.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});


app.post('/postink', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_ink.tbl_ink.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});


app.post('/postmat', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_mat.tbl_mat.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/postpacking', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_packing_cost.tbl_packing_cost.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});


app.post('/postrm', function (req, res) {


  var newRec = req.body;
  //newRec.createDate = new Date();


  var query = {
    id: 10
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_attributes.tbl_attributes.find({
    id: 10
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_rm_laminate.tbl_rm_laminate.save(element);

    foundAttrVal = foundAttrVal + ";" + element.id;

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_attributes.tbl_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });


  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});


app.post('/postcap', function (req, res) {
  var newRec = req.body;

  //res.json(db.todos.save(req.body));

  var query = {
    id: 12
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_attributes.tbl_attributes.find({
    id: 12
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_rm_caps.tbl_rm_caps.save(element);

    foundAttrVal = foundAttrVal + ";" + element.id;

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_attributes.tbl_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
});


app.post('/postshoulder', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_shoulder.tbl_shoulder.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});


app.post('/postsilkscreen', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_silk_screen.tbl_silk_screen.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});


app.post('/posttopseal', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) //03a8f3
  {
    tbl_topseal_cost.tbl_topseal_cost.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});


app.post('/postvolume', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_volume_charge.tbl_volume_charge.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

//*---------------------CHINA PRICING------------------------*//

app.get('/price_new/usa', function (req, res) {
  res.sendfile('./public/Pricing_tool/views/pricing_index.html');
});

app.post('/postvarnish', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 10
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 10
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_varnish.tbl_varnish.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.varni_typ;
    }
    foundAttrVal = foundAttrVal + ";" + element.varni_typ;

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  /*   for (i in req.body.data) 
  {
      tbl_varnish.tbl_varnish.save(req.body.data[i]);
  } */
  res.status(201).json("success");
});

app.post('/postcolor', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();


  var query = {
    id: 5
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 5
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {

    tbl_color.tbl_color.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.no;
    }
    foundAttrVal = foundAttrVal + ";" + element.no;

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    //foundAttrVal="";
    console.log(updated);

  });
  res.status(201).json("success");
  /* var newRec = req.body;

  for (i in req.body.data) 
{
    tbl_color.tbl_color.save(req.body.data[i]);
}
res.status(201).json("success"); */
});

app.post('/postrevcolor', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 8
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 8
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_rev_color.tbl_rev_color.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.no;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.no;
    }


    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
});

app.post('/postseam', function (req, res) {
  var newRec = req.body;

  var query = {
    id: 12
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 12
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_seam.tbl_seam.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.stamp_color;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.stamp_color;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
});

app.post('/postprintcr', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 4
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 4
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_printcr.tbl_printcr.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.print_type;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.print_type;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  /* for (i in req.body.data) 
{
  tbl_printcr.tbl_printcr.save(req.body.data[i]);
}
res.status(201).json("success"); */
});

app.post('/postplate', function (req, res) {
  var newRec = req.body;

  for (i in req.body.data) {
    tbl_plate.tbl_plate.save(req.body.data[i]);
  }
  res.status(201).json("success");
});

app.post('/postweb', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 3
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 3
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_webdata.tbl_webdata.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.web_type_desc;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.web_type_desc;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  /* //newRec.createDate = new Date();
 console.log(req.body);

  for (i in req.body.data) 
{
  tbl_webdata.tbl_webdata.save(req.body.data[i]);
}
 */
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/postscrap', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_scrapdata.tbl_scrapdata.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});
app.post('/postshoulderWeight', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 1
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 1
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_shoulder_wt_data.tbl_shoulder_wt_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = "Select Value;" + element.diameter;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.diameter;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  /* console.log(req.body);
 
   for (i in req.body.data) 
 {
   tbl_shoulder_wt_data.tbl_shoulder_wt_data.save(req.body.data[i]);
 }
 
 res.status(201).json("success"); */
});

app.post('/postshoulderResin', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 15
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 15
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_shoulder_resin_data.tbl_shoulder_resin_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.sh_material_resin;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.sh_material_resin;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/postshoulderMB', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_shoulder_mb_data.tbl_shoulder_mb_data.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/postcapchina', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 19
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 19
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_cap_data.tbl_cap_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.list;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.list;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/postsealchina', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 18
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 18
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_seal_data.tbl_seal_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.top_seal_type;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.top_seal_type;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/postfreight', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    tbl_freight_data.tbl_freight_data.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/postradiation', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 25
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 25
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_radiation_data.tbl_radiation_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.radiation_level;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.radiation_level;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");

  /* console.log(req.body);

  for (i in req.body.data) {
    tbl_radiation_data.tbl_radiation_data.save(req.body.data[i]);
  }

  res.status(201).json("success"); */
  //res.json(db.todos.save(req.body));
});


app.post('/postcarton', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 26
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 26
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_carton_data.tbl_carton_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.carton_code;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.carton_code;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});
app.post('/postsilkScreeenChina', function (req, res) {
  var newRec = req.body;
  //newRec.createDate = new Date();
  console.log(req.body);

  for (i in req.body.data) {
    console.log(req.body.data[i]);
    tbl_silkScreen_data.tbl_silkScreen_data.save(req.body.data[i]);
  }
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});
app.post('/postsilkScreenColorChina', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 6
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 6
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_silkScreenColor_data.tbl_silkScreenColor_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.silk_screen_col;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.silk_screen_col;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  /* for (i in req.body.data) 
{
  console.log(req.body.data[i]);
  tbl_silkScreenColor_data.tbl_silkScreenColor_data.save(req.body.data[i]);
}
res.status(201).json("success"); */

});

app.post('/poststampdata', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 7
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 7
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {

    tbl_stamp_data.tbl_stamp_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.stamp_data;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.stamp_data;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  /* console.log(req.body);
 
   for (i in req.body.data) 
 {
   console.log(req.body.data[i]);
   tbl_stamp_data.tbl_stamp_data.save(req.body.data[i]);
 } */
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});
app.post('/posttubing_machine', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 11
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 11
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_tube_mc.tbl_tube_mc.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.tube_machine;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.tube_machine;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  /*   for (i in req.body.data) 
  {
    tbl_tube_mc.tbl_tube_mc.save(req.body.data[i]);
  } */
  res.status(201).json("success");
});

app.post('/postspcltubeshape', function (req, res) {
  var newRec = req.body;

  for (i in req.body.data) {
    tbl_tube_spcl_shape.tbl_tube_spcl_shape.save(req.body.data[i]);
  }
  res.status(201).json("success");
});

app.post('/postlinerChina', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 28
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 28
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_liner_data.tbl_liner_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.liner_type;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.liner_type;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
});

app.post('/postpillerChina', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 32
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 32
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_piller_data.tbl_piller_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.piller;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.piller;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
});

app.post('/posttransportChina', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 39
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 39
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {

    tbl_transportion_data.tbl_transportion_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.transportation_from_to;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.transportation_from_to;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/postcroralchina', function (req, res) {
  var newRec = req.body;

  for (i in req.body.data) {
    tbl_croral_data.tbl_croral_data.save(req.body.data[i]);
  }
  res.status(201).json("success");
});

app.post('/postcrbdchina', function (req, res) {
  var newRec = req.body;

  for (i in req.body.data) {
    tbl_crbdchina_data.tbl_crbdchina_data.save(req.body.data[i]);
  }
  res.status(201).json("success");
});

app.post('/postcrexportchina', function (req, res) {
  var newRec = req.body;

  for (i in req.body.data) {
    tbl_crexport_data.tbl_crexport_data.save(req.body.data[i]);
  }
  res.status(201).json("success");
});

app.post('/postdecorationchina', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 9
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 9
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_decoration_data.tbl_decoration_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.id;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.id;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  /* 
    for (i in req.body.data) 
  {
    tbl_decoration_data.tbl_decoration_data.save(req.body.data[i]);
  } */
  res.status(201).json("success");
});

app.post('/postpcscartonchina', function (req, res) {
  var newRec = req.body;
  var query = {
    id: 19
  };
  var options = {
    multi: false,
    upsert: false
  };

  var foundAttr = tbl_china_attributes.tbl_china_attributes.find({
    id: 19
  });
  var jsonArray = JSON.parse(JSON.stringify(foundAttr));
  var foundAttrVal = jsonArray[0].priceAttrVal;


  var jsonArray = JSON.parse(JSON.stringify(req.body.data));
  jsonArray.forEach(function (element) {


    tbl_pcscarton_data.tbl_pcscarton_data.save(element);
    if (foundAttrVal == "") {
      foundAttrVal = element.list;
    } else {
      foundAttrVal = foundAttrVal + ";" + element.list;
    }

    var dataToBeUpdate = {
      priceAttrVal: foundAttrVal,
    };
    var updated = tbl_china_attributes.tbl_china_attributes.update(query, dataToBeUpdate, options);
    console.log(updated);

  });
  /* for(i in req.body.data)
  {
    tbl_pcscarton_data.tbl_pcscarton_data.save(req.body.data[i]);
  }
  res.status(201).json("success"); */
});


/**-------------------------------------HEAD OFFICE SURVEY START------------------------------------- */

app.get('/HO_survey',function (req,res){
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/HO_Survey/views/ho_survey.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

/**-------------------------------------HEAD OFFICE SURVEY START------------------------------------- */


/**-------------------------------------- HUMAN CAPITAL START ----------------------------------------- */

app.get('/HumanCapital', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/HCapital/hc_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

var head_count = db.connect('public/HCapital/HC_json_db', ['tbl_head_cnt']);
var expense = db.connect('public/HCapital/HC_json_db', ['tbl_hc_expense']);
var overtime = db.connect('public/HCapital/HC_json_db', ['tbl_hc_overtime']);
var man_hour = db.connect('public/HCapital/HC_json_db', ['tbl_man_hour_details']);

//----------------------Dhanashri------------------------
var empmove_joine = db.connect('public/HCapital/HC_json_db', ['tbl_Employee_Movements_Joinee']);
var empmove_exists = db.connect('public/HCapital/HC_json_db', ['tbl_Employee_Movements_Exits']);
var hc_eprism=db.connect('public/HCapital/HC_json_db', ['tbl_HC_ePrism_Status']);
var Internal_Audit=db.connect('public/HCapital/HC_json_db', ['tbl_Internal_Audit']);

//----------------------afrin------------------------
var compliance = db.connect('public/HCapital/HC_json_db', ['tbl_compliance_highlights']);
var contractor_compliance = db.connect('public/HCapital/HC_json_db', ['tbl_contractor_compliance']);
var csr_status = db.connect('public/HCapital/HC_json_db', ['tbl_csr_status']);
var compliance_cheklist = db.connect('public/HCapital/HC_json_db', ['tbl_Compliance_Checklist']);
var licenses_due = db.connect('public/HCapital/HC_json_db', ['tbl_licenses_due']);
var covid_attendance = db.connect('public/HCapital/HC_json_db', ['tbl_covid_attendance']);

//------------------------------------Asmita-------------------------------------
var engagement = db.connect('public/HCapital/HC_json_db', ['tbl_hc_engagement']);
var vacancies = db.connect('public/HCapital/HC_json_db', ['tbl_hc_InternalVacancies']);
var cdpstatus = db.connect('public/HCapital/HC_json_db', ['tbl_hc_cdpstatus']);
var sdexdoc = db.connect('public/HCapital/HC_json_db', ['tbl_hc_sdexdoc']);
var engageStatus = db.connect('public/HCapital/HC_json_db', ['tbl_hc_engage_18_actionstatus']);

//----------------------------------------Ganesh-----------------------------------------------
var skill_matrix_summary = db.connect('public/HCapital/HC_json_db', ['tbl_skill_matrix_summary']);
var skill_matrix_machinwise = db.connect('public/HCapital/HC_json_db', ['tbl_skill_Matrix_machineWise']);
var legatrix_Data = db.connect('public/HCapital/HC_json_db', ['tbl_Legatrix_Data']);
var key_deliver_next_month = db.connect('public/HCapital/HC_json_db', ['Key_Deliverables_Next_Month']);

app.post('/AddHeadCountData', function (req, res) {
  
  for (i in req.body.data) {
    var head_cnt = head_count.tbl_head_cnt.find({ "year":req.body.data[i].year,"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    if (head_cnt.length > 0) {
      head_count.tbl_head_cnt.remove({ "year":req.body.data[i].year,"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    }
    head_count.tbl_head_cnt.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/HeadCountDataById', function (req, res) {
    var head_cnt = head_count.tbl_head_cnt.find({_id : req.body.id});

  res.status(201).json(head_cnt);
});

app.post('/UpdateHeadCountData', function (req, res) {
  var query = head_count.tbl_head_cnt.findOne({ _id: req.body.data._id });
    
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = head_count.tbl_head_cnt.update(query, dataToBeUpdate, options);  
  res.status(201).json("success");
});

app.post('/DeleteHeadCountData', function (req, res) {
  head_count.tbl_head_cnt.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

app.post('/AddexpenseData', function (req, res) {

  for (i in req.body.data) {
    var head_cnt = expense.tbl_hc_expense.find({"year":req.body.data[i].year,"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "n_plant":req.body.data[i].plant, "s_expense_head": req.body.data[i].s_expense_head });
    if (head_cnt.length > 0) {
      expense.tbl_hc_expense.remove({"year":req.body.data[i].year,"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "n_plant":req.body.data[i].plant, "s_expense_head": req.body.data[i].s_expense_head });
    }
    expense.tbl_hc_expense.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/expenseDataById', function (req, res) {

    var expensehead = expense.tbl_hc_expense.find({_id : req.body.id});

  res.status(201).json(expensehead);
});

app.post('/UpdateexpenseData', function (req, res) {

  var query = expense.tbl_hc_expense.findOne({ _id: req.body.data._id });
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = expense.tbl_hc_expense.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/DeleteexpenseData', function (req, res) {
  expense.tbl_hc_expense.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

app.post('/AddovertimeData', function (req, res) {

  for (i in req.body.data) {
    var Overtime = overtime.tbl_hc_overtime.find({ "year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    if (Overtime.length > 0) {
      overtime.tbl_hc_overtime.remove({ "year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    }
    overtime.tbl_hc_overtime.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/overtimeDataById', function (req, res) {

    var Overtime = overtime.tbl_hc_overtime.find({_id : req.body.id});

  res.status(201).json(Overtime);
});

app.post('/UpdateovertimeData', function (req, res) {

  var query = overtime.tbl_hc_overtime.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = overtime.tbl_hc_overtime.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/DeleteovertimeData', function (req, res) {
  overtime.tbl_hc_overtime.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//--------------------------------------------------Dhanashri-----------------------
// man hour detail//////
app.post('/addmanhourdata', function (req, res) {

  for (i in req.body.data) {
    var head_cnt = man_hour.tbl_man_hour_details.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    if (head_cnt.length > 0) {
      man_hour.tbl_man_hour_details.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    }
    man_hour.tbl_man_hour_details.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/headmanhourdetail', function (req, res) {

    var head_cnt = man_hour.tbl_man_hour_details.find({_id : req.body.id});

  res.status(201).json(head_cnt);
});

app.post('/updatemanhourdata', function (req, res) {

  var query = man_hour.tbl_man_hour_details.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = man_hour.tbl_man_hour_details.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/deletemanhourdetil', function (req, res) {
  man_hour.tbl_man_hour_details.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//emploee mob=vemnet joinee

app.post('/Addemp_movemnet_joinee', function (req, res) {

  for (i in req.body.data) {
    var head_cnt = empmove_joine.tbl_Employee_Movements_Joinee.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    if (head_cnt.length > 0) {
      man_hour.tbl_Employee_Movements_Joinee.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    }
    empmove_joine.tbl_Employee_Movements_Joinee.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/emp_movegetdata', function (req, res) {

    var head_cnt = empmove_joine.tbl_Employee_Movements_Joinee.find({_id : req.body.id});
    // empmove_joine.tbl_Employee_Movements_Joinee.save(req.body.data[i]);
  res.status(201).json(head_cnt);
});

app.post('/update_emp_movejoinee', function (req, res) {

  var query = empmove_joine.tbl_Employee_Movements_Joinee.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = empmove_joine.tbl_Employee_Movements_Joinee.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/deleteemp_move_joinee', function (req, res) {
  empmove_joine.tbl_Employee_Movements_Joinee.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//emploee joinee exits
app.post('/Addemp_movemnet_exists', function (req, res) {

  for (i in req.body.data) {
    var head_cnt = empmove_exists.tbl_Employee_Movements_Exits.find({ "year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    if (head_cnt.length > 0) {
      man_hour.tbl_Employee_Movements_Exits.remove({ "year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    }
    empmove_exists.tbl_Employee_Movements_Exits.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/emp_movemnet_existsdata', function (req, res) {

    var head_cnt = empmove_exists.tbl_Employee_Movements_Exits.find({_id : req.body.id});
    // empmove_joine.tbl_Employee_Movements_Joinee.save(req.body.data[i]);
  res.status(201).json(head_cnt);
});

app.post('/update_emp_moveexists', function (req, res) {

  var query = empmove_exists.tbl_Employee_Movements_Exits.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = empmove_exists.tbl_Employee_Movements_Exits.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/deleteemp_move_exists', function (req, res) {
  empmove_exists.tbl_Employee_Movements_Exits.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//hc eprism 

app.post('/save_hceprism_status', function (req, res) {

  for (i in req.body.data) {
    var head_cnt = hc_eprism.tbl_HC_ePrism_Status.find({ "year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    if (head_cnt.length > 0) {
      hc_eprism.tbl_HC_ePrism_Status.remove({ "year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dept": req.body.data[i].s_dept });
    }
    hc_eprism.tbl_HC_ePrism_Status.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/hc_eprismdata', function (req, res) {

    var head_cnt = hc_eprism.tbl_HC_ePrism_Status.find({_id : req.body.id});
    // empmove_joine.tbl_Employee_Movements_Joinee.save(req.body.data[i]);
  res.status(201).json(head_cnt);
});

app.post('/update_hs_eprism_data', function (req, res) {

  var query = hc_eprism.tbl_HC_ePrism_Status.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = hc_eprism.tbl_HC_ePrism_Status.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/delete_hceprism', function (req, res) {
  hc_eprism.tbl_HC_ePrism_Status.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//Internal audit
app.post('/save_internalaudit', function (req, res) {

  for (i in req.body.data) {
    var head_cnt = Internal_Audit.tbl_Internal_Audit.find({ "year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant });
    if (head_cnt.length > 0) {
      Internal_Audit.tbl_Internal_Audit.remove({ "year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant });
    }
    Internal_Audit.tbl_Internal_Audit.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/get_internal_audit', function (req, res) {

    var head_cnt = Internal_Audit.tbl_Internal_Audit.find({_id : req.body.id});
    // empmove_joine.tbl_Employee_Movements_Joinee.save(req.body.data[i]);
  res.status(201).json(head_cnt);
});

app.post('/update_internal_audit', function (req, res) {

  var query = Internal_Audit.tbl_Internal_Audit.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = Internal_Audit.tbl_Internal_Audit.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/delete_internalaudit', function (req, res) {
  Internal_Audit.tbl_Internal_Audit.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

// ----------------------------------------Afrin ---------------------------------

// ************compliance highlight*********
app.post('/Add_Compliance_highlights_Data', function (req, res) {

  for (i in req.body.data) {
    var compliance_highlights = compliance.tbl_compliance_highlights.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_incident": req.body.data[i].s_incident });
    if (compliance_highlights.length > 0) {
      compliance.tbl_compliance_highlights.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_incident": req.body.data[i].s_incident });
    }
    compliance.tbl_compliance_highlights.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/Compliance_highlights_Data_ById', function (req, res) {

    var compliance_highlights = compliance.tbl_compliance_highlights.find({_id : req.body.id});

  res.status(201).json(compliance_highlights);
});

app.post('/Update_Compliance_highlights_Data', function (req, res) {

  var query = compliance.tbl_compliance_highlights.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = compliance.tbl_compliance_highlights.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Delete_Compliance_highlights_Data', function (req, res) {
  compliance.tbl_compliance_highlights.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

// ************* contractor compliance**********
app.post('/Add_Contractor_compliance_Data', function (req, res) {

  for (i in req.body.data) {
    var cont_compliance = contractor_compliance.tbl_contractor_compliance.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_contractor_name": req.body.data[i].s_contractor_name });
    if (cont_compliance.length > 0) {
      contractor_compliance.tbl_contractor_compliance.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_contractor_name": req.body.data[i].s_contractor_name });
    }
    contractor_compliance.tbl_contractor_compliance.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/Contractor_compliance_Data_ById', function (req, res) {

    var cont_compliance = contractor_compliance.tbl_contractor_compliance.find({_id : req.body.id});

  res.status(201).json(cont_compliance);
});

app.post('/Update_Contractor_compliance_Data', function (req, res) {

  var query = contractor_compliance.tbl_contractor_compliance.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = contractor_compliance.tbl_contractor_compliance.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Delete_Contractor_compliance_Data', function (req, res) {
  contractor_compliance.tbl_contractor_compliance.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

// ***************CSR Activity*************
app.post('/Add_CSR_Activity_Data', function (req, res) {

  for (i in req.body.data) {
    var csr_sts = csr_status.tbl_csr_status.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_csr_activity": req.body.data[i].s_csr_activity,"d_till_date": req.body.data[i].d_till_date,"n_mnt_amnt": req.body.data[i].n_mnt_amnt});
    if (csr_sts.length > 0) {
      csr_status.tbl_csr_status.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_csr_activity": req.body.data[i].s_csr_activity,"d_till_date": req.body.data[i].d_till_date,"n_mnt_amnt": req.body.data[i].n_mnt_amnt});
    }
    csr_status.tbl_csr_status.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/CSR_Activity_Data_ById', function (req, res) {

    var csr_sts = csr_status.tbl_csr_status.find({_id : req.body.id});

  res.status(201).json(csr_sts);
});

app.post('/Update_CSR_Activity_Data', function (req, res) {

  var query = csr_status.tbl_csr_status.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = csr_status.tbl_csr_status.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Delete_CSR_Activity_Data', function (req, res) {
  csr_status.tbl_csr_status.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

/**--------------------------- Compliance Checklist ------------------------------------- */
app.post('/Addcompliance_checklistData', function (req, res) {

  for (i in req.body.data) {
    var checklist = compliance_cheklist.tbl_Compliance_Checklist.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_act_desc": req.body.data[i].s_act_desc });
    if (checklist.length > 0) {
      compliance_cheklist.tbl_Compliance_Checklist.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_act_desc": req.body.data[i].s_act_desc });
    }
    compliance_cheklist.tbl_Compliance_Checklist.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/compliance_checklistDataById', function (req, res) {
    var checklist = compliance_cheklist.tbl_Compliance_Checklist.find({_id : req.body.id});

  res.status(201).json(checklist);
});

app.post('/Updatecompliance_checklistData', function (req, res) {

  var query = compliance_cheklist.tbl_Compliance_Checklist.findOne({ _id: req.body.data._id });   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = compliance_cheklist.tbl_Compliance_Checklist.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Deletecompliance_checklistData', function (req, res) {
  compliance_cheklist.tbl_Compliance_Checklist.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

// ************************** Licenses_Due ******************************
app.post('/Add_Licenses_Due_Data', function (req, res) {

  for (i in req.body.data) {
    var licen_due = licenses_due.tbl_licenses_due.find({ "s_licenses": req.body.data[i].s_licenses});
    if (licen_due.length > 0) {
      licenses_due.tbl_licenses_due.remove({ "s_licenses": req.body.data[i].s_licenses});;
    }
    licenses_due.tbl_licenses_due.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/Licenses_Due_Data_ById', function (req, res) {

    var licen_due = licenses_due.tbl_licenses_due.find({_id : req.body.id});

  res.status(201).json(licen_due);
});

app.post('/Update_Licenses_Due_Data', function (req, res) {

  var query = licenses_due.tbl_licenses_due.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = licenses_due.tbl_licenses_due.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Delete_Licenses_Due_Data', function (req, res) {
  licenses_due.tbl_licenses_due.remove({_id : req.body.data._id});
  res.status(201).json("success");
});
// ***************Covid_Attendance*************
app.post('/Add_Covid_Attendance_Data', function (req, res) {

  for (i in req.body.data) {
    var covid_atten = covid_attendance.tbl_covid_attendance.find({ "d_year": req.body.data[i].d_year,"n_ucen": req.body.data[i].n_ucen});
    if (covid_atten.length > 0) {
      covid_attendance.tbl_covid_attendance.remove({ "s_licenses": req.body.data[i].s_licenses});;
    }
    covid_attendance.tbl_covid_attendance.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/Covid_Attendance_Data_ById', function (req, res) {

    var covid_atten = covid_attendance.tbl_covid_attendance.find({_id : req.body.id});

  res.status(201).json(covid_atten);
});

app.post('/Update_Covid_Attendance_Data', function (req, res) {

  var query = covid_attendance.tbl_covid_attendance.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = covid_attendance.tbl_covid_attendance.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Delete_Covid_Attendance_Data', function (req, res) {
  covid_attendance.tbl_covid_attendance.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//---------------------------------Asmita----------------------------------------------
//------------------------------------engagement---------------------------------------------/

app.post('/EngagementtimeData', function (req, res) {

  for (i in req.body.data) {
    var Engagement = engagement.tbl_hc_engagement.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_engagement_init_name": req.body.data[i].s_engagement_init_name });
    if (Engagement.length > 0) {
      engagement.tbl_hc_engagement.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_engagement_init_name": req.body.data[i].s_engagement_init_name });
    }
    engagement.tbl_hc_engagement.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/engagementDataById', function (req, res) {

    var Engagement = engagement.tbl_hc_engagement.find({_id : req.body.id});

  res.status(201).json(Engagement);
});

app.post('/UpdateengagementData', function (req, res) {

  var query = engagement.tbl_hc_engagement.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = engagement.tbl_hc_engagement.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/DeleteengagementData', function (req, res) {
  engagement.tbl_hc_engagement.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//----------------------------- Internal filling of vacancies -------------------------------------------/

app.post('/ADDInternal_vacanciesData', function (req, res) {

  for (i in req.body.data) {
    var Vacancies = vacancies.tbl_hc_InternalVacancies.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_engagement_init_name": req.body.data[i].s_engagement_init_name });
    if (Vacancies.length > 0) {
      vacancies.tbl_hc_InternalVacancies.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_engagement_init_name": req.body.data[i].s_engagement_init_name });
    }
    vacancies.tbl_hc_InternalVacancies.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/Internal_vacanciesDataById', function (req, res) {

    var Vacancies = vacancies.tbl_hc_InternalVacancies.find({_id : req.body.id});

  res.status(201).json(Vacancies);
});

app.post('/UpdateInternalVacanciesData', function (req, res) {

  var query = vacancies.tbl_hc_InternalVacancies.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = vacancies.tbl_hc_InternalVacancies.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/DeleteInternalVacanciesData', function (req, res) {
  vacancies.tbl_hc_InternalVacancies.remove({_id : req.body.data._id});
  res.status(201).json("success");
});
//------------------------------------CDP Status---------------------------------------------/

app.post('/ADDcdpstatusData', function (req, res) {

  for (i in req.body.data) {
    var CDP = cdpstatus.tbl_hc_cdpstatus.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_countryunit_name": req.body.data[i].s_countryunit_name });
    if (CDP.length > 0) {
      cdpstatus.tbl_hc_cdpstatus.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_countryunit_name": req.body.data[i].s_countryunit_name });
    }
    cdpstatus.tbl_hc_cdpstatus.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/cdpstatusDataById', function (req, res) {

    var CDP = cdpstatus.tbl_hc_cdpstatus.find({_id : req.body.id});

  res.status(201).json(CDP);
});

app.post('/UpdatecdpstatusData', function (req, res) {

  var query = cdpstatus.tbl_hc_cdpstatus.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = cdpstatus.tbl_hc_cdpstatus.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/DeletecdpstatusData', function (req, res) {
  cdpstatus.tbl_hc_cdpstatus.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//--------------------------------------- SDEX DOCUMENTATION ---------------------------------------/

app.post('/ADDsdexdocData', function (req, res) {

  for (i in req.body.data) {
    var SdexDoc = sdexdoc.tbl_hc_sdexdoc.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_legal_other_details": req.body.data[i].s_legal_other_details });
    if (SdexDoc.length > 0) {
      sdexdoc.tbl_hc_sdexdoc.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_legal_other_details": req.body.data[i].s_legal_other_details });
    }
    sdexdoc.tbl_hc_sdexdoc.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/sdexdocDataById', function (req, res) {

    var SdexDoc = sdexdoc.tbl_hc_sdexdoc.find({_id : req.body.id});

  res.status(201).json(SdexDoc);
});

app.post('/UpdatesdexdocData', function (req, res) {

  var query = sdexdoc.tbl_hc_sdexdoc.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = sdexdoc.tbl_hc_sdexdoc.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/DeletesdexdocData', function (req, res) {
  sdexdoc.tbl_hc_sdexdoc.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//-------------------------------------- Engage 18 action status -----------------------------------/
app.post('/ADDengagestatusData', function (req, res) {

  for (i in req.body.data) {
    var EngageStatus = engageStatus.tbl_hc_engage_18_actionstatus.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dimension_driver": req.body.data[i].s_dimension_driver });
    if (EngageStatus.length > 0) {
      engageStatus.tbl_hc_engage_18_actionstatus.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_dimension_driver": req.body.data[i].s_dimension_driver });
    }
    engageStatus.tbl_hc_engage_18_actionstatus.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/engagestatusDataById', function (req, res) {

    var EngageStatus = engageStatus.tbl_hc_engage_18_actionstatus.find({_id : req.body.id});

  res.status(201).json(EngageStatus);
});

app.post('/UpdateengagestatusData', function (req, res) {

  var query = engageStatus.tbl_hc_engage_18_actionstatus.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = engageStatus.tbl_hc_engage_18_actionstatus.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/DeleteengagestatusData', function (req, res) {
  engageStatus.tbl_hc_engage_18_actionstatus.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

//---------------------------------- Ganesh ---------------------------------------

/******************************* skill matric summary ***********************************/
app.post('/Addskill_matrix_summary', function (req, res) 
{

  for (i in req.body.data) {
    var skill_matrix_sum = skill_matrix_summary.tbl_skill_matrix_summary.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_country": req.body.data[i].s_country });
    if (skill_matrix_sum.length > 0) 
    {
      skill_matrix_summary.tbl_skill_matrix_summary.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_country": req.body.data[i].s_country });
    }
    skill_matrix_summary.tbl_skill_matrix_summary.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/skill_matrix_summary_By_id', function (req, res) {

    var head_cnt = head_count.tbl_skill_matrix_summary.find({_id : req.body.id});

  res.status(201).json(head_cnt);
});

app.post('/update_skill_matrix_summary_By_id', function (req, res) {

  var query = head_count.tbl_skill_matrix_summary.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = head_count.tbl_skill_matrix_summary.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Delete_skill_matrix_summary', function (req, res) {
  head_count.tbl_skill_matrix_summary.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

/* ********************************Skill Matrix MAchinewise*************************** */
app.post('/Addskill_matrix_machinwise', function (req, res) 
{

  for (i in req.body.data) {
    var skill_matrix_sum = skill_matrix_machinwise.tbl_skill_Matrix_machineWise.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_machin": req.body.data[i].s_machin });
    if (skill_matrix_sum.length > 0) 
    {
      skill_matrix_machinwise.tbl_skill_Matrix_machineWise.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_machin": req.body.data[i].s_machin });
    }
    skill_matrix_machinwise.tbl_skill_Matrix_machineWise.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/skill_matrix_machinewise_By_id', function (req, res) {

    var matrix_machinewise_By_id = skill_matrix_machinwise.tbl_skill_Matrix_machineWise.find({_id : req.body.id});

  res.status(201).json(matrix_machinewise_By_id);
});

app.post('/update_skill_matrix_machinewise_By_id', function (req, res) {

  var query = skill_matrix_machinwise.tbl_skill_Matrix_machineWise.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = skill_matrix_machinwise.tbl_skill_Matrix_machineWise.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Delete_skill_matrix_machinewise', function (req, res) {
  skill_matrix_machinwise.tbl_skill_Matrix_machineWise.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

/*************************************** LEGATRIX DATA ***********************************************/
app.post('/AddLegatrixData', function (req, res) 
{

  for (i in req.body.data) {
    var legatrix_data = legatrix_Data.tbl_Legatrix_Data.find({ "s_month": req.body.data[i].s_month});
    if (legatrix_data.length > 0) 
    {
      legatrix_Data.tbl_Legatrix_Data.remove({ "s_month": req.body.data[i].s_month });
    }
    legatrix_Data.tbl_Legatrix_Data.save(req.body.data[i]);
  }

  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/Delete_Legatrix_data', function (req, res) {
  legatrix_Data.tbl_Legatrix_Data.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

app.post('/legatrix_data_By_id', function (req, res) {

    var head_cnt = legatrix_Data.tbl_Legatrix_Data.find({_id : req.body.id});

  res.status(201).json(head_cnt);
});

app.post('/update_legatrix_data_By_id', function (req, res) {

  var query = legatrix_Data.tbl_Legatrix_Data.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = legatrix_Data.tbl_Legatrix_Data.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

/************************************  key note delivery****************************************** */
app.post('/AddKeyDeliveryData', function (req, res) 
{

  for (i in req.body.data) {
    var KeyDeliveryData = key_deliver_next_month.Key_Deliverables_Next_Month.find({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_department": req.body.data[i].s_department});
    if (KeyDeliveryData.length > 0) 
    {
      key_deliver_next_month.Key_Deliverables_Next_Month.remove({"year":req.body.data[i].year, "s_month": req.body.data[i].s_month, "n_plant":req.body.data[i].plant, "s_department": req.body.data[i].s_department });
    }
    key_deliver_next_month.Key_Deliverables_Next_Month.save(req.body.data[i]);
  }
  res.status(201).json("success");
  //res.json(db.todos.save(req.body));
});

app.post('/key_delivrable_nextmonth_DataById', function (req, res) {

    var head_cnt = key_deliver_next_month.Key_Deliverables_Next_Month.find({_id : req.body.id});

  res.status(201).json(head_cnt);
});

app.post('/UpdatekeydeliveryData', function (req, res) {

  var query = key_deliver_next_month.Key_Deliverables_Next_Month.findOne({ _id: req.body.data._id });
  
   
  var dataToBeUpdate = req.body.data;
   
  var options = {
     multi: false,
     upsert: false
  };
   
  var updated = key_deliver_next_month.Key_Deliverables_Next_Month.update(query, dataToBeUpdate, options);
  console.log(updated); // { updated: 1, inserted: 0 }
  
  res.status(201).json("success");
});

app.post('/Delete_keyDeleveryData', function (req, res) {
  key_deliver_next_month.Key_Deliverables_Next_Month.remove({_id : req.body.data._id});
  res.status(201).json("success");
});

/**-------------------------------------- HUMAN CAPITAL END ----------------------------------------- */
/**-------------------------------------- RMDM START ----------------------------------------- */


app.get('/rmdm_main', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/rmdm/views/rmdm_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/rmdm_main?', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/rmdm/views/rmdm_main.html');//Overtime_Requistion
  } else {
    res.sendfile('./public/index.html');
  }
})

/**--------------------------------------  RMDM END ----------------------------------------- */


//---------------------------------------------------code END-----------------------//


// CL updation form 

var clRoutes = require('./routes/clController/clRoutes'); //for cl route
app.use('/cl', clRoutes);//route for cl process
app.get('/cl-form', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/CL_Update/views/cl-form.html');
  } else {
    res.sendfile('./public/index.html');
  }
})
app.get('/cl-report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/CL_Update/views/cl-report.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.get('/log/auth?', function (req, res) {
  sess = req.session;
  console.log(req);

  // get url parameters
  const uid = req.query.uid
  const pass = req.query.pass
  if (uid === "what" && pass === 'show_me_the_log') {
    res.redirect('sftp://root@192.168.10.63/var/log/messages');
  } else {
    res.send("You have enter Wrong Input.")
  }
});





// cni lp datatabse
 
var cnilproute = require('./routes/cnilpController/cnilpRoutes');
app.use('/cni_lp_api', cnilproute); 
app.get('/cni-lp-list', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/CNI_LP/views/cni-lp-list.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/cni_lp_menu', function (req, res) {
  // sess = req.session;
  // if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/CNI_LP/views/cni_lp_menu.html');
  // } else {
  //     res.redirect('/bpmn');
  // }
})

app.get('/cni-lp-form', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/CNI_LP/views/cni-lp-form.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/cni-lp-testings?', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/CNI_LP/views/cni-lp-testings.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

//summry
app.get('/cni-lp-mat-summry-report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/CNI_LP/views/summry-report.html');
   } else {
 res.sendfile('./public/index.html');
   }
})
//for graph
app.get('/cni_lp_report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/CNI_LP/views/cni_lp_graph.html');
   } else {
   res.redirect('/bpmn');
   }
})
// for approval
app.get('/cni-lp-appoval?', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/CNI_LP/views/cni-lp-approval.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


app.post('/cni_lp_bt_file_uploading', function (req, res) { // used
  try {
    var form = new formidable.IncomingForm();
    var datetime = Date.now();
    var file_new_name = '';
    arrayVals = [], files = [],
      fileSize = [], fieldss = {};
    form.uploadDir = path.join(__dirname, './uploads/cni_lp_bt/');
    form.parse(req);
    form.once('error', () => {
      res.status(500).json({
        "code": 500,
        "status": 500,
        "mess": "Error !",
        "err_mess": `Error Uploading file.`
      });
    });

    form.on('fileBegin', (filename, file) => {
      file_new_name = dbValidation.filename_with_symbol(datetime + "_" + file.name);
      file.path = form.uploadDir + file_new_name
      if (file.size > 10000000) {
        dbValidation.delete_file(form.uploadDir, file_new_name);
        console.log('Size is more then 10 mb.');
        res.status(500).json({ "code": 500, "status": 500, "mess": "Error !", "err_mess": `${file.name} = Size is more then 10 mb.` });
        return;
      }
      files.push({
        "ogi_name": file.name,
        "new_name": file_new_name,
        "path": '/cni_lp_bt',
      })
    });

    form.on('file', (filename, file) => {
      form.emit('data', { name: 'file', key: filename, value: file });
    });

    form.on('field', (fieldName, fieldValue) => {
      fieldss[fieldName] = fieldValue;
    });

    form.once('end', () => {
      var Obj = { queryString: "", arr: [] }
      if (fieldss['n_bt_id']) { 
      } else {
        Obj.queryString = `INSERT INTO tbl_cni_lp_bt (s_path,s_created_by,n_lp_id,s_wvtr_og_file_name, s_wvtr_new_file_name, s_otr_og_file_name_1,  s_otr_new_file_name_1, s_otr_og_file_name_2, s_otr_new_file_name_2)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        Obj.arr.push('/cni_lp_bt',fieldss['s_created_by_bt'],fieldss['lp_id']);
      }

      for (let i = 0; i < files.length; i++) {
        const element = files[i];
        if (fieldss['report_seq'] == "1") {
          if (fieldss['n_bt_id']) {
            Obj.queryString = `update tbl_cni_lp_bt set s_wvtr_og_file_name=?, s_wvtr_new_file_name=?,s_updated_by=? where n_bt_id=?`;
            Obj.arr.push(element.ogi_name, element.new_name,fieldss['s_created_by_bt'], fieldss['n_bt_id'])
          } else {
            Obj.arr.push(element.ogi_name, element.new_name, '', '', '', '')
          }
        } else if (fieldss['report_seq'] == "2") {
          if (fieldss['n_bt_id']) {
            Obj.queryString = `update tbl_cni_lp_bt set s_otr_og_file_name_1=?,  s_otr_new_file_name_1=?,s_updated_by=?  where n_bt_id=?`;
            Obj.arr.push(element.ogi_name, element.new_name,fieldss['s_created_by_bt'], fieldss['n_bt_id'])
          } else {
            Obj.arr.push('', '', element.ogi_name, element.new_name, '', '')
          }

        } else if (fieldss['report_seq'] == "3") {
          if (fieldss['n_bt_id']) {
            Obj.queryString = `update tbl_cni_lp_bt set s_otr_og_file_name_2=?, s_otr_new_file_name_2=?,s_updated_by=?  where n_bt_id=?`;
            Obj.arr.push(element.ogi_name, element.new_name,fieldss['s_created_by_bt'], fieldss['n_bt_id'])
          } else {
            Obj.arr.push('', '', '', '', element.ogi_name, element.new_name)
          }

        } else {
          dbValidation.delete_file(form.uploadDir, file_new_name);
          console.log('No file uplaoded');  
         return res.status(500).json({ "code": 500, "mess": "Error !", "err_mess": `${file_new_name} = File is not uploaded.` });
        }
      }

      con.query(Obj.queryString, Obj.arr, function (err, results) {
        if (err) {
          return res.status(500).json({ "code": 500, err_mess: err.message });
        } else {
          return res.status(200).json({ data: results, message: "Success" });
        }
      });
    });
  } catch (error) {
    return res.status(500).json({ err_mess: error });
  }
});



app.get('/lot_comp_report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/CNI_LP/views/lot_comp_report.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/mat_comp_graph', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/CNI_LP/views/cni_lp_mat_comp_graph.html');
  } else {
      res.redirect('/bpmn');
  }

})

app.get('/cni_lp_mat_analtics_report', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/CNI_LP/views/cni_lp_mat_analtics_report.html');
  } else {
   res.sendfile('./public/index.html');
  }
})

app.post('/api/cni_lp_form_dsc_child', function (req, res) {
  try {
    var form = new formidable.IncomingForm();
    var datetime = Date.now();
    var file_new_name = '';
    arrayVals = [], files = [],
      fileSize = [], fieldss = {};
    form.uploadDir = path.join(__dirname, './uploads/cni_lp_dsc/');
    form.parse(req);
    form.once('error', () => {
      res.status(500).json({
        "code": 500,
        "status": 500,
        "mess": "Error !",
        "err_mess": `Error Uploading file.`
      });
    });

    form.on('fileBegin', (filename, file) => {
      file_new_name = dbValidation.filename_with_symbol(datetime + "_" + file.name);
      file.path = form.uploadDir + file_new_name
      if (file.size > 10000000) {
        dbValidation.delete_file(form.uploadDir, file_new_name);
        console.log('Size is more then 10 mb.');
        res.status(500).json({ "code": 500, "status": 500, "mess": "Error !", "err_mess": `${file.name} = Size is more then 10 mb.` });
        return;
      }
      files.push({
        "ogi_name": file.name,
        "new_name": file_new_name,
        "path": '/cni_lp_dsc',
      })
    });

    form.on('file', (filename, file) => {
      form.emit('data', { name: 'file', key: filename, value: file });
    });

    form.on('field', (fieldName, fieldValue) => {
      fieldss[fieldName] = fieldValue;
    });

    form.once('end', () => { 
      var obj = { queryString: "", arr: [] };
      obj.queryString =`INSERT INTO tbl_cni_lp_dsc_child (s_col_1,s_col_2,s_col_3,s_file_new_name,s_file_ogi_name,s_path,n_dsc_id,s_type) values(?,?,?,?,?,?,?,?)`; 
     //if(fieldss.n_dsc_id_1){
      fieldss.n_dsc_id = fieldss.n_dsc_id_1 || fieldss.n_dsc_id_2 || fieldss.n_dsc_id_3 || fieldss.n_dsc_id_4;
     //}else
      obj.arr=[dbValidation.check_string_val(fieldss.s_col_1,''),dbValidation.check_string_val(fieldss.s_col_2,''),dbValidation.check_string_val(fieldss.s_col_3,''),files[0].new_name,files[0].ogi_name,files[0].path,dbValidation.check_string_val(fieldss.n_dsc_id,0),dbValidation.check_string_val(fieldss.add_data,'DSC')];
      con.query(obj.queryString, obj.arr, function (err, results) {
        if (err) {
          dbValidation.delete_file(form.uploadDir, files[0].new_name);
          return res.status(500).json({ "code": 500, err_mess: err.message });
        } else {
          return res.status(200).json({ data: results, message: "Success" });
        }
      });
    });
  } catch (error) {
    return res.status(500).json({ err_mess: error });
  }
})


/* ***************************************** shweta code  ************************************************* */

app.get('/idea_discussion_list', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Idea_discussion/views/contri_list.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/new-idea', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Idea_discussion/views/contributor.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/idea_discussion/:id', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Idea_discussion/views/contributor.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/pending_idea', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/Idea_discussion/views/pending_idea.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

var ideaDisscPath = path.join(__dirname, './public/Idea_doc'); // Register the upload path
fss.ensureDir(ideaDisscPath); // Make sure that he upload path exits

app.post('/uploadFileIdea', function (req, res) {

  var fields = {};
  var query = '';
  files = [],
    fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
    console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    file.on('data', function (data) {
      //console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      fileSize.push(data.length)
    });

    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Idea_doc', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(ideaDisscPath, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      var data = files;
      if (query == '') {
        query += "insert into tbl_idea_temp_attachments(s_ogi_name,s_new_name,s_path,s_created_by,s_created_date,s_file_description)values(?,?,?,?,now(),?);"; 
        arr= [data[0].oginame,data[0].name,data[0].path,fields.creter_nm,fields.s_file_desc];
        con.query(query,arr, function (error, results) {
          try {
            if (error) {
              res.status(500).json({ "messgg": "Failed" });
            } else {

              res.status(200).json({ results, mess: "Success" });
            }
          } catch (err) {
            console.log("Json Error : " + err);
            res.status(500).json({ "mess": "Failed" });
          }
        });
      }
    });
  });
});

//DOE
app.get('/DOE',function (req,res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/DOE/views/doe_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
});

app.get('/DOE_main?:id',function(req,res){
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/DOE/views/doe_frame.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/DOE-srd?:id',function(req,res){
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/DOE/views/doe_main.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/final_doe?:id',function(req,res){
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/DOE/views/doe_print.html');
  } else {
    res.sendfile('./public/index.html');
  }
})

app.get('/gen-doe?:id',function(req,res){
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/DOE/views/genrate.html');
  } else {
    res.sendfile('./public/index.html');
  }
})


// ------------------------------- phoenix-project-list --------------------------------------------- //
app.get('/phoenix-project-list', function (req, res) {
  // sess = req.session;
  // if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Phoenix/views/phoenix-project-list.html');
  // } else {
  //   res.redirect("/login");
  // }
});
app.get('/phoenix-project-new', function (req, res) {
  // sess = req.session;
  // if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Phoenix/views/phoenix-project-form.html');
  // } else {
  //   res.redirect("/login");
  // }
});
app.get('/phoenix-project/edit', function (req, res) {
  // sess = req.session;
  // if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Phoenix/views/phoenix-project-form.html');
  // } else {
  //   res.redirect("/login");
  // }
});

app.get('/phoenix-report',function(req,res){
     //sess = req.session;
     //if (sess.user_name && sess.pass) {
      res.sendfile('./public/views/Phoenix/views/phoenix-project-report.html');
     //} else {
       // res.redirect("/login");
     //}
})


/**-----------------------PI Evaluation Start------------------------------------*/

app.get('/PI_evaluation', function (req, res){
  //sess = req.session;
  //if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/PI_Evaluation/views/evaluation-form.html');
     //} else {
       //res.redirect("/login");
    //}
})


app.get('/Activity_Reviewer', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/Activity_Reviewer.html');
  } else {
      res.sendfile('./public/index.html');

  }
});

app.get('/mainAccountpg', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/mainAccountDigitalization.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/summary', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/summary.html');
  } else {
       res.sendfile('./public/index.html');
  }
});
app.get('/provisionList', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) 
  {
  res.sendfile('./public/views/Account_Digitalization/views/accountProvisionlist.html');
  // accountsdigitalization.html
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/HO_checklist', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) 
  {
  res.sendfile('./public/views/Account_Digitalization/views/HO_checklist.html');
  // accountsdigitalization.html
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/accountActivity', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/accountsdigitalization.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/category_master', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/category_master.html');
  } else {
        res.sendfile('./public/index.html');
  }
});

app.get('/activity_master', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/activity_master.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/mapping_master', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/mapping_master.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/accountActivity?:status', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/accountsdigitalization.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/HO_checklist?:status', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/HO_checklist.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

app.get('/HeaderMaster', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/header_master.html');
  } else {
      res.sendfile('./public/index.html');
  }
});

app.get('/sop_master', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/Account_Digitalization/views/sop.html');
  } else {
       res.sendfile('./public/index.html');
  }
});

/*--------------------------------SOP File Upload ---------------------------------------------*/ 

app.post('/sop_uploadfile', function (req, res) {
  try {
    var files = [], fields = {};
    var form = new formidable.IncomingForm();
      
    var uploadss = './uploads/SOP_files';
    if (!fs.existsSync(uploadss)) {
      fs.mkdirSync(uploadss);
    }
    
    form.uploadDir = './uploads/SOP_files';
    form.multiples = true;
    form.on('file', function (name, file) {
      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm, (err) => {
        if (err) {
          console.log(err)
        }
        else {
        }
      });
      files.push({ name: filenm, path: '/SOP_files', oginame: replaceName });
    })

    form.on('field', function (name, field) {
      fields[name] = field;
    })

    form.on('end', function () {
      AccoutCtrl.sop_file_save(req, res , files , fields);
    });


    form.parse(req);


  } catch (err) {
    console.log(err)
  }

});
/*--------------------------------SOP File Upload ---------------------------------------------*/ 


app.get('/pi_report', function (req, res){
  //sess = req.session;
   //if (sess.user_name && sess.pass) {
    res.sendfile('./public/views/PI_Evaluation/views/pi_report1.html');
     //} else {
       //res.redirect("/login");
     //}
})
/**-----------------------PI Evaluation End------------------------------------*/

/* --------------------------------------- CNI_Module-------------------------------------- */

app.get('/CNI_Module', function (req, res) {
  sess = req.session;
  // if (sess.user_name && sess.pass) {
  res.sendfile('./public/views/CNI_Module/cni_module.html');
  // } else {
    // res.redirect("/login");
  // }
});
/**-----------------------CNI_Module------------------------------------*/

/*Meeting Management System*/

app.get('/meet-SOP',function(req,res){
  sess = req.session;
  if (sess.user_name && sess.pass) {
   res.sendfile('./public/views/meets_SOP/views/meets_create.html');
  } else {
     res.sendfile('./public/index.html');
  }
});

app.get('/meet?:id',function(req,res){
  sess = req.session;
  if (sess.user_name && sess.pass) {
   res.sendfile('./public/views/meets_SOP/views/meets_create.html');
  } else {
     res.sendfile('./public/index.html');
  }
});

app.get('/list_meeting',function(req,res){
  sess = req.session;
  if (sess.user_name && sess.pass) {
   res.sendfile('./public/views/meets_SOP/views/meets_list.html');
  } else {
     res.sendfile('./public/index.html');
  }
});

// Log Mangment 

app.get('/NEWlog-mangmnt', function (req, res) {
    sess = req.session;
    if (sess.user_name && sess.pass) {
        res.sendfile('./public/CNI/views/newLogManagment.html');
    }
});

app.post('/db/get_logs', function (req, res) {
    try {

        let directory_name = path.join(__dirname, './diskdb');
        // Open the directory
        let openedLogDir = fs.opendirSync(directory_name);
        let response = [];
        let arr_file;
        let filesLeft = true;
        while (filesLeft) {
            // Read a file as fs.Dirent object
            let fileDirent = openedLogDir.readSync();
            // If readSync() does not return null
            // print its filename
            if (fileDirent != null) {
                // console.log("Name:", fileDirent.name);
                if (path.extname(fileDirent.name) === '.json') {
                    var extension = path.extname(fileDirent.name);
                    var datetime = fileDirent.name.replace(path.extname(fileDirent.name), ''); // datetime
                    full_filepath = directory_name + '/' + fileDirent.name;
                    let file_data = fs.readFileSync(full_filepath, 'utf8');
                    // arr_file.push(file_data)
                    arr_file = file_data;
                    // response.push({
                    //   name: fileDirent.name,
                    //   extension,
                    //   fileSizeInBytes,
                    //   datetime
                    // });
                }
            } else {
                // If the readSync() returns null
                // stop the loop
                filesLeft = false;
                openedLogDir.close();
                res.status(200).json({
                    "status": 200,
                    "mess": "Success !",
                    "mess_body": "Backup files Found",
                    data: arr_file
                });
                break;

            };
        }
    } catch (error) {
        res.status(500).json({
            "code": 500,
            "status": 500,
            "mess": "Error !",
            "mess_body": "Server side Error."
        });
    }

});


app.post('/uploadModal_files', function (req, res) {
  try {
    var files = [], fields = {};
    var form = new formidable.IncomingForm();
  
    form.uploadDir = './public/pheonix_files';
    if (!fs.existsSync(form.uploadDir)) 
    {
      fs.mkdirSync(form.uploadDir);
    }
    form.multiples = true;
    form.on('file', function (name, file) {
      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm, (err) => {
        if (err) {
          console.log(err)
        }
        else {
        }
      });
      files.push({ name: filenm, path: '/pheonix_files', oginame: replaceName });
    })
    
    form.on('field', function (name, field) {
      fields[name] = field;
    })

    form.on('end', function () {
           phoenixController.file_save( req, res, files, fields);
    });     
   
    
    form.parse(req);


  } catch (err) {
    console.log(err)
  }

});


var meetDisscPath = path.join(__dirname, './public/Meeting_Doc'); // Register the upload path
fss.ensureDir(meetDisscPath); // Make sure that he upload path exits

app.post('/meet_file', function (req, res)  {

  var fields = {};
  var query = '';
  files = [],
    fileSize = [];
  req.pipe(req.busboy); // Pipe it trough busboy

  req.busboy.on('field', function (fieldname, val, fieldnameTruncated, valTruncated, encoding, mimetype) {
    console.log('Field [' + fieldname + ']: value: ' + val);
    fields[fieldname] = val;
  });

  req.busboy.on('file', (fieldname, file, filename) => {
    file.on('data', function (data) {
      //console.log('File [' + fieldname + '] got ' + data.length + ' bytes');
      fileSize.push(data.length)
    });
    console.log(filename);

    var replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    var filenm = date + '_' + replaceName;

    // Create a write stream of the new file
    files.push({ name: filenm, path: '/Meeting_Doc', oginame: replaceName });
    const fstream = fs.createWriteStream(path.join(meetDisscPath, filenm));
    // Pipe it trough
    file.pipe(fstream);

    // On finish of the upload
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      var data = files;
      if (query == '') {
        if(fields.diff != undefined && fields.point_file_id == undefined){
          query += "insert into tbl_meet_file_attachment(s_old_file_name,s_new_file_name,s_file_path,s_uploaded_by,n_meet_id,s_file_uid)values('" + data[0].oginame + "','" + data[0].name + "','" + data[0].path + "','" + fields.creter_nm + "','"+fields.meet_id+"',md5(uuid()));";
        } else {
          query += "insert into tbl_meet_file_attachment(s_old_file_name,s_new_file_name,s_file_path,s_uploaded_by,n_meet_points_id,s_file_uid)values('" + data[0].oginame + "','" + data[0].name + "','" + data[0].path + "','" + fields.creter + "','"+fields.point_file_id+"',md5(uuid()));";
        }
           
        con.query(query, function (error, results) {
          try {
            if (error) {
              res.status(500).json({ "messgg": "Failed" });
	      console.log(error);
            } else {
              if(fields.diff == undefined){
                res.status(200).json({ point_id : fields.point_file_id, mess: "Success" });
              } else {
                res.status(200).json({ results, mess: "Success" });
              }
            }
          } catch (err) {
            console.log("Json Error : " + err);
            res.status(500).json({ "mess": "Failed" });
          }
        });
      } 
    });
  });
});


/*Meeting Management System End*/


app.get('/rm_categories?',function(req,res){
  sess = req.session;
  if(sess.user_name && sess.pass){
    res.sendfile('./public/views/CNI_LP/views/cni_lp_rm.html');
  } else {
    res.redirect('./login');
  }
});

app.post('/api/cni_lp_form_rm_child', function (req, res) {
  try {
    var form = new formidable.IncomingForm();
    var datetime = Date.now();
    var file_new_name = '';
    arrayVals = [], files = [],
      fileSize = [], fieldss = {};
    form.uploadDir = path.join(__dirname, './uploads/cni_lp_rm/');
    form.parse(req);
    form.once('error', () => {
      res.status(500).json({
        "code": 500,
        "status": 500,
        "mess": "Error !",
        "err_mess": `Error Uploading file.`
      });
    });

    form.on('fileBegin', (filename, file) => {
      file_new_name = dbValidation.filename_with_symbol(datetime + "_" + file.name);
      file.path = form.uploadDir + file_new_name
      if (file.size > 10000000) {
        dbValidation.delete_file(form.uploadDir, file_new_name);
        console.log('Size is more then 10 mb.');
        res.status(500).json({ "code": 500, "status": 500, "mess": "Error !", "err_mess": `${file.name} = Size is more then 10 mb.` });
        return;
      }
      files.push({
        "ogi_name": file.name,
        "new_name": file_new_name,
        "path": '/cni_lp_rm',
      })
    });

    form.on('file', (filename, file) => {
      form.emit('data', { name: 'file', key: filename, value: file });
    });

    form.on('field', (fieldName, fieldValue) => {
      fieldss[fieldName] = fieldValue;
    });

    form.once('end', () => { 
      var obj = { queryString: "", arr: [] };
      if(fieldss.add_data == 'ASH'){
        obj.queryString =`INSERT INTO tbl_cni_lp_rm_child (s_col_1,s_col_2,s_col_3,s_col_4,s_col_5,s_col_6,s_col_7,n_rm_id,s_type) values(?,?,?,?,?,?,?,?,?)`; 
        fieldss.n_rm_id = fieldss.n_rm_id_1 || fieldss.n_rm_id_2 || fieldss.n_rm_id_3 || fieldss.n_rm_id_4;

        obj.arr=[dbValidation.check_string_val(fieldss.s_col_1,''),
        dbValidation.check_string_val(fieldss.s_col_2,''),
        dbValidation.check_string_val(fieldss.s_col_3,''),
        dbValidation.check_string_val(fieldss.s_col_4,''),
        dbValidation.check_string_val(fieldss.s_col_5,''),
        dbValidation.check_string_val(fieldss.s_col_6,''),
        dbValidation.check_string_val(fieldss.s_col_7,''),dbValidation.check_string_val(fieldss.n_rm_id,0),
        dbValidation.check_string_val(fieldss.add_data,'RM')];
      } else {
        obj.queryString =`INSERT INTO tbl_cni_lp_rm_child (s_col_1,s_col_2,s_col_3,s_col_4,s_col_5,s_col_6,s_col_7,s_file_new_name,s_file_ogi_name,s_path,n_rm_id,s_type) values(?,?,?,?,?,?,?,?,?,?,?,?)`; 
   
        fieldss.n_rm_id = fieldss.n_rm_id_1 || fieldss.n_rm_id_2 || fieldss.n_rm_id_3 || fieldss.n_rm_id_4;
        
        obj.arr=[dbValidation.check_string_val(fieldss.s_col_1,''),
        dbValidation.check_string_val(fieldss.s_col_2,''),
        dbValidation.check_string_val(fieldss.s_col_3,''),
        dbValidation.check_string_val(fieldss.s_col_4,''),
        dbValidation.check_string_val(fieldss.s_col_5,''),
        dbValidation.check_string_val(fieldss.s_col_6,''),
        dbValidation.check_string_val(fieldss.s_col_7,''),dbValidation.check_string_val(files[0].new_name, ''),dbValidation.check_string_val(files[0].ogi_name, ''),dbValidation.check_string_val(files[0].path,''),
        dbValidation.check_string_val(fieldss.n_rm_id,0),
        dbValidation.check_string_val(fieldss.add_data,'RM')];
      }
      con.query(obj.queryString, obj.arr, function (err, results) {
        if (err) {
          dbValidation.delete_file(form.uploadDir, files[0].new_name);
          return res.status(500).json({ "code": 500, err_mess: err.message });
        } else {
          return res.status(200).json({ data: results,s_type: fieldss.add_data ,message: "Success" });
        }
      });
    });
  } catch (error) {
    return res.status(500).json({ err_mess: error });
  }
});

//log Management
app.get('/log_manage',function(req,res){
  if(req.session.user_name && req.session.pass){
    res.sendfile('./public/views/log_management/views/log_management.html');
  } else {
    res.redirect('../public/index.html');
  }
})

// regulatory dashboard routing
app.get("/regulatory_dash_old", function (req,res) {
  var d = Date.now();
  let dd = '',mm = '', yyyy = '',dat = '';
var ts='';
  ts=new Date(new Date().toString().split('GMT')[0]+' UTC').toISOString().replace("T"," ").substring(0, 19);


  /*dd = d.getDate();
  mm = d.getMonth() + 1;
  yyyy = d.getFullYear();

  dat = mm+'/'+dd+'/'+yyyy;*/

    if (req.session.user_name) {
      var article = {
        user_name:req.session.user_name,
        dept:req.session.dept,
        url:req.url,
        cni_hed:sesss[0].N_CNI == 1 ? 'Authorized Head' : 'User',
        authorization : sesss[0].n_cni_regulatory == '0:1' || sesss[0].n_cni_regulatory == '1:1' ? 'Authorized User' : 'Unauthorized User',
        ip:req.connection.remoteAddress,
        location:req.session.loc,
        method:req.method,
        time_stamp: d,
        region : req.session.region,
      	year:extraCode.getFiscalYear(),
        flag:1,
        date:dat,
        message: 'Access Succeed', 
      }
      reg_log.log.save(article);
      console.log('Access Successed');
      res.redirect('/cni-workflow#/regulatory_dashboard');
    } else {
      var article = {
        user_name:req.session.user_name,
        dept:req.session.dept,
        url:req.url,
        //cni_hed:sesss[0].N_CNI == 1 ? 'CNI HEAD' : 'USER',
        //authorization : sesss[0].n_cni_regulatory == '0:1' || sesss[0].n_cni_regulatory == '1:1' ? 'Authorized User' : 'Unauthorized user',
        ip:req.connection.remoteAddress,
        method:req.method,
        time_stamp: d,
        flag:0,
	year:extraCode.getFiscalYear(),
        date:dat,
        message:'Try to enter in Regulatory Dashboard but not success'
      }
      reg_log.log.save(article);
      console.log('Access Denied')
      res.sendfile('./public/index.html');
    }
})

/*****-------------------------------------Intreame file upload-----------------------------------******/ 
app.post('/saveIntreameFile', function (req, res) {
  try {
    var files = [], fields = {};
    var form = new formidable.IncomingForm();

    form.uploadDir = './public/Intream_Doc';
    if (!fs.existsSync(form.uploadDir)) {
      fs.mkdirSync(form.uploadDir);
    }
    form.multiples = true;
    form.on('file', function (name, file) {
      var replaceName = file.name.replace(/ /g, "_");
      var filenm = Date.now() + '_' + replaceName;
      fs.rename(file.path, form.uploadDir + '/' + filenm, (err) => {
        if (err) {
          console.log(err)
        }
        else {
        }
      });
      files.push({ name: filenm, path: '/Intream_Doc', oginame: replaceName });
    })

    form.on('field', function (name, field) {
      fields[name] = field;
    })

    form.on('end', function () {
      // phoenixController.file_save(req, res, files, fields);
      streamCntr.intream_file_save(req, res, files, fields);
    });


    form.parse(req);


  } catch (err) {
    console.log(err)
  }

});

/*****-------------------------------------Intreame file upload-----------------------------------******/ 



//******************* log managment(regulatory) **************

app.get("/regulatory_dash", function (req, res) {
    var d = Date.now();
    let dd = '', mm = '', yyyy = '', dat = '';
var ts='';
  ts=new Date(new Date().toString().split('GMT')[0]+' UTC').toISOString().replace("T"," ").substring(0, 19);
    /*dd = d.getDate();
    mm = d.getMonth() + 1;
    yyyy = d.getFullYear();
  
    dat = mm+'/'+dd+'/'+yyyy;*/

    if (req.session.user_name) {
        var article = {
            user_name: req.session.user_name,
            dept: req.session.dept,
            url: req.url,
            cni_hed: sesss[0].N_CNI == 1 ? 'Authorized Head' : 'User',
            authorization: sesss[0].n_cni_regulatory == '0:1' || sesss[0].n_cni_regulatory == '1:1' ? 'Authorized User' : 'Unauthorized User',
            ip: req.connection.remoteAddress,
            location: req.session.loc,
            method: req.method,
            time_stamp: d,
            region: req.session.region,
            year: extraCode.getFiscalYear(),
            flag: 1,
            date: dat,
            message: 'Access Succeed',
        }

        var data2 =
        {
            "message":
            {
                USER: req.session.user_name,
                METHOD: req.method,
                IP: req.socket.remoteAddress,
                URL: req.url,
                DEPT: req.session.dept,
                LOCATION: req.session.loc,
                MESS: `Click on Regulatory Dashboard Module!`,
                "MESS_BODY": 'Action taken on Regulatory Dashboard',
                'ROLE': `NULL`,
            },
            'timestamp': ts,
            "level": "info",
            "label": "server.js"
        };;
        console.log('Access Successed');

        reg_log.regulatorylog.save(data2);

       // reg_log.log.save(article);
        console.log('Access Successed');
        res.redirect('/cni-workflow#/regulatory_dashboard');
    }
    else {
        var article = {
            user_name: req.session.user_name,
            dept: req.session.dept,
            url: req.url,
            //cni_hed:sesss[0].N_CNI == 1 ? 'CNI HEAD' : 'USER',
            //authorization : sesss[0].n_cni_regulatory == '0:1' || sesss[0].n_cni_regulatory == '1:1' ? 'Authorized User' : 'Unauthorized user',
            ip: req.connection.remoteAddress,
            method: req.method,
            time_stamp: d,
            flag: 0,
            year: extraCode.getFiscalYear(),
            date: dat,
            message: 'Try to enter in Regulatory Dashboard but not success'
        }

        var data2 = {
            "message": {
                USER: req.session.user_name,
                METHOD: req.method,
                IP: req.socket.remoteAddress,
                URL: req.url,
                DEPT: req.session.dept,
                LOCATION: req.session.loc,
                MESS: `Click on Regulatory Dashboard Module!`,
                "MESS_BODY": 'Action taken on Regulatory Dashboard',
                'ROLE': `NULL`,
            },
            'timestamp': ts,
            "level": "error",
            "label": "server.js"
        };
        console.log('Access Successed');

        reg_log.regulatorylog.save(data2);

       // reg_log.log.save(article);
        console.log('Access Denied')
        res.sendfile('./public/index.html');
    }
})

app.post('/log_data',function(req,res){
    var logData = '' , dateWise = [];
  if(req.session.user_name && req.session.pass){
    var query = {
      date: new Date(req.body.from_date).toLocaleDateString()
  }
   logData = reg_log.log.find();
   res.status(200).json({data:logData});
  }
  else {
    res.redirect('./public/index.html');
  }
});

app.post('/fileaction',function(req,res){
  var d = Date.now();
    var data = {
      user_name:req.session.user_name,
      dept:req.session.dept,
      url:req.url,
      //cni_hed:sesss[0].N_CNI == 1 ? 'CNI HEAD' : 'USER',
      authorization : 'Authorized User' ,
      location:req.session.loc,
      ip:req.connection.remoteAddress,
      method:req.method,
      region : req.session.region,
      time_stamp: d,
      year:extraCode.getFiscalYear(),
      time_stamp: d,
      flag:1,
      message:`${req.body.fn} file has been downloaded by ${req.body.uid}`
    }
  reg_log.log.save(data);
});

/* Cookies Code */

app.post('/setcookies',(req,res)=>
{

  // var charsArray = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var charsArray =  ['A','B','C','D','E','F','G','H','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y', 'Z','1','2','3','4','5','6','7','8','9','0','a','b','c','d','e','f','g','h','i','j','k','m','n','o','p','q','r','s','t','u','v','w','x','y','z'];
  // var charsArray = "0123456789";
      var lengthOtp = 6;
      var captcha = [];
      for (var i = 0; i < lengthOtp; i++) {
        //below code will not allow Repetition of Characters
        var index = Math.floor(Math.random() * charsArray.length + 1); //get the next character from the array
        if (captcha.indexOf(charsArray[index]) == -1)
        captcha.push(charsArray[index]);
        else i--;
      }
     var code = captcha.join(""); 

//  res.cookie('_bpmntkn_', btoa(code),
  res.cookie('_bpmntkn_', Buffer.from(code).toString('base64'),

 {
    maxAge: 500000,
    httpOnly: false,
    secure: false,
    sameSite: true,
});

 res.send('Cookie have been saved successfully');
})




/*Log Management End*/





//safety portal file uploads



/////Safety potal file upload :


// match
const SafetyPotal_UploadPath = path.join(__dirname, './uploads/safetyportal'); // Register the upload path
fss.ensureDir(SafetyPotal_UploadPath); // Make sure that the upload path exists
console.log("safetyportal Folder is ready for use: " + SafetyPotal_UploadPath);

app.post('/upload_Safety_portal_in_temp', function (req, res) {

  console.log("++++++++ upload_Safety_portal_in_temp")
  
  let fields = [];
  let files = [];
  let fileCount = 0;
  let processedFiles = 0;

  

  req.pipe(req.busboy);

  req.busboy.on('field', function (fieldname, val) {
    console.log('Field [' + fieldname + ']: value: ' + val);
    fields.push(val);
  });
  
  req.busboy.on('file', (fieldname, file, filename) => {
    fileCount++;
    console.log(`Upload of '${filename}' started`);
    const replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}] /g, '_');
    const filenm = date + '_' + replaceName;

    files.push({
      name: filenm,
      path: '/safetyportal',
      oginame: filename
    });

    const fstream = fs.createWriteStream(path.join(SafetyPotal_UploadPath, filenm));
    file.pipe(fstream);

    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      processedFiles++;

      // Insert data only after all files have been processed
      if (processedFiles === fileCount) {
        let queryString = "";
        if (fields[3] === 'TEMP') {
          queryString += "INSERT INTO tbl_safty_portal_file_temp (`s_ogi_name`, `s_new_name`, `s_path`, `s_uploaded_by`, `s_attach_type`, `s_bind`, `s_comment`) VALUES ";
          let values = files.map((file) => {
            if (file.oginame !== '') {
              return `('${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[1]}', '${fields[2]}','${fields[5]}')`;
            } else {
              return null;
            }
          })
          .filter(value => value !== null) // Filter out null values
          .join(", ");

          queryString += values;
          queryString += `; SELECT * FROM tbl_safty_portal_file_temp WHERE s_uploaded_by='${fields[0]}'`;
        } else {                                              //`n_id`,`s_attach_type`, `s_ogi_name`, `s_new_name`, `s_path`,  `s_bind`,`s_uploaded_by`
          queryString += "INSERT INTO tbl_safty_portal_file (`n_id`,`s_attach_type`, `s_ogi_name`, `s_new_name`, `s_path`,  `s_bind`,`s_comment`,`s_uploaded_by`) VALUES ";
          let values = files.map((file) => {
            console.log("fields[4]",fields[4])
            if (file.oginame !== '') {
              return `('${fields[4]}','${fields[1]}', '${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[2]}','${fields[5]}','${fields[0]}')`;
            } else {
              return null;
            }
          })
          .filter(value => value !== null) // Filter out null values
          .join(", ");

          queryString += values;
          queryString += `; SELECT * FROM tbl_safty_portal_file WHERE n_id = '${fields[4]}'`;
        }

        con.query(queryString, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              res.status(200).json({
                message: "Successfully uploaded",
                data: results[1] // Second result set contains the SELECT results
              });
              
                
              console.log("File(s) uploaded successfully to workcompletion temp.");
            }
          } catch (err) {
            console.log("Json Error: " + err);
          }
        });
      }
    });
  });
  console.log("res.status",res.status)
});





app.post('/uploadNpd_data', function (req, res) {
  console.log('tested');
  let fields = {};
  let files = [];
  let uploadedFiles = 0;
 
  req.pipe(req.busboy); // Pipe request through busboy
 
  // Handle form fields
  req.busboy.on('field', function (fieldname, val) {
    console.log(`Field [${fieldname}]: value: ${val}`);
    fields[fieldname] = val;
  });
 
  // Handle file uploads
  req.busboy.on('file', (fieldname, file, filename) => {
    uploadedFiles++; // Track files being uploaded
 
    file.on('end', () => {
      console.log(`File [${fieldname}] Finished`);
    });
 
    console.log(`Upload of '${filename}' started`);
 
    // Clean the filename
    const replaceName = filename.replace(/[&\/\\#,+( )$~%'":*?<>{}]/g, '_');
    const date = new Date().toISOString().slice(0, 10);
    const filenm = `npd_${date}_${replaceName}`;
    const uploadPath = '/Qlty_supplierFiles';
 
    // Store file details
    files.push({ name: filenm, path: uploadPath, oginame: replaceName });
 
    // Save the file
    const fstream = fs.createWriteStream(path.join(Qlty_supplierFiles, filenm));
    file.pipe(fstream);
 
    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      uploadedFiles--;
 
      if (uploadedFiles === 0) {
        // **Insert multiple file records in tbl_npd_files**
        let values = files.map(file => [
          fields.n_npdtracking_id1, // Foreign key reference
          file.path,
          file.oginame,
          file.name
        ]);
 
        let query = `INSERT INTO tbl_npd_files (n_npdtracking_id, s_path, s_npd_og_file_name, s_npd_new_file_name) VALUES ?`;
 
        con.query(query, [values], (error, results) => {
          if (error) {
            console.error('Error inserting files:', error);
            res.status(500).json({ error: 'Database query failed' });
          } else {
            console.log('Files inserted successfully');
            res.status(200).json({ message: 'Files uploaded successfully' });
          }
        });
      }
    });
  });
 
  req.busboy.on('finish', function () {
    console.log('All files processed successfully');
  });
});


//work compaltion certificate:
var workcompletionRoute = require('./routes/work_Completion/workcompletionRoute.js');
app.use('/workcompletionRoute', workcompletionRoute);



app.get('/work_complation', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/work_completion/views/workcomlation.html');
  } else {
    res.sendfile('/bpmn');
  }
});

app.get('/wcc_dash', function (req, res) {
  sess = req.session;
  if (sess.user_name && sess.pass) {
    res.sendfile('./public/work_completion/views/wc_dashboard.html');
  } else {
    res.sendfile('/bpmn');
  }
});


// file upload for workcompletion//
//match
const Workcompletion_UploadPath = path.join(__dirname, './uploads/WorkCompletion'); // Register the upload path
fss.ensureDir(Workcompletion_UploadPath); // Make sure that the upload path exists
console.log("WorkCompletion Folder is ready for use: " + Workcompletion_UploadPath);

app.post('/uploadWorkCompletion_in_temp', function (req, res) {
  console.log("++++++++")
  
  let fields = [];
  let files = [];
  let fileCount = 0;
  let processedFiles = 0;

  

  req.pipe(req.busboy);

  req.busboy.on('field', function (fieldname, val) {
    // console.log('Field [' + fieldname + ']: value: ' + val);
    fields.push(val);
  });
  
  req.busboy.on('file', (fieldname, file, filename) => {
    fileCount++;
    console.log(`Upload of '${filename}' started`);
    const replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}] /g, '_');
    const filenm = date + '_' + replaceName;

    files.push({
      name: filenm,
      path: '/WorkCompletion',
      oginame: filename
    });

    const fstream = fs.createWriteStream(path.join(Workcompletion_UploadPath, filenm));
    file.pipe(fstream);

    fstream.on('close', () => {
      console.log(`Upload of '${filename}' finished`);
      processedFiles++;

      // Insert data only after all files have been processed
      if (processedFiles === fileCount) {
        let queryString = "";
        console.log(fields[3])
        if (fields[3] === 'TEMP') {
          queryString += "INSERT INTO tbl_workcompletion_temp_file (`s_ogi_name`, `s_new_name`, `s_path`, `s_uploaded_by`, `s_attach_type`, `s_bind`) VALUES ";
          let values = files.map((file) => {
            if (file.oginame !== '') {
              return `('${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[1]}', '${fields[2]}')`;
            } else {
              return null;
            }
          })
          .filter(value => value !== null) // Filter out null values
          .join(", ");

          queryString += values;
          queryString += `; SELECT * FROM tbl_workcompletion_temp_file WHERE s_uploaded_by='${fields[0]}'`;
        } 
        else {    
          console.log("save submit")
          
          //`n_id`,`s_attach_type`, `s_ogi_name`, `s_new_name`, `s_path`,  `s_bind`,`s_uploaded_by`
          queryString += "INSERT INTO tbl_workcompletion_file (`n_id`,`s_attach_type`, `s_ogi_name`, `s_new_name`, `s_path`,  `s_bind`,`s_uploaded_by`) VALUES ";
          let values = files.map((file) => {
            console.log("fields[4]",fields[4])
            if (file.oginame !== '') {
              return `('${fields[4]}','${fields[1]}', '${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[2]}','${fields[0]}')`;
            } else {
              return null;
            }
          })
          .filter(value => value !== null) // Filter out null values
          .join(", ");

          queryString += values;
          queryString += `; SELECT * FROM tbl_workcompletion_file WHERE n_id = '${fields[4]}'`;
        }

        con.query(queryString, function (error, results) {
          try {
            if (error) {
              throw error;
            } else {
              res.status(200).json({
                message: "Successfully uploaded",
                data: results[1] // Second result set contains the SELECT results
              });
              console.log("File(s) uploaded successfully to workcompletion temp.");
            }
          } catch (err) {
            console.log("Json Error: " + err);
          }
        });
      }
    });
  });
});




// ----------------- File Upload for Project Dashboard -----------------

const project_dashboard_upload_path = path.join(__dirname, "./uploads/ProjectDashboard");

// Ensure upload folder exists
fss.ensureDir(project_dashboard_upload_path);
console.log("ProjectDashboard Folder ready at:", project_dashboard_upload_path);

app.post("/project_dash_in_temp", function (req, res) {
  let fields = [];
  let files = [];
  let fileCount = 0;
  let processedFiles = 0;

  req.pipe(req.busboy);

  req.busboy.on("field", function (fieldname, val) {
    fields.push(val);
  });

  req.busboy.on("file", (fieldname, file, filename) => {
    fileCount++;
    const replaceName = filename.replace(/[&\/\\#,+()$~%'":*?<>{}] /g, "_");
    // const date = dateFormat(new Date(), "yyyymmdd_HHMMss");
    const filenm = date + "_" + replaceName;

    files.push({
      name: filenm,
      path: "/ProjectDashboard",
      oginame: filename
    });

    const fstream = fs.createWriteStream(path.join(project_dashboard_upload_path, filenm));
    file.pipe(fstream);

    fstream.on("close", () => {
      processedFiles++;

      // Insert only when all files processed
      if (processedFiles === fileCount) {
        let queryString = "";

        // fields[0] = s_uploaded_by
        // fields[1] = stage
        // fields[2] = file_type
        // fields[3] = fileid (s_bind)
        // fields[4] = savein (TEMP/FINAL)

        if (fields[4] === "TEMP") {
          queryString += `
            INSERT INTO tbl_projectdashboard_temp_file 
            (s_ogi_name, s_new_name, s_path, s_uploaded_by, s_attach_type, s_bind, s_stage)
            VALUES
          `;

          let values = files.map((file) => {
            return `('${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[0]}', '${fields[2]}', '${fields[3]}', '${fields[1]}')`;
          }).join(", ");

          queryString += values;
          queryString += `; SELECT * FROM tbl_projectdashboard_temp_file WHERE s_uploaded_by='${fields[0]}'`;

        } else {
          queryString += `
            INSERT INTO tbl_projectdashboard_file 
            (p_project_no, s_attach_type, s_ogi_name, s_new_name, s_path, s_bind, s_uploaded_by, s_stage)
            VALUES
          `;

          let values = files.map((file) => {
            return `('${fields[2]}', '${fields[3]}', '${dbValidation.replace(file.oginame)}', '${file.name}', '${file.path}', '${fields[3]}', '${fields[0]}', '${fields[1]}')`;
          }).join(", ");

          queryString += values;
          queryString += `; SELECT * FROM tbl_projectdashboard_file WHERE p_project_no = '${fields[2]}'`;
        }

        con.query(queryString, function (error, results) {
          if (error) {
            console.log("DB Error:", error);
            return res.status(500).json({ mess: "Failed", error });
          } else {
            res.status(200).json({
              message: "Successfully uploaded",
              data: results[1] // SELECT results
            });
          }
        });
      }
    });
  });
});



const ExcelJS = require("exceljs");

// inside your route:
app.get("/excel_download", function (req, res) {

  // Query 1
var Query1 = `SELECT a.n_Atr_id,   a.s_location,    a.s_area,  a.s_auditing_party_name, a.s_broadTheme, CASE WHEN a.n_level <5 AND a.n_status =1 THEN 'Pending' WHEN a.n_level <5 AND a.n_status =2 THEN 'Draft' WHEN a.n_level = 5 THEN 'Completed' ELSE '' END AS status, b.s_approver, CASE WHEN a.n_level = 1 THEN 'Unit Finance Head'  WHEN a.n_level = 2 THEN 'Department Head' WHEN a.n_level=3 THEN 'Unit Finanace Head'  WHEN a.n_level = 4 THEN 'Unit Head' ELSE '' END AS Role FROM tbl_atr a JOIN tbl_atr_workflow_trail b ON a.n_Atr_id=b.n_Atr_id  AND (b.s_activity = 0 or b.s_activity = 2)
`;

// Query 2
var Query2 = `
SELECT n_Atr_id, d_created_date, CASE WHEN n_level = 5 THEN '-' ELSE DATEDIFF(CURDATE(), d_created_date) END AS pending_days FROM tbl_atr_workflow_trail WHERE s_activity = 0`;


  con.query(Query1, function (error, results1) {
    if (error) {
      console.error("Error in Query1:", error);
      return res.status(500).send("Error in Query1");
    }

    con.query(Query2, function (error2, results2) {
      if (error2) {
        console.error("Error in Query2:", error2);
        return res.status(500).send("Error in Query2");
      }

      // merge on n_Atr_id
      var rowsMap = {};
      results2.forEach(function (r) {
        rowsMap[r.n_Atr_id] = r;
      });

      var merged = results1.map(function (r) {
        return Object.assign({}, r, {
          d_created_date: rowsMap[r.n_Atr_id] ? rowsMap[r.n_Atr_id].d_created_date : null,
          pending_days: rowsMap[r.n_Atr_id] ? rowsMap[r.n_Atr_id].pending_days : null
        });
      });

      // now generate Excel
      var workbook = new ExcelJS.Workbook();
      var worksheet = workbook.addWorksheet("ATR Report");

      // Add worksheet with name
// var worksheet = workbook.addWorksheet("Plant Wise Summary");

// Define custom headers with friendly names
worksheet.columns = [
   { header: 'SR NO', key: 'sr_no', width: 20 },
  { header: 'Location', key: 's_location', width: 20 },
  { header: 'Area', key: 's_area', width: 20 },
  { header: 'Auditing Party', key: 's_auditing_party_name', width: 25 },
  { header: 'Broad Theme', key: 's_broadTheme', width: 25 },
  { header: 'Status', key: 'status', width: 15 },
  { header: 'Approver', key: 's_approver', width: 20 },
  { header: 'Role', key: 'Role', width: 20 },

  { header: 'Pending Days', key: 'pending_days', width: 15 }
];

// Style the header row
worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 };
worksheet.getRow(1).alignment = { horizontal: 'center' };
worksheet.getRow(1).fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF2196F3' } // green header background
};

// Add rows from merged data
// merged.forEach((row,index) => worksheet.addRow({sr_no:index +1,row}));
// merged.forEach((row, index) => {
//   worksheet.addRow({
//     sr_no: index + 1, // auto index
//     ...row
//   });
// });

// merged.forEach(function (row, index) {
//   // create a new object and copy properties manually
//   var newRow = Object.assign ? Object.assign({}, row) : JSON.parse(JSON.stringify(row));
//   newRow.sr_no = index + 1;

//   worksheet.addRow(newRow);
// });


merged.forEach(function (row, index) {
  worksheet.addRow({
    sr_no: index + 1,
    s_location: row.s_location,
    s_area: row.s_area,
    s_auditing_party_name: row.s_auditing_party_name,
    s_broadTheme: row.s_broadTheme,
    status: row.status,
    s_approver: row.s_approver,
    Role: row.Role,

    pending_days: row.pending_days
  });
});


// Optional: style data rows
worksheet.eachRow((row, rowNumber) => {

  if (rowNumber !== 1) {
    row.alignment = { horizontal: 'left' };
  }
});


      // define headers dynamically
      // if (merged.length > 0) {
      //   worksheet.columns = Object.keys(merged[0]).map(function (key) {
      //     return { header: key, key: key };
      //   });
      // }

      // add rows
      // merged.forEach(function (row) {
      //   worksheet.addRow(row);
      // });

      // send file
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=atr_report.xlsx"
      );

      workbook.xlsx.write(res).then(function () {
        res.end();
      });
    });
  });

});





//start server

var server = require('http').createServer(app)
/* app.use(function (req, res, next) {
var nodeSSPI = require('node-sspi')
var nodeSSPIObj = new nodeSSPI({
retrieveGroups: true
})
nodeSSPIObj.authenticate(req, res, function(err){
res.finished || next()
})
})
*/
// Start server
var port = process.env.PORT || 9000
server.listen(port, function () {
  console.log('Express server listening on port %d in %s mode', port, app.get('env'))
})