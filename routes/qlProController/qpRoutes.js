var express = require('express');
var qpCtrl = require('./qpController');

/* -------------------------------------------Developed by Kamal------------------------------------------- */

var qpRoutes = express.Router();
qpRoutes.route('/insertQlNoti').post(qpCtrl.insertQlNoti);  // Get Temp Record for file uploading
qpRoutes.route('/getByIDQlNoti').post(qpCtrl.getByIDQlNoti);
qpRoutes.route('/getByIDQlNotiDisplay').post(qpCtrl.getByIDQlNotiDisplay);   // Get Temp Record for file uploading
qpRoutes.route('/addActionCA_qp').post(qpCtrl.addActionCA_qp); //  add action CA
qpRoutes.route('/getDetailTable').post(qpCtrl.getDetailTable); //  add action CA
qpRoutes.route('/deleteRawTable').post(qpCtrl.deleteRawTable); //  add action CA
qpRoutes.route('/saveRootDetInTable').post(qpCtrl.saveRootDetInTable); //  add action CA
qpRoutes.route('/updateRawTable').post(qpCtrl.updateRawTable); //  add action CA
qpRoutes.route('/deleteWhyRow').post(qpCtrl.deleteWhyRow); //  delete why row
qpRoutes.route('/get_qlty_data').post(qpCtrl.get_qlty_data); //  add action CA
qpRoutes.route('/getFileData').post(qpCtrl.getFileData); //  add action CA
qpRoutes.route('/getCalData').post(qpCtrl.getCalData); //  add action CA
qpRoutes.route('/getEditData').post(qpCtrl.getEditData); //  add action CA
qpRoutes.route('/get_user').post(qpCtrl.get_user);
qpRoutes.route('/selectRCN').post(qpCtrl.selectRCN);
qpRoutes.route('/saveRootCause').post(qpCtrl.saveRootCause);

qpRoutes.route('/getMonthlyProcessName').post(qpCtrl.getMonthlyProcessName);
qpRoutes.route('/getBussinessCent').post(qpCtrl.getBussinessCent);
qpRoutes.route('/getNatOfComp').post(qpCtrl.getNatOfComp);
qpRoutes.route('/getRegionPlant').post(qpCtrl.getRegionPlant);
qpRoutes.route('/getMonthlyCompletedData').post(qpCtrl.getMonthlyCompletedData);
qpRoutes.route('/getYearlyPlantData').post(qpCtrl.getYearlyPlantData);
qpRoutes.route('/getStatusWiseCount').post(qpCtrl.getStatusWiseCount);
qpRoutes.route('/getComplaintCloser').post(qpCtrl.getComplaintCloser);


/* -------------------------------------------Developed by Kamal------------------------------------------- */

/*--------------------------------------------Developed by Shweta------------------------------------------ */
qpRoutes.route('/save_data').post(qpCtrl.save_data);
qpRoutes.route('/get_cmplt_data').post(qpCtrl.get_cmplt_data);
qpRoutes.route('/data_appr_noti').get(qpCtrl.data_appr_noti);
qpRoutes.route('/completed_noti').get(qpCtrl.completed_noti);
qpRoutes.route('/get_display_data').get(qpCtrl.get_display_data);
qpRoutes.route('/noti_data').get(qpCtrl.noti_data);
qpRoutes.route('/get_updated_data').get(qpCtrl.get_updated_data);
/* qpRoutes.route('/cmplt_data').post(qpCtrl.cmplt_data); */
qpRoutes.route('/addmember').post(qpCtrl.addmember);
qpRoutes.route('/get_member_data').get(qpCtrl.get_member_data);
qpRoutes.route('/fill_data_appr').post(qpCtrl.fill_data_appr);
qpRoutes.route('/rm_user').post(qpCtrl.rm_user);

/*--------------------------------------------Developed by Shweta------------------------------------------ */

/*--------------------------------------------Developed by Sushant------------------------------------------ */
qpRoutes.route('/getDefect_cat_list').get(qpCtrl.getDefect_cat_list);
qpRoutes.route('/get_defectTypList').post(qpCtrl.get_defectTypList);
qpRoutes.route('/getBatchByDeli_noChk').get(qpCtrl.getBatchByDeli_noChk);// use for to show selected batches in 8D
qpRoutes.route('/batchwise_detail').post(qpCtrl.batchwise_detail);// for all batch data
qpRoutes.route('/update_data_appr').post(qpCtrl.update_data_appr); // update batch data
qpRoutes.route('/InsertExtraBatch').post(qpCtrl.InsertExtraBatch);//use to insert Extra new batch data
qpRoutes.route('/DeleteExtraBatchData').post(qpCtrl.DeleteExtraBatchData);//use to Delete Extra new batch data

// report
qpRoutes.route('/filter_report').post(qpCtrl.filter_report);
qpRoutes.route('/add_qlty_user').post(qpCtrl.add_qlty_user); // create Team
qpRoutes.route('/update_appr_noti_checked').post(qpCtrl.update_appr_noti_checked); // update checkddata of batch

qpRoutes.route('/save_autho').post(qpCtrl.save_autho);
qpRoutes.route('/getAllAutho_record').get(qpCtrl.getAllAutho_record);



qpRoutes.route('/add_email_8d').post(qpCtrl.add_email_8d);
qpRoutes.route('/getAllAutho_email_record').post(qpCtrl.getAllAutho_email_record);
qpRoutes.route('/chek_data_RC').post(qpCtrl.chek_data_RC);
qpRoutes.route('/chk_Cause').post(qpCtrl.chk_Cause);

qpRoutes.route('/checkcount').post(qpCtrl.checkcount); // to check in all the causes they are edit atleast 1 why or not?

qpRoutes.route('/get_D6_filedata').post(qpCtrl.get_D6_filedata);
qpRoutes.route('/delete_D6_file').post(qpCtrl.delete_D6_file);
qpRoutes.route('/check_d5_completion').post(qpCtrl.check_d5_completion);// added by arshan to check D5 assign user added their remark or not 
qpRoutes.route('/check_d6_completion').post(qpCtrl.check_d6_completion);
qpRoutes.route('/get_D5_filedata').post(qpCtrl.get_D5_filedata);
qpRoutes.route('/delete_D5_file').post(qpCtrl.delete_D5_file);
qpRoutes.route('/get_D7_filedata').post(qpCtrl.get_D7_filedata);
qpRoutes.route('/delete_D7_file').post(qpCtrl.delete_D7_file);

/*---------------------------------- FOR DASHBOARD -----------------------------------------------*/

qpRoutes.route('/get_dashborad_data').post(qpCtrl.get_dashborad_data);
qpRoutes.route('/get_dashborad_data1').post(qpCtrl.get_dashborad_data1);
qpRoutes.route('/get_dashborad_data2').post(qpCtrl.get_dashborad_data2);
qpRoutes.route('/getCompnt_closur').post(qpCtrl.getCompnt_closur);
qpRoutes.route('/get_plantwise_dashboard_data').post(qpCtrl.get_plantwise_dashboard_data);

qpRoutes.route('/getpolandAccess').post(qpCtrl.getpolandAccess);
qpRoutes.route('/getCreatedNames').post(qpCtrl.getCreatedNames);
qpRoutes.route('/getDashboardAccess').post(qpCtrl.getDashboardAccess);

qpRoutes.route('/plant_drpdwn').post(qpCtrl.plant_drpdwn);

/*---------------------------------- FOR DASHBOARD -----------------------------------------------*/

qpRoutes.route('/plant_dashboard').post(qpCtrl.plant_dashboard);
qpRoutes.route('/getPlantComplntDueTo').post(qpCtrl.getPlantComplntDueTo);
qpRoutes.route('/getPlantProcessName').post(qpCtrl.getPlantProcessName);
qpRoutes.route('/getPlantComplnt_closure').post(qpCtrl.getPlantComplnt_closure);
qpRoutes.route('/plant_dashboard_data').post(qpCtrl.plant_dashboard_data);

/*--------------------------------------------Developed by Sushant------------------------------------------ */

qpRoutes.route('/get_5_last_cause_libarary').post(qpCtrl.get_5_last_cause_libarary);
qpRoutes.route('/get_validation_remark').post(qpCtrl.get_validation_remark);

/*--------------------------------------------Developed by NITESH ------------------------------------------ */
qpRoutes.route('/update_cause_validation').post(qpCtrl.update_cause_validation);
qpRoutes.route('/update_cause_lib_show_report').post(qpCtrl.updateCauseLibShowInReport);
qpRoutes.route('/saveSystematicFailureAssessment').post(qpCtrl.saveSystematicFailureAssessment);
qpRoutes.route('/saveSfaWhy').post(qpCtrl.saveSfaWhy);
qpRoutes.route('/deleteSfaWhy').post(qpCtrl.deleteSfaWhy);
qpRoutes.route('/deleteAllSfaWhys').post(qpCtrl.deleteAllSfaWhys);

qpRoutes.route('/get_defectClsList').post(qpCtrl.get_defectClsList);
qpRoutes.route('/getUserDept').post(qpCtrl.getUserDept);
qpRoutes.route('/pro_report_without8D').get(qpCtrl.pro_report_without8D);
qpRoutes.route('/update_nonD_tbl').post(qpCtrl.update_nonD_tbl);
qpRoutes.route('/sendAssignedMail').post(qpCtrl.trigger_mail);
qpRoutes.route('/update_8d_json').post(qpCtrl.update_8d_json);

// QH Approval Workflow
qpRoutes.route('/sendQHApproval').post(qpCtrl.sendQHApproval);
qpRoutes.route('/updateQHStatus').post(qpCtrl.updateQHStatus);
qpRoutes.route('/getQHApprovalStatus').post(qpCtrl.getQHApprovalStatus);

// UH Approval Workflow
qpRoutes.route('/sendUHApproval').post(qpCtrl.sendUHApproval);
qpRoutes.route('/updateUHStatus').post(qpCtrl.updateUHStatus);
qpRoutes.route('/getUHApprovalStatus').post(qpCtrl.getUHApprovalStatus);
// Arshan Added . 8D Closure Notification
qpRoutes.route('/send_closure_mail').post(qpCtrl.send_closure_mail);

// QH and UH Master
qpRoutes.route('/addQHUser').post(qpCtrl.addQHUser);
qpRoutes.route('/getQHUsers').get(qpCtrl.getQHUsers);
//auto comaplete report feture routes 
qpRoutes.route('/checkAutoFill').get(qpCtrl.checkAutoFill);
qpRoutes.route('/cloneHistoricalData').post(qpCtrl.cloneHistoricalData);

module.exports = qpRoutes;
