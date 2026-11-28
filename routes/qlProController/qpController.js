var dbqyeryexecute = require("./../../utils/dbqyeryexecute"); // this is for Query execution phase
var qpSqlc = require("./qpSqlc");
var config = require("./../../config/config"); // this is for Query execution phase with COnnection
var QltyEmail = require("./qpEmailService");
var dbValidation = require("./../../utils/dbValidation"); // for SQL injection prevention
var con = config.connection;
const activeSyncs = new Set();
const { exec } = require('child_process');


module.exports = {

    /* -------------------------------------------Developed by Kamal------------------------------------------- */
    insertQlNoti: function (req, res) {
        // Arshan
        var sql1 = qpSqlc.select_ncp_details(req, res);
        dbqyeryexecute.executeSelect(sql1, con).then(data => {
            if (data.length > 0) {
                req.body.step = 2;
            }
            else {
                req.body.step = 1;
            }
            dbqyeryexecute.executeSelect(qpSqlc.insertQlNoti(req, res), con).then(data1 => {
                if (req.body.status == 0) {
                    dbqyeryexecute.executeSelect(qpSqlc.getmaildata(req, res), con).then(data2 => {
                        dbqyeryexecute.executeSelect(qpSqlc.mailing_persn_data(req, res, data2), con).then(data3 => {

                            // var rtnppycmd = `cd CAPA_8D && OPENSSL_CONF=/dev/null phantomjs --ignore-ssl-errors=true rasterize.js http://192.168.10.173:9001/pro_report_display?status=${req.body.status}_${req.body.NCP_ref} ${req.body.NCP_ref}.pdf`;

                            var host = req.headers.host;
                            var rtnppycmd = `cd CAPA_8D && phantomjs rasterize.js http://${host}/pro_report_display?status=${req.body.status}_${req.body.NCP_ref} ${req.body.NCP_ref}.pdf`;


                            //var rtnppycmd = "cd phantomjs-2.1.1-windows\\bin && OPENSSL_CONF=/dev/null phantomjs rasterize.js https://www.google.com google.pdf";

                            exec(rtnppycmd, (err, stdout, stderr) => {
                                if (err) {
                                    console.error("Error-: " + err)
                                } else {
                                    console.log(`stdout: ${stdout}`);
                                    console.log(`stderr: ${stderr}`);
                                    console.log(req.body);
                                }
                                QltyEmail.email_tri_complete(req, res, data2, data3);
                                setTimeout(() => {
                                    res.status(200).json(data2);
                                }, 2000);
                            });
                        })
                            .catch(err => {
                                console.log("Json Error : " + err);
                                var errMess = '';
                                res.status(500).json({ errMess: err });
                            });
                    })
                        .catch(err => {
                            console.log("Json Error : " + err);
                            var errMess = '';
                            res.status(500).json({ errMess: err });
                        });
                } else {
                    res.status(200).json(data);
                }
            })
                .catch(err => {
                    console.log("Json Error : " + err);
                    var errMess = '';
                    res.status(500).json({ errMess: err });
                });
        })

            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getByIDQlNoti: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getByIDQlNoti(req, res), con).then(data => {
            res.status(200).json(data)
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getByIDQlNotiDisplay: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getByIDQlNotiDisplay(req, res), con).then(data => {
            res.status(200).json(data[0])
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    addActionCA_qp: function (req, res) {
        // [RULE 4 - Session Required]
        var loggedUser = req.session.user_name;
        if (!loggedUser) {
            return res.status(401).json({ msg: "Session expired. Please login again." });
        }

        var reportId = req.body.s_ncp_no;

        // Determine step first (preserving legacy logic)
if (req.body.s_type == 'PCSO' || req.body.s_type == 'CA') {

    stepDetection = dbqyeryexecute.executeSelect(
        qpSqlc.selectActionCA_qp(req, res), con
    ).then(data => {
        req.body.step = (data.length > 0) ? 2 : 1;
        return req.body.step;
    });

} else if (req.body.s_type == 'CAL') {

    // CAL row:
    // empty idd  -> INSERT
    // existing idd -> UPDATE
    const existingId = String(req.body.idd || '').trim();

    req.body.step = existingId !== '' ? 2 : 1;

    stepDetection = Promise.resolve(req.body.step);

} else {

    req.body.step =
        (req.body.idd != '' && req.body.rdsid != '') ? 2 : 1;

    stepDetection = Promise.resolve(req.body.step);
}

        stepDetection.then(step => {
            // [RULE 1 - Creator Access]
            var creatorSql = "SELECT s_created_by FROM tbl_qlt_notifi WHERE s_ncp_no = '" + reportId + "'";
            return dbqyeryexecute.executeSelect(creatorSql, con).then(notiData => {
                var s_created_by = (notiData.length > 0) ? notiData[0].s_created_by : null;
                //var isCreator = (loggedUser === s_created_by);
                var isCreator = (loggedUser === s_created_by) || (!!req.session.uid && req.session.uid === s_created_by);

                // DEBUGGER ADDED

                console.log("--- AUTHORIZATION DEBUG ---");
                console.log("Logged-In User (Session):", loggedUser);
                console.log("Session UID:", req.session.uid);
                console.log("Main User (Creator of Report):", s_created_by);

                if (step == 1) { // Insert Mode
                    if (isCreator) {
                        return dbqyeryexecute.executeSelect(qpSqlc.addActionCA_qp(req, res), con).then(data => {
                            res.status(200).json(data);
                        });
                    } else {
                        // [RULE 3 - Unauthorized]
                        console.log({ loggedUser, reportId, rowId: null, isCreator, isAssigned: false });
                        return res.status(403).json({ msg: "Unauthorized access" });
                    }
                } else { // Update Mode (Step 2)
                    var rowId = (req.body.s_type == 'RDS') ? req.body.rdsid : req.body.idd;
                    var rowSql = "SELECT * FROM tbl_qlty_details_table WHERE n_qly_details_no = '" + rowId + "'";

                    return dbqyeryexecute.executeSelect(rowSql, con).then(rowData => {
                        var existingRow = (rowData.length > 0) ? rowData[0] : null;
                        var assignedUser = existingRow ? (existingRow.s_col_3 || "").trim() : "";
                        //var isAssigned = (loggedUser === assignedUser);
                        var isAssigned = (loggedUser === assignedUser) || (req.session.uid && req.session.uid === assignedUser);

                        // D6 timestamp handling: only reset d_status_updated_date when status actually changes
                        if (req.body.s_type === 'MEOC' || req.body.s_type === 'meoid') {
                            var oldStatus = String(existingRow ? (existingRow.s_status || existingRow.s_col_6 || '') : '').trim().toLowerCase();
                            var newStatus = String(req.body.sts || '').trim().toLowerCase();
                            req.body._d6StatusChanged = (oldStatus !== newStatus);
                            req.body._d6ToPending = (newStatus === 'pending');
                        }

                        console.log("Assigned User (Row Level - s_col_3):", assignedUser);
                        console.log("Status -> isCreator:", isCreator, " | isAssigned:", isAssigned);

                        // [RULE 5 - Logs]
                        console.log({
                            loggedUser,
                            reportId,
                            rowId,
                            isCreator,
                            isAssigned
                        });

                        if (isCreator) {
                            // Creator has full access
                            return dbqyeryexecute.executeSelect(qpSqlc.addActionCA_qp(req, res), con).then(data => {
                                res.status(200).json(data);
                            });
                        } else if (isAssigned) {
                            // [RULE 2 - Assigned User Access] - Remark-only update
                            // Preserve all non-remark columns from DB
                            if (req.body.sts === 'Non-Detection') {
                                req.body.cal_o_1 = existingRow.s_col_1;
                                req.body.cal_o_3 = existingRow.s_col_3;
                                req.body.cal_o_4 = existingRow.s_col_4;
                                req.body.cal_o_6 = existingRow.s_col_6;
                                // cal_o_2 (remark) is kept from req.body
                            } else {
                                if (req.body.s_type === 'CA') {
                                    // For D3 (CA), col4 is remark
                                    req.body.col1 = existingRow.s_col_1;
                                    req.body.col2 = existingRow.s_col_2; // Date
                                    req.body.col3 = existingRow.s_col_3; // Who
                                    // col4 (remark) is kept from req.body
                                    req.body.col5 = existingRow.s_col_5;
                                    req.body.col6 = existingRow.s_col_6;
                                } else if (req.body.s_type === 'PRE') {
                                    // For D7 (PRE), col5 is remark
                                    req.body.col1 = existingRow.s_col_1;
                                    req.body.col2 = existingRow.s_col_2;
                                    req.body.col3 = existingRow.s_col_3;
                                    req.body.col4 = existingRow.s_col_4;
                                    // col5 (remark) is kept from req.body
                                    req.body.col6 = existingRow.s_col_6;
                                } else {
                                    // For CAL Occurrence, col2 is remark
                                    req.body.col1 = existingRow.s_col_1;
                                    req.body.col3 = existingRow.s_col_3;
                                    req.body.col4 = existingRow.s_col_4;
                                    req.body.col6 = existingRow.s_col_6;
                                    // col2 (remark) is kept from req.body
                                    req.body.col5 = existingRow.s_col_5;
                                }
                            }
                            req.body.SELCT_1 = existingRow.s_selct_1;
                            req.body.s_reviw_detail = existingRow.s_reviw_detail;
                            req.body.refid = existingRow.s_col_7;

                            return dbqyeryexecute.executeSelect(qpSqlc.addActionCA_qp(req, res), con).then(data => {
                                // Notify initiator when D5 assigned user adds their remark
                                if (req.body.s_type === 'CAL' || req.body.s_type === 'calid') {
                                    var remark = (req.body.sts === 'Non-Detection') ? req.body.cal_o_2 : req.body.col2;
                                    var actionText = (req.body.sts === 'Non-Detection') ? req.body.cal_o_1 : req.body.col1;

                                    if (s_created_by && remark) {
                                        var emailData = {
                                            s_ncp_no: reportId,
                                            initiator_email: s_created_by + "@eplglobal.com",
                                            assigned_user: loggedUser,
                                            corrective_action: actionText || existingRow.s_col_1
                                        };
                                        QltyEmail.sendD5CompletionToInitiator(emailData).catch(e => console.log("Initiator Email Error:", e));
                                    }
                                }

                                res.status(200).json(data);
                            });
                        } else {
                            // [RULE 3 - Unauthorized]
                            return res.status(403).json({ msg: "You are not authorized to add this record.You can only edit your own records." });

                        }
                    });
                }
            });
        }).catch(err => {
            console.log("Json Error : " + err);
            res.status(500).json({ errMess: err });
        });
    },
    getDetailTable: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getDetailTable(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    deleteRawTable: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.deleteRawTable(req, res),
            con).then(data => {
                res.status(200).json(data)
            })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    deleteWhyRow: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.deleteWhyRow(req, res),
            con).then(data => {
                res.status(200).json(data)
            })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    saveRootDetInTable: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.saveRootDetInTable(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    updateRawTable: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.updateRawTable(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    get_qlty_data: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_qlty_data(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getFileData: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getFileData(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getCalData: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getCalData(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getEditData: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getEditData(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    get_user: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_user(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    selectRCN: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.selectRCN(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    saveRootCause: function (req, res) {
        const ncpRef = req.body.ncp_ref;
        if (!ncpRef) return res.status(400).json({ msg: "Missing NCP Ref" });

        if (activeSyncs.has(ncpRef)) {
            return res.status(409).json({ success: false, message: "Another synchronization is currently running. Please try again." });
        }
        activeSyncs.add(ncpRef);

        const releaseLock = () => { activeSyncs.delete(ncpRef); };

        let preflightQuery = `
            SELECT * FROM tbl_qlty_details_table WHERE s_ncp_no='${dbValidation.replace(ncpRef)}' AND s_type='RCN';
            SELECT * FROM tbl_qlty_details_table WHERE s_ncp_no='${dbValidation.replace(ncpRef)}' AND s_type='RC';
        `;

        dbqyeryexecute.executeSelect(preflightQuery, con).then(results => {
            const rcnRow = results[0].length > 0 ? results[0][0] : null;
            req.body.rcnExists = rcnRow ? true : false;
            const rcRows = results[1] || [];

            if (req.body.step == 2) {
                // STEP 2: Cause Library Status Assignment
                let batchSql = "START TRANSACTION;\n";
                if (req.body.causes && req.body.causes.length > 0) {
                    for (let i = 0; i < req.body.causes.length; i++) {
                        let parts = req.body.causes[i].split("+:+");
                        let problem = dbValidation.replace(parts[0].trim());
                        let section = dbValidation.replace(parts[1].trim());
                        let classification = (parts[2] || 'NOT_ROOT_CAUSE').trim().toUpperCase();

                        const allowedClassifications = [
                            'PRIMARY',
                            'SECONDARY',
                            'NOT_ROOT_CAUSE'
                        ];

                        if (!allowedClassifications.includes(classification)) {
                            classification = 'NOT_ROOT_CAUSE';
                        }

                        let isRootCause =
                            classification === 'PRIMARY' ||
                                classification === 'SECONDARY'
                                ? '1'
                                : '0';

                        batchSql += `UPDATE tbl_qlty_details_table SET `;
                        batchSql += `s_col_25 = '${isRootCause}', `;
                        batchSql += `s_root_cause_type = '${classification}', `;
                        batchSql += `s_status = '${classification}' `;
                        batchSql += `WHERE s_ncp_no = '${ncpRef}' AND s_type = 'RC' AND s_col_1 = '${problem}' AND s_type_seq_no = '${section}';\n`;
                    }
                }
                batchSql += `UPDATE tbl_qlt_notifi SET TAB_ID='tab4',TABNO='29.97' WHERE s_ncp_no='${ncpRef}';\n`;
                batchSql += "COMMIT;";

                return dbqyeryexecute.executeSelect(batchSql, con).then(() => {
                    releaseLock();
                    res.status(200).json({ msg: "success" });
                }).catch(err => {
                    dbqyeryexecute.executeSelect("ROLLBACK;", con).catch(() => { });
                    releaseLock();
                    res.status(500).json({ errMess: err });
                });
            }

            // STEP 1: DIFFERENTIAL FISHBONE SYNC
            let batchSql = "START TRANSACTION;\n";

            // 1. Core RCN record update
            batchSql += qpSqlc.saveRootCause(req, res); // We modified qpSqlc.js to ONLY return RCN SQL

            // 2. Differential Logic
            const staticMap = [
                { reqKey: 'cause1', dbCol: 's_col_2', headKey: 'head1' },
                { reqKey: 'cause2', dbCol: 's_col_3', headKey: 'head1' },
                { reqKey: 'cause3', dbCol: 's_col_4', headKey: 'head1' },
                { reqKey: 'cause4', dbCol: 's_col_6', headKey: 'head2' },
                { reqKey: 'cause5', dbCol: 's_col_7', headKey: 'head2' },
                { reqKey: 'cause6', dbCol: 's_col_8', headKey: 'head2' },
                { reqKey: 'cause7', dbCol: 's_col_10', headKey: 'head3' },
                { reqKey: 'cause8', dbCol: 's_col_11', headKey: 'head3' },
                { reqKey: 'cause9', dbCol: 's_col_12', headKey: 'head3' },
                { reqKey: 'cause10', dbCol: 's_col_14', headKey: 'head4' },
                { reqKey: 'cause11', dbCol: 's_col_15', headKey: 'head4' },
                { reqKey: 'cause12', dbCol: 's_col_16', headKey: 'head4' },
                { reqKey: 'cause13', dbCol: 's_col_18', headKey: 'head5' },
                { reqKey: 'cause14', dbCol: 's_col_19', headKey: 'head5' },
                { reqKey: 'cause15', dbCol: 's_col_20', headKey: 'head5' },
                { reqKey: 'cause16', dbCol: 's_col_22', headKey: 'head6' },
                { reqKey: 'cause17', dbCol: 's_col_23', headKey: 'head6' },
                { reqKey: 'cause18', dbCol: 's_col_24', headKey: 'head6' },
            ];

            const catHeaderMap = {
                'mat': 'MATERIAL',
                'mac': 'MACHINE',
                'man': 'MAN',
                'meth': 'METHOD',
                'meas': 'MEASUREMENT',
                'mnat': 'MOTHER NATURE'
            };

            let validationErrors = [];

            const checkDownstream = (oldText, sectionStr) => {
                let nO = oldText.trim().toLowerCase();
                let row = rcRows.find(r => r.s_col_1 && r.s_col_1.trim().toLowerCase() === nO && r.s_type_seq_no === sectionStr);
                if (!row) return false;

                if (row.s_status && row.s_status !== 'PENDING_VALIDATION' && row.s_status !== 'Not a Root Cause') return true;
                if (row.s_col_2 || row.s_col_3 || row.s_col_4 || row.s_col_5 || row.s_col_6 || row.s_col_7 || row.s_col_8) return true;
                return false;
            };

            const processSlot = (reqValueUnsplit, dbValueUnsplit, sectionName) => {
                let newVal = (reqValueUnsplit || '').split(';')[0].trim();
                let oldVal = rcnRow ? (dbValueUnsplit || '').split(';')[0].trim() : '';

                let n1 = newVal.toLowerCase();
                let o1 = oldVal.toLowerCase();

                if (n1 === o1) return;

                if (o1 !== "" && n1 === "") {
                    if (checkDownstream(oldVal, sectionName)) {
                        validationErrors.push(`Cannot delete cause [${oldVal}]. It currently participates in downstream Why-Why or workflows.`);
                    } else {
                        batchSql += `DELETE FROM tbl_qlty_details_table WHERE s_ncp_no='${ncpRef}' AND s_type='RC' AND s_type_seq_no='${dbValidation.replace(sectionName)}' AND s_col_1='${dbValidation.replace(oldVal)}';\n`;
                    }
                } else if (o1 === "" && n1 !== "") {
                    batchSql += `INSERT IGNORE INTO tbl_qlty_details_table (s_ncp_no, s_type, s_type_seq_no, s_col_1, s_status) VALUES ('${ncpRef}', 'RC', '${dbValidation.replace(sectionName)}', '${dbValidation.replace(newVal)}', 'PENDING_VALIDATION');\n`;
                } else if (o1 !== "" && n1 !== "" && o1 !== n1) {
                    if (checkDownstream(oldVal, sectionName)) {
                        validationErrors.push(`Cannot rename cause from [${oldVal}] to [${newVal}]. Analysis has already started. Please manually remove downstream validations first.`);
                    } else {
                        batchSql += `UPDATE tbl_qlty_details_table SET s_col_1='${dbValidation.replace(newVal)}' WHERE s_ncp_no='${ncpRef}' AND s_type='RC' AND s_type_seq_no='${dbValidation.replace(sectionName)}' AND s_col_1='${dbValidation.replace(oldVal)}';\n`;
                    }
                }
            };

            for (let map of staticMap) {
                if (req.body[map.reqKey] === undefined) continue;
                let sectionName = (req.body[map.headKey] || '').trim();
                let dbVal = rcnRow ? rcnRow[map.dbCol] : '';
                processSlot(req.body[map.reqKey], dbVal, sectionName);
            }

            for (let c of Object.keys(catHeaderMap)) {
                let sectionName = catHeaderMap[c];
                for (let i = 1; i <= 10; i++) {
                    let col = "s_col_" + i + "_" + c;
                    if (req.body[col] === undefined) continue;
                    let dbVal = rcnRow ? rcnRow[col] : '';
                    processSlot(req.body[col], dbVal, sectionName);
                }
            }

            if (validationErrors.length > 0) {
                releaseLock();
                return res.status(200).json({ success: false, message: validationErrors.join(" \n") });
            }

            batchSql += `UPDATE tbl_qlt_notifi SET TAB_ID='tab4',TABNO='29.97' WHERE s_ncp_no='${ncpRef}';\n`;
            batchSql += "COMMIT;";

            return dbqyeryexecute.executeSelect(batchSql, con).then(() => {
                releaseLock();
                res.status(200).json({ msg: "success", success: true });
            }).catch(err => {
                dbqyeryexecute.executeSelect("ROLLBACK;", con).catch(() => { });
                releaseLock();
                res.status(500).json({ errMess: err });
            });

        }).catch(err => {
            releaseLock();
            res.status(500).json({ errMess: err });
        });
    },

    getMonthlyProcessName: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getMonthlyProcessName(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getBussinessCent: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getBussinessCent(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getNatOfComp: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getNatOfComp(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getRegionPlant: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getRegionPlant(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getMonthlyCompletedData: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getMonthlyCompletedData(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getYearlyPlantData: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getYearlyPlantData(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getStatusWiseCount: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getStatusWiseCount(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getComplaintCloser: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getComplaintCloser(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    /* -------------------------------------------Developed by Kamal------------------------------------------- */

    /*--------------------------------------------Developed by Shweta------------------------------------------ */

    save_data: function (req, res) {
        var sqls = qpSqlc.select_ncp(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            if (data.length > 0) {
                req.body.step = 2;
            }
            else {
                req.body.step = 1;
            }
            dbqyeryexecute.executeSelect(qpSqlc.insert_ncp(req, res), con).then(data => {
                res.status(200).json({ message: "Success" })
            })
                .catch(err => {
                    console.log("Json Error : " + err)
                    var errMess = '';
                    res.status(500).json({ errMess: err });
                });
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    get_cmplt_data: function (req, res) {
        var sqls = qpSqlc.get_cmplt_data(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    data_appr_noti: function (req, res) {
        // var sqls = qpSqlc.data_appr_noti(req, res);
        dbqyeryexecute.executeSelect(qpSqlc.data_appr_noti(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    completed_noti: function (req, res) {
        var sqls = qpSqlc.completed_noti(req, res);
        dbqyeryexecute.executeSelect(qpSqlc.completed_noti(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(500).json({ errMess: err });
            });
    },
    get_display_data: function (req, res) {
        var sqls = qpSqlc.get_display_data(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data)
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    get_updated_data: function (req, res) {
        var sqls = qpSqlc.get_updated_data(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    noti_data: function (req, res) {
        // var sqls = qpSqlc.noti_data(req, res);
        dbqyeryexecute.executeSelect(qpSqlc.noti_data(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    cmplt_data: function (req, res) {
        var sqls = qpSqlc.cmplt_data(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    addmember: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.addmember(req, res), con).then(data => {
            res.status(200).json({ message: "Success", data });
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    get_member_data: function (req, res) {
        var sqls = qpSqlc.get_member_data(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data)
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    fill_data_appr: function (req, res) {
        // var sqls = qpSqlc.fill_data_appr(req, res);
        dbqyeryexecute.executeSelect(qpSqlc.fill_data_appr(req, res), con).then(data => {
            //res.status(200).json({ message: "Success" });

            // if(req.body.sec_data.length !=0){
            //     dbqyeryexecute.executeSelect(qpSqlc.update_sec_data(req, res), con).then(data_ => {
            //         res.status(200).json({ message: "Success" });
            //     })
            //     .catch(err => {
            //         console.log("Json Error : " + err); 
            //         res.status(500).json({ errMess: err });
            //     });
            // }else{
            res.status(200).json(data);
            // }

        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    rm_user: function (req, res) {
        var sqls = qpSqlc.rm_user(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    /*--------------------------------------------Developed by Sushant------------------------------------------ */


    /*--------------------------------------------Developed by Sushant------------------------------------------ */

    getBatchByDeli_noChk: function (req, res) {
        var sqls = qpSqlc.getBatchByDeli_noChk(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    getBatches: function (req, res) {
        var sqls = qpSqlc.getBatches(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    batchwise_detail: function (req, res) {
        var sqls = qpSqlc.batchwise_detail(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    update_data_appr: function (req, res) {
        var sqls = qpSqlc.update_data_appr(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    batch_detail: function (req, res) {
        var sqls = qpSqlc.batch_detail(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    InsertExtraBatch: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.batch_detail(req, res), con).then(data => {
            if (data.length > 0) {
                dbqyeryexecute.executeSelect(qpSqlc.updateExtraBatch(req, res, data), con).then(data1 => {
                    res.status(200).json({ message: "Success" });
                })
                    .catch(err => {
                        console.log("Json Error : " + err)
                        var errMess = '';
                        res.status(500).json({ errMess: err });
                    });
            } else {
                dbqyeryexecute.executeSelect(qpSqlc.InsertExtraBatch(req, res, data), con).then(data1 => {
                    res.status(200).json({ message: "Success" });
                })
                    .catch(err => {
                        console.log("Json Error : " + err)
                        var errMess = '';
                        res.status(500).json({ errMess: err });
                    });
            }
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    DeleteExtraBatchData: function (req, res) {
        var sqls = qpSqlc.DeleteExtraBatchData(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json({ message: "success" });
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    chek_data_RC: function (req, res) {
        var sqls = qpSqlc.chek_data_RC(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    chk_Cause: function (req, res) {
        var sqls = qpSqlc.chk_Cause(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    checkcount: function (req, res) {
        var sqls = qpSqlc.checkcount(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    get_D6_filedata: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_D6_filedata(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(200).json({ errMess: err });
            })
    },

    delete_D6_file: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.delete_D6_file(req, res), con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(200).json({ errMess: err });
            })
    },

    check_d5_completion: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.check_d5_completion(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(500).json({ errMess: err });
            });
    },

    check_d6_completion: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.check_d6_completion(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(500).json({ errMess: err });
            });
    },

    get_D5_filedata: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_D5_filedata(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(200).json({ errMess: err });
            })
    },

    delete_D5_file: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.delete_D5_file(req, res), con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(200).json({ errMess: err });
            })
    },

    get_D7_filedata: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_D7_filedata(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(200).json({ errMess: err });
            })
    },

    delete_D7_file: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.delete_D7_file(req, res), con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(200).json({ errMess: err });
            })
    },

    getDefect_cat_list: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getDefect_cat_list(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    get_defectTypList: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_defectTypList(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    /*--------------------------------------------Developed by Sushant------------------------------------------ */
    /*--------------------------------------------Developed by Kamal------------------------------------------ */
    filter_report: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.filter_report(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    add_qlty_user: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.add_qlty_user(req, res), con).then(data => {
            res.status(200).json({ message: "Success", data });
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    update_appr_noti_checked: function (req, res) {
        if (req.body.len == 0) {
            res.status(200).json({ data: "None is selected." });
            return;
        }
        dbqyeryexecute.executeSelect(qpSqlc.update_appr_noti_checked(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("Json Error : " + err);
                res.status(500).json({ errMess: err });
            });
    },

    save_autho: function (req, res) {
        var sqls = qpSqlc.save_autho(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    getAllAutho_record: function (req, res) {
        var sqls = qpSqlc.getAllAutho_record(req, res);
        dbqyeryexecute.executeSelect(sqls, con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    /*--------------------------------------------Developed by end here------------------------------------------ */

    /*--------------------------------------------Developed by Kamal  here------------------------------------------ */


    add_email_8d: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.add_email_8d(req, res), con).then(data => {
            res.status(200).json({ message: "Success" });
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    getAllAutho_email_record: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getAllAutho_email_record(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err);
                res.status(500).json({ errMess: err });
            });
    },

    /*--------------------------------------------Developed by Kamal end here------------------------------------------ */


    /*---------------------------------- FOR DASHBOARD -----------------------------------------------*/

    get_dashborad_data: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_dashborad_data(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    get_dashborad_data1: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_dashborad_data1(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    get_dashborad_data2: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_dashborad_data2(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    getCompnt_closur: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getCompnt_closur(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    get_plantwise_dashboard_data: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_plantwise_dashboard_data(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    getpolandAccess: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getpolandAccess(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    plant_drpdwn: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.plant_drpdwn(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    getCreatedNames: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getCreatedNames(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err);
                res.status(500).json({ errMess: err });
            });
    },

    getDashboardAccess: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getDashboardAccess(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err);
                res.status(500).json({ errMess: err });
            });
    },

    /*---------------------------------- FOR DASHBOARD -----------------------------------------------*/

    plant_dashboard: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.plant_dashboard(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    getPlantComplntDueTo: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getPlantComplntDueTo(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    getPlantProcessName: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getPlantProcessName(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    getPlantComplnt_closure: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getPlantComplnt_closure(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    plant_dashboard_data: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.plant_dashboard_data(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    get_5_last_cause_libarary: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_5_last_cause_libarary(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err.message });
            });
    },

    /* save_and_update_validation: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.save_and_update_validation(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => { 
                res.status(500).json({ errMess: err.message });
            });
    }, */
    update_cause_validation: function (req, res) {

        // ============================================================
        // STEP 9 - 1. GET & VALIDATE NEW CLASSIFICATION
        // ============================================================

        const classification = (req.body.sts || '').trim().toUpperCase();

        const allowedClassifications = [
            'PRIMARY',
            'SECONDARY',
            'NOT_ROOT_CAUSE'
        ];

        if (!allowedClassifications.includes(classification)) {
            return res.status(200).json({
                success: false,
                message: 'Invalid cause classification.'
            });
        }

        // ============================================================
        // STEP 9 - 2. LOAD CURRENT DATA
        // ============================================================

        dbqyeryexecute
            .executeSelect(
                qpSqlc.selectOccNod_cause_lib(req, res),
                con
            )
            .then(data => {

                // ====================================================
                // STEP 9 - 3. BASIC DATA REQUIRED FOR IDENTIFYING
                //            CURRENT CAUSE
                // ====================================================

                const typeToSection = {
                    'mat': 'MATERIAL',
                    'mac': 'MACHINE',
                    'man': 'MAN',
                    'meth': 'METHOD',
                    'meas': 'MEASUREMENT',
                    'mnat': 'MOTHER NATURE'
                };

                const ncpRef = dbValidation.replace(
                    req.body.ncp_ref || ''
                );

                const problem = dbValidation.replace(
                    req.body.val1 || ''
                );

                const sectionName = typeToSection[req.body.type] || '';

                if (!ncpRef || !problem || !sectionName) {
                    return res.status(200).json({
                        success: false,
                        message: 'Required cause information is missing.'
                    });
                }

                // ====================================================
                // STEP 9 - 4. CHECK PRIMARY / SECONDARY DUPLICATE
                // ====================================================
                //
                // We only perform this check for PRIMARY and SECONDARY.
                //
                // NOT_ROOT_CAUSE:
                // No count restriction.
                //

                if (
                    classification === 'PRIMARY' ||
                    classification === 'SECONDARY'
                ) {

                    const classificationValidationQuery = `
                    SELECT
                        n_qly_details_no,
                        s_col_1,
                        s_type_seq_no,
                        s_root_cause_type
                    FROM tbl_qlty_details_table
                    WHERE s_ncp_no = '${ncpRef}'
                      AND s_type = 'RC'
                      AND UPPER(TRIM(s_root_cause_type)) = '${classification}'
                      AND NOT (
                          LOWER(TRIM(s_col_1)) = LOWER(TRIM('${problem}'))
                          AND LOWER(TRIM(s_type_seq_no)) = LOWER(TRIM('${sectionName}'))
                      )
                    LIMIT 1;
                `;

                    console.log(
                        "=== CLASSIFICATION VALIDATION SQL ==="
                    );
                    console.log(classificationValidationQuery);
                    console.log(
                        "======================================="
                    );

                    return dbqyeryexecute
                        .executeSelect(
                            classificationValidationQuery,
                            con
                        )
                        .then(validationResult => {

                            // ========================================
                            // STEP 9 - 5. DUPLICATE FOUND
                            // ========================================

                            if (
                                validationResult &&
                                validationResult.length > 0
                            ) {

                                const existingCause =
                                    validationResult[0];

                                const classificationLabel =
                                    classification === 'PRIMARY'
                                        ? 'Primary Root Cause'
                                        : 'Secondary Root Cause';

                                const message =
                                    `${classificationLabel} is already selected as ` +
                                    `"${existingCause.s_col_1}" ` +
                                    `(${existingCause.s_type_seq_no}). ` +
                                    `Please change the existing selection before ` +
                                    `selecting another ${classificationLabel}.`;

                                console.log(
                                    "CLASSIFICATION VALIDATION FAILED:",
                                    message
                                );

                                return res.status(200).json({
                                    success: false,
                                    message: message
                                });
                            }

                            // ========================================
                            // STEP 9 - 6. NO DUPLICATE
                            //           CONTINUE TO SAVE
                            // ========================================

                            return continueCauseValidationSave();

                        })
                        .catch(err => {

                            console.log(
                                "=== CLASSIFICATION VALIDATION ERROR ==="
                            );
                            console.log(err.message || err);

                            return res.status(500).json({
                                errMess: err.message || err
                            });
                        });

                }

                // ====================================================
                // STEP 9 - 7. NOT_ROOT_CAUSE
                //            NO PRIMARY/SECONDARY COUNT CHECK
                // ====================================================

                return continueCauseValidationSave();


                // ====================================================
                // EXISTING SAVE LOGIC
                // ====================================================

                function continueCauseValidationSave() {

                    const updateRCN =
                        qpSqlc.update_cause_validation(req, res);

                    // --------------------------------------------
                    // Check SQL generation error
                    // --------------------------------------------

                    if (
                        updateRCN &&
                        typeof updateRCN === 'object' &&
                        updateRCN.error
                    ) {
                        return res.status(200).json({
                            success: false,
                            message: updateRCN.error
                        });
                    }

                    // --------------------------------------------
                    // Root cause compatibility flag
                    //
                    // PRIMARY   = 1
                    // SECONDARY = 1
                    // NOT ROOT  = 0
                    // --------------------------------------------

                    const isRootCause =
                        (
                            classification === 'PRIMARY' ||
                            classification === 'SECONDARY'
                        )
                            ? '1'
                            : '0';

                    // --------------------------------------------
                    // Build RC update query
                    // --------------------------------------------

                    const updateRC = `
                    UPDATE tbl_qlty_details_table
                    SET
                        s_status = '${dbValidation.replace(req.body.concate_val || '')}',
                        s_root_cause_type = '${dbValidation.replace(classification)}',
                        s_col_25 = '${isRootCause}'
                    WHERE
                        s_ncp_no = '${ncpRef}'
                        AND s_type = 'RC'
                        AND s_col_1 = '${problem}'
                        AND s_type_seq_no = '${dbValidation.replace(sectionName)}';
                `;

                    // --------------------------------------------
                    // Full SQL
                    // --------------------------------------------

                    const fullSQL =
                        updateRCN +
                        updateRC;

                    console.log(
                        "=== update_cause_validation FULL SQL ==="
                    );
                    console.log(fullSQL);
                    console.log(
                        "========================================="
                    );

                    // --------------------------------------------
                    // Execute Save
                    // --------------------------------------------

                    return dbqyeryexecute
                        .executeSelect(fullSQL, con)
                        .then(data1 => {

                            return res.status(200).json({
                                success: true,
                                message: 'Data updated successfully',
                                data: data1
                            });

                        })
                        .catch(err => {

                            console.log(
                                "=== SQL EXECUTION ERROR ==="
                            );
                            console.log(
                                err.message || err
                            );

                            return res.status(500).json({
                                errMess: err.message || err
                            });

                        });
                }

            })
            .catch(err => {

                console.log(
                    "=== selectOccNod ERROR ===",
                    err.message || err
                );

                return res.status(500).json({
                    errMess: err.message || err
                });

            });
    },
    get_validation_remark: function (req, res) {
        // Arshan
        dbqyeryexecute.executeSelect(qpSqlc.get_validation_remark(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                res.status(500).json({ errMess: err.message });
            });
    },
    get_defectClsList: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.get_defectClsList(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    pro_report_without8D: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.pro_report_without8D(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },
    update_nonD_tbl: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.fill_data_appr(req, res), con).then(data => {
            res.status(200).json(data);
        })
            .catch(err => {
                console.log("json Error : " + err)
                var errMess = '';
                res.status(500).json({ errMess: err });
            });
    },

    trigger_mail: async function (req, res) {

        try {
            const finalData = req.body;
            let assignedUsers = [];
            if (finalData.sts === '2') {
                assignedUsers = finalData.assignedUsers || [];
            }
            else if (finalData.assignedUsers || finalData.assigned_users) {
                const rawUsers = finalData.assignedUsers || finalData.assigned_users;
                assignedUsers = Array.isArray(rawUsers) ? rawUsers : Object.keys(rawUsers);
            }
            console.log("Assigned Users:", assignedUsers);
            console.log("Sent By:", finalData.sentBy);
            // Call Mail Function
            await QltyEmail.trig_mail_non_8d(
                req,
                res,
                con,
                assignedUsers
            );
            dbqyeryexecute.executeSelect(qpSqlc.updateMailTriggeredFlag(req, res), con).then(() => {
                return res.status(200).json({ data: 'success' });
            });
        }
        catch (err) {
            console.log("JSON Error:", err);
            return res.status(500).json({
                errMess: err.message || err
            });
        }
    },
    update_8d_json: function (req, res) {
        var ncp = req.body.ncp_no;
        var json_str = req.body.s_no_reasion_8d_json;
        if (!ncp) return res.status(500).json({ errMess: "ncp_no is required" });
        var query = "UPDATE tbl_qlt_notifi SET s_no_reasion_8d_json = '" + dbValidation.replace(json_str) + "' WHERE s_ncp_no = '" + dbValidation.replace(ncp) + "'";
        dbqyeryexecute.executeSelect(query, con).then(data => {
            res.status(200).json({ message: "Success" });
        }).catch(err => {
            res.status(500).json({ errMess: err });
        });
    },

    getQHApprovalStatus: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getQHApprovalStatus(req, res), con).then(data => {
            res.status(200).json(data);
        }).catch(err => {
            res.status(500).json({ errMess: err });
        });
    },

    getUHApprovalStatus: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.getUHApprovalStatus(req, res), con).then(data => {
            res.status(200).json(data);
        }).catch(err => {
            res.status(500).json({ errMess: err });
        });
    },


    sendQHApproval: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.sendQHApproval(req, res), con).then(data => {
            if (QltyEmail.trigger_qh_approval_mail) {
                QltyEmail.trigger_qh_approval_mail(req, res);
            }
            res.status(200).json(data);
        }).catch(err => {
            res.status(500).json({ errMess: err });
        });
    },

    sendUHApproval: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.sendUHApproval(req, res), con).then(data => {
            if (QltyEmail.trigger_uh_approval_mail) {
                QltyEmail.trigger_uh_approval_mail(req, res);
            }
            res.status(200).json(data);
        }).catch(err => {
            res.status(500).json({ errMess: err });
        });
    },


    updateQHStatus: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.updateQHStatus(req, res), con).then(data => {
            // Trigger Action Mail
            dbqyeryexecute.executeSelect("SELECT * FROM tbl_qlt_notifi WHERE s_ncp_no = '" + req.body.ncp_ref + "'", con).then(report => {
                if (report && report.length > 0) {
                    QltyEmail.trigger_approval_action_mail(req, res, report[0], req.body.status, "Quality Head", req.body.current_uid);
                }
            });
            res.status(200).json(data);
        }).catch(err => {
            res.status(500).json({ errMess: err });
        });
    },

    updateUHStatus: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.updateUHStatus(req, res), con).then(async data => {
            // Fetch complete data for this NCP
            const reportRows = await dbqyeryexecute.executeSelect("SELECT * FROM tbl_qlt_notifi WHERE s_ncp_no = '" + req.body.ncp_ref + "'", con);

            if (reportRows && reportRows.length > 0) {
                const reportData = reportRows[0];

                // Trigger Action Mail to Requester
                QltyEmail.trigger_approval_action_mail(req, res, reportData, req.body.status, "Unit Head", req.body.current_uid);

                // Phase 5 Persistence: If Approved (status 2), update cache
                if (req.body.status === 'Approved') {
                    try {
                        const details = await dbqyeryexecute.executeSelect(qpSqlc.getRelatedCausesAndActions(req.body.ncp_ref), con);

                        const mainData = reportData;
                        const parts = mainData.s_problem_defination.split('__________');

                        if (parts.length >= 2) {
                            const jsonData = JSON.parse(parts[1]);

                            const d4_causes = details.filter(d => d.s_type === 'RCN' || d.s_type === 'RC').map(d => ({
                                cause: d.s_col_1,
                                type: d.s_type,
                                seq: d.s_type_seq_no,
                                status: d.s_status
                            }));

                            const d5_actions = details.filter(d => d.s_type === 'CAL' || d.s_type === 'PRE').map(d => ({
                                action: d.s_col_1,
                                type: d.s_type,
                                seq: d.s_type_seq_no,
                                user: d.s_col_3
                            }));

                            const cacheData = {
                                mat_code: mainData.s_compl_on_mat_desc || '-',
                                defect_type: mainData.s_defect_typ || 'Other',
                                problem_text: jsonData.problem_text,
                                where_text: jsonData.where_text || '',
                                when_text: jsonData.when_text || '',
                                impact_text: jsonData.impact_text || '',
                                d4_causes: JSON.stringify(d4_causes),
                                d5_actions: JSON.stringify(d5_actions)
                            };

                            await dbqyeryexecute.executeSelect(qpSqlc.upsertComplaintCache(cacheData), con);
                        }
                    } catch (e) {
                        console.error("Cache update failed for NCP:", req.body.ncp_ref, e);
                    }
                }
            }

            res.status(200).json(data);
        }).catch(err => {
            res.status(500).json({ errMess: err });
        });
    },
    checkAutoFill: function (req, res) {
        var matCode = req.query.matCode;
        var matDesc = req.query.matDesc;
        var defectText = req.query.defectText;
        var currentNcpNo = req.query.currentNcpNo;
        var currentDate = req.query.currentDate;

        console.log("=== checkAutoFill (backend) called ===");
        console.log("matCode:", matCode);
        console.log("matDesc:", matDesc);
        console.log("defectText:", defectText);
        console.log("currentNcpNo:", currentNcpNo);
        console.log("currentDate:", currentDate);

        var sql = qpSqlc.getMatchingCompletedReport(matCode, matDesc, defectText, currentNcpNo, currentDate);
        console.log("AUTO FILL QUERY:", sql);

        dbqyeryexecute.executeSelect(sql, con).then(result => {
            console.log("checkAutoFill query result:", result);
            if (result.length > 0) {
                res.json({ found: true, data: result[0] });
            } else {
                res.json({ found: false, data: null });
            }
        }).catch(error => {
            console.error("Auto-fill Error:", error);
            res.json({ found: false, data: null, error: error.message });
        });
    },

    cloneHistoricalData: function (req, res) {
        var oldNcp = req.body.oldNcp;
        var newNcp = req.body.newNcp;
        var uid = req.body.uid; // Extract UID from request

        if (!oldNcp || !newNcp || !uid) {
            return res.status(400).json({ success: false, message: "Missing required parameters" });
        }

        // Logic: Execute granular clone. 
        // 1. Overwrite creator with current user in Team Table
        // 2. Clone Action and D2 data
        // 3. Claim ownership of the main notification record
        var sql = qpSqlc.cloneTeamData(oldNcp, newNcp, uid) +
            qpSqlc.cloneActionData(oldNcp, newNcp) +
            qpSqlc.cloneD2Data(oldNcp, newNcp) +
            qpSqlc.claimReportOwnership(newNcp, uid);

        dbqyeryexecute.executeSelect(sql, con).then(result => {
            res.json({ success: true, message: "Data synchronized and ownership assigned to " + uid });
        }).catch(error => {
            console.error("Clone Data Error:", error);
            res.status(500).json({ success: false, error: error.message });
        });
    },

    send_closure_mail: function (req, res) {
        var ncpRef = req.body.ncp_ref;
        if (!ncpRef) {
            return res.json({ success: false, message: "Missing NCP reference" });
        }

        // 1. Check if mail was already sent
        var checkSql = qpSqlc.checkClosureMailFlag(req, res);
        dbqyeryexecute.executeSelect(checkSql, con).then(flagRes => {
            if (flagRes && flagRes.length > 0) {
                // You can add logic to prevent duplicate emails based on some flag
                if (flagRes[0].closureMailSent == 1) return res.json({ success: true, message: "Mail already sent" });
                var reportData = flagRes[0];

                // 2. Fetch D1 users
                var userSql = qpSqlc.getD1UsersForEmail(req, res);
                dbqyeryexecute.executeSelect(userSql, con).then(userRes => {
                    if (userRes && userRes.length > 0) {
                        var baseUrl = "http://" + req.headers.host;
                        QltyEmail.trigger_d1_closure_mail(userRes, reportData, baseUrl);

                        // 3. Update flag to avoid resending
                        var updateSql = qpSqlc.updateClosureMailFlag(req, res);
                        dbqyeryexecute.executeSelect(updateSql, con).then(() => {
                            return res.json({ success: true, message: "Closure mail sent" });
                        }).catch(e => {
                            console.log("Error updating closure flag", e);
                            return res.json({ success: true, message: "Closure mail sent but flag update failed" });
                        });

                    } else {
                        return res.json({ success: false, message: "No D1 team members found" });
                    }
                }).catch(err => {
                    console.log(err);
                    return res.json({ success: false, error: err });
                });
            } else {
                return res.json({ success: false, message: "Report not found" });
            }
        }).catch(err => {
            console.log(err);
            return res.json({ success: false, error: err });
        });
    },

    addQHUser: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.createQHMasterTable(), con).then(() => {
            dbqyeryexecute.executeSelect(qpSqlc.addQHUser(req), con).then(data => {
                res.status(200).json({ message: "User added successfully", data: data });
            }).catch(err => {
                res.status(500).json({ errMess: err });
            });
        }).catch(err => {
            res.status(500).json({ errMess: "Error creating master table: " + err });
        });
    },

    getQHUsers: function (req, res) {
        dbqyeryexecute.executeSelect(qpSqlc.createQHMasterTable(), con).then(() => {
            dbqyeryexecute.executeSelect(qpSqlc.getQHUsers(), con).then(data => {
                res.status(200).json(data);
            }).catch(err => {
                res.status(500).json({ errMess: err });
            });
        }).catch(err => {
            res.status(500).json({ errMess: "Error creating master table: " + err });
        });
    },

    updateCauseLibShowInReport: function (req, res) {
        try {
            var ncpRef = req.body.ncp_ref || '';
            if (!ncpRef) {
                return res.status(200).json({ success: false, message: "NCP reference missing." });
            }
            var flagVal = req.body.n_show_in_report;
            if (flagVal !== 0 && flagVal !== 1 && flagVal !== '0' && flagVal !== '1' && flagVal !== true && flagVal !== false) {
                return res.status(200).json({ success: false, message: "Invalid flag value." });
            }
            var updateSql = qpSqlc.updateCauseLibShowInReport(req, res);
            dbqyeryexecute.executeSelect(updateSql, con).then(result => {
                return res.status(200).json({ success: true, message: "Saved.", data: result });
            }).catch(err => {
                console.log("updateCauseLibShowInReport error:", err);
                return res.status(500).json({ success: false, message: "DB error.", errMess: err });
            });
        } catch (e) {
            console.log("updateCauseLibShowInReport exception:", e);
            return res.status(500).json({ success: false, message: "Server error.", errMess: e.toString() });
        }
    },
    getUserDept: function (req, res) {
        try {
            var userName = (req.body.user_name || '').trim();
            if (!userName) {
                return res.status(200).json({ success: true, s_dept: '' });
            }
            var sql = qpSqlc.getUserDept(req, res);
            dbqyeryexecute.executeSelect(sql, con).then(result => {
                var dept = '';
                if (result && result.length && result[0].s_dept) {
                    dept = result[0].s_dept;
                }
                return res.status(200).json({ success: true, s_dept: dept });
            }).catch(err => {
                console.log("getUserDept error:", err);
                return res.status(200).json({ success: false, s_dept: '', errMess: err });
            });
        } catch (e) {
            console.log("getUserDept exception:", e);
            return res.status(200).json({ success: false, s_dept: '', errMess: e.toString() });
        }
    },

    saveSystematicFailureAssessment: function (req, res) {
        try {
            var ncpRef = (req.body.ncp_ref || '').toString().trim();
            if (!ncpRef) {
                return res.status(200).json({ success: false, message: "NCP reference missing." });
            }
            var sqlStatements = qpSqlc.saveSystematicFailureAssessment(req, res);
            if (!sqlStatements || !Array.isArray(sqlStatements) || sqlStatements.length !== 3) {
                return res.status(500).json({ success: false, message: "SQL builder error." });
            }
            var existsSql = sqlStatements[0];
            var insertSql = sqlStatements[1];
            var updateSql = sqlStatements[2];

            dbqyeryexecute.executeSelect(existsSql, con).then(rows => {
                var finalStmt = (rows && rows.length > 0) ? updateSql : insertSql;
                return dbqyeryexecute.executeSelect(finalStmt, con).then(data => {
                    return res.status(200).json({ success: true, message: "Saved.", data: data });
                });
            }).catch(err => {
                console.log("saveSystematicFailureAssessment DB error:", err);
                return res.status(500).json({ success: false, message: "DB error.", errMess: err });
            });
        } catch (e) {
            console.log("saveSystematicFailureAssessment exception:", e);
            return res.status(500).json({ success: false, message: "Server error.", errMess: e.toString() });
        }
    },

    saveSfaWhy: function (req, res) {
        try {
            var ncpRef = (req.body.ncp_ref || '').toString().trim();
            if (!ncpRef) {
                return res.status(200).json({ success: false, message: "NCP reference missing." });
            }
            var sql = qpSqlc.saveSfaWhy(req, res);
            dbqyeryexecute.executeSelect(sql, con).then(data => {
                return res.status(200).json({ success: true, message: "Saved.", insertId: data && data.insertId ? data.insertId : null });
            }).catch(err => {
                console.log("saveSfaWhy DB error:", err);
                return res.status(500).json({ success: false, message: "DB error.", errMess: err });
            });
        } catch (e) {
            console.log("saveSfaWhy exception:", e);
            return res.status(500).json({ success: false, message: "Server error.", errMess: e.toString() });
        }
    },

    deleteSfaWhy: function (req, res) {
        try {
            var pkId = (req.body.pk_id || '').toString().trim();
            if (!pkId) {
                return res.status(200).json({ success: false, message: "Record id missing." });
            }
            var sql = qpSqlc.deleteSfaWhy(req, res);
            dbqyeryexecute.executeSelect(sql, con).then(data => {
                return res.status(200).json({ success: true, message: "Deleted." });
            }).catch(err => {
                console.log("deleteSfaWhy DB error:", err);
                return res.status(500).json({ success: false, message: "DB error.", errMess: err });
            });
        } catch (e) {
            console.log("deleteSfaWhy exception:", e);
            return res.status(500).json({ success: false, message: "Server error.", errMess: e.toString() });
        }
    },

    deleteAllSfaWhys: function (req, res) {
        try {
            var ncpRef = (req.body.ncp_ref || '').toString().trim();
            if (!ncpRef) {
                return res.status(200).json({ success: false, message: "NCP reference missing." });
            }
            var sql = qpSqlc.deleteAllSfaWhys(req, res);
            dbqyeryexecute.executeSelect(sql, con).then(data => {
                return res.status(200).json({ success: true, message: "Deleted all SFA Why rows." });
            }).catch(err => {
                console.log("deleteAllSfaWhys DB error:", err);
                return res.status(500).json({ success: false, message: "DB error.", errMess: err });
            });
        } catch (e) {
            console.log("deleteAllSfaWhys exception:", e);
            return res.status(500).json({ success: false, message: "Server error.", errMess: e.toString() });
        }
    }

};