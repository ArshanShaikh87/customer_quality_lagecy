var config = require("../../config/config"); // this is for Query execution phase with COnnection   // This is emailing .js

var financial_year = "";
var today = new Date();
if ((today.getMonth() + 1) <= 3) {
    financial_year = (today.getFullYear() - 1) + "-" + today.getFullYear().toString().substr(2, 4)
} else {
    financial_year = today.getFullYear() + "-" + (today.getFullYear() + 1).toString().substr(2, 4)
}

module.exports = {

    getFromEmailByRegion: function(regionStr) {
        if (!regionStr) return "dms.support2@eplglobal.com";
        let region = regionStr.trim().toUpperCase();
        if (region.includes("AMESA")) return "quality.amesa@eplglobal.com";
        if (region.includes("EAP")) return "quality.eap@eplglobal.com";
        if (region.includes("EUROPE")) return "quality.europe@eplglobal.com";
        if (region.includes("AMERICA")) return "quality.america@eplglobal.com";
        return "dms.support2@eplglobal.com"; // Fallback
    },

    email_tri_complete: function (req, res, rest2, rest3) {
       
        var data = req.body;
        var cal_name = rest2[1];
        var cal_mail_name = "", touser = "", rds_mail_name = "", pre_mail_name = "";
        for (var i = 0; i < rest3.length; i++) {//Trigger mail to plant head
            if (i == rest3.length - 1) {
                touser += rest3[i].S_EMAIL_ID + "@eplglobal.com";
            } else {
                touser += rest3[i].S_EMAIL_ID + "@eplglobal.com,";
                }
        } 

        var CAL = [], RDS = [], PRE = [];

        for (var j = 0; j < cal_name.length; j++) {
            var name = cal_name[j].s_type;
            switch (name) {
                case 'CAL':
                    CAL.push(cal_name[j].s_col_3 + "@eplglobal.com");
                    break;
                case 'RDS':
                    RDS.push(cal_name[j].s_col_2 + "@eplglobal.com");
                    break;
                case 'PRE':
                    PRE.push(cal_name[j].s_col_5 + "@eplglobal.com");
                    break;            
                default:
                    break;
            }
        }

        var CAL_email = [], RDS_email = [], PRE_email = [];
        CAL_email = [...new Set(CAL.map(item => item))];
        RDS_email = [...new Set(RDS.map(item => item))];
        PRE_email = [...new Set(PRE.map(item => item))];

        cal_mail_name = CAL_email.toLocaleString();
        rds_mail_name = RDS_email.toLocaleString();
        pre_mail_name = PRE_email.toLocaleString();

       /* for(var j=0;j<cal_name.length;j++){
            if(cal_name[j].s_type=='CAL'){//Trigger mail to Corrective Action Long term
                if(j == cal_name.length-1){
                    cal_mail_name +=cal_name[j].s_col_3+"@eplglobal.com";
                }else{
                    cal_mail_name +=cal_name[j].s_col_3+"@eplglobal.com,";
                }
            }else if(cal_name[j].s_type=='RDS'){//Trigger mail to Review docu System
                if(j == cal_name.length-1){
                    rds_mail_name +=cal_name[j].s_col_2+"@eplglobal.com";
                }else{
                    rds_mail_name +=cal_name[j].s_col_2+"@eplglobal.com,";
                }
            }else if(cal_name[j].s_type == 'PRE'){//Trigger mail to Prevention
                if(j == cal_name.length-1){
                    pre_mail_name +=cal_name[j].s_col_5+"@eplglobal.com";
                }else{
                    pre_mail_name +=cal_name[j].s_col_5+"@eplglobal.com,";
                }
            }
        } */
        
        //Trigger mail to plant head
        var html = "Dear Sir/Madam,<br><br>Greetings !<br><br>8D report has been sent to you for your verifictaion and reference.<p><b>Notification number :</b>&nbsp;&nbsp;" + rest2[0][0].s_ncp_no + " </p><p><b>Cutomer Name :</b>&nbsp;&nbsp;" + rest2[0][0].s_cust_name + " </p><p><b>Complaint  description  :</b>&nbsp;&nbsp;" + rest2[0][0].s_damage_code+":"+rest2[0][0].s_damage_code_desc + " </p><p><b>Product name  :</b>&nbsp;&nbsp;" + rest2[0][0].s_compl_on_mat_desc + " </p><p><b>Defect Qty   :</b>&nbsp;&nbsp;" + rest2[0][0].s_defect_qnty + " </p>";
        html += "<br><a href='http://192.168.10.63:9000/pro_report_display?status="+data.status+"_"+data.NCP_ref+"'>Please click on below link to open the 8D report. (" + data.NCP_ref + ")</a>";
        html += "<br><br>With Regards,<br>QUALITY<br><br><font color='red'><b>Note:</b>*** This is system generated Email. ***";

        //Trigger mail to Corrective Action Long term
        var html_cal = "Dear Sir/Madam,<br><br>Greetings !<br><br>You have been assigned some of the following actions towards closue of 8D , kindly complete it within given timeline.<p><b>Notification number :</b>&nbsp;&nbsp;" + rest2[0][0].s_ncp_no + " </p><p><b>Cutomer Name :</b>&nbsp;&nbsp;" + rest2[0][0].s_cust_name + " </p><p><b>Complaint  description :</b>&nbsp;&nbsp;" + rest2[0][0].s_damage_code+":"+rest2[0][0].s_damage_code_desc + " </p><p><b>Product name :</b>&nbsp;&nbsp;" + rest2[0][0].s_compl_on_mat_desc + " </p>";
        html_cal +="<div><table border='1'>";
        html_cal +="<tr><th>Sr. no</th><th>Identified Root cause</th><th>Corrective action</th><th>Responsible</th><th>Target Date</th></tr>";
        //html_cal +="<tbody>";
                    for(var j=0;j<cal_name.length;j++){
                        if(cal_name[j].s_type=='CAL'){
                            html_cal +="<tr><td>"+(j+1)+"</td><td>"+cal_name[j].s_col_1+"</td><td>"+cal_name[j].s_col_2+"</td><td>"+cal_name[j].s_col_3+"</td><td>"+cal_name[j].s_col_4+"</td></tr>";
                        }
                    }    
        //html_cal +="</tbody>";
        html_cal +="</table></div>";
        //html_cal += "<br><a href='http://192.168.10.63:9000/pro_report_display?status="+data.status+"_"+data.NCP_ref+"'>Please click on below link to open the 8D report. (" + data.NCP_ref + ")</a>";
	html_cal += "<br><a href='http://192.168.10.57:9000/quality_process?status=" + encodeURIComponent(data.status || '2') + "&ncp=" + encodeURIComponent(data.NCP_ref) + "&view=assigned_user&tab=5'>Please click on below link to open the 8D report. (" + data.NCP_ref + ")</a>";
 	html_cal += "<br><br>With Regards,<br>QUALITY<br><br><font color='red'><b>Note:</b>*** This is system generated Email. ***";

        //Trigger mail to Review docu System
        var html_rds = "Dear Sir/Madam,<br><br>Greetings !<br><br>You have been assigned task for the review / change in documents while performing 8D - complaint analysis of -<p><b>Notification number :</b>&nbsp;&nbsp;" + rest2[0][0].s_ncp_no + " </p><p><b>Cutomer Name :</b>&nbsp;&nbsp;" + rest2[0][0].s_cust_name + " </p><p><b>Complaint  description :</b>&nbsp;&nbsp;" + rest2[0][0].s_damage_code+":"+rest2[0][0].s_damage_code_desc + " </p><p><b>Product name :</b>&nbsp;&nbsp;" + rest2[0][0].s_compl_on_mat_desc + " </p><p>Documents review summary assign is as :-</p>";
        html_rds +="<div><table border='1'>";
        html_rds +="<tr><th>Sr. no</th><th>Plans</th><th>Review Detail</th><th>Responsible</th><th>Plan Date</th><th>Actual Date</th><th>Status</th></tr>";
        //html_rds +="<tbody>";
                    for(var j=0;j<cal_name.length;j++){
                        if(cal_name[j].s_type=='RDS'){
                            html_rds +="<tr><td>"+(j+1)+"</td><td>"+cal_name[j].s_col_1+"</td><td>"+cal_name[j].s_reviw_detail+"</td><td>"+cal_name[j].s_col_2+"</td><td>"+cal_name[j].s_col_3+"</td><td>"+cal_name[j].s_col_4+"</td><td>"+cal_name[j].s_col_5+"</td></tr>";
                        }
                    }    
        // +="</tbody>";
        html_rds +="</table></div>";
        html_rds += "<br><a href='http://192.168.10.63:9000/pro_report_display?status="+data.status+"_"+data.NCP_ref+"'>Please click on below link to open the 8D report. (" + data.NCP_ref + ")</a>";
        html_rds += "<br><br>With Regards,<br>QUALITY<br><br><font color='red'><b>Note:</b>*** This is system generated Email. ***";

        //Trigger mail to Prevention
        var html_pre = "Dear Sir/Madam,<br><br>Greetings !<br><br>You have been assigned task for elimination and prevention of complaint.<p><b>Notification number :</b>&nbsp;&nbsp;" + rest2[0][0].s_ncp_no + " </p><p><b>Cutomer Name :</b>&nbsp;&nbsp;" + rest2[0][0].s_cust_name + " </p><p><b>Complaint  description :</b>&nbsp;&nbsp;" + rest2[0][0].s_damage_code+":"+rest2[0][0].s_damage_code_desc + " </p><p><b>Product name :</b>&nbsp;&nbsp;" + rest2[0][0].s_compl_on_mat_desc + " </p>";
        html_pre +="<div><table border='1'>";
        html_pre +="<tr><th>Sr. no</th><th>Processes / Products</th><th>Prevention Action</th><th>Error Profing</th><th>Date</th><th>Email</th></tr>";
                    for(var j=0;j<cal_name.length;j++){
                        if(cal_name[j].s_type=='PRE'){
                            html_pre +="<tr><td>"+(j+1)+"</td><td>"+cal_name[j].s_col_1+"</td><td>"+cal_name[j].s_col_2+"</td><td>"+cal_name[j].s_col_3+"</td><td>"+cal_name[j].s_col_4+"</td><td>"+cal_name[j].s_col_5+"</td></tr>";
                        }
                    }
        html_pre +="</table></div>";
        html_pre += "<br><a href='http://192.168.10.63:9000/pro_report_display?status="+data.status+"_"+data.NCP_ref+"'>Please click on below link to open the 8D report. (" + data.NCP_ref + ")</a>";
        html_pre += "<br><br>With Regards,<br>QUALITY<br><br><font color='red'><b>Note:</b>*** This is system generated Email. ***";

      
        //Trigger mail to plant head
        config.outermailserver.send({
            from: "dms.support1@eplglobal.com",
            to: 'rajesh.karn@eplglobal.com', //touser,
            // cc: 'dms.support2@eplglobal.com', //data.uid+"@eplglobal.com",
            subject:"8D Report_"+ rest2[0][0].s_ncp_no + "_" + rest2[0][0].s_cust_name + "_" + rest2[0][0].s_damage_code,
            attachment:
                [
                    { data: html, alternative: true }
                ]
        },
            function (err, message) {
                if (err) {
                    console.log(`Error=>${err}`);
                } else {
                    console.log(`Mail sent to plant head`);
                }
            });
       

       
        //Trigger mail to Corrective Action Long term
        config.outermailserver.send({
            from: "dms.support1@eplglobal.com",
            to: 'rajesh.karn@eplglobal.com', 
            // cc: 'dms.support2@eplglobal.com', //data.uid+"@eplglobal.com",
            subject:"Corrective Action_"+ rest2[0][0].s_ncp_no + "_" + rest2[0][0].s_cust_name + "_" + rest2[0][0].s_damage_code,
            attachment:
                [
                    { data: html_cal, alternative: true }
                ]
        },
            function (err, message) {
                if (err) {
                    console.log(`Error=>${err}`);
                } else {
                    console.log(`Mail sent for Corrective Action Long term`);
                }
            });
       


      
        //Trigger mail to Review docu System
        config.outermailserver.send({
            from: "dms.support1@eplglobal.com",
            to: 'rajesh.karn@eplglobal.com', 
            // cc: 'dms.support2@eplglobal.com', //data.uid+"@eplglobal.com",
            bcc: 'arshan.munir@kosqu.com',
            subject: "Document Review _DMS",
            attachment:
                [
                    { data: html_rds, alternative: true }
                ]
        },
            function (err, message) {
                if (err) {
                    console.log(`Error=>${err}`);
                } else {
                    console.log(`Mail sent for Document Review`);
                }
            });
       

       
        //Trigger mail to Prevention
        config.outermailserver.send({
            from: "dms.support1@eplglobal.com",
            to: 'rajesh.karn@eplglobal.com', //pre_mail_name,
            // cc: 'dms.support2@eplglobal.com', //data.uid+"@eplglobal.com",
            bcc: 'arshan.munir@kosqu.com',
            subject: "Information of prevention and error proofing",
            attachment:
                [
                    { data: html_pre, alternative: true }
                ]
        },
            function (err, message) {
                if (err) {
                    console.log(`Error=>${err}`);
                } else {
                    console.log(`Mail sent for Prevention & Error Proofing`);
                }
            });
       // console.log('eeeeeeee');
    },
trig_mail_non_8d: function (req, res, con, assignedUsers) {
        //console.log(filepath);
        var d = new Date();
        var year = d.getFullYear();

        var month = new Array("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec");
        var mnth = month[d.getMonth()];
        var data = req.body;
        var assignedUsers1 = req.body.assigned_users;
        var touser = '', ccuser = '', sub = '';
        if (req.body.sts === '2') {
            let assignedUsers = req.body.assignedUsers || [];

            // ?? Convert single user string to array
            if (typeof assignedUsers === 'string') {
                assignedUsers = [assignedUsers];
            }

            for (let i = 0; i < assignedUsers.length; i++) {

                touser += assignedUsers[i] + "@eplglobal.com,";
                
            }
ccuser = req.body.sentBy + "@eplglobal.com,";
        }
        // else if (req.body.rmrk_crtn === 'remarks_correction') {
        //     assignedUsers = req.body.assignedUsers || [];
        //     touser += assignedUsers + "@eplglobal.com,";
        //     ccuser += req.body.sentBy;
        // }
        else {
            for (let i = 0; i < assignedUsers1.length; i++) {//Trigger mail to plant head
                touser += assignedUsers1[i] + "@eplglobal.com,";
            }
ccuser = req.body.uid;
        }

        let htmls = ``;
        htmls += `Dear User,<br>You have been assigned actions in the CAPA report for<br><br>`;
        htmls += `Period From <b>April ${financial_year.split("-")[0]}</b> to <b>${mnth} ${financial_year.split("-")[1]}</b>.<br><br>`;
        htmls += `Details are as -<br>`;

        htmls += `<b>Notification number :-</b> ${data.ncp}<br>`;
        htmls += `<b>Customer Name :-</b> ${data.cust_nm}<br>`;
        htmls += `<b>Complaint description :-</b> ${data.comp_desc}<br>`;
        htmls += `<b>Product name :-</b> ${data.prod_name}<br>`;
        htmls += `Please review your assigned items and update the actions & status promptly to ensure timely closure.<br><br>`;

       // htmls += `<b>to user :-</b> ${touser}<br>`;
        // htmls += `<b>cc user :-</b>${ccuser}<br>`;
        htmls += `<b>Action Details :-</b><br>`;

        if (req.body.sts === '1') {
            sub = `Remarks inputs in Non-8D Report`;
            htmls += "<br><b>Portal Link: </b><a href='http://192.168.10.57:9000/appr_noti?status="
                + encodeURIComponent(data.sts)
                + "&ncp="
                + encodeURIComponent(data.ncp)
                + "'>Please click on below link to open the Non-8D report. ("
                + encodeURIComponent(data.ncp)
                + ") and update your action & status</a>";

        } else if (req.body.sts === '2' && (req.body.rmrk_crtn === '' || req.body.rmrk_crtn === undefined)) {
            sub = `Remarks inputs in 8D Report`;
            htmls += "<br><b>Portal Link: </b><a href='http://192.168.10.57:9000/quality_process?status="
                + encodeURIComponent(data.sts)
                + "&ncp="
                + encodeURIComponent(data.ncp)
                + "&view=assigned_user"
                + (data.tab ? "&tab=" + data.tab : "") + "'>Please click on below link to open the 8D report. ("
                + encodeURIComponent(data.ncp)
                + ")"
                + "and update your action & status</a>";

        } else if (req.body.rmrk_crtn === 'remarks_correction') {

            sub = `Remarks Correction Request 8D Report`;
            htmls += "<br><b>Portal Link: </b><a href='http://192.168.10.57:9000/quality_process?status="
                + encodeURIComponent(data.sts)
		+ "&ncp="
                + encodeURIComponent(data.ncp)
		
                + "&view=assigned_user"
                + (data.tab ? "&tab=" + data.tab : "") + "'>Please click on below link to open the 8D report. ("
                + encodeURIComponent(data.ncp)
                + ")"
                + "and update your action & status</a>";

        } else {

            sub = `your inputs in 8D Report`;
            htmls += "<br><b>Portal Link: </b><a href='http://192.168.10.57:9000/quality_process?status="
                + encodeURIComponent(data.sts)
		
                + "&ncp="
                + encodeURIComponent(data.ncp)
		
                + "&view=assigned_user"
                + (data.tab ? "&tab=" + data.tab : "") + "'>Please click on below link to open the 8D report. ("
                + encodeURIComponent(data.ncp)
                + ") and update your action & status</a>";
        }
        // htmls += "<br><a href='https://entgra.eplglobal.com/bpmn/pro_report_display/:status=" + data.status + "_" + data.ncp + "'>Please click on below link to open the 8D report. (" + data.ncp + ")</a>";

        htmls += `<br><b>Deadline :- ${d}</b><br><br>`;
        htmls += `<address>With Regards,<br>${data.sentBy || data.uid}<br>EPL Limited.<br></address><br><font color='red'><b>Note:</b>*** This is system generated Email. ***`;

        config.connection.query(`SELECT s_region FROM tbl_qlt_notifi WHERE s_ncp_no='${data.ncp}'`, function(dbErr, rowResult) {
            let dynamicFrom = "dms.support2@eplglobal.com";
            if (!dbErr && rowResult && rowResult.length > 0) {
                dynamicFrom = module.exports.getFromEmailByRegion(rowResult[0].s_region);
            }

        config.outermailserver.send({
                from: dynamicFrom,
            to: `${touser}`,
            // to: `nitesh.thakur@kosqu.com,apeksha.singh@kosqu.com,support.pp6@eplglobal.com`,
            cc: `${ccuser}` + `,apeksha.singh@kosqu.com`,
            bcc: 'arshan.munir@kosqu.com',
            subject: sub,
            //subject: "Kindly Check the following mail",
            attachment: [
                { data: htmls, alternative: true }
            ]

        },
            function (err, message) {
                if (err) {
                    console.log(err);
                    //res.status(200).json({ "errmsg": err });
                } else {
                    console.log(message);
                    console.log("NON 8D days mail triggered...");
                    //res.status(200).json({ 'message': "Success", data: data1 });
                }
            });
        });
    },

    trigger_qh_approval_mail: function (req, res) {
        var data = req.body;
        var touser = data.qh_id.includes('@') ? data.qh_id : data.qh_id + "@eplglobal.com";
        var ccuser = data.sent_by.includes('@') ? data.sent_by : data.sent_by + "@eplglobal.com";

        var sub = "Action Required: Quality Head Approval for 8D Report (" + data.ncp_ref + ")";

        var htmls = "Dear Sir/Madam, <br><br>";
        htmls += "The 8D Report for <b>" + data.ncp_ref + "</b> (Plant: " + data.qh_plant + ") is submitted and requires your approval.<br><br>";
        htmls += "<b>Portal Link: </b><a href='http://192.168.10.57:9000/quality_process?status=" + encodeURIComponent(data.sts || '2') + "&ncp=" + encodeURIComponent(data.ncp_ref) + "&tab=8&view=main_user'>Click here to open the 8D report (Problem Closure tab)</a><br><br>";
       htmls += `<address>With Regards,<br>${data.sent_by}<br>EPL Limited.<br></address><br><font color='red'><b>Note:</b>*** This is system generated Email. ***`;

        config.connection.query(`SELECT s_region FROM tbl_qlt_notifi WHERE s_ncp_no='${data.ncp_ref}'`, function(dbErr, rowResult) {
            let dynamicFrom = "dms.support2@eplglobal.com";
            if (!dbErr && rowResult && rowResult.length > 0) {
                dynamicFrom = module.exports.getFromEmailByRegion(rowResult[0].s_region);
            }

        config.outermailserver.send({
                from: dynamicFrom,
            to: touser,
            cc: ccuser + ",apeksha.singh@kosqu.com",
            bcc: 'arshan.munir@kosqu.com',
            subject: sub,
            attachment: [
                { data: htmls, alternative: true }
            ]
        }, function (err, message) {
            if (err) {
                console.log(err);
            } else {
                console.log("QH Approval mail triggered to " + touser);
            }
            });
        });
    },

    trigger_uh_approval_mail: function (req, res) {
        var data = req.body;
        var touser = data.uh_id.includes('@') ? data.uh_id : data.uh_id + "@eplglobal.com";
        var ccuser = data.sent_by.includes('@') ? data.sent_by : data.sent_by + "@eplglobal.com";

        var sub = "Action Required: Unit Head Approval for 8D Report (" + data.ncp_ref + ")";

        var htmls = "Dear Sir/Madam, <br><br>";
        htmls += "The 8D Report for <b>" + data.ncp_ref + "</b> (Plant: " + data.uh_plant + ") is submitted and requires your approval.<br><br>";
        htmls += "<b>Portal Link: </b><a href='http://192.168.10.57:9000/quality_process?status=" + encodeURIComponent(data.sts || '2') + "&ncp=" + encodeURIComponent(data.ncp_ref) + "&tab=8&view=main_user'>Click here to open the 8D report (Problem Closure tab)</a><br><br>";
     htmls += `<address>With Regards,<br>${data.sent_by}<br>EPL Limited.<br></address><br><font color='red'><b>Note:</b>*** This is system generated Email. ***`;

        config.connection.query(`SELECT s_region FROM tbl_qlt_notifi WHERE s_ncp_no='${data.ncp_ref}'`, function(dbErr, rowResult) {
            let dynamicFrom = "dms.support2@eplglobal.com";
            if (!dbErr && rowResult && rowResult.length > 0) {
                dynamicFrom = module.exports.getFromEmailByRegion(rowResult[0].s_region);
            }

        config.outermailserver.send({
                from: dynamicFrom,
            to: touser,
            cc: ccuser + ",nitesh.thakur@kosqu.com",
            bcc: 'arshan.munir@kosqu.com',
            subject: sub,
            attachment: [
                { data: htmls, alternative: true }
            ]
        }, function (err, message) {
            if (err) {
                console.log(err);
            } else {
                console.log("UH Approval mail triggered to " + touser);
            }
            });
        });
    },


trigger_approval_action_mail: function (req, res, reportData, actionStatus, headRole, headId) {
        var data = req.body;
        
        // Safety checks for undefined values
        function safeEmail(id) {
            if (!id) return null;
            return id.includes('@') ? id : id + "@eplglobal.com";
        }

        var touser = safeEmail(reportData.s_created_by);
        var ccuser = safeEmail(headId);

       if (headRole === 'Unit Head' && actionStatus === 'Rejected' && reportData.s_quality_head) {
            var qh_email = safeEmail(reportData.s_quality_head);
            if (ccuser && qh_email) {
                ccuser += "," + qh_email;
            } else if (qh_email) {
                ccuser = qh_email;
            }
        }

        var sub = "Update: " + headRole + " has " + actionStatus + " the 8D Report (" + (reportData.s_ncp_no || 'N/A') + ")";

        var htmls = "Dear Sir/Madam, <br><br>";
        htmls += "This is to inform you that the " + headRole + " has <b>" + actionStatus + "</b> the approval request for 8D Report: <b>" + (reportData.s_ncp_no || 'N/A') + "</b>.<br><br>";
        
        if (actionStatus === 'Rejected') {
            htmls += "Since the request has been rejected, you can now select a different head and resubmit for approval if needed.<br><br>";
        } else {
            htmls += "Both Quality Head and Unit Head approvals are required to complete the report closure.<br><br>";
        }

        htmls += "<b>Portal Link: </b><a href='http://192.168.10.57:9000/quality_process?status=" + encodeURIComponent(reportData.n_status || '2') + "&ncp=" + encodeURIComponent(reportData.s_ncp_no || '') + "&tab=8&view=main_user'>Click here to open the 8D report (Problem Closure tab)</a><br><br>";
        htmls += `<address>With Regards,<br>Quality Department<br>EPL Limited.<br></address><br><font color='red'><b>Note:</b>*** This is system generated Email. ***`;

        if (!touser) {
            console.warn("trigger_approval_action_mail: No valid 'to' email address found, skipping mail.");
            return;
        }

        config.outermailserver.send({
            from: module.exports.getFromEmailByRegion(reportData.s_region),
            to: touser,
            cc: (ccuser || '') + ",nitesh.thakur@kosqu.com",
            bcc: 'arshan.munir@kosqu.com',
            subject: sub,
            attachment: [
                { data: htmls, alternative: true }
            ]
        }, function (err, message) {
            if (err) {
                console.log(err);
            } else {
                console.log(headRole + " Action mail triggered to " + touser);
            }
        });
    },

 trigger_d1_closure_mail: function (d1Users, reportData, baseUrl) {
        if (!d1Users || d1Users.length === 0) return;

       var touser = d1Users.map(u => u.s_user_name ? (u.s_user_name + "@eplglobal.com") : null).filter(e => e).join(',');
        if (!touser) return;

        var sub = "8D Report - Problem Closure Initialized for " + reportData.s_ncp_no;
        var htmls = "Dear Team,<br><br>";
        htmls += "The 8D report <b>" + reportData.s_ncp_no + "</b> has moved to the <b>Problem Closure & Sign-off</b> stage.<br>";
        htmls += "As a member of the D1 team, this is an automated notification to inform you of the progress.<br><br>";

        htmls += "<b>Portal Link: </b><a href='" + baseUrl + "/quality_process?status=" + encodeURIComponent(reportData.n_status || '2') + "&ncp=" + encodeURIComponent(reportData.s_ncp_no) + "&tab=8&view=main_user'>Click here to open the 8D report</a><br><br>";
        htmls += `<address>With Regards,<br>Quality Department<br>EPL Limited.<br></address><br><font color='red'><b>Note:</b>*** This is system generated Email. ***`;

        config.outermailserver.send({
            from: module.exports.getFromEmailByRegion(reportData.s_region),
            to: touser,
            cc: "nitesh.thakur@kosqu.com",
            bcc: 'arshan.munir@kosqu.com',
            subject: sub,
            attachment: [
                { data: htmls, alternative: true }
            ]
        }, function (err, message) {
            if (err) {
                console.log("Error sending D1 closure mail:", err);
            } else {
                console.log("D1 Closure mail triggered to " + touser);
            }
        });
    },

    sendD5PendingReminder: async function (data) {
        try {
            var subject = "Reminder: D5 Corrective Action Pending Task - " + data.s_ncp_no;
            var html = "Hi " + data.responsible_person + ",<br><br>";
            html += "This is a reminder that you have been assigned a Corrective Action in D5, but you have not added your remarks yet.<br><br>";
            html += "<table border='1' style='border-collapse: collapse; width: 100%;'>";
            html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>NCP Ref No</th><td style='padding: 8px;'>" + data.s_ncp_no + "</td></tr>";
            html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>Corrective Action</th><td style='padding: 8px;'>" + data.corrective_action + "</td></tr>";
            html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>Status</th><td style='padding: 8px; color: red;'><b>Pending</b></td></tr>";
            html += "</table><br>";
            
            // Link to D5 page
            var d5Link = "http://192.168.10.57:9000/quality_process?status=2&ncp=" + encodeURIComponent(data.s_ncp_no) + "&view=assigned_user&tab=5";
            html += "<a href='" + d5Link + "' style='background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;'>Click here to add your remark in D5</a><br><br>";
            
            html += "Regards,<br>Quality Team";

            const promise = new Promise((resolve, reject) => {
                config.connection.query(`SELECT s_region FROM tbl_qlt_notifi WHERE s_ncp_no='${data.s_ncp_no}'`, function(dbErr, rowResult) {
                    let dynamicFrom = "dms.support2@eplglobal.com";
                    if (!dbErr && rowResult && rowResult.length > 0) {
                        dynamicFrom = module.exports.getFromEmailByRegion(rowResult[0].s_region);
                    }
                    config.outermailserver.send({
                        from: dynamicFrom,
                        to: data.email_id,
                        bcc: 'arshan.munir@kosqu.com',
                        subject: subject,
                        attachment: [{ data: html, alternative: true }]
                    }, function (err, message) {
                        if (err) {
                            console.error("D5 Email Error:", err);
                            reject(err);
                        } else {
                            console.log("D5 Pending Reminder Email Sent Successfully for NCP: " + data.s_ncp_no);
                            resolve(message);
                        }
                    });
                });
            });
            return await promise;
        } catch (error) {
            console.error("sendD5PendingReminder Error:", error);
        }
    },

    sendD5CompletionToInitiator: async function (data) {
        try {
            var subject = "Update: D5 Corrective Action Remark Added - " + data.s_ncp_no;
            var html = "Hi,<br><br>";
            html += "The assigned user (<b>" + data.assigned_user + "</b>) has successfully added their remark for the following Corrective Action in D5.<br>";
            html += "<b>You can now proceed to complete the D6 (Monitoring Effectiveness) step.</b><br><br>";
            html += "<table border='1' style='border-collapse: collapse; width: 100%;'>";
            html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>NCP Ref No</th><td style='padding: 8px;'>" + data.s_ncp_no + "</td></tr>";
            html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>Corrective Action</th><td style='padding: 8px;'>" + data.corrective_action + "</td></tr>";
            html += "</table><br>";
            
            // Link to main user portal (D6 tab)
            var reportLink = "http://192.168.10.57:9000/quality_process?status=2&ncp=" + encodeURIComponent(data.s_ncp_no) + "&view=main_user&tab=6";
            html += "<a href='" + reportLink + "' style='background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;'>Open 8D Report (D6)</a><br><br>";
            
            html += "Regards,<br>Quality Team";

            const promise = new Promise((resolve, reject) => {
                config.connection.query(`SELECT s_region FROM tbl_qlt_notifi WHERE s_ncp_no='${data.s_ncp_no}'`, function(dbErr, rowResult) {
                    let dynamicFrom = "dms.support2@eplglobal.com";
                    if (!dbErr && rowResult && rowResult.length > 0) {
                        dynamicFrom = module.exports.getFromEmailByRegion(rowResult[0].s_region);
                    }
                    config.outermailserver.send({
                        from: dynamicFrom,
                        to: data.initiator_email,
                        bcc: 'arshan.munir@kosqu.com',
                        subject: subject,
                        attachment: [{ data: html, alternative: true }]
                    }, function (err, message) {
                        if (err) {
                            console.error("Initiator D5 Completion Email Error:", err);
                            reject(err);
                        } else {
                            console.log("Initiator Notified for D5 Completion: " + data.s_ncp_no);
                            resolve(message);
                        }
                    });
                });
            });
            return await promise;
        } catch (error) {
            console.error("sendD5CompletionToInitiator Error:", error);
        }
    },

    // sendD6PendingReminder: async function (data) {
    //     try {
    //         var subject = "Reminder: D6 (Monitoring Effectiveness) Pending Action - " + data.s_ncp_no;
    //         var html = "Hi " + data.initiator_name + ",<br><br>";
    //         html += "This is a reminder that you have a <b>Pending</b> D6 (Monitoring Effectiveness) record that requires your attention.<br>";
    //         html += "Please update the status to 'Completed' or 'Completed but not effective' to stop these recurring reminders.<br><br>";
    //         html += "<table border='1' style='border-collapse: collapse; width: 100%;'>";
    //         html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>NCP Ref No</th><td style='padding: 8px;'>" + data.s_ncp_no + "</td></tr>";
    //         html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>Corrective Action (D5)</th><td style='padding: 8px;'>" + data.corrective_action + "</td></tr>";
    //         html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>Implementation Date</th><td style='padding: 8px;'>" + (data.impl_date || '-') + "</td></tr>";
    //         html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>Current Status</th><td style='padding: 8px; color: red;'><b>Pending</b></td></tr>";
    //         html += "<tr><th style='padding: 8px; background-color: #f2f2f2;'>Days Since Pending</th><td style='padding: 8px;'><b>" + data.days_pending + " day(s)</b></td></tr>";
    //         html += "</table><br>";
            
    //         // Link to D6 page (tab 7 = Monitoring Effectiveness / D6)
    //         var d6Link = "http://192.168.10.57:9000/quality_process?status=2&ncp=" + encodeURIComponent(data.s_ncp_no) + "&view=main_user&tab=7";
    //         html += "<a href='" + d6Link + "' style='background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;'>Click here to update D6 Status</a><br><br>";
            
    //         html += "Note: This reminder will repeat every 7 days until the status is updated.<br><br>";
    //         html += "Regards,<br>Quality Team";

    //         const promise = new Promise((resolve, reject) => {
    //             config.connection.query(`SELECT s_region FROM tbl_qlt_notifi WHERE s_ncp_no='${data.s_ncp_no}'`, function(dbErr, rowResult) {
    //                 let dynamicFrom = "dms.support2@eplglobal.com";
    //                 if (!dbErr && rowResult && rowResult.length > 0) {
    //                     dynamicFrom = module.exports.getFromEmailByRegion(rowResult[0].s_region);
    //                 }
    //                 config.outermailserver.send({
    //                     from: dynamicFrom,
    //                     to: data.initiator_email,
    //                     bcc: 'arshan.munir@kosqu.com',
    //                     subject: subject,
    //                     attachment: [{ data: html, alternative: true }]
    //                 }, function (err, message) {
    //                     if (err) {
    //                         console.error("D6 Email Error:", err);
    //                         reject(err);
    //                     } else {
    //                         console.log("D6 Pending Reminder Email Sent Successfully for NCP: " + data.s_ncp_no + " to Initiator: " + data.initiator_email);
    //                         resolve(message);
    //                     }
    //                 });
    //             });
    //         });
    //         return await promise;
    //     } catch (error) {
    //         console.error("sendD6PendingReminder Error:", error);
    //     }
    // }

    sendD6PendingReminder: async function (data) {
    try {
        var escHtml = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
        var subject = "Reminder: D6 (Monitoring Effectiveness) Pending Action(s) - " + data.s_ncp_no;
        var html = "Hi " + escHtml(data.initiator_name) + ",<br><br>";
        html += "You have <b>" + data.items.length + " pending</b> D6 record(s) under NCP <b>" + escHtml(data.s_ncp_no) + "</b>. Please update each to 'Completed' or 'Completed but not effective'.<br><br>";

        html += "<table border='1' style='border-collapse: collapse; width: 100%;'>";
        html += "<tr>";
        html += "<th style='padding: 8px; background-color: #f2f2f2;'>NCP Ref No</th>";
        html += "<th style='padding: 8px; background-color: #f2f2f2;'>D6 Monitoring Effectiveness</th>";
        html += "<th style='padding: 8px; background-color: #f2f2f2;'>Implementation Date</th>";
        html += "<th style='padding: 8px; background-color: #f2f2f2;'>Status</th>";
        html += "<th style='padding: 8px; background-color: #f2f2f2;'>Pending Since</th>";
        html += "</tr>";

        data.items.forEach(function (item) {
            html += "<tr>";
            html += "<td style='padding: 8px;'>" + escHtml(data.s_ncp_no) + "</td>";
            html += "<td style='padding: 8px;'>" + escHtml(item.corrective_action) + "</td>";
            html += "<td style='padding: 8px;'>" + (item.impl_date ? escHtml(item.impl_date) : '-') + "</td>";
            html += "<td style='padding: 8px; color: red;'><b>Pending</b></td>";
            html += "<td style='padding: 8px;'>" + (item.pending_since ? escHtml(item.pending_since) : '-') + "</td>";
            html += "</tr>";
        });

        html += "</table><br>";

        // Link to D6 page (tab 7 = Monitoring Effectiveness / D6)
        var d6Link = "http://192.168.10.57:9000/quality_process?status=2&ncp=" + encodeURIComponent(data.s_ncp_no) + "&view=main_user&tab=7";
        html += "<a href='" + d6Link + "' style='background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;'>Click here to update D6 Status</a><br><br>";

        html += "Note: This reminder will repeat every 2 days (48 hours) until the status is updated.<br><br>";
        html += "Regards,<br>Quality Team";

        const promise = new Promise((resolve, reject) => {
            config.connection.query(`SELECT s_region FROM tbl_qlt_notifi WHERE s_ncp_no='${data.s_ncp_no}'`, function (dbErr, rowResult) {
                let dynamicFrom = "dms.support2@eplglobal.com";
                if (!dbErr && rowResult && rowResult.length > 0) {
                    dynamicFrom = module.exports.getFromEmailByRegion(rowResult[0].s_region);
                }
                config.outermailserver.send({
                    from: dynamicFrom,
                    to: data.initiator_email,
                    subject: subject,
                    attachment: [{ data: html, alternative: true }]
                }, function (err, message) {
                    if (err) {
                        console.error("D6 Email Error:", err);
                        reject(err);
                    } else {
                        console.log("D6 Pending Reminder Email Sent Successfully for NCP: " + data.s_ncp_no + " (" + data.items.length + " item(s)) to Initiator: " + data.initiator_email);
                        resolve(message);
                    }
                });
            });
        });
        return await promise;
    } catch (error) {
        console.error("sendD6PendingReminder Error:", error);
    }
}
}