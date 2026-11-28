var dbValidation = require("../../utils/dbValidation.js");  // this is contain all Validation part
var d = new Date();
var year = d.getFullYear();

module.exports = {

    /* -------------------------------------------Developed by Kamal------------------------------------------- */
    select_ncp_details: function (req, res) {
        try {

            var queryString = "select * from tbl_qlty_details where s_ncp_ref_no='" + req.body.NCP_ref + "'";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    insertQlNoti: function (req, res) {
        try {
            if (req.body.status == 2) {
                if (req.body.problemScope == null || req.body.problemScope == '') {
                    var tabid = "tab2"; var tab = "9.99";
                } else {
                    tabid = "tab9"; tab = "79.92";
                }
            } else {
                tabid = "tab11"; tab = "100";
            }


            var chkPS = req.body.chkPS == false ? 0 : 1,
                chkTC = req.body.chkTC == false ? 0 : 1,
                chkPA = req.body.chkPA == false ? 0 : 1,
                chkCC = req.body.chkCC == false ? 0 : 1,
                chkOC = req.body.chkOC == false ? 0 : 1;
            var attachment = chkPS + "," + chkTC + "," + chkPA + "," + chkCC + "," + chkOC;

            var chkROOT = req.body.chkROOT == false ? 0 : 1,
                chkB = req.body.chkB == false ? 0 : 1,
                chkPPA = req.body.chkPPA == false ? 0 : 1,
                chkHIs = req.body.chkHIs == false ? 0 : 1,
                chkIFB = req.body.chkIFB == false ? 0 : 1,
                chkSPP = req.body.chkSPP == false ? 0 : 1,
                chkCCC = req.body.chkCCC == false ? 0 : 1;
            var rootAn = chkROOT + "," + chkB + "," + chkPPA + "," + chkHIs + "," + chkIFB + "," + chkSPP + "," + chkCCC;
            var NCP_ref = req.body.NCP_ref,
                problemScope = req.body.problemScope,
                problemSeverity = req.body.problemSeverity,
                Inhouse = req.body.Inhouse,
                customer = req.body.customer,
                other = req.body.other,
                cp = req.body.cp == "" ? 0 : req.body.cp,
                cpk = req.body.cpk == "" ? 0 : req.body.cpk,
                ppm = req.body.ppm,
                pars = req.body.pars;
            const normalizeSpecialChars = (text) => {
                return text
                    .replace(/:/g, ":");
            };
            // editorDesc = normalizeSpecialChars(req.body.editorDescreplaceAll(":", ":"));
            editorDesc = req.body.editorDesc.replaceAll("\uFF1A", ":");
            problem_break_down = req.body.problem_break_down
            uname = req.body.uid;
            sts = req.body.status;
            t_tym = req.body.tym;
            if (req.body.step == 1) {
                var queryString = "INSERT INTO `tbl_qlty_details` (s_ncp_ref_no,s_problem_scope,s_problem_severity,s_problem_in_house,s_problem_by_customer,s_problem_by_other,s_problem_defination,s_problem_break_down,s_attachments,s_root_analysis , s_present_ppm,s_pro_audit_rating_score,n_cp,n_cpk,s_total_time) VALUES ('" + NCP_ref + "','" + problemScope + "','" + problemSeverity + "','" + Inhouse + "','" + customer + "','" + other + "','" + editorDesc + "','" + problem_break_down + "','" + attachment + "','" + rootAn + "','" + ppm + "','" + pars + "'," + cp + "," + cpk + ",'" + t_tym + "');update tbl_qlt_notifi set s_total_time='" + t_tym + "',s_closure_date='" + req.body.s_closure_date + "',s_updated_by='" + uname + "',s_created_by = CASE WHEN (s_created_by IS NULL OR s_created_by = '') THEN '" + uname + "' ELSE s_created_by END, d_upadted_date=now(),n_status=" + sts + " where s_ncp_no='" + NCP_ref + "'";
                if (req.body.status == 2) {
                    queryString += " ;update tbl_qlt_notifi set TAB_ID='" + tabid + "',TABNO='" + tab + "' where s_ncp_no='" + NCP_ref + "'";
                }
            } else {
                var queryString = "update tbl_qlty_details set s_problem_scope='" + problemScope + "',s_problem_severity='" + problemSeverity + "',s_problem_in_house='" + Inhouse + "',s_problem_by_customer='" + customer + "',s_problem_by_other='" + other + "',s_problem_defination='" + dbValidation.replace(editorDesc) + "',s_problem_break_down='" + problem_break_down + "',s_attachments='" + attachment + "',s_root_analysis='" + rootAn + "' , s_present_ppm='" + ppm + "',s_pro_audit_rating_score='" + pars + "',n_cp=" + cp + ",n_cpk=" + cpk + ",s_total_time='" + t_tym + "' where s_ncp_ref_no='" + NCP_ref + "';update tbl_qlt_notifi set s_total_time='" + t_tym + "',s_closure_date='" + req.body.s_closure_date + "',s_updated_by='" + uname + "',s_created_by = CASE WHEN (s_created_by IS NULL OR s_created_by = '') THEN '" + uname + "' ELSE s_created_by END, d_upadted_date=now(),n_status=" + sts + " where s_ncp_no='" + NCP_ref + "'";
                if (req.body.status == 2) {
                    queryString += " ;update tbl_qlt_notifi set TAB_ID='" + tabid + "',TABNO='" + tab + "' where s_ncp_no='" + NCP_ref + "'";
                }
            }
            console.log('insertQlNoti', queryString);
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    getmaildata: function (req, res) {
        try {
            var queryString = "SELECT * FROM tbl_qlt_notifi where s_ncp_no='" + req.body.NCP_ref + "';SELECT * FROM tbl_qlty_details_table where s_ncp_no='" + req.body.NCP_ref + "'";

            return queryString;
        } catch (err) {
            console.log(err);
        }
    },

    mailing_persn_data: function (req, res, data) {
        // var queryString = "Select * from tbl_custqulity_access where N_PLANT=" + data[0][0].s_loc_no + " and N_TYPE NOT IN (0,9) order by N_PLANT,N_TYPE";

        var queryString = "Select * from tbl_custqulity_access where N_PLANT=" + data[0][0].s_loc_no + " and N_TYPE NOT IN (0,9) and S_EMAIL_ID NOT IN ('shrey.kharadi','rohan.more') order by N_PLANT,N_TYPE";


        return queryString;
    },

    getByIDQlNoti: function (req, res) {
        // Arshan
        try {
            var queryString = "select getLocationName(b.s_loc_no) as Plant_name,b.s_total_time as ttl_days, b.*, a.parent_data,c.* from tbl_qlt_notifi b  left join (select s_parent,group_concat(s_ncp_no) as parent_data from tbl_qlt_notifi where s_parent ='" + req.body.id + "') as a on a.s_parent = b.s_ncp_no left join tbl_qlty_details c on c.s_ncp_ref_no=b.s_ncp_no where b.s_ncp_no ='" + req.body.id + "';SELECT d.s_total_time AS date_prblm_def,ca.s_col_2 AS ca_col_2,rc.s_col_14 AS rc_col_14,cal.s_col_4 AS cal_col_4, pre.s_col_4 AS pre_col_4, rds.s_col_4 AS rds_col_4, dat_d1.s_date AS dat_d1_date, meoc_d6.s_col_3 AS d6_col_3_impli_date FROM tbl_qlty_details d LEFT JOIN (SELECT s_col_2, s_ncp_no FROM tbl_qlty_details_table WHERE s_type = 'CA' AND s_ncp_no = '" + req.body.id + "'ORDER BY s_ncp_no LIMIT 1) ca ON d.s_ncp_ref_no = ca.s_ncp_no LEFT JOIN (SELECT s_col_14, s_ncp_no FROM tbl_qlty_details_table WHERE s_type = 'RC' AND s_ncp_no = '" + req.body.id + "' AND s_col_14 IS NOT NULL AND s_col_14 <> '' ORDER BY s_ncp_no  LIMIT 1) rc ON d.s_ncp_ref_no = rc.s_ncp_no LEFT JOIN (SELECT s_col_4, s_ncp_no FROM tbl_qlty_details_table WHERE s_type = 'CAL' AND s_ncp_no = '" + req.body.id + "'ORDER BY s_ncp_no LIMIT 1) cal ON d.s_ncp_ref_no = cal.s_ncp_no LEFT JOIN (SELECT s_col_4, s_ncp_no FROM tbl_qlty_details_table WHERE s_type = 'PRE' AND s_ncp_no = '" + req.body.id + "'ORDER BY s_ncp_no LIMIT 1) pre ON d.s_ncp_ref_no = pre.s_ncp_no LEFT JOIN (SELECT s_col_4, s_ncp_no FROM tbl_qlty_details_table WHERE s_type = 'RDS' AND s_ncp_no = '" + req.body.id + "'ORDER BY s_ncp_no LIMIT 1) rds ON d.s_ncp_ref_no = rds.s_ncp_no LEFT JOIN (SELECT s_date, s_ncp_no FROM tbl_qlt_user WHERE s_ncp_no = '" + req.body.id + "' ORDER BY s_ncp_no LIMIT 1) dat_d1 ON d.s_ncp_ref_no = dat_d1.s_ncp_no LEFT JOIN (SELECT s_col_3, s_ncp_no FROM tbl_qlty_details_table WHERE s_type = 'MEOC' AND s_ncp_no = '" + req.body.id + "' ORDER BY s_ncp_no LIMIT 1) meoc_d6 ON d.s_ncp_ref_no = meoc_d6.s_ncp_no WHERE d.s_ncp_ref_no = '" + req.body.id + "' LIMIT 1;";

            /* var queryString="select b.*, a.parent_data,c.* from tbl_qlt_notifi b  left join (select s_parent,group_concat(s_ncp_no) as parent_data from tbl_qlt_notifi where s_parent ='" + req.body.id +"') as a on a.s_parent = b.s_ncp_no left join tbl_qlty_details c on c.s_ncp_ref_no=b.s_ncp_no where b.s_parent ='' and b.s_ncp_no ='" + req.body.id +"'"; */

            // var queryString = "select getLocationName(b.s_loc_no) as Plant_name,b.*, a.parent_data,c.* from tbl_qlt_notifi b  left join (select s_parent,group_concat(s_ncp_no) as parent_data from tbl_qlt_notifi where s_parent ='" + req.body.id + "') as a on a.s_parent = b.s_ncp_no left join tbl_qlty_details c on c.s_ncp_ref_no=b.s_ncp_no where b.s_ncp_no ='" + req.body.id + "'";//b.s_parent ='' and 
            // console.log(queryString);
            //var queryString = "select a.*,b.* from tbl_qlty_details a right join tbl_qlt_notifi b on a.s_ncp_ref_no=b.s_ncp_no where b.s_ncp_no ='" + req.body.id +"'";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    getByIDQlNotiDisplay: function (req, res) {
        try {


            var queryString = "select a.*,b.* from tbl_qlty_details a right join get_qlty_notifi b on a.s_ncp_ref_no=b.s_ncp_no where b.ncp ='" + req.body.id + "'";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    selectActionCA_qp: function (req, res) {
        try {
            if (req.body.s_type == "PCSO") {
                var queryString = "select * from tbl_qlty_details_table where s_type='" + req.body.s_type + "' and s_ncp_no='" + req.body.s_ncp_no + "' and s_col_1='" + dbValidation.replace(req.body.col1) + "'";
            } else if (req.body.s_type == "CA") {
                var queryString = "select * from tbl_qlty_details_table where s_type='" + req.body.s_type + "' and s_ncp_no='" + req.body.s_ncp_no + "' and s_reviw_detail='" + dbValidation.replace(req.body.s_reviw_detail) + "'";
            }
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    // addActionCA_qp: function (req, res) {
    //     try {
    //         var typeSeq = req.body.typeSeq == undefined || req.body.typeSeq == '' || req.body.typeSeq == null ? '' : req.body.typeSeq.replace("%20", " ");
    //         if (req.body.col5) {
    //             typeSeq = req.body.col5;
    //         } else {
    //             typeSeq;
    //         }
    //         if (req.body.step == 1) {

    //             if (req.body.s_type == "CA") {
    //                 var tabid = "tab3"; var tabno = "19.98";
    //             } else if (req.body.s_type == 'CAL') {
    //                 var tabid = "tab6"; var tabno = "49.95";
    //             } else if (req.body.s_type == 'MEOC') {
    //                 var tabid = "tab7"; var tabno = "59.94";
    //             } else if (req.body.s_type == 'PRE') {
    //                 var tabid = "tab8"; var tabno = "69.93";
    //             } else if (req.body.s_type == 'RDS') {
    //                 var tabid = "tab10"; var tabno = "90";
    //             } else if (req.body.s_type == 'PCSO') {
    //                 var tabid = "tab11"; var tabno = "100";
    //             }
    //             var queryString = "INSERT INTO `tbl_qlty_details_table` (s_ncp_no , s_type,s_col_1,s_reviw_detail,s_col_2,s_col_3,s_col_4,s_col_5,s_col_6 , s_col_7) VALUES  ('" + req.body.s_ncp_no + "','" + req.body.s_type + "','" + dbValidation.replace(req.body.col1) + "','" + dbValidation.replace(req.body.s_reviw_detail) + "','" + dbValidation.replace(req.body.col2) + "','" + dbValidation.replace(req.body.col3) + "','" + req.body.col4 + "','" + dbValidation.replace(typeSeq) + "','" + dbValidation.replace(req.body.col6) + "','" + dbValidation.replace(req.body.refid) + "');update tbl_qlt_notifi set TAB_ID='" + tabid + "',TABNO='" + tabno + "' where s_ncp_no='" + req.body.s_ncp_no + "'";

    //         } else if (req.body.step == 2) {
    //             var queryString = "update tbl_qlty_details_table set s_col_1='" + dbValidation.replace(req.body.col1) + "',s_reviw_detail='" + dbValidation.replace(req.body.s_reviw_detail) + "',s_col_2='" + dbValidation.replace(req.body.col2) + "',s_col_3='" + dbValidation.replace(req.body.col3) + "',s_col_4='" + dbValidation.replace(req.body.col4) + "',s_col_5='" + dbValidation.replace(typeSeq) + "',s_col_6='" + dbValidation.replace(req.body.col6) + "' where ";
    //             if (req.body.s_type == 'RDS') {
    //                 var sss = req.body.rdsid;
    //             } else {
    //                 var sss = req.body.idd;
    //             }
    //             if (sss == 'RDS' || sss == undefined) {
    //                 queryString += "s_type='" + req.body.s_type + "' and s_ncp_no='" + req.body.s_ncp_no + "' and s_col_1='" + dbValidation.replace(req.body.col1) + "'";
    //             } else {
    //                 queryString += "n_qly_details_no=" + sss;
    //             }
    //         }
    //         return queryString;

    //     } catch (error) {
    //         console.log(error);
    //     }
    // },

    getDetailTable: function (req, res) {
        try {
            var queryString = "select * from tbl_qlty_details_table where  s_ncp_no =  '" + req.body.id + "' ORDER BY s_type_seq_no desc";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },



    deleteRawTable: function (req, res) {
          try {

              var queryString = "delete from  tbl_qlty_details_table where n_qly_details_no =  '" + req.body.id + "'"
              return queryString;

          } catch (error) {
              console.log(error);
          }
      },

      deleteWhyRow: function (req, res) {
          try {
              var id = req.body.id.split(':')[0];
              var queryString = "update  tbl_qlty_details_table set ";
              if (req.body.why == "Why 1") {
                  queryString += " s_col_2 ='', s_col_3 =''";
              } else if (req.body.why == "Why 2") {
                  queryString += " s_col_4 ='', s_col_5 =''";
              } else if (req.body.why == "Why 3") {
                  queryString += " s_col_6 ='', s_col_7 =''";
              } else if (req.body.why == "Why 4") {
                  queryString += " s_col_8 ='', s_col_9 =''";
              } else if (req.body.why == "Why 5") {
                  queryString += " s_col_10 ='', s_col_11 =''";
              } else if (req.body.why == "Why 6") {
                  queryString += " s_col_12 ='', s_col_13 =''";
              } else if (req.body.why == "Why 7") {
                  queryString += " s_col_14 ='', s_col_15 =''";
              } else if (req.body.why == "Why 8") {
                  queryString += " s_col_16 ='', s_col_17 =''";
              } else if (req.body.why == "Why 9") {
                  queryString += " s_col_18 ='', s_col_19 =''";
              }
              else if (req.body.why == "Why 10") {
                  queryString += " s_col_20 ='', s_col_21 =''";
              }
              else if (req.body.why == "Why 11") {
                  queryString += " s_col_26 ='', s_col_27 =''";
              }
              else if (req.body.why == "Why 12") {
                  queryString += " s_col_28 ='', s_col_29 =''";
              }
              else if (req.body.why == "Contribution") {
                  queryString += " s_col_22 ='', s_col_23 =''";
              }
              queryString += " where n_qly_details_no = '" + req.body.upDateId + "' and s_type = 'RC' and s_ncp_no = " + id;

              return queryString;

          } catch (error) {
              console.log(error);
          }
      },

    saveRootDetInTable: function (req, res) {
        try {

            var queryString = "insert Into tbl_qlty_details_table (s_col_1,s_type,s_ncp_no) values('" + dbValidation.replace(req.body.col1) + "','RC'," + req.body.id + ")";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    updateRawTable: function (req, res) {
        try {
            var id = req.body.id.split(':')[0];
            var queryString = "update  tbl_qlty_details_table set ";
            if (req.body.why == "Why 1") {
                queryString += " s_col_2 ='" + req.body.why + "', s_col_3 ='" + dbValidation.replace(req.body.desc) + "'";
            } else if (req.body.why == "Why 2") {
                queryString += " s_col_4 ='" + req.body.why + "', s_col_5 ='" + dbValidation.replace(req.body.desc) + "'";
            } else if (req.body.why == "Why 3") {
                queryString += " s_col_6 ='" + req.body.why + "', s_col_7 ='" + dbValidation.replace(req.body.desc) + "'";
            } else if (req.body.why == "Why 4") {
                queryString += " s_col_8 ='" + req.body.why + "', s_col_9 ='" + dbValidation.replace(req.body.desc) + "'";
            } else if (req.body.why == "Why 5") {
                queryString += " s_col_10 ='" + req.body.why + "', s_col_11 ='" + dbValidation.replace(req.body.desc) + "'";
            } else if (req.body.why == "Why 6") {
                queryString += " s_col_12 ='" + req.body.why + "', s_col_13 ='" + dbValidation.replace(req.body.desc) + "'";
            } else if (req.body.why == "Why 7") {
                queryString += " s_col_14 ='" + req.body.why + "', s_col_15 ='" + dbValidation.replace(req.body.desc) + "'";
            } else if (req.body.why == "Why 8") {
                queryString += " s_col_16 ='" + req.body.why + "', s_col_17 ='" + dbValidation.replace(req.body.desc) + "'";
            } else if (req.body.why == "Why 9") {
                queryString += " s_col_18 ='" + req.body.why + "', s_col_19 ='" + dbValidation.replace(req.body.desc) + "'";
            }
            else if (req.body.why == "Why 10") {
                queryString += " s_col_20 ='" + req.body.why + "', s_col_21 ='" + dbValidation.replace(req.body.desc) + "'";
            }
            else if (req.body.why == "Why 11") {
                queryString += " s_col_26 ='" + req.body.why + "', s_col_27 ='" + dbValidation.replace(req.body.desc) + "'";
            }
            else if (req.body.why == "Why 12") {
                queryString += " s_col_28 ='" + req.body.why + "', s_col_29 ='" + dbValidation.replace(req.body.desc) + "'";
            }
            else if (req.body.why == "Contribution") {
                queryString += " s_col_22 ='" + req.body.why + "', s_col_23 ='" + dbValidation.replace(req.body.desc) + "'";

            }
            queryString += ",s_col_14 ='" + req.body.s_tym + "', s_reviw_detail=2 where n_qly_details_no = '" + req.body.upDateId + "' and s_type = 'RC' and s_ncp_no = " + id;
            if (req.body.status == 2) {
                queryString += " ;update tbl_qlt_notifi set TAB_ID='tab5',TABNO='39.96' where s_ncp_no=" + id;
            }

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    select_ncp: function (req, res) {
        try {

            var queryString = "select * from tbl_qlt_detail_pg where s_ncp_no=" + req.body.ncp_no;
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    insert_ncp: function (req, res) {
        try {



            var ncp_no = req.body.ncp_no;
            var defect_desc = req.body.defect_desc;
            var summery = req.body.summery;
            var u_situtn = req.body.u_situtn;
            var rt_cause = req.body.rt_cause;
            var extent_ev = req.body.extent_ev;
            var impact = req.body.impact;
            var corr_prev = req.body.corr_prev;
            var ecom = req.body.ecom;
            var ocp = req.body.ocp;
            var fyi = req.body.fyi;
            var b_no = req.body.b_no;
            var d_no = req.body.d_no;
            var resopnse = req.body.resopnse;
            var uname = req.body.uid;
            var sts = req.body.status;


            if (req.body.step == 1) {
                var queryString = "insert into tbl_qlt_detail_pg(s_ncp_no,t_file_defect_dec,t_file_summary,t_file_undrstnd_siutsn,t_file_root_cause,t_file_ext_ent,t_file_imct_to_qlt,t_file_corct_prvnt,t_file_res_expect,s_created_by,d_created_date) values(" + dbValidation.replace(ncp_no) + ",'" + dbValidation.replace(defect_desc) + "','" + dbValidation.replace(summery) + "','" + dbValidation.replace(u_situtn) + "','" + dbValidation.replace(rt_cause) + "','" + dbValidation.replace(extent_ev) + "','" + dbValidation.replace(impact) + "','" + dbValidation.replace(corr_prev) + "','" + dbValidation.replace(resopnse) + "','" + uname + "',now());update tbl_qlt_notifi set s_ecom='" + dbValidation.replace(ecom) + "',s_ocp='" + dbValidation.replace(ocp) + "',s_fyi='" + dbValidation.replace(fyi) + "',s_bat_no='" + dbValidation.replace(b_no) + "',s_day_code_no='" + dbValidation.replace(d_no) + "',n_status='" + sts + "',s_updated_by='" + uname + "',s_created_by = CASE WHEN (s_created_by IS NULL OR s_created_by = '') THEN '" + uname + "' ELSE s_created_by END, d_upadted_date=now() where s_ncp_no='" + ncp_no + "'";
            } else {
                var queryString = "update tbl_qlt_detail_pg set t_file_defect_dec='" + dbValidation.replace(defect_desc) + "',t_file_summary='" + dbValidation.replace(summery) + "',t_file_undrstnd_siutsn='" + dbValidation.replace(u_situtn) + "',t_file_root_cause='" + dbValidation.replace(rt_cause) + "',t_file_ext_ent='" + dbValidation.replace(extent_ev) + "',t_file_imct_to_qlt='" + dbValidation.replace(impact) + "',t_file_corct_prvnt='" + dbValidation.replace(corr_prev) + "',t_file_res_expect='" + dbValidation.replace(resopnse) + "',s_updated_by='" + uname + "',d_upadted_date=now() where s_ncp_no='" + ncp_no + "';update tbl_qlt_notifi set s_ecom='" + dbValidation.replace(ecom) + "',s_ocp='" + dbValidation.replace(ocp) + "',s_fyi='" + dbValidation.replace(fyi) + "',s_bat_no='" + dbValidation.replace(b_no) + "',s_day_code_no='" + dbValidation.replace(d_no) + "',n_status='" + sts + "',s_updated_by='" + uname + "',s_created_by = CASE WHEN (s_created_by IS NULL OR s_created_by = '') THEN '" + uname + "' ELSE s_created_by END, d_upadted_date=now() where s_ncp_no='" + ncp_no + "'";

            }



            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    /* 
    update_ncp: function (req, res) {
        try {
            
            
    
        var ncp_no= req.body.ncp_no;
        var defect_desc= req.body.defect_desc;
        var summery= req.body.summery;
        var u_situtn= req.body.u_situtn;
        var rt_cause= req.body.rt_cause;
        var extent_ev= req.body.extent_ev;
        var impact= req.body.impact;
        var corr_prev= req.body.corr_prev;
        var ecom= req.body.ecom;
        var ocp= req.body.ocp;
        var fyi= req.body.fyi;
        var b_no= req.body.b_no;
        var d_no= req.body.d_no;
        var resopnse= req.body.resopnse;
        var member= req.body.members;
        var uname=req.body.uid;
        var queryString='';
    
    
        
    
       /*  queryString += "insert into tbl_qlt_user(s_ncp_no,s_user_name,s_created_by,d_created_date) values";
    for(var i=0;i<member.length;i++){
        queryString += "('" + ncp_no + "','"+dbValidation.replace(member[i])+"','"+uname+"',now())";
        if(i < member.length -1){
            queryString +=",";
        }
    } 
    return queryString;

        } catch (error) {
            console.log(error);
        }    
},
     */
    get_qlty_data: function (req, res) {
        try {


            var queryString = "select * from tbl_qlty_details where s_ncp_ref_no = '" + req.body.id + "';SELECT * FROM tbl_qlt_notifi where s_ncp_no ='" + req.body.id + "'";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    getFileData: function (req, res) {
        try {


            var queryString = "select * from tbl_qlt_upload where s_ncp_no = '" + req.body.id + "'";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    getCalData: function (req, res) {
        try {
           //var queryString = "select s_col_1 as corrective_action,s_col_4 as tdate , s_col_7 from tbl_qlty_details_table where s_ncp_no = '" + req.body.id + "' and s_type='" + req.body.type + "'";
var queryString = "select s_col_1 as corrective_action,s_col_4 as tdate , n_qly_details_no as s_col_7, s_col_3 as assigned_user, CASE WHEN (s_col_2 IS NULL OR s_col_2 = '' OR s_col_2 = '-' OR s_col_8 = '0') THEN 'Pending' ELSE 'Completed' END as remark_status from tbl_qlty_details_table where s_ncp_no = '" + req.body.id + "' and s_type='" + req.body.type + "'";
//var queryString = "select s_col_1 as corrective_action,s_col_4 as tdate , n_qly_details_no as s_col_7 from tbl_qlty_details_table where s_ncp_no = '" + req.body.id + "' and s_type='" + req.body.type + "'";
            //union select s_col_3 as corrective_action,s_col_4 as tdate from tbl_qlty_details_table where s_ncp_no = '" + req.body.id + "' and s_type='" + req.body.type + "'"

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    getEditData: function (req, res) {
        try {


            var queryString = "select * from tbl_qlty_details_table where n_qly_details_no = " + req.body.id;

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    get_user: function (req, res) {
        try {


            var queryString = "select * from tbl_qlt_user where n_user_no = " + req.body.id;

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },



    /*saveRootCause: function (req, res) {
        try {
            if (req.body.step == 1) {
                var queryString = `INSERT INTO  tbl_qlty_details_table  (s_ncp_no,s_type,
                    s_col_1,s_col_2,s_col_3,s_col_4,`;

                if (req.body.causes_new && req.body.causes_new.s_col_1_mat) {
                    queryString += ` s_col_1_mat,s_col_2_mat,s_col_3_mat,s_col_4_mat,s_col_5_mat,s_col_6_mat,s_col_7_mat,s_col_8_mat,s_col_9_mat,s_col_10_mat,`;
                }
                queryString += ` s_col_5,s_col_6,s_col_7,s_col_8,`;
                if (req.body.causes_new && req.body.causes_new.s_col_1_mac) {
                    queryString += ` s_col_1_mac, s_col_2_mac, s_col_3_mac, s_col_4_mac, s_col_5_mac, s_col_6_mac, s_col_7_mac, s_col_8_mac, s_col_9_mac, s_col_10_mac,`;
                }
                queryString += ` s_col_9, s_col_10, s_col_11, s_col_12, `;

                if (req.body.causes_new && req.body.causes_new.s_col_1_man) {
                    queryString += ` s_col_1_man, s_col_2_man, s_col_3_man, s_col_4_man, s_col_5_man, s_col_6_man, s_col_7_man, s_col_8_man, s_col_9_man, s_col_10_man,`
                }
                queryString += ` s_col_13, s_col_14, s_col_15,s_col_16,`;
                if (req.body.causes_new && req.body.causes_new.s_col_1_meth) {
                    queryString += ` s_col_1_meth, s_col_2_meth, s_col_3_meth, s_col_4_meth, s_col_5_meth, s_col_6_meth, s_col_7_meth, s_col_8_meth, s_col_9_meth, s_col_10_meth,`
                }
                queryString += `s_col_17, s_col_18, s_col_19,s_col_20,`
                if (req.body.causes_new && req.body.causes_new.s_col_1_meas) {
                    queryString += ` s_col_1_meas, s_col_2_meas, s_col_3_meas, s_col_4_meas, s_col_5_meas, s_col_6_meas, s_col_7_meas, s_col_8_meas, s_col_9_meas, s_col_10_meas,`
                }
                queryString += `s_col_21, s_col_22, s_col_23,s_col_24,`
                if (req.body.causes_new && req.body.causes_new.s_col_1_mnat) {
                    queryString += ` s_col_1_mnat, s_col_2_mnat, s_col_3_mnat, s_col_4_mnat, s_col_5_mnat, s_col_6_mnat, s_col_7_mnat, s_col_8_mnat, s_col_9_mnat, s_col_10_mnat,`
                }
                queryString += ` s_col_25) VALUES `;

                // values 
                queryString += `(
                    '${req.body.ncp_ref}',
                    '${req.body.s_type}',
                    '${req.body.head1}',
                    '${dbValidation.replace(req.body.cause1)}',
                    '${dbValidation.replace(req.body.cause2)}',
                    '${dbValidation.replace(req.body.cause3)}',`;
                if (req.body.causes_new && req.body.causes_new.s_col_1_mat) {
                    queryString += `
                    '${dbValidation.replace(req.body.causes_new.s_col_1_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_2_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_3_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_4_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_5_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_6_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_7_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_8_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_9_mat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_10_mat)}',`;
                }
                queryString += ` 
                    '${dbValidation.replace(req.body.head2)}',
                    '${dbValidation.replace(req.body.cause4)}',
                    '${dbValidation.replace(req.body.cause5)}',
                    '${dbValidation.replace(req.body.cause6)}', `;
                if (req.body.causes_new && req.body.causes_new.s_col_1_mac) {
                    queryString += ` 
                    '${dbValidation.replace(req.body.causes_new.s_col_1_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_2_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_3_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_4_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_5_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_6_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_7_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_8_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_9_mac)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_10_mac)}',`;
                }
                queryString += ` 
                    '${dbValidation.replace(req.body.head3)}', 
                    '${dbValidation.replace(req.body.cause7)}', 
                    '${dbValidation.replace(req.body.cause8)}', 
                    '${dbValidation.replace(req.body.cause9)}', `;

                if (req.body.causes_new && req.body.causes_new.s_col_1_man) {
                    queryString += ` 
                    '${dbValidation.replace(req.body.causes_new.s_col_1_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_2_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_3_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_4_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_5_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_6_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_7_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_8_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_9_man)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_10_man)}', `;
                }
                queryString += ` 
                        '${dbValidation.replace(req.body.head4)}', 
                        '${dbValidation.replace(req.body.cause10)}', 
                        '${dbValidation.replace(req.body.cause11)}', 
                        '${dbValidation.replace(req.body.cause12)}', `;
                if (req.body.causes_new && req.body.causes_new.s_col_1_meth) {
                    queryString += ` 
                        '${dbValidation.replace(req.body.causes_new.s_col_1_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_2_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_3_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_4_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_5_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_6_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_7_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_8_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_9_meth)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_10_meth)}',  `;
                }
                queryString += ` 
                        '${dbValidation.replace(req.body.head5)}',
                        '${dbValidation.replace(req.body.cause13)}',
                        '${dbValidation.replace(req.body.cause14)}',
                        '${dbValidation.replace(req.body.cause15)}',
                 `;
                if (req.body.causes_new && req.body.causes_new.s_col_1_meas) {
                    queryString += ` 
                        '${dbValidation.replace(req.body.causes_new.s_col_1_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_2_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_3_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_4_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_5_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_6_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_7_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_8_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_9_meas)}',
                        '${dbValidation.replace(req.body.causes_new.s_col_10_meas)}', `;
                }
                queryString += `
                        '${dbValidation.replace(req.body.head6)}',
                        '${dbValidation.replace(req.body.cause16)}',
                        '${dbValidation.replace(req.body.cause17)}',
                        '${dbValidation.replace(req.body.cause18)}',
                         `;
                if (req.body.causes_new && req.body.causes_new.s_col_1_mnat) {
                    queryString += ` 
                    '${dbValidation.replace(req.body.causes_new.s_col_1_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_2_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_3_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_4_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_5_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_6_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_7_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_8_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_9_mnat)}',
                    '${dbValidation.replace(req.body.causes_new.s_col_10_mnat)}',`;
                }
                queryString += ` '${dbValidation.replace(req.body.cause19)}') ; `;

                // queryString += ('" + req.body.ncp_ref + "', '" + req.body.s_type + "', '" + dbValidation.replace(req.body.head1) + "', '" + dbValidation.replace(req.body.cause1) + "', '" + dbValidation.replace(req.body.cause2) + "', '" + dbValidation.replace(req.body.cause3) + "', '" + dbValidation.replace(req.body.head2) + "', '" + dbValidation.replace(req.body.cause4) + "', '" + dbValidation.replace(req.body.cause5) + "', '" + dbValidation.replace(req.body.cause6) + "', '" + dbValidation.replace(req.body.head3) + "', '" + dbValidation.replace(req.body.cause7) + "', '" + dbValidation.replace(req.body.cause8) + "', '" + dbValidation.replace(req.body.cause9) + "', '" + dbValidation.replace(req.body.head4) + "', '" + dbValidation.replace(req.body.cause10) + "', '" + dbValidation.replace(req.body.cause11) + "', '" + dbValidation.replace(req.body.cause12) + "', '" + dbValidation.replace(req.body.head5) + "', '" + dbValidation.replace(req.body.cause13) + "', '" + dbValidation.replace(req.body.cause14) + "', '" + dbValidation.replace(req.body.cause15) + "', '" + dbValidation.replace(req.body.head6) + "', '" + dbValidation.replace(req.body.cause16) + "', '" + dbValidation.replace(req.body.cause17) + "', '" + dbValidation.replace(req.body.cause18) + "', '" + dbValidation.replace(req.body.cause19) + "');


                for (i = 0; i < req.body.causes.length; i++) {
                    if (i == 0) {
                        queryString += " insert into tbl_qlty_details_table(s_type_seq_no,s_ncp_no,s_type,s_col_1,s_status) values";
                    }
                    var couseDetail = req.body.causes[i].split("+:+");
                    queryString += "('" + couseDetail[1] + "','" + req.body.ncp_ref + "','RC','" + dbValidation.replace(couseDetail[0]) + "','Occurrence;Non-Detection')";
                    if (i < req.body.causes.length - 1) {
                        queryString += ",";
                    }
                }
                if (req.body.causes_new && req.body.causes_new.causes.length > 0) {
                    for (i = 0; i < req.body.causes_new.causes.length; i++) {
                        if (i == 0) {
                            queryString += " ; insert into tbl_qlty_details_table(s_type_seq_no,s_ncp_no,s_type,s_col_1,s_status) values";
                        }
                        var couseDetail = req.body.causes_new.causes[i].split("+:+");
                        queryString += "('" + couseDetail[1] + "','" + req.body.ncp_ref + "','RC','" + dbValidation.replace(couseDetail[0]) + "','Occurrence;Non-Detection')";
                        if (i < req.body.causes_new.causes.length - 1) {
                            queryString += ",";
                        }
                    }

                }


                queryString += ";update tbl_qlt_notifi set TAB_ID='tab4',TABNO='29.97' where s_ncp_no='" + req.body.ncp_ref + "'";

                req.body.validation_data.forEach((ele, i) => {
                    queryString += `call qlty_details_validation_remark('${ele.ncp_no}', '${ele.s_filed}', '${ele.s_value}');`;
                });

            } else if (req.body.step == 2) {
                var queryString_update = '';
                var queryString_insert = '';
                var queryString = `update tbl_qlty_details_table set `;
                //  s_col_1='" + dbValidation.replace(req.body.head1) + "',s_col_2='" + dbValidation.replace(req.body.cause1) + "',s_col_3='" + dbValidation.replace(req.body.cause2) + "',s_col_4='" + dbValidation.replace(req.body.cause3) + "',s_col_5='" + dbValidation.replace(req.body.head2) + "',s_col_6='" + dbValidation.replace(req.body.cause4) + "',s_col_7='" + dbValidation.replace(req.body.cause5) + "',s_col_8='" + dbValidation.replace(req.body.cause6) + "',s_col_9='" + dbValidation.replace(req.body.head3) + "',s_col_10='" + dbValidation.replace(req.body.cause7) + "',s_col_11='" + dbValidation.replace(req.body.cause8) + "',s_col_12='" + dbValidation.replace(req.body.cause9) + "',s_col_13='" + dbValidation.replace(req.body.head4) + "',s_col_14='" + dbValidation.replace(req.body.cause10) + "',s_col_15='" + dbValidation.replace(req.body.cause11) + "',s_col_16='" + dbValidation.replace(req.body.cause12) + "',s_col_17='" + dbValidation.replace(req.body.head5) + "',s_col_18='" + dbValidation.replace(req.body.cause13) + "',s_col_19='" + dbValidation.replace(req.body.cause14) + "',s_col_20='" + dbValidation.replace(req.body.cause15) + "',s_col_21='" + dbValidation.replace(req.body.head6) + "',s_col_22='" + dbValidation.replace(req.body.cause16) + "',s_col_23='" + dbValidation.replace(req.body.cause17) + "',s_col_24='" + dbValidation.replace(req.body.cause18) + "',s_col_25='" + dbValidation.replace(req.body.cause19) + "' where ";
                queryString += ` s_col_2='${dbValidation.replace(req.body.cause1)}',
                    s_col_3='${dbValidation.replace(req.body.cause2)}',
                    s_col_4='${dbValidation.replace(req.body.cause3)}',`;
                if (req.body.causes_new && req.body.causes_new.s_col_1_mat) {
                    queryString += `
                        s_col_1_mat='${dbValidation.replace(req.body.causes_new.s_col_1_mat)}',
                        s_col_2_mat='${dbValidation.replace(req.body.causes_new.s_col_2_mat)}',
                        s_col_3_mat='${dbValidation.replace(req.body.causes_new.s_col_3_mat)}',
                        s_col_4_mat='${dbValidation.replace(req.body.causes_new.s_col_4_mat)}',
                        s_col_5_mat='${dbValidation.replace(req.body.causes_new.s_col_5_mat)}',
                        s_col_6_mat='${dbValidation.replace(req.body.causes_new.s_col_6_mat)}',
                        s_col_7_mat='${dbValidation.replace(req.body.causes_new.s_col_7_mat)}',
                        s_col_8_mat='${dbValidation.replace(req.body.causes_new.s_col_8_mat)}',
                        s_col_9_mat='${dbValidation.replace(req.body.causes_new.s_col_9_mat)}',
                        s_col_10_mat='${dbValidation.replace(req.body.causes_new.s_col_10_mat)}',`;
                }
                queryString += ` s_col_5='${dbValidation.replace(req.body.head2)}',
                    s_col_6='${dbValidation.replace(req.body.cause4)}',
                    s_col_7='${dbValidation.replace(req.body.cause5)}',
                    s_col_8='${dbValidation.replace(req.body.cause6)}',`;
                if (req.body.causes_new && req.body.causes_new.s_col_1_mac) {
                    queryString += `
                        s_col_1_mac='${dbValidation.replace(req.body.causes_new.s_col_1_mac)}',
                        s_col_2_mac='${dbValidation.replace(req.body.causes_new.s_col_2_mac)}',
                        s_col_3_mac='${dbValidation.replace(req.body.causes_new.s_col_3_mac)}',
                        s_col_4_mac='${dbValidation.replace(req.body.causes_new.s_col_4_mac)}',
                        s_col_5_mac='${dbValidation.replace(req.body.causes_new.s_col_5_mac)}',
                        s_col_6_mac='${dbValidation.replace(req.body.causes_new.s_col_6_mac)}',
                        s_col_7_mac='${dbValidation.replace(req.body.causes_new.s_col_7_mac)}',
                        s_col_8_mac='${dbValidation.replace(req.body.causes_new.s_col_8_mac)}',
                        s_col_9_mac='${dbValidation.replace(req.body.causes_new.s_col_9_mac)}',
                        s_col_10_mac='${dbValidation.replace(req.body.causes_new.s_col_10_mac)}',`;
                }
                queryString += ` s_col_9='${dbValidation.replace(req.body.head3)}', 
                    s_col_10='${dbValidation.replace(req.body.cause7)}', 
                    s_col_11='${dbValidation.replace(req.body.cause8)}', 
                    s_col_12='${dbValidation.replace(req.body.cause9)}', `;

                if (req.body.causes_new && req.body.causes_new.s_col_1_man) {
                    queryString += `
                        s_col_1_man='${dbValidation.replace(req.body.causes_new.s_col_1_man)}',
                        s_col_2_man='${dbValidation.replace(req.body.causes_new.s_col_2_man)}',
                        s_col_3_man='${dbValidation.replace(req.body.causes_new.s_col_3_man)}',
                        s_col_4_man='${dbValidation.replace(req.body.causes_new.s_col_4_man)}',
                        s_col_5_man='${dbValidation.replace(req.body.causes_new.s_col_5_man)}',
                        s_col_6_man='${dbValidation.replace(req.body.causes_new.s_col_6_man)}',
                        s_col_7_man='${dbValidation.replace(req.body.causes_new.s_col_7_man)}',
                        s_col_8_man='${dbValidation.replace(req.body.causes_new.s_col_8_man)}',
                        s_col_9_man='${dbValidation.replace(req.body.causes_new.s_col_9_man)}',
                        s_col_10_man='${dbValidation.replace(req.body.causes_new.s_col_10_man)}',`;
                }
                queryString += ` s_col_13='${dbValidation.replace(req.body.head4)}', 
                    s_col_14='${dbValidation.replace(req.body.cause10)}', 
                    s_col_15='${dbValidation.replace(req.body.cause11)}', 
                    s_col_16='${dbValidation.replace(req.body.cause12)}', `;
                if (req.body.causes_new && req.body.causes_new.s_col_1_meth) {
                    queryString += `
                        s_col_1_meth='${dbValidation.replace(req.body.causes_new.s_col_1_meth)}',
                        s_col_2_meth='${dbValidation.replace(req.body.causes_new.s_col_2_meth)}',
                        s_col_3_meth='${dbValidation.replace(req.body.causes_new.s_col_3_meth)}',
                        s_col_4_meth='${dbValidation.replace(req.body.causes_new.s_col_4_meth)}',
                        s_col_5_meth='${dbValidation.replace(req.body.causes_new.s_col_5_meth)}',
                        s_col_6_meth='${dbValidation.replace(req.body.causes_new.s_col_6_meth)}',
                        s_col_7_meth='${dbValidation.replace(req.body.causes_new.s_col_7_meth)}',
                        s_col_8_meth='${dbValidation.replace(req.body.causes_new.s_col_8_meth)}',
                        s_col_9_meth='${dbValidation.replace(req.body.causes_new.s_col_9_meth)}',
                        s_col_10_meth='${dbValidation.replace(req.body.causes_new.s_col_10_meth)}',`;
                }
                queryString += ` s_col_17='${dbValidation.replace(req.body.head5)}', 
                    s_col_18='${dbValidation.replace(req.body.cause13)}', 
                    s_col_19='${dbValidation.replace(req.body.cause14)}', 
                    s_col_20='${dbValidation.replace(req.body.cause15)}', `;
                if (req.body.causes_new && req.body.causes_new.s_col_1_meas) {
                    queryString += `
                        s_col_1_meas='${dbValidation.replace(req.body.causes_new.s_col_1_meas)}',
                        s_col_2_meas='${dbValidation.replace(req.body.causes_new.s_col_2_meas)}',
                        s_col_3_meas='${dbValidation.replace(req.body.causes_new.s_col_3_meas)}',
                        s_col_4_meas='${dbValidation.replace(req.body.causes_new.s_col_4_meas)}',
                        s_col_5_meas='${dbValidation.replace(req.body.causes_new.s_col_5_meas)}',
                        s_col_6_meas='${dbValidation.replace(req.body.causes_new.s_col_6_meas)}',
                        s_col_7_meas='${dbValidation.replace(req.body.causes_new.s_col_7_meas)}',
                        s_col_8_meas='${dbValidation.replace(req.body.causes_new.s_col_8_meas)}',
                        s_col_9_meas='${dbValidation.replace(req.body.causes_new.s_col_9_meas)}',
                        s_col_10_meas='${dbValidation.replace(req.body.causes_new.s_col_10_meas)}',`;
                }
                queryString += ` s_col_21='${dbValidation.replace(req.body.head6)}', 
                    s_col_22='${dbValidation.replace(req.body.cause16)}', 
                    s_col_23='${dbValidation.replace(req.body.cause17)}', 
                    s_col_24='${dbValidation.replace(req.body.cause18)}', `;
                if (req.body.causes_new && req.body.causes_new.s_col_1_mnat) {
                    queryString += `
                        s_col_1_mnat='${dbValidation.replace(req.body.causes_new.s_col_1_mnat)}',
                        s_col_2_mnat='${dbValidation.replace(req.body.causes_new.s_col_2_mnat)}',
                        s_col_3_mnat='${dbValidation.replace(req.body.causes_new.s_col_3_mnat)}',
                        s_col_4_mnat='${dbValidation.replace(req.body.causes_new.s_col_4_mnat)}',
                        s_col_5_mnat='${dbValidation.replace(req.body.causes_new.s_col_5_mnat)}',
                        s_col_6_mnat='${dbValidation.replace(req.body.causes_new.s_col_6_mnat)}',
                        s_col_7_mnat='${dbValidation.replace(req.body.causes_new.s_col_7_mnat)}',
                        s_col_8_mnat='${dbValidation.replace(req.body.causes_new.s_col_8_mnat)}',
                        s_col_9_mnat='${dbValidation.replace(req.body.causes_new.s_col_9_mnat)}',
                        s_col_10_mnat='${dbValidation.replace(req.body.causes_new.s_col_10_mnat)}',`;
                }
                queryString += ` s_col_25='${dbValidation.replace(req.body.cause19)}' `;

                queryString += " where s_ncp_no='" + req.body.ncp_ref + "' and s_type='" + req.body.s_type + "'";
                var k = false;
                var col1Arr = []
                for (i = 0; i < req.body.causes.length; i++) {

                    var couseDetail = req.body.causes[i].split("+:+");
                    var val = "'" + dbValidation.replace(couseDetail[0]) + "'";
                    col1Arr.push(val);
                    var chekExist = req.body.results.findIndex(x => x.s_col_1 === dbValidation.replace(couseDetail[0]))
                    if (chekExist == -1) {
                        k = true;
                        queryString_insert += "; insert into tbl_qlty_details_table(s_type_seq_no,s_ncp_no,s_type,s_col_1) values";
                        queryString_insert += "('" + couseDetail[1] + "','" + req.body.ncp_ref + "','RC','" +
                            dbValidation.replace(couseDetail[0]) + "')";
                    }
                }
                // if (k == true) {
                //     queryString_insert = queryString_insert.replace(/,(?=[^,]*$)/, '');
                // }
                if (req.body.causes_new && req.body.causes_new.causes.length > 0) {
                    for (i = 0; i < req.body.causes_new.causes.length; i++) {

                        var couseDetail = req.body.causes_new.causes[i].split("+:+");
                        var val = "'" + dbValidation.replace(couseDetail[0]) + "'";
                        col1Arr.push(val);
                        var chekExist = req.body.results.findIndex(x => x.s_col_1 === dbValidation.replace(couseDetail[0]))
                        if (chekExist == -1) {
                            k = true;
                            queryString_insert += "; insert into tbl_qlty_details_table(s_type_seq_no,s_ncp_no,s_type,s_col_1) values";
                            queryString_insert += "('" + couseDetail[1] + "','" + req.body.ncp_ref + "','RC','" +
                                dbValidation.replace(couseDetail[0]) + "')";
                        }
                    }
                }

                if (k == true) {
                    queryString += queryString_insert;
                    // queryString = queryString.replace(/,(?=[^,]*$)/, '');
                }

                queryString += " ; delete from tbl_qlty_details_table where s_col_1 not in(" + col1Arr + ")  and s_ncp_no='" + req.body.ncp_ref + "' and s_type='RC'";

                queryString += " ; delete from tbl_qlty_details_table where s_col_7 not in(" + col1Arr + ")  and s_ncp_no='" + req.body.ncp_ref + "' and (s_type='CAL' or s_type='MEOC');";
                req.body.validation_data.forEach((ele, i) => {
                    queryString += `call qlty_details_validation_remark('${ele.ncp_no}', '${ele.s_filed}', '${ele.s_value}');`;
                });
            }
            return queryString;
        } catch (error) {
            console.log(error);
        }
    },*/

    saveRootCause: function (req, res) {
        // Arshan
        try {
            var queryString = "";
            
            // Handle RCN record first - prevent duplicates
            if (req.body.rcnExists) {
                // Update existing RCN row
                queryString = "UPDATE tbl_qlty_details_table SET ";
                queryString += "s_col_1='" + dbValidation.replace(req.body.head1) + "',";
                queryString += "s_col_2='" + dbValidation.replace(req.body.cause1) + "',";
                queryString += "s_col_3='" + dbValidation.replace(req.body.cause2) + "',";
                queryString += "s_col_4='" + dbValidation.replace(req.body.cause3) + "',";
                queryString += "s_col_5='" + dbValidation.replace(req.body.head2) + "',";
                queryString += "s_col_6='" + dbValidation.replace(req.body.cause4) + "',";
                queryString += "s_col_7='" + dbValidation.replace(req.body.cause5) + "',";
                queryString += "s_col_8='" + dbValidation.replace(req.body.cause6) + "',";
                queryString += "s_col_9='" + dbValidation.replace(req.body.head3) + "',";
                queryString += "s_col_10='" + dbValidation.replace(req.body.cause7) + "',";
                queryString += "s_col_11='" + dbValidation.replace(req.body.cause8) + "',";
                queryString += "s_col_12='" + dbValidation.replace(req.body.cause9) + "',";
                queryString += "s_col_13='" + dbValidation.replace(req.body.head4) + "',";
                queryString += "s_col_14='" + dbValidation.replace(req.body.cause10) + "',";
                queryString += "s_col_15='" + dbValidation.replace(req.body.cause11) + "',";
                queryString += "s_col_16='" + dbValidation.replace(req.body.cause12) + "',";
                queryString += "s_col_17='" + dbValidation.replace(req.body.head5) + "',";
                queryString += "s_col_18='" + dbValidation.replace(req.body.cause13) + "',";
                queryString += "s_col_19='" + dbValidation.replace(req.body.cause14) + "',";
                queryString += "s_col_20='" + dbValidation.replace(req.body.cause15) + "',";
                queryString += "s_col_21='" + dbValidation.replace(req.body.head6) + "',";
                queryString += "s_col_22='" + dbValidation.replace(req.body.cause16) + "',";
                queryString += "s_col_23='" + dbValidation.replace(req.body.cause17) + "',";
                queryString += "s_col_24='" + dbValidation.replace(req.body.cause18) + "',";
                queryString += "s_col_25='" + dbValidation.replace(req.body.cause19) + "'";

                // Synchronize extra causes (Fishbone modal) with RCN
                const categories = ['mat', 'mac', 'man', 'meth', 'meas', 'mnat'];
                for (let c of categories) {
                    for (let i = 1; i <= 10; i++) {
                        let col = "s_col_" + i + "_" + c;
                        if (req.body[col] !== undefined) {
                            queryString += ", " + col + "='" + dbValidation.replace(req.body[col]) + "'";
                        }
                    }
                }

                queryString += " WHERE s_ncp_no='" + req.body.ncp_ref + "' AND s_type='RCN';\n";
                } else {
                // Insert new RCN row
                queryString = "INSERT INTO `tbl_qlty_details_table` (s_ncp_no , s_type,s_col_1,s_col_2,s_col_3,s_col_4,s_col_5,s_col_6,s_col_7,s_col_8,s_col_9,s_col_10,s_col_11,s_col_12,s_col_13,s_col_14,s_col_15,s_col_16,s_col_17,s_col_18,s_col_19,s_col_20,s_col_21,s_col_22,s_col_23,s_col_24,s_col_25) VALUES  ('" + req.body.ncp_ref + "','" + req.body.s_type + "','" + dbValidation.replace(req.body.head1) + "','" + dbValidation.replace(req.body.cause1) + "','" + dbValidation.replace(req.body.cause2) + "','" + dbValidation.replace(req.body.cause3) + "','" + dbValidation.replace(req.body.head2) + "','" + dbValidation.replace(req.body.cause4) + "','" + dbValidation.replace(req.body.cause5) + "','" + dbValidation.replace(req.body.cause6) + "','" + dbValidation.replace(req.body.head3) + "','" + dbValidation.replace(req.body.cause7) + "','" + dbValidation.replace(req.body.cause8) + "','" + dbValidation.replace(req.body.cause9) + "','" + dbValidation.replace(req.body.head4) + "','" + dbValidation.replace(req.body.cause10) + "','" + dbValidation.replace(req.body.cause11) + "','" + dbValidation.replace(req.body.cause12) + "','" + dbValidation.replace(req.body.head5) + "','" + dbValidation.replace(req.body.cause13) + "','" + dbValidation.replace(req.body.cause14) + "','" + dbValidation.replace(req.body.cause15) + "','" + dbValidation.replace(req.body.head6) + "','" + dbValidation.replace(req.body.cause16) + "','" + dbValidation.replace(req.body.cause17) + "','" + dbValidation.replace(req.body.cause18) + "','" + dbValidation.replace(req.body.cause19) + "');\n";
            }

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },
    selectRCN: function (req, res) {
        try {
            var queryString = "SELECT * FROM tbl_qlty_details_table WHERE s_ncp_no='" + dbValidation.replace(req.body.ncp_ref) + "' AND s_type='RCN';";
            return queryString;
        } catch (error) {
            console.log(error);
        }
    },
       //------------------------ppt report--------------------------------------
    getMonthlyProcessName: function (req, res) {
        try {

            data = req.body;

            var queryString = 'SELECT case when n_proces_name = 1 then "Blown film" when n_proces_name = 2 then "Lamination" when n_proces_name = 3 then "Slitting" when n_proces_name = 4 then "Injection Moulding" when n_proces_name = 5 then "Letter press printing" when n_proces_name = 6 then "Flexo printing" when n_proces_name = 7 then "Digital printing" when n_proces_name = 8 then "Supplier - Caps" when n_proces_name = 9 then "Supplier - Box" when n_proces_name = 10 then "Transportation Issue" when n_proces_name = 11 then "Tubing" when n_proces_name = 12 then "Labeling" when n_proces_name = 13 then "Foiling" when n_proces_name = 0 then "Not Assign" end as pname, count(s_ncp_no) as cnt,GETLOCATIONNAME(s_loc_no) AS Plant_name FROM tbl_qlt_notifi where s_region = "' + data.region + '" and n_status in (2,0,9) and s_sap_noti_status NOT IN ("DELETED")';

            if (data.from_d != '' && data.to_d != '' || data.type == "m") {
                queryString += ' and str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date("' + data.from_d + '","%d-%m-%Y") and str_to_date("' + data.to_d + '","%d-%m-%Y")';
            }
            if (data.type == "m") {
                //queryString += ' and s_month="' + data.month + '" and s_year="' + data.year + '"';
                queryString += ' and str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date("01-04-' + data.frmyr + '","%d-%m-%Y") and str_to_date("31-03-' + data.toyr + '","%d-%m-%Y") and upper(s_month)= upper("' + data.month + '")';
                // + req.body.id;
            } else if (data.type == "y") {
                queryString += ' and str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date("01-04-' + data.frmyr + '","%d-%m-%Y") and str_to_date("31-03-' + data.toyr + '","%d-%m-%Y")';
            }
            if (data.plant != undefined && data.plant != '') {
                queryString += ' and s_loc_no=' + data.plant;
            }
            queryString += ' group by n_proces_name order by count(s_ncp_no) desc';
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    getNatOfComp: function (req, res) {
        try {

            data = req.body;
            var queryString = 'select case when n_comp_natu = 1 then "Quality" when n_comp_natu = 2 then "Logistic" when n_comp_natu = 3 then "Service" when n_comp_natu = 0 then "Not Define" end as nature,count(s_ncp_no) as cnt FROM tbl_qlt_notifi where s_region = "' + data.region + '" and n_status in (2,0,9) and s_sap_noti_status NOT IN ("DELETED")';

            if (data.type == "m") {
                //queryString += ' and s_month="' + data.month + '" and s_year="' + data.year + '"';
                queryString += ' and str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date("01-04-' + data.frmyr + '","%d-%m-%Y") and str_to_date("31-03-' + data.toyr + '","%d-%m-%Y") and upper(s_month)= upper("' + data.month + '")'; //monthname(now())    and s_year="' + data.year + '"
            } else if (data.type == "y") {
                queryString += ' and str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date("01-04-' + data.frmyr + '","%d-%m-%Y") and str_to_date("31-03-' + data.toyr + '","%d-%m-%Y")';
            }
            // + req.body.id;
            if (data.plant != undefined && data.plant != '') {
                queryString += ' and s_loc_no=' + data.plant;
            }
            queryString += ' group by n_comp_natu';
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    getBussinessCent: function (req, res) {
        try {

            data = req.body;
            var queryString = 'select case when n_bussi_center = 4 then "Laminatube" when n_bussi_center = 2 then "Plastic" when n_bussi_center = 3 then "Injection Moulding" when n_bussi_center = 0 then "Not Define" end as bussi_center,count(s_ncp_no) as cnt FROM tbl_qlt_notifi where s_region = "' + data.region + '" and n_status in (2,0,9)';

            if (data.type == "m") {
                // queryString += ' and s_month = "' + data.month + '" and s_year = "' + data.year + '"';
                queryString += ' and str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date("01-04-' + data.frmyr + '","%d-%m-%Y") and str_to_date("31-03-' + data.toyr + '","%d-%m-%Y") and upper(s_month)= upper("' + data.month + '")';//monthname(now())

            } else if (data.type == "y") {
                queryString += ' and str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date("01-04-' + data.frmyr + '","%d-%m-%Y") and str_to_date("31-03-' + data.toyr + '","%d-%m-%Y")';
            }
            // + req.body.id;
            if (data.plant != undefined && data.plant != '') {
                queryString += ' and s_loc_no=' + data.plant;
            }
            queryString += ' group by n_bussi_center';
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    getRegionPlant: function (req, res) {
        try {

            data = req.body;
            var queryString = 'SELECT group_concat(concat(n_location_id,"-",s_location)) as plant,s_region FROM tbl_location_master group by s_region;';

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    getMonthlyCompletedData: function (req, res) {
        try {
            data = req.body;
            var queryString = "SELECT get_qulity_seq(a.n_status),getProblemDefintion(a.ncp_no) as probdef,getLocationName(a.s_loc_no) as Plant_name,getCustName(a.s_cust_id) as cust_nm,a.*,b.*,(select  group_concat(s_col_1,'|',s_col_2,'|',s_col_3,'|',s_col_4  SEPARATOR'::')  from tbl_qlty_details_table  c where c.s_ncp_no =a.ncp_no and a.ncp_no = b.s_ncp_no  AND s_type='CAL')  as rootCause,'na' as respTargetDate FROM noti_batch_detail a left join tbl_qlty_details_table b on a.ncp_no = b.s_ncp_no  where a.s_sap_noti_status NOT IN('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + data.frmyr + "','%d-%m-%Y') and str_to_date('31-03-" + data.toyr + "','%d-%m-%Y') and upper(s_month)= upper('" + data.month + "')";
            if (data.region != '') {
                queryString += ' and s_region="' + data.region + '"';
            }
            if (data.plant != '') {
                queryString += ' and s_loc_no="' + data.plant + '"';
            }
            queryString += " group by a.ncp_no  ORDER BY get_qulity_seq(a.n_status),a.ncp_no ASC";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    /* getComplaintClosureInDms: function (req, res) {
        try {

            data = req.body;
            var queryString = "SELECT CASE WHEN QUARTER(STR_TO_DATE(CONCAT(s_month, ' 01 ', s_year),'%M %d %Y')) = 1 THEN 'Q4' WHEN QUARTER(STR_TO_DATE(CONCAT(s_month, ' 01 ', s_year),'%M %d %Y')) = 2 THEN 'Q1' WHEN  QUARTER(STR_TO_DATE(CONCAT(s_month, ' 01 ', s_year),'%M %d %Y')) = 3 THEN 'Q2' WHEN QUARTER(STR_TO_DATE(CONCAT(s_month, ' 01 ', s_year),'%M %d %Y')) = 4 THEN 'Q3'  END AS Quarter,s_year,s_month, getLocationName(s_loc_no) as location,COUNT(s_ncp_no) as cnt FROM tbl_qlt_notifi WHEREn_status = '9' AND s_month IS NOT NULL AND s_year IS NOT NULL  GROUP BY s_region , s_loc_no order by s_year;";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    }, */
    getYearlyPlantData: function (req, res) {
        try {

            data = req.body;
            var queryString = 'select count(*) as cnt,s_month,s_year,getLocationName(s_loc_no) as Plant_name,concat(SUBSTRING(s_month, 1, 3),"-",right(s_year,2)) as monthyr from tbl_qlt_notifi where s_sap_noti_status NOT IN ("DELETED") and str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date(concat("01-","04-","' + data.frmyr + '"),"%d-%m-%Y") and str_to_date(concat("31-","03-","' + data.toyr + '"),"%d-%m-%Y") and s_month is not null and s_year is not null and s_year<> "" and s_region="' + data.region + '"';
            if (data.plant != undefined && data.plant != '') {
                queryString += ' and s_loc_no=' + data.plant;
            }
            queryString += " group by s_region,s_loc_no,s_year,s_month order by s_year,FIELD(s_month,'January','February','March','April','May','June','July','August','September','October','November','December','Decmber');";
            queryString += "select count(*) as cnt,s_month,s_year,getLocationName(s_loc_no) as Plant_name,concat(SUBSTRING(s_month, 1, 3),'-',right(s_year,2)) as monyr from tbl_qlt_notifi where s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between date_sub(curdate(), INTERVAL 1 MONTH) and curdate() and s_month is not null and s_region='" + data.region + "'";
            if (data.plant != undefined && data.plant != '') {
                queryString += ' and s_loc_no=' + data.plant;
            }
            queryString += ' group by s_region,s_loc_no,s_month order by s_region,s_loc_no,s_month';

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    getStatusWiseCount: function (req, res) {
        data = req.body;
        //var queryString = 'select count(*) as cnt,n_status from tbl_qlt_notifi where s_region="'+data.region+'" and upper(s_month)= upper("'+data.month+'") and s_year="'+data.year+'" group by n_status';
        var queryString = 'select count(*) as cnt,n_status from tbl_qlt_notifi where s_sap_noti_status NOT IN ("DELETED") and'
        if (data.region != '') {
            queryString += ' s_region="' + data.region + '" and';
        }
        if (data.plant != '') {
            queryString += ' s_loc_no=' + data.plant + ' and';
        }
        queryString += ' upper(s_month)= upper("' + data.month + '") and s_year="' + data.year + '" group by n_status';

        return queryString;

    },
    getComplaintCloser: function (req, res) {
        data = req.body;
        if (data.type == "status_D") {
            var str = 'coalesce(count(case when n_status = 0 || n_status = 9 and s_sap_noti_status NOT IN ("DELETED") then n_status  end), 0) as Clos_Noti,coalesce(count(case when s_sap_noti_status NOT IN ("DELETED") then s_sap_noti_status end), 0) as total_cnt';
        } else {
            var str = 'coalesce(count(case when s_sap_noti_status ="COMPLETED" then s_sap_noti_status end), 0) as Clos_Noti,coalesce(count(case when s_sap_noti_status="COMPLETED" || s_sap_noti_status="RELEASED" || s_sap_noti_status="INPROCESS" then s_sap_noti_status end), 0) as total_cnt';
        }
        if (data.plant != '') {
            var queryString = "SELECT CASE WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 4 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 5 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 6 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 7 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 8 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 9 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 10 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year)  WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 11 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 12 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 1 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 2 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) = 3 THEN CONCAT(SUBSTRING(s_month,1,3),'-',s_year) END AS quarter,s_region,s_loc_no,n_status,s_sap_noti_status,s_year,s_month,GETLOCATIONNAME(s_loc_no) AS Plant_name," + str + " from tbl_qlt_notifi where s_loc_no = " + data.plant + " and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + data.frmyr + "','%d-%m-%Y') and str_to_date('31-03-" + data.toyr + "','%d-%m-%Y') GROUP BY s_region , s_loc_no , quarter ORDER BY getMonthSeq(s_month),quarter,s_region,Plant_name";
        } else {
            var queryString = "SELECT CASE WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) BETWEEN 4 AND 6 THEN CASE WHEN MONTH(CURDATE()) BETWEEN 4 AND 6 THEN CONCAT(SUBSTRING(MONTHNAME(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')), 1, 3), '-', YEAR(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y'))) ELSE 'Q1' END WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) BETWEEN 7 AND 9 THEN CASE  WHEN MONTH(CURDATE()) BETWEEN 7 AND 9 THEN CONCAT(SUBSTRING(MONTHNAME(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')), 1, 3),  '-', YEAR(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y'))) ELSE 'Q2' END WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) BETWEEN 10 AND 12 THEN CASE WHEN MONTH(CURDATE()) BETWEEN 10 AND 12 THEN CONCAT(SUBSTRING(MONTHNAME(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')), 1, 3), '-',  YEAR(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y'))) ELSE 'Q3' END WHEN MONTH(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')) BETWEEN 1 AND 3  THEN CASE WHEN MONTH(CURDATE()) BETWEEN 1 AND 3 THEN CONCAT(SUBSTRING(MONTHNAME(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y')), 1, 3), '-', YEAR(STR_TO_DATE(d_cmplt_rcv_date, '%d-%m-%Y'))) ELSE 'Q4' END END AS quarter, s_region, s_loc_no, n_status, s_sap_noti_status, s_year, s_month, GETLOCATIONNAME(s_loc_no) AS Plant_name, " + str + " from tbl_qlt_notifi where s_region='" + data.region + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + data.frmyr + "','%d-%m-%Y') and str_to_date('31-03-" + data.toyr + "','%d-%m-%Y')";
            queryString += " GROUP BY s_region , s_loc_no , quarter ORDER BY getMonthSeq(s_month),quarter,s_region,Plant_name";
        }

        return queryString;

    },

    //------------------------end ppt report--------------------------------------

    selectRCN: function (req, res) {
        try {


            var queryString = "select * from tbl_qlty_details_table where s_ncp_no='" + req.body.ncp_ref + "' and s_type='" + req.body.s_type + "'";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    /* -------------------------------------------Developed by Kamal------------------------------------------- */

    /*--------------------------------------------Developed by Shweta------------------------------------------ */
    get_cmplt_data_old: function (req, res) {
        try {
            var data = req.body.data;
            var plant = data.plant == undefined ? '' : data.plant;
            var cust_nm = data.cust_nm == undefined ? '' : data.cust_nm;

            var ncpno_filter = data.ncpno_filter == undefined || data.ncpno_filter == '' ? '' : data.ncpno_filter;

            var n_chk = data.n_chk == "false" || data.n_chk == undefined ? false : true;
            var queryString = "select *,getLocationName(s_loc_no) as Plant_name from tbl_qlt_notifi where s_loc_no like '%" + plant + "%' and s_cust_name like '%" + cust_nm + "%' ";

            if (n_chk == false || data.N_8D_ADMIN == 0) {
                queryString += " and s_loc_no in(select N_PLANT from tbl_custqulity_access where S_EMAIL_ID='" + data.uid + "') ";
            }
            if (ncpno_filter) {
                queryString += " and  s_ncp_no='" + ncpno_filter + "' ";
            }
            if (data.n_status) {
                queryString += " and n_status=" + data.n_status;
            }
            if (data.fdate != '' && data.fdate != undefined) {
                queryString += " and str_to_date(d_cmplt_rcv_date, '%d-%m-%Y') >= str_to_date('" + data.fdate + "','%d-%m-%Y')";
            }
            if (data.tdate != '' && data.tdate != undefined) {
                queryString += " and str_to_date(d_cmplt_rcv_date, '%d-%m-%Y') <= str_to_date('" + data.tdate + "','%d-%m-%Y')";
            }
            if ((data.fdate == '' || data.fdate == undefined) || (data.tdate == '' || data.tdate == undefined)) {
                queryString += " and s_fiscal_year='" + data.fisyear + "'";

            }


            if (data.cusIndex == 1) {
                queryString += " and s_cust_id ='" + data.s_cust_id + "' ";
            }
            if (data.ncpno != '') {
                queryString += " and s_ncp_no <> " + data.ncpno;
            }
            if (data.createdBy != '') {
                queryString += " and s_sap_created_by like'%" + data.createdBy + "%'";
            }
            queryString += " order by getMonthSeq(s_month),n_status desc ";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    updateMailTriggeredFlag: function (req, res) {
        try {
            var queryString = "UPDATE tbl_qlt_notifi SET containmentMailSent = 1 WHERE s_ncp_no = '" + req.body.ncp + "'";
            return queryString;
        } catch (error) {
            console.log(error);
        }
    },
    get_cmplt_data: function (req, res) {
        try {
            var data = req.body.data;
            //var plant = data.plant == undefined ? '' : data.plant;
            var plant = data.plant == null || data.plant == '' || data.plant == undefined ? '' : data.plant;
            var cust_nm = data.cust_nm == undefined ? '' : data.cust_nm;
            var defualt_fiscal_year = true;
            var ncpno_filter = data.ncpno_filter == undefined || data.ncpno_filter == '' ? '' : data.ncpno_filter;

            var n_chk = data.n_chk == "false" || data.n_chk == undefined ? false : true;
            var queryString = "select *,getLocationName(s_loc_no) as Plant_name from tbl_qlt_notifi where s_loc_no like '%" + plant + "%' and s_cust_name like '%" + cust_nm + "%' ";
            if ((defualt_fiscal_year == true) && (data.fdate == '' || data.fdate == undefined)) {
                queryString += " and s_fiscal_year='" + data.fyscal_year + "' ";
            }
            if (n_chk == false || data.N_8D_ADMIN == 0) {
                queryString += " and s_loc_no in(select N_PLANT from tbl_custqulity_access where S_EMAIL_ID='" + data.uid + "') ";
            }
            if (ncpno_filter) {
                queryString += " and  s_ncp_no='" + ncpno_filter + "' ";
            }
            if (data.n_status) {
                queryString += " and n_status=" + data.n_status;
            }
            if (data.fdate != '' && data.fdate != undefined) {
                queryString += " and str_to_date(d_cmplt_rcv_date, '%d-%m-%Y') >= str_to_date('" + data.fdate + "','%d-%m-%Y')";
            }
            if (data.tdate != '' && data.tdate != undefined) {
                queryString += " and str_to_date(d_cmplt_rcv_date, '%d-%m-%Y') <= str_to_date('" + data.tdate + "','%d-%m-%Y')";
            }
            if (data.cusIndex == 1) {
                queryString += " and s_cust_id ='" + data.s_cust_id + "' ";
            }
            if (data.ncpno != '') {
                queryString += " and s_ncp_no <> " + data.ncpno;
            }
            if (data.createdBy != '') {
                queryString += " and s_sap_created_by like'%" + data.createdBy + "%'";
            }
            queryString += " order by getMonthSeq(s_month),n_status desc ";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    data_appr_noti: function (req, res) {
        try {

            /* 
                var queryString = "select * from tbl_qlt_notifi where s_cmplt_acptd='Yes' and n_status <> 0"; */
            var queryString = "select * from tbl_qlt_notifi where (s_cmplt_acptd <>'' or s_cmplt_acptd <>' ') and n_status <> 0 and s_loc_no in(select N_PLANT from tbl_custqulity_access where S_EMAIL_ID='" + req.query.uid + "')";// or s_updated_by='"+req.query.uid+"'";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    completed_noti_old: function (req, res) {
        try {

            var queryString = "select *,getLocationName(s_loc_no) as Plant_name from get_qlty_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') >= str_to_date('01-04-2020','%d-%m-%Y') and n_status in (0,9) and s_sap_noti_status NOT IN ('DELETED') and s_loc_no in(select N_PLANT from tbl_custqulity_access where S_EMAIL_ID='" + req.query.uid + "')";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    completed_noti: function (req, res) {
        try {
            var com_noti_fiscal_year = true;
            // var queryString = "select *,getLocationName(s_loc_no) as Plant_name from get_qlty_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') >= str_to_date('01-04-2020','%d-%m-%Y') and n_status in (0,9) and s_sap_noti_status NOT IN ('DELETED') and s_loc_no in(select N_PLANT from tbl_custqulity_access where S_EMAIL_ID='" + req.query.uid + "')";
            var queryString = "select *,getLocationName(s_loc_no) as Plant_name from get_qlty_notifi where "

            if ((com_noti_fiscal_year == true) && (req.query.frm_date == '' || req.query.frm_date == undefined) && (req.query.to_date == '' || req.query.to_date == undefined)) {
                queryString += "  str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.query.frmyr + "','%d-%m-%Y') and str_to_date('31-03-" + req.query.toyr + "','%d-%m-%Y')";

            }
            if ((req.query.frm_date != '' && req.query.frm_date != undefined) || (req.query.to_date != '' && req.query.to_date != undefined)) {
                if ((req.query.frm_date != undefined || req.query.frm_date != '') && (req.query.to_date != '' && req.query.to_date != undefined)) {
                    queryString += "  str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.query.frm_date + "','%d-%m-%Y') and str_to_date('" + req.query.to_date + "','%d-%m-%Y')";
                }
                if ((req.query.frm_date == undefined || req.query.frm_date == '')) {
                    if (req.query.frmyr != '') {
                        queryString += "  str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-2015','%d-%m-%Y') and str_to_date('" + req.query.to_date + "','%d-%m-%Y')";

                    }
                    // queryString +='or str_to_date("01-04-' + req.query.frmyr + '","%d-%m-%Y")';
                } else if (req.query.to_date == undefined || req.query.to_date == '') {
                    queryString += '  str_to_date(d_cmplt_rcv_date,"%d-%m-%Y") between str_to_date("' + req.query.frm_date + '","%d-%m-%Y")'
                    if (req.query.toyr != '') {

                        queryString += 'and str_to_date("31-03-' + req.query.toyr + '","%d-%m-%Y")';
                    }
                }

            }
            queryString += " and n_status in (0,9) and s_sap_noti_status NOT IN ('DELETED') and s_loc_no in(select N_PLANT from tbl_custqulity_access where S_EMAIL_ID='" + req.query.uid + "')";


            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    get_display_data: function (req, res) {
        try {


            var queryString = "select a.*,b.* from tbl_qlt_detail_pg a,get_qlty_notifi b where a.s_ncp_no=b.s_ncp_no and b.ncp='" + req.query.id + "'";
            /*  + req.query.id;  */

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    get_updated_data: function (req, res) {
        try {


            /*  var queryString = "select a.*,b.*,c.* from tbl_qlt_detail_pg a,tbl_qlt_notifi b,tbl_qlt_user c where a.s_ncp_no=b.s_ncp_no and b.s_ncp_no=c.s_ncp_no and a.s_ncp_no="+ req.query.id; */
            /*  + req.query.id; */

            //var queryString="select a.*,b.* from tbl_qlt_detail_pg a,tbl_qlt_notifi b where a.s_ncp_no=b.s_ncp_no and a.s_ncp_no="+ req.query.id;
            var queryString = "select b.*, a.parent_data,c.* from tbl_qlt_notifi b  left join (select s_parent,group_concat(s_ncp_no) as parent_data from tbl_qlt_notifi where s_parent ='" + req.query.id + "') as a on a.s_parent = b.s_ncp_no left join tbl_qlt_detail_pg c on c.s_ncp_no=b.s_ncp_no where b.s_parent ='' and b.s_ncp_no ='" + req.query.id + "'";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    noti_data: function (req, res) {
        try {


            var queryString = "select * from tbl_qlt_notifi where s_ncp_no=" + req.query.id;
            /*  + req.query.id; */

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    /* cmplt_data: function (req, res) {
        try {
            
            
    
        var ncp_no= req.body.ncp_no;
        var defect_desc= req.body.defect_desc;
        var summery= req.body.summery;
        var u_situtn= req.body.u_situtn;
        var rt_cause= req.body.rt_cause;
        var extent_ev= req.body.extent_ev;
        var impact= req.body.impact;
        var corr_prev= req.body.corr_prev;
        var ecom= req.body.ecom;
        var ocp= req.body.ocp;
        var fyi= req.body.fyi;
        var b_no= req.body.b_no;
        var d_no= req.body.d_no;
        var resopnse= req.body.resopnse;
        var uname=req.body.uid;
        var queryString='';
    
    
        queryString += "update tbl_qlt_detail_pg set t_file_defect_dec='" + dbValidation.replace(defect_desc) + "',t_file_summary='"+dbValidation.replace(summery)+"',t_file_undrstnd_siutsn='" + dbValidation.replace(u_situtn) + "',t_file_root_cause='" + dbValidation.replace(rt_cause) + "',t_file_ext_ent='" + dbValidation.replace(extent_ev) + "',t_file_imct_to_qlt='" + dbValidation.replace(impact) + "',t_file_corct_prvnt='" + dbValidation.replace(corr_prev) + "',t_file_res_expect='" + dbValidation.replace(resopnse) + "',s_updated_by='" + uname + "',d_upadted_date=now() where s_ncp_no='"+ ncp_no+"';update tbl_qlt_notifi set s_ecom='" + dbValidation.replace(ecom) + "',s_ocp='" + dbValidation.replace(ocp) + "',s_fyi='" + dbValidation.replace(fyi) + "',s_bat_no='" + dbValidation.replace(b_no) + "',s_day_code_no='" + dbValidation.replace(d_no) + "',s_updated_by='" + uname + "',d_upadted_date=now(),n_status=0 where s_ncp_no='"+ ncp_no+"'; "
    
    return queryString;
 
        } catch (error) {
            console.log(error);
        }    
}, */

    addmember: function (req, res) {
        try {

            var ncp_no = req.body.ncp_no;
            var usr = req.body.usr;
            var uname = req.body.uid;
            var area = req.body.area == undefined ? '' : req.body.area;
            var queryString = "";
            if (req.body.id == '') {
                queryString = "insert into tbl_qlt_user(s_ncp_no,s_user_name,s_created_by,d_created_date,s_area) values('" + ncp_no + "','" + dbValidation.replace(usr) + "','" + uname + "',now(),'" + area + "')";
            } else {
                queryString = "update tbl_qlt_user set s_ncp_no='" + ncp_no + "',s_user_name='" + dbValidation.replace(usr) + "',s_created_by='" + uname + "',d_created_date=now(),s_area='" + area + "' where n_user_no=" + req.body.id;
            }

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    get_member_data: function (req, res) {
        try {
            var ncp_no = dbValidation.replace(req.query.id || '');

            var qTeam = "SELECT n_user_no, s_user_name, s_dept, s_area, s_type, s_date, s_ncp_no " +
                         "FROM tbl_qlt_user WHERE s_ncp_no='" + ncp_no + "'";

            var qAction = "SELECT d.n_qly_details_no AS n_user_no, " +
                          "  d.s_col_3 AS s_user_name, " +
                          "  CASE " +
                          "    WHEN d.s_type IN ('CA', 'CAL', 'PRE') THEN COALESCE(TRIM(d.s_col_9), '') " +
                          "    WHEN (d.s_col_9 IS NOT NULL AND TRIM(d.s_col_9) <> '') THEN d.s_col_9 " +
                          "    ELSE COALESCE(u.s_dept, '') " +
                          "  END AS s_dept, " +
                          "  COALESCE(u.s_area, '') AS s_area, " +
                          "  d.s_type AS s_type, " +
                          "  d.d_status_updated_date AS s_date, " +
                          "  d.s_ncp_no AS s_ncp_no " +
                          "FROM tbl_qlty_details_table d " +
                          "LEFT JOIN tbl_qlt_user u ON u.s_user_name = d.s_col_3 " +
                          "WHERE d.s_ncp_no='" + ncp_no + "' " +
                          "AND d.s_type IN ('CA','CAL','PRE') " +
                          "AND d.s_col_3 IS NOT NULL AND TRIM(d.s_col_3) <> ''";

            queryString = qTeam + " UNION ALL " + qAction;
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    fill_data_appr: function (req, res) {
        try {
            var data = req.body;

            var n_comp_type = data.comp_type == undefined ? 0 : dbValidation.replace(parseInt(data.comp_type));
            var n_comp_due = data.comp_due == undefined ? 0 : dbValidation.replace(parseInt(data.comp_due));
            var n_comp_natu = data.comp_natu == undefined ? 0 : dbValidation.replace(parseInt(data.comp_natu));
            var n_bussi_center = data.bussi_center == undefined ? 0 : dbValidation.replace(parseInt(data.bussi_center));
            var n_proces_name = data.proces_name == undefined ? 0 : dbValidation.replace(parseInt(data.proces_name));
            var n_cost_risk = data.cost_risk == undefined ? 0 : dbValidation.replace(parseInt(data.cost_risk));
            var n_comp_samp = data.comp_samp == false ? 0 : 1;
            var n_8d_approval = data.n_8d_approval == undefined || data.n_8d_approval == "0" ? 0 : dbValidation.replace(parseInt(data.n_8d_approval));
            var n_keep_retained_sample = (n_8d_approval == 1 ? (data.chk_retained == false ? 0 : 1) : 0);
            var n_keep_retained_sample_checked = (n_keep_retained_sample == 1 ? (data.if_retained_chk_true == false ? 0 : 1) : 0);
            var s_keep_retained_text = n_keep_retained_sample_checked == 1 ? dbValidation.replace(data.retained) : "";

            var n_prod_log_book_radio = (n_8d_approval == 1 ? (data.chk_production == false ? 0 : 1) : 0);
            var s_prod_log_book_text = n_prod_log_book_radio == 1 ? dbValidation.replace(data.production) : "";

            var s_current_control_text = n_8d_approval == 1 ? dbValidation.replace(data.controls_defct) : 0;

            var n_adequet_radio = (n_8d_approval == 1 ? (data.chk_adequtely == false ? 0 : 1) : 0);
            //var s_adequet_text = n_adequet_radio == 1 ? dbValidation.replace(data.adequtely) : "";

            var n_status = n_8d_approval == 1 ? 2 : 9;

            //var queryString = "update tbl_qlt_notifi set n_comp_type=" + n_comp_type + ",n_comp_due=" + n_comp_due + ",n_comp_natu=" + n_comp_natu + ",n_bussi_center=" + n_bussi_center + ",n_proces_name=" + n_proces_name + ",s_defect_cat_name='" + data.defect_category + "',s_defect_typ='" + data.defect_typ + "',s_defect_cls='" + data.defect_cls + "',n_cost_risk=" + n_cost_risk + ",n_comp_samp=" + n_comp_samp + ",n_8d_approval=" + n_8d_approval + ",s_no_reasion_8d_json='" + dbValidation.replace(data.s_no_reasion_8d_json) + "',n_keep_retained_sample=" + n_keep_retained_sample + ",n_keep_retained_sample_checked=" + n_keep_retained_sample_checked + ",s_keep_retained_text='" + s_keep_retained_text + "',n_prod_log_book_radio=" + n_prod_log_book_radio + ",s_prod_log_book_text='" + s_prod_log_book_text + "',s_current_control_text='" + s_current_control_text + "',n_adequet_radio=" + n_adequet_radio + ",n_status='" + n_status + "',s_sampl_req_date='" + data.sampl_req_date + "',s_sampl_recipt_date='" + data.sampl_recipt_date + "',s_updated_by='" + data.uid + "' ";
            var queryString = "update tbl_qlt_notifi set n_comp_type=" + n_comp_type + ",n_comp_due=" + n_comp_due + ",n_comp_natu=" + n_comp_natu + ",n_bussi_center=" + n_bussi_center + ",n_proces_name=" + n_proces_name + ",s_defect_cat_name='" + data.defect_category + "',s_defect_typ='" + data.defect_typ + "',s_defect_cls='" + data.defect_cls + "',n_cost_risk=" + n_cost_risk + ",n_comp_samp=" + n_comp_samp + ",n_8d_approval=" + n_8d_approval + ",s_no_reasion_8d_json='" + dbValidation.replace(data.s_no_reasion_8d_json) + "',n_keep_retained_sample=" + n_keep_retained_sample + ",n_keep_retained_sample_checked=" + n_keep_retained_sample_checked + ",s_keep_retained_text='" + s_keep_retained_text + "',n_prod_log_book_radio=" + n_prod_log_book_radio + ",s_prod_log_book_text='" + s_prod_log_book_text + "',s_current_control_text='" + s_current_control_text + "',n_adequet_radio=" + n_adequet_radio + ",n_status='" + n_status + "',s_sampl_req_date='" + data.sampl_req_date + "',s_sampl_recipt_date='" + data.sampl_recipt_date + "',s_updated_by='" + data.uid + "',s_created_by=IFNULL(NULLIF(s_created_by,''),'" + data.uid + "') ";
	    if (n_8d_approval == 0) {
                queryString += ",s_closure_date='" + data.s_closure_date + "' ";
            }
            queryString += "where s_ncp_no='" + data.ncp_no + "'";/* s_adequet_text='" + s_adequet_text + "' , */

            return queryString;


        } catch (error) {
            console.log(error);
        }
    },
    update_sec_data: function (req, res) {
        try {



            var data = req.body;
            var queryString = '';
            for (i = 0; i < data.sec_data.length; i++) {
                queryString += "update tbl_qlt_notifi set s_parent='" + data.ncp_no + "',s_updated_by='" + data.uid + "', d_upadted_date=now() where s_ncp_no='" + data.sec_data[i] + "'";

                if (i < data.sec_data.length - 1) {
                    queryString += ';';
                }
            }

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    rm_user: function (req, res) {
        try {

            var queryString = "delete from tbl_qlt_user where n_user_no=" + req.body.id;
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    /*--------------------------------------------Developed by Sushant------------------------------------------ */

    // BATCH DATA

    getBatches: function (req, res) {
        try {
            var queryString = "select * from tbl_qlt_batch_order_detail where s_delivery_no='" + req.body.id + "'and IsNULL(s_dms_cmplt_no)";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    getBatchByDeli_noChk: function (req, res) {
        try {// This is proper for 8D Report to show selected batch data
            var queryString = "select distinct * from tbl_qlt_batch_order_detail where s_delivery_no='" + req.query.id + "' and n_ckek_batch =1";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    batchwise_detail: function (req, res) {
        try {
            // this is for all batch detail   //and n_ckek_batch=1 
            var queryString = "select distinct * from tbl_qlt_batch_order_detail where s_delivery_no='" + req.body.id + "' and IsNULL(s_dms_cmplt_no) and isnull(s_operation_name) order by n_id";
            //select * from tbl_qlt_batch_order_detail where s_batch_no='"+req.body.name+"'and s_dms_cmplt_no !='null'

            console.log(queryString);
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    update_data_appr: function (req, res) {
        try {

            var queryString = "update tbl_qlt_batch_order_detail set s_dms_cmplt_no='" + req.body.complaintNo + "' where s_batch_no='" + req.body.batchNo + "'";
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    batch_detail: function (req, res) {
        try {

            var queryString = "select * from tbl_qlt_batch_order_detail where s_batch_no = '" + req.body.id + "' and s_operator_name='" + req.body.operator_name + "' and s_inspectr_name='" + req.body.inspectr_name + "'";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    updateExtraBatch: function (req, res) {
        try {

            var queryString = "Update tbl_qlt_batch_order_detail set s_operation_name='" + req.body.operation_name + "',s_work_centr_name='" + req.body.machine_name + "',s_operator_name='" + req.body.operator_name + "',s_inspectr_name='" + req.body.inspectr_name + "',s_cmplt_frm_shift='" + req.body.shft + "',s_date_cmplt_lot_produc='" + req.body.s_date + "',n_ckek_batch=1 where s_batch_no = '" + req.body.id + "'";

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    InsertExtraBatch: function (req, res) {
        try {

            var queryString = "insert into tbl_qlt_batch_order_detail(s_batch_no,s_operation_name,s_work_centr_name,s_operator_name,s_inspectr_name,s_cmplt_frm_shift,s_delivery_no,s_date_cmplt_lot_produc,n_ckek_batch)values('" + req.body.id + "','" + req.body.operation_name + "','" + req.body.machine_name + "','" + req.body.operator_name + "','" + req.body.inspectr_name + "','" + req.body.shft + "','" + req.body.delivery_no + "','" + req.body.s_date + "',1)";
            console.log(queryString);
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    DeleteExtraBatchData: function (req, res) {
        try {
            var queryString = "DELETE FROM tbl_qlt_batch_order_detail WHERE n_id=" + req.body.batch_id;

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    filter_report: function (req, res) {
        try {

            var data = req.body;
            var s_application_ctgry = data.s_application_ctgry == undefined || data.s_application_ctgry == "" || data.s_application_ctgry == null || data.s_application_ctgry == 0 ? "" : data.s_application_ctgry;
            var S_Process_type = data.S_Process_type == undefined || data.S_Process_type == "" || data.S_Process_type == null || data.S_Process_type == 0 ? "" : data.S_Process_type;
            var s_region = data.s_region == undefined || data.s_region == "" || data.s_region == null ? "" : data.s_region;
            var s_loc_no = data.s_loc_no == undefined || data.s_loc_no == "" || data.s_loc_no == null ? "" : data.s_loc_no;
            var s_cust_name = data.s_cust_name == undefined || data.s_cust_name == "" || data.s_cust_name == null ? "" : data.s_cust_name;
            var s_prdct_nm = data.s_prdct_nm == undefined || data.s_prdct_nm == "" || data.s_prdct_nm == null ? "" : data.s_prdct_nm;
            var s_sap_noti_no = data.s_sap_noti_no == undefined || data.s_sap_noti_no == "" || data.s_sap_noti_no == null ? "" : data.s_sap_noti_no;
            var s_invo_no = data.s_invo_no == undefined || data.s_invo_no == "" || data.s_invo_no == null ? "" : data.s_invo_no;
            var s_cmplt_due_to = data.s_cmplt_due_to == undefined || data.s_cmplt_due_to == "" || data.s_cmplt_due_to == null ? "" : data.s_cmplt_due_to;
            var s_cust_risk_asmnt = data.s_cust_risk_asmnt == undefined || data.s_cust_risk_asmnt == "" || data.s_cust_risk_asmnt == null ? "" : data.s_cust_risk_asmnt;


            var queryString = "SELECT getLocationName(a.s_loc_no) as Plant_name,a.*,b.*,(select distinct group_concat(s_col_1,'|',s_col_2  SEPARATOR'::')  from tbl_qlty_details_table  c where c.s_ncp_no =a.ncp_no and a.ncp_no = b.s_ncp_no  AND s_type='CAL')  as rootCause,(select distinct group_concat(s_col_3,'|',s_col_4  SEPARATOR'::') from tbl_qlty_details_table  c where c.s_ncp_no =a.ncp_no and a.ncp_no = b.s_ncp_no  AND s_type='CAL')  as rootCause1,'na' as respTargetDate FROM noti_batch_detail a left join tbl_qlty_details_table b on a.ncp_no = b.s_ncp_no  where str_to_date(a.d_cmplt_rcv_date,'%d-%m-%Y') >= str_to_date('01-04-2020','%d-%m-%Y') and n_status in(0,9) and a.s_sap_noti_status NOT IN ('DELETED') and CAST(n_bussi_center as CHAR(50)) like '%" + s_application_ctgry + "%' and  s_region like '%" + s_region + "%' and  s_loc_no like '%" + s_loc_no + "%' and CAST(n_proces_name as CHAR(50))  like '%" + S_Process_type + "%' and  s_cust_name like '%" + s_cust_name + "%' and  s_prdct_nm like '%" + s_prdct_nm + "%' and  a.ncp_no like '%" + s_sap_noti_no + "%' and  s_invo_no like '%" + s_invo_no + "%' and  s_cmplt_due_to like '%" + s_cmplt_due_to + "%' and  s_cust_risk_asmnt like '%" + s_cust_risk_asmnt + "%'";
            if (data.fdate != "NaN-NaN-NaN") {
                queryString += " and str_to_date(d_cmplt_rcv_date, '%d-%m-%Y') >= str_to_date('" + data.fdate + "','%d-%m-%Y')";
            }
            if (data.tdate != "NaN-NaN-NaN") {
                queryString += " and str_to_date(d_cmplt_rcv_date, '%d-%m-%Y') <= str_to_date('" + data.tdate + "','%d-%m-%Y')";
            }
            queryString += " group by a.ncp_no  ORDER BY a.ncp_no ASC";


            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    add_qlty_user: function (req, res) {
        try {

            var data = req.body;
            var col1 = data.col1 == undefined || data.col1 == null ? "" : data.col1;
            var col2 = data.col2 == undefined || data.col2 == null ? "" : data.col2;
            var col3 = data.col3 == undefined || data.col3 == null ? "" : data.col3;
            var col5 = data.col5 == undefined || data.col5 == null ? "" : data.col5;
            var queryString = "";
            if (data.n_user_no == '') {
                queryString = "insert into tbl_qlt_user(s_ncp_no ,s_user_name,s_created_by,s_area , s_dept , s_type,s_date) values('" + data.s_ncp_no + "','" + dbValidation.replace(col1) + "','" + data.uid + "','" + dbValidation.replace(col3) + "','" + dbValidation.replace(col2) + "' ,'" + data.col4 + "','" + dbValidation.replace(col5) + "');update tbl_qlt_notifi set TAB_ID='tab1',TABNO='0.00', s_total_time = '" + dbValidation.replace(col5) + "' where s_ncp_no='" + data.s_ncp_no + "'";
            } else {
                queryString = "update tbl_qlt_user set s_ncp_no='" + data.s_ncp_no + "',s_user_name='" + dbValidation.replace(col1) + "',s_created_by='" + data.uid + "',s_area='" + dbValidation.replace(col3) + "',s_dept='" + dbValidation.replace(col2) + "',s_date='" + dbValidation.replace(col5) + "' where n_user_no='" + data.n_user_no + "';update tbl_qlt_notifi set TAB_ID='tab1',TABNO='0.00', s_total_time = '" + dbValidation.replace(col5) + "' where s_ncp_no='" + data.s_ncp_no + "'";
            }
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    update_appr_noti_checked: function (req, res) {
        try {
            var data = req.body,
                queryString = "";
            data.arr.forEach(element => {
                var check = element.n_ckek_batch == "false" || element.n_ckek_batch == undefined ? 0 : 1;
                queryString += "update tbl_qlt_batch_order_detail set n_ckek_batch=" + check + "  where n_id=" + element.n_id + "; ";
            });

            return queryString;

        } catch (error) {
            console.log(error);
        }
    },

    save_autho: function (req, res) {
        var name = req.body.name;
        var comp = req.body.comp;
        var queryString = "";

        queryString = "insert into tbl_custqulity_access (S_EMAIL_ID,N_PLANT) values ";
        for (var i = 0; i < name.length; i++) {
            // queryString += "'" + name[i] + "',";  
            for (var j = 0; j < comp.length; j++) {
                queryString += "('" + name[i] + "','" + comp[j] + "'),"
            }

        }
        queryString = queryString.replace(/,\s*$/, "");

        return queryString;
    },

    getAllAutho_record: function (req, res) {

        var queryString = "select * from tbl_custqulity_access";

        return queryString;
    },



    /*--------------------------------------------Developed by Sushant------------------------------------------ */



    add_email_8d: function (req, res) {
        var data = req.body;
        var queryString = "";
        empname = data.empname.toString();
        // queryString = "insert into tbl_email_auth_as_per_module (s_email_id,n_project_id,s_module_type , s_created_by) values ";
        for (var i = 0; i < data.notificationId.length; i++) {
            // queryString += "('" + empname + "','" + data.notificationId[i] + "','CC8DMODULE','" + data.login + "')," ;
            queryString += " call inser_email_auth_detail('" + empname + "','" + data.notificationId[i] + "','CC8DMODULE','" + data.login + "');";
        }
        // queryString = queryString.replace(/,\s*$/, "");
        return queryString;
    },



    getAllAutho_email_record: function (req, res) {
        var data = req.body;
        var queryString = "select *,date_format(d_created_date,'%M %d %Y') as createddate from tbl_email_auth_as_per_module where s_module_type ='CC8DMODULE' and s_created_by='" + data.login + "'";

        return queryString;
    },


    chek_data_RC: function (req, res) {
        try {
            var queryString = "select * from tbl_qlty_details_table where s_ncp_no = '" + req.body.id + "' and s_type = 'RC'";

            return queryString;
        } catch (err) {
            console.log(err);
        }

    },

    checkcount: function (req, res) {
        try {
            var queryString = "select * from tbl_qlty_details_table where s_ncp_no='" + req.body.id + "' and s_type='RC' and isnull(s_reviw_detail)";

            return queryString;
        } catch (err) {
            console.log(err)
        }
    },

    get_D6_filedata: function (req, res) {
        var queryString = "SELECT * FROM tbl_qlt_upload where s_uploaded_by='D6_tab' and s_ncp_no=" + req.body.id;

        return queryString;
    },

    delete_D6_file: function (req, res) {
        var queryString = "DELETE FROM tbl_qlt_upload where n_tbl_qlt_upld_no=" + req.body.id;

        return queryString;
    },

    check_d5_completion: function (req, res) {
        // Query to check if there are any D5 (CAL) entries for the given NCP No where the remark (s_col_2) is empty/null 
        // OR the remark was added only by the initiator (s_col_8 = '0')
        var queryString = "SELECT COUNT(*) as incompleteCount FROM tbl_qlty_details_table WHERE s_ncp_no='" + req.body.ncp_ref + "' AND s_type='CAL' AND (s_col_2 IS NULL OR s_col_2 = '' OR s_col_2 = '-' OR s_col_8 = '0');";
        return queryString;
    },

    check_d6_completion: function (req, res) {
        //var queryString = "SELECT COUNT(*) as totalCount, SUM(CASE WHEN LOWER(s_col_6) IN ('complete', 'completed') THEN 1 ELSE 0 END) as completedCount FROM tbl_qlty_details_table WHERE s_ncp_no='" + req.body.ncp_ref + "' AND (s_type='MEOC' OR s_type='meoid');";
        var ncp_ref = req.body.ncp_ref;
        var queryString = "SELECT " + 
            "(SELECT COUNT(*) FROM tbl_qlty_details_table WHERE s_ncp_no='" + ncp_ref + "' AND s_type='CAL') as expectedCount, " +
            "(SELECT COUNT(DISTINCT s_col_1) FROM tbl_qlty_details_table WHERE s_ncp_no='" + ncp_ref + "' AND (s_type='MEOC' OR s_type='meoid')) as addedDistinctCount, " +
            "(SELECT COUNT(*) FROM tbl_qlty_details_table WHERE s_ncp_no='" + ncp_ref + "' AND (s_type='MEOC' OR s_type='meoid')) as totalCount;";     
            return queryString;
    },

    get_D5_filedata: function (req, res) {
        var queryString = "SELECT * FROM tbl_qlt_upload where s_uploaded_by='D5_tab' and s_ncp_no=" + req.body.id;

        return queryString;
    },

    delete_D5_file: function (req, res) {
        var queryString = "DELETE FROM tbl_qlt_upload where n_tbl_qlt_upld_no=" + req.body.id;

        return queryString;
    },

    get_D7_filedata: function (req, res) {
        var queryString = "SELECT * FROM tbl_qlt_upload where s_uploaded_by='D7_tab' and s_ncp_no=" + req.body.id;

        return queryString;
    },

    delete_D7_file: function (req, res) {
        var queryString = "DELETE FROM tbl_qlt_upload where n_tbl_qlt_upld_no=" + req.body.id;

        return queryString;
    },

    chk_Cause: function (req, res) {
        var data = req.body.chek;
        var queryString = "";
        try {
            if (data && data.length > 0) {
                data.forEach(element => {
                    var check = element.RC_chbox == "false" || element.RC_chbox == undefined ? 0 : 1;
                    queryString += "update tbl_qlty_details_table set s_col_25=" + check + "  where n_qly_details_no=" + element.n_id + " and s_type='RC';";
                });
            }
        } catch (err) {
            console.log(err);
        }
        if (queryString === "") {
            queryString = "SELECT 1"; // Dummy query to prevent ER_EMPTY_QUERY
        }
        return queryString;
    },

    getDefect_cat_list: function (req, res) {
        try {
            queryString = "SELECT distinct n_defect_cat_id,s_defect_cat_name FROM tbl_defect_cate_type order by s_defect_cat_name asc";

            return queryString;
        } catch (err) {
            console.log(err)
        }
    },

    get_defectTypList: function (req, res) {
        try {
            queryString = "SELECT s_defect_typ FROM tbl_defect_cate_type where s_defect_cat_name='" + req.body.defect_cat + "' order by s_defect_typ asc";

            return queryString;
        } catch (err) {
            console.log(err)
        }
    },

    /*---------------------------------- FOR DASHBOARD -----------------------------------------------*/

    get_dashborad_data: function (req, res) {
        try {

            if (req.body.mode == "1" && (req.body.val == 1 || req.body.val == "")) {
                queryString = "select count(s_region) as cnt,s_region from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_natu='1' group by s_region order by s_region asc";
            } else if (req.body.mode == "2" && (req.body.val == 1 || req.body.val == "")) {
                queryString = "select count(s_loc_no) as cnt,getLocationName(s_loc_no) as Plant_name from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_natu='1' group by s_loc_no order by s_loc_no asc";
            } else if (req.body.mode == "1" && req.body.val != "") {
                queryString = "select count(s_region) as cnt,s_region from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_natu='" + req.body.val + "' group by s_region order by s_region asc";
            } else {
                queryString = "select count(s_loc_no) as cnt,getLocationName(s_loc_no) as Plant_name from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_natu='" + req.body.val + "' group by s_loc_no order by s_loc_no asc";
            }

            return queryString;
        } catch (err) {
            console.log(err)
        }
    },

    get_dashborad_data1: function (req, res) {
        try {
            if (req.body.mode == "1" && (req.body.val == 1 || req.body.val == "")) {
                queryString = "select count(s_region) as cnt,s_region from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_due='1' group by s_region asc";
            } else if (req.body.mode == "2" && (req.body.val == 1 || req.body.val == "")) {
                queryString = "select count(s_loc_no) as cnt,getLocationName(s_loc_no) as Plant_name from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_due='1' group by s_loc_no asc";
            } else if (req.body.mode == "1" && req.body.val != "") {
                queryString = "select count(s_region) as cnt,s_region from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_due='" + req.body.val + "' group by s_region asc";
            } else {
                queryString = "select count(s_loc_no) as cnt,getLocationName(s_loc_no) as Plant_name from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_due='" + req.body.val + "' group by s_loc_no";
            }

            return queryString;
        } catch (err) {
            console.log(err)
        }
    },

    get_dashborad_data2: function (req, res) {
        try {
            if (req.body.mode == "1" && (req.body.val == undefined || req.body.val == "")) {
                queryString = "select count(s_region) as cnt,s_region from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') group by s_region asc";
            } else if (req.body.mode == "1") {
                queryString = "select count(s_region) as cnt,s_region from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_proces_name='" + req.body.val + "' group by s_region asc";
            } else if (req.body.mode == "2" && (req.body.val != undefined && req.body.val != "")) {
                queryString = "select count(s_loc_no) as cnt,getLocationName(s_loc_no) as Plant_name from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_proces_name='" + req.body.val + "' group by s_loc_no asc";
            } else {
                queryString = "select count(s_loc_no) as cnt,getLocationName(s_loc_no) as Plant_name from tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') group by s_loc_no";
            }

            return queryString;

        } catch (err) {
            console.log(err)
        }
    },

    getCompnt_closur_old: function (req, res) {
        try {//SUSHANT
            if (req.body.cmplnt_typ == 1) {
                var str = "coalesce(count(case when n_status = 0 || n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then s_sap_noti_status  end), 0) as total_cnt";
            } else {
                var str = "coalesce(count(case when s_sap_noti_status ='COMPLETED' then s_sap_noti_status end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status='COMPLETED' || s_sap_noti_status='RELEASED' || s_sap_noti_status='INPROCESS' then s_sap_noti_status end), 0) as total_cnt"
            }
            if (req.body.frm_date == "" && req.body.to_date == "") {
                if (req.body.mode == "") {
                    queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.first + "','%d-%m-%Y') and str_to_date('" + req.body.last + "','%d-%m-%Y') group by s_region order by s_region,Plant_name";
                } else {
                    queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.first + "','%d-%m-%Y') and str_to_date('" + req.body.last + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";
                }
            } else {
                if (req.body.frm_date != '' && req.body.to_date != '') {
                    if (req.body.mode == "") {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "','%d-%m-%Y') and str_to_date('" + req.body.to_date + "','%d-%m-%Y') group by s_region order by s_region,Plant_name";
                    } else {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' AND str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "','%d-%m-%Y') and str_to_date('" + req.body.to_date + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";
                    }
                } else if (req.body.frm_date != '') {
                    if (req.body.mode == "") {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "', '%d-%m-%Y') and str_to_date ('" + req.body.curnt_day + "','%d-%m-%Y')  group by s_region order by s_region,Plant_name";
                    } else {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "', '%d-%m-%Y') and str_to_date ('" + req.body.curnt_day + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";
                    }
                } else if (req.body.to_date != '') {
                    if (req.body.mode == "") {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') <= '" + req.body.to_date + "' group by s_region order by s_region,Plant_name";
                    } else {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-2018','%d-%m-%Y') and str_to_date ('" + req.body.to_date + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";
                    }
                }
            }
            //console.log(queryString);
            return queryString;
        } catch (err) {
            console.log(err)
        }
    },
    getCompnt_closur: function (req, res) {
        var User_enter_Fyr = true;
        try {//SUSHANT
            if (req.body.cmplnt_typ == 1) {
                if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                    var str = "coalesce(count(case when n_status = 0 || n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then s_sap_noti_status  end), 0) as total_cnt";
                } else {
                    var str = "coalesce(count(case when n_status = 0 || n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then s_sap_noti_status  end), 0) as total_cnt";

                }
            } else {
                if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                    var str = "coalesce(count(case when s_sap_noti_status ='COMPLETED' then s_sap_noti_status end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status='COMPLETED' || s_sap_noti_status='RELEASED' || s_sap_noti_status='INPROCESS' then s_sap_noti_status end), 0) as total_cnt"
                } else {
                    var str = "coalesce(count(case when s_sap_noti_status ='COMPLETED' then s_sap_noti_status end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status='COMPLETED' || s_sap_noti_status='RELEASED' || s_sap_noti_status='INPROCESS' then s_sap_noti_status end), 0) as total_cnt"

                }
            }
            if (req.body.frm_date == "" && req.body.to_date == "") {
                if (req.body.mode == "") {
                    if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.first + "','%d-%m-%Y') and str_to_date('" + req.body.last + "','%d-%m-%Y') group by s_region order by s_region,Plant_name";
                    } else {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.first + "','%d-%m-%Y') and str_to_date('" + req.body.last + "','%d-%m-%Y') group by s_region order by s_region,Plant_name";

                    }
                } else {
                    if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.first + "','%d-%m-%Y') and str_to_date('" + req.body.last + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";
                    } else {
                        queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.first + "','%d-%m-%Y') and str_to_date('" + req.body.last + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";

                    }
                }
            } else {
                if (req.body.frm_date != '' && req.body.to_date != '') {
                    if (req.body.mode == "") {
                        if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "','%d-%m-%Y') and str_to_date('" + req.body.to_date + "','%d-%m-%Y') group by s_region order by s_region,Plant_name";
                        } else {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "','%d-%m-%Y') and str_to_date('" + req.body.to_date + "','%d-%m-%Y') group by s_region order by s_region,Plant_name";

                        }
                    } else {
                        if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' AND str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "','%d-%m-%Y') and str_to_date('" + req.body.to_date + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";
                        } else {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' AND str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "','%d-%m-%Y') and str_to_date('" + req.body.to_date + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";

                        }
                    }
                } else if (req.body.frm_date != '') {
                    if (req.body.mode == "") {
                        if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "', '%d-%m-%Y') and str_to_date ('" + req.body.curnt_day + "','%d-%m-%Y')  group by s_region order by s_region,Plant_name";
                        } else {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "', '%d-%m-%Y') and str_to_date ('" + req.body.curnt_day + "','%d-%m-%Y')  group by s_region order by s_region,Plant_name";

                        }
                    } else {
                        if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "', '%d-%m-%Y') and str_to_date ('" + req.body.curnt_day + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";
                        } else {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.frm_date + "', '%d-%m-%Y') and str_to_date ('" + req.body.curnt_day + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";

                        }
                    }
                } else if (req.body.to_date != '') {
                    if (req.body.mode == "") {
                        if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') <= '" + req.body.to_date + "' group by s_region order by s_region,Plant_name";
                        } else {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') <= '" + req.body.to_date + "' group by s_region order by s_region,Plant_name";

                        }
                    } else {
                        if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-2018','%d-%m-%Y') and str_to_date ('" + req.body.to_date + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";
                        } else {
                            queryString = "select getLocationName(s_loc_no) as Plant_name,s_region,d_cmplt_rcv_date,str_to_date(d_cmplt_rcv_date,'%d-%m-%Y')," + str + " from tbl_qlt_notifi where s_region='" + req.body.mode + "' and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-2018','%d-%m-%Y') and str_to_date ('" + req.body.to_date + "','%d-%m-%Y') group by s_region,s_loc_no order by s_region,Plant_name";

                        }
                    }
                }
            }
            //console.log(queryString);
            return queryString;
        } catch (err) {
            console.log(err)
        }
    },


    get_plantwise_dashboard_data_old: function (req, res) { // Use in Corporate tab count of NN display
        try {
            queryString = "select ROUND(date_diff(s_closure_date,d_cmplt_rcv_date)) as avg_lead_time,getLocationName(s_loc_no) as Plant_name,coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then s_sap_noti_status  end), 0) as 'No_of_complaints', coalesce(count(case when s_defect_cat_name = 'Side Seam' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Side_Seam',coalesce(count(case when s_defect_cat_name = 'Mix up' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Mix_up',coalesce(count(case when s_defect_cat_name = 'Contamination' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Contamination',coalesce(count(case when s_defect_cat_name = 'Printability' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Printability',coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_with_8D',coalesce(count(case when n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_without_8D',coalesce(count(case when n_status = 1 or n_status = 2 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Pending' from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') group by s_loc_no asc order by Plant_name";

            return queryString;
        } catch (err) {
            console.log(err)
        }
    },
    get_plantwise_dashboard_data: function (req, res) { // Use in Corporate tab count of NN display
        var User_enter_Fyr = true;
        try {
            if (User_enter_Fyr == true && (req.body.from_date != '' && req.body.too_date != '')) {
                queryString = "select ROUND(date_diff(s_closure_date,d_cmplt_rcv_date)) as avg_lead_time,getLocationName(s_loc_no) as Plant_name,coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then s_sap_noti_status  end), 0) as 'No_of_complaints', coalesce(count(case when s_defect_cat_name = 'Side Seam' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Side_Seam',coalesce(count(case when s_defect_cat_name = 'Mix up' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Mix_up',coalesce(count(case when s_defect_cat_name = 'Contamination' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Contamination',coalesce(count(case when s_defect_cat_name = 'Printability' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Printability',coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_with_8D',coalesce(count(case when n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_without_8D',coalesce(count(case when n_status = 1 or n_status = 2 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Pending' from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.from_date + "','%d-%m-%Y') and str_to_date('" + req.body.too_date + "','%d-%m-%Y') group by s_loc_no asc order by Plant_name";
            } else {
                queryString = "select ROUND(date_diff(s_closure_date,d_cmplt_rcv_date)) as avg_lead_time,getLocationName(s_loc_no) as Plant_name,coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then s_sap_noti_status  end), 0) as 'No_of_complaints', coalesce(count(case when s_defect_cat_name = 'Side Seam' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Side_Seam',coalesce(count(case when s_defect_cat_name = 'Mix up' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Mix_up',coalesce(count(case when s_defect_cat_name = 'Contamination' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Contamination',coalesce(count(case when s_defect_cat_name = 'Printability' and s_sap_noti_status NOT IN ('DELETED') then s_defect_cat_name  end), 0) as 'Printability',coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_with_8D',coalesce(count(case when n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_without_8D',coalesce(count(case when n_status = 1 or n_status = 2 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Pending' from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') group by s_loc_no asc order by Plant_name";

            }

            return queryString;
        } catch (err) {
            console.log(err)
        }
    },




    getpolandAccess: function (req, res) {
        try {
            var queryString = "SELECT * FROM tbl_custqulity_access where N_PLANT=4301 AND S_EMAIL_ID='" + req.body.uid + "'";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },
    plant_drpdwn: function (req, res) {
        try {
            var queryString = "SELECT * FROM tbl_location_master;"

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    getCreatedNames: function (req, res) {
        try {
            var queryString = "select distinct s_sap_created_by from tbl_qlt_notifi where s_loc_no=" + req.body.locId;

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    getDashboardAccess: function (req, res) {
        try {
            var queryString = "SELECT *,getLocationName(N_PLANT) as loc FROM tbl_custqulity_access where S_EMAIL_ID='" + req.body.uid + "' order by N_PLANT";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    /*--------------------------------- FOR DASHBOARD PLANT START -----------------------------------------*/

    plant_dashboard_old: function (req, res) {
        try {
            var queryString = "SELECT count(n_comp_natu) as cnt, n_comp_natu, get_name(1,n_comp_natu) as namee,getLocationName(s_loc_no),s_month FROM tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_natu !=0 AND s_loc_no=" + req.body.plant;
            if (req.body.month != '') {
                queryString += " and s_month='" + req.body.month + "'";
            }
            queryString += " group by n_comp_natu";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },
    plant_dashboard: function (req, res) {
        try {
            var queryString = "SELECT count(n_comp_natu) as cnt, n_comp_natu, get_name(1,n_comp_natu) as namee,getLocationName(s_loc_no),s_month FROM tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED')and n_comp_natu !=0 AND s_loc_no=" + req.body.plant;
            if (req.body.month != '') {
                queryString += " and s_month='" + req.body.month + "'";
            }
            if ((req.body.f_date == '' || req.body.f_date == 'Invalid Date') && (req.body.t_date == '' || req.body.t_date == 'Invalid Date')) {
                queryString += " and s_fiscal_year='" + req.body.fyscal_year + "'";
            } else {
                queryString += "  and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.f_date + "','%d-%m-%Y') and str_to_date('" + req.body.t_date + "','%d-%m-%Y')"

                //and d_cmplt_rcv_date BETWEEN '"+req.body.f_date+"' and '"+req.body.t_date+"'  ";
            }
            queryString += " group by n_comp_natu";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    getPlantComplntDueTo_old: function (req, res) { //  Complaint Due to chart in plant dashboard
        try {
            var queryString = "SELECT count(n_comp_due) as cnt, n_comp_due, get_name(2,n_comp_due) as namee,getLocationName(s_loc_no),s_month FROM tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and n_comp_due !=0 AND s_loc_no=" + req.body.plant;
            if (req.body.month != '') {
                queryString += " and s_month='" + req.body.month + "'";
            }
            queryString += " group by n_comp_due";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },
    getPlantComplntDueTo: function (req, res) { //  Complaint Due to chart in plant dashboard
        try {
            var queryString = "SELECT count(n_comp_due) as cnt, n_comp_due, get_name(2,n_comp_due) as namee,getLocationName(s_loc_no),s_month FROM tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and n_comp_due !=0 AND s_loc_no='" + req.body.plant + "'"
            if (req.body.month != '') {
                queryString += " and s_month='" + req.body.month + "'";
            }
            if ((req.body.f_date == '' || req.body.f_date == 'Invalid Date') && (req.body.t_date == '' || req.body.t_date == 'Invalid Date')) {
                queryString += " and s_fiscal_year='" + req.body.fyscal_year + "'";
            } else {
                queryString += "  and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.f_date + "','%d-%m-%Y') and str_to_date('" + req.body.t_date + "','%d-%m-%Y') "

                //and d_cmplt_rcv_date BETWEEN '"+req.body.f_date+"' and '"+req.body.t_date+"'  ";
            }
            // if(req.body.month !=''){
            //     queryString +=" and s_month='"+req.body.month+"'";
            // }
            queryString += " group by n_comp_due";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    getPlantProcessName: function (req, res) { // Process name chart in plant dashboard
        try {
            // var queryString = "SELECT count(n_proces_name) as cnt, n_proces_name, get_name(3,n_proces_name) as namee,getLocationName(s_loc_no) FROM tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-"+req.body.yr1+"','%d-%m-%Y') and str_to_date('31-03-"+req.body.yr2+"','%d-%m-%Y') and n_proces_name !=0 AND s_loc_no="+req.body.plant;

            var queryString = "SELECT count(n_proces_name) as cnt, n_proces_name, get_name(3,n_proces_name) as namee,getLocationName(s_loc_no) FROM tbl_qlt_notifi where n_status in(0,9) and s_sap_noti_status NOT IN ('DELETED') and n_proces_name !=0 AND s_loc_no='" + req.body.plant + "'";

            if ((req.body.f_date == '' || req.body.f_date == 'Invalid Date') && (req.body.t_date == '' || req.body.t_date == 'Invalid Date')) {
                queryString += "and s_fiscal_year='" + req.body.fyscal_year + "'";
            } else {
                queryString += " and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.f_date + "','%d-%m-%Y') and str_to_date('" + req.body.t_date + "','%d-%m-%Y')'";

            }
            if (req.body.month != '') {
                queryString += " and s_month='" + req.body.month + "'";
            }
            queryString += " group by n_proces_name";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    getPlantComplnt_closure: function (req, res) { //Plant dashboard closure %
        try {
            // var queryString = "SELECT coalesce(count(case when n_status = 0 || n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then n_status end), 0) as total_cnt,s_year,s_month FROM tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-"+req.body.yr1+"','%d-%m-%Y') and str_to_date('31-03-"+req.body.yr2+"','%d-%m-%Y') AND s_loc_no="+req.body.plant+" group by s_loc_no, s_month order by getMonthSeq(s_month); Select coalesce(count(case when s_sap_noti_status ='COMPLETED' then s_sap_noti_status end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status='COMPLETED' || s_sap_noti_status='RELEASED' || s_sap_noti_status='INPROCESS' then s_sap_noti_status end), 0) as total_cnt,s_year,s_month FROM tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-"+req.body.yr1+"','%d-%m-%Y') and str_to_date('31-03-"+req.body.yr2+"','%d-%m-%Y') AND s_loc_no="+req.body.plant+" group by s_loc_no,s_month order by getMonthSeq(s_month)";

            var queryString = "SELECT coalesce(count(case when n_status = 0 || n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then n_status end), 0) as total_cnt,s_year,s_month FROM tbl_qlt_notifi where "
            if ((req.body.f_date != "" && req.body.f_date != 'Invalid Date') && (req.body.t_date != '' && req.body.t_date != 'Invalid Date')) {
                queryString += "str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.f_date + "','%d-%m-%Y') and str_to_date('" + req.body.t_date + "','%d-%m-%Y')"
            } else {

                queryString += "str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y')"
            }

            queryString += " AND s_loc_no=" + req.body.plant + " group by s_loc_no, s_month order by getMonthSeq(s_month); Select coalesce(count(case when s_sap_noti_status ='COMPLETED' then s_sap_noti_status end), 0) as 'Clos_Noti',coalesce(count(case when s_sap_noti_status='COMPLETED' || s_sap_noti_status='RELEASED' || s_sap_noti_status='INPROCESS' then s_sap_noti_status end), 0) as total_cnt,s_year,s_month FROM tbl_qlt_notifi where"
            if ((req.body.f_date != "" && req.body.f_date != 'Invalid Date') && (req.body.t_date != '' && req.body.t_date != 'Invalid Date')) {

                queryString += " str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.f_date + "','%d-%m-%Y') and str_to_date('" + req.body.yr2 + "','%d-%m-%Y')"
            } else {

                queryString += " str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('" + req.body.t_date + "','%d-%m-%Y')"
            }

            queryString += " AND s_loc_no=" + req.body.plant + " group by s_loc_no,s_month order by getMonthSeq(s_month)";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },


    plant_dashboard_data_old: function (req, res) {// Plant & month wise NN count for Plant Dashboard
        try {
            var queryString = "select s_month,getLocationName(s_loc_no) as Plant_Name,coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then n_status end), 0) as 'No_of_complaints',ROUND(date_diff(s_closure_date,d_cmplt_rcv_date)) as avg_lead_time,coalesce(count(case when s_defect_cat_name = 'Side Seam' then s_defect_cat_name  end), 0) as 'Side_Seam',coalesce(count(case when s_defect_cat_name = 'Mix up' then s_defect_cat_name  end), 0) as 'Mix_up',coalesce(count(case when s_defect_cat_name = 'Contamination' then s_defect_cat_name  end), 0) as 'Contamination',coalesce(count(case when s_defect_cat_name = 'Printability' then s_defect_cat_name  end), 0) as 'Printability',coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_with_8D',coalesce(count(case when n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_without_8D',coalesce(count(case when (n_status = 1 or n_status = 2) and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Pending' from tbl_qlt_notifi where str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('01-04-" + req.body.yr1 + "','%d-%m-%Y') and str_to_date('31-03-" + req.body.yr2 + "','%d-%m-%Y') and s_loc_no=" + req.body.plant;
            if (req.body.month != '') {
                queryString += " and s_month='" + req.body.month + "'";
            }
            queryString += " group by s_loc_no,s_month order by getMonthSeq(s_month) asc";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },
    plant_dashboard_data: function (req, res) {// Plant & month wise NN count for Plant Dashboard
        try {
            var queryString = "select s_month,getLocationName(s_loc_no) as Plant_Name,coalesce(count(case when s_sap_noti_status NOT IN ('DELETED') then n_status end), 0) as 'No_of_complaints',ROUND(date_diff(s_closure_date,d_cmplt_rcv_date)) as avg_lead_time,coalesce(count(case when s_defect_cat_name = 'Side Seam' then s_defect_cat_name  end), 0) as 'Side_Seam',coalesce(count(case when s_defect_cat_name = 'Mix up' then s_defect_cat_name  end), 0) as 'Mix_up',coalesce(count(case when s_defect_cat_name = 'Contamination' then s_defect_cat_name  end), 0) as 'Contamination',coalesce(count(case when s_defect_cat_name = 'Printability' then s_defect_cat_name  end), 0) as 'Printability',coalesce(count(case when n_status = 0 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_with_8D',coalesce(count(case when n_status = 9 and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Clos_without_8D',coalesce(count(case when (n_status = 1 or n_status = 2) and s_sap_noti_status NOT IN ('DELETED') then n_status  end), 0) as 'Pending' from tbl_qlt_notifi where s_loc_no='" + req.body.plant + "'";
            if (req.body.month != '') {
                queryString += " and s_month='" + req.body.month + "'";
            }
            if ((req.body.f_date == '' || req.body.f_date == 'Invalid Date') && (req.body.t_date == '' || req.body.t_date == 'Invalid Date')) {
                queryString += " and s_fiscal_year='" + req.body.fyscal_year + "'";
            } else {
                queryString += "  and str_to_date(d_cmplt_rcv_date,'%d-%m-%Y') between str_to_date('" + req.body.f_date + "','%d-%m-%Y') and str_to_date('" + req.body.t_date + "','%d-%m-%Y') "

                //and d_cmplt_rcv_date BETWEEN '"+req.body.f_date+"' and '"+req.body.t_date+"'  ";
            }
            queryString += " group by s_loc_no,s_month order by getMonthSeq(s_month) asc";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    get_5_last_cause_libarary: function (req, res) {
        try {
            var queryString = `select a.s_defect_typ,b.* from tbl_qlt_notifi a left join tbl_qlty_details_table b on a.s_ncp_no=b.s_ncp_no where (b.s_type='RCN' OR b.s_type='RC') and b.s_ncp_no='${req.body.s_ncp_no}';`;
            //  and b.s_ncp_no='${req.body.s_ncp_no}' remove this on DEVVVVVVVVV & PRODDDDDDD

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    get_validation_remark: function (req, res) {
        try {
            var queryString = `select * from tbl_qlty_details_validation_remark where s_ncp_no ='${req.body.ncp}'`;
            return queryString;
        } catch (error) {
            console.log(error);
        }
    },


    update_cause_validation: function (req, res) {
        try {

            if (!req.body.type || !req.body.k || !req.body.ncp_ref) {
                return { error: "Required fields missing: type, k, ncp_ref" };
            }
            if (!req.body.sts || req.body.sts === 'Select Type' ||
                req.body.sts === '') {
                return { error: "Status (sts) is empty or invalid" };
            }

            var type = req.body.type;
            var k = req.body.k;
            var queryString = ``;

        // Update the RCN master record (fishbone data row) � only s_col dynamic columns exist here
            queryString += `update tbl_qlty_details_table set `;
        if (type == 'mat')  queryString += `s_col_${k}_mat='${dbValidation.replace(req.body.concate_val)}'`;
        if (type == 'mac')  queryString += `s_col_${k}_mac='${dbValidation.replace(req.body.concate_val)}'`;
        if (type == 'man')  queryString += `s_col_${k}_man='${dbValidation.replace(req.body.concate_val)}'`;
            if (type == 'meth') queryString += `s_col_${k}_meth='${dbValidation.replace(req.body.concate_val)}'`;
            if (type == 'meas') queryString += `s_col_${k}_meas='${dbValidation.replace(req.body.concate_val)}'`;
            if (type == 'mnat') queryString += `s_col_${k}_mnat='${dbValidation.replace(req.body.concate_val)}'`;
            queryString += ` where s_ncp_no='${req.body.ncp_ref}' and s_type='RCN';`;

            // NOTE: The RC record (individual cause) update is handled in the controller using updateRC.
        // Do NOT try to set s_col_k_mat etc. on RC rows � those dynamic columns don't exist there.

            console.log("update_cause_validation =>", queryString);
            return queryString;

        } catch (error) {
            console.log("update_cause_validation ERROR:", error);
            return { error: error.message };
        }
    },

 addActionCA_qp: function (req, res) {
        try {
	// Normalize parameters for MEOC (D6) records
            if (req.body.s_type === 'MEOC' || req.body.s_type === 'meoid') {
                if (!req.body.sts && req.body.col6) {
                    req.body.sts = req.body.col6; // Map col6 to sts for D6
                }
                if (!req.body.refid && req.body.rdsid) {
                    req.body.refid = req.body.rdsid; // Map rdsid to refid for D6 parent link
                }
            }
            var typeSeq = req.body.typeSeq == undefined || req.body.typeSeq == '' || req.body.typeSeq == null ? '' : req.body.typeSeq.replace("%20", " ");
            if (req.body.col5) {
                typeSeq = req.body.col5;
            } else {
                typeSeq;
            }
            var deptVal = (req.body.dept_col !== undefined && req.body.dept_col !== null) ? req.body.dept_col : '';
            if (req.body.step == 1) {

                if (req.body.s_type == "CA") {
                    var tabid = "tab3"; var tabno = "19.98";
                } else if (req.body.s_type == 'CAL') {
                    var tabid = "tab6"; var tabno = "49.95";
                } else if (req.body.s_type == 'MEOC') {
                    var tabid = "tab7"; var tabno = "59.94";
                } else if (req.body.s_type == 'PRE') {
                    var tabid = "tab8"; var tabno = "69.93";
                } else if (req.body.s_type == 'RDS') {
                    var tabid = "tab10"; var tabno = "90";
                } else if (req.body.s_type == 'PCSO') {
                    var tabid = "tab11"; var tabno = "100";
                }
                if (req.body.sts === 'Non-Detection') {
                    var queryString = "INSERT INTO `tbl_qlty_details_table` (s_ncp_no , s_type,s_col_1,s_reviw_detail,s_col_2,s_col_3,s_col_4 , s_col_5, s_col_6,s_col_7, s_col_8, s_col_9, s_status, d_status_updated_date, d_last_reminder_sent) VALUES  ('" + req.body.s_ncp_no + "','" + req.body.s_type + "','" + dbValidation.replace(req.body.cal_o_1) + "','" + dbValidation.replace(req.body.s_reviw_detail) + "','" + dbValidation.replace(req.body.cal_o_2) + "','" + dbValidation.replace(req.body.cal_o_3) + "','" + req.body.cal_o_4 + "','" + dbValidation.replace(typeSeq) + "','" + dbValidation.replace(req.body.cal_o_6) + "','" + dbValidation.replace(req.body.refid) + "','" + (req.body.is_assigned_user || '') + "','" + dbValidation.replace(deptVal) + "','" + req.body.sts + "', NOW(), NULL);update tbl_qlt_notifi set TAB_ID='" + tabid + "',TABNO='" + tabno + "' where s_ncp_no='" + req.body.s_ncp_no + "'";
                } else {
                    var queryString = "INSERT INTO `tbl_qlty_details_table` (s_ncp_no , s_type,s_col_1,s_reviw_detail,s_col_2,s_col_3,s_col_4,s_col_5,s_col_6 , s_col_7, s_col_8, s_col_9, s_status, d_status_updated_date, d_last_reminder_sent) VALUES  ('" + req.body.s_ncp_no + "','" + req.body.s_type + "','" + dbValidation.replace(req.body.col1) + "','" + dbValidation.replace(req.body.s_reviw_detail) + "','" + dbValidation.replace(req.body.col2) + "','" + dbValidation.replace(req.body.col3) + "','" + req.body.col4 + "','" + dbValidation.replace(typeSeq) + "','" + dbValidation.replace(req.body.col6) + "','" + dbValidation.replace(req.body.refid) + "','" + (req.body.is_assigned_user || '') + "','" + dbValidation.replace(deptVal) + "','" + req.body.sts + "', NOW(), NULL);update tbl_qlt_notifi set TAB_ID='" + tabid + "',TABNO='" + tabno + "' where s_ncp_no='" + req.body.s_ncp_no + "'";
                }
            } else if (req.body.step == 2) {
                let col8Update = (req.body.is_assigned_user !== undefined) ? ",s_col_8='" + req.body.is_assigned_user + "'" : "";
                let col9Update = ",s_col_9='" + dbValidation.replace(deptVal) + "'";
                var statusUpdatePart = (req.body.sts !== undefined) ? ",s_status='" + req.body.sts + "'" : "";
                var statusUpdateDate = "";
                if (req.body.s_type == 'MEOC' || req.body.s_type == 'meoid') {
                    if (req.body._d6StatusChanged) {
                        statusUpdateDate = ",d_status_updated_date=NOW()";
                        if (req.body._d6ToPending) {
                            statusUpdateDate += ",d_last_reminder_sent=NULL";
                        }
                    }
                }

                if (req.body.sts === 'Non-Detection') {
                    var queryString = "update tbl_qlty_details_table set s_col_1='" + dbValidation.replace(req.body.cal_o_1) + "',s_reviw_detail='" + dbValidation.replace(req.body.s_reviw_detail) + "',s_col_2='" + dbValidation.replace(req.body.cal_o_2) + "',s_col_3='" + dbValidation.replace(req.body.cal_o_3) + "',s_col_4='" + dbValidation.replace(req.body.cal_o_4) + "',s_col_5='" + dbValidation.replace(typeSeq) + "',s_col_6='" + dbValidation.replace(req.body.cal_o_6) + "'" + col8Update + col9Update + statusUpdatePart + statusUpdateDate + " where ";
                } else if (req.body.s_type == 'meoid') {
                    var queryString = "update tbl_qlty_details_table set s_col_1='" + dbValidation.replace(req.body.col1) + "',s_reviw_detail='" + dbValidation.replace(req.body.s_reviw_detail) + "',s_col_2='" + dbValidation.replace(req.body.col2) + "',s_col_3='" + dbValidation.replace(req.body.col3) + "',s_col_4='" + dbValidation.replace(req.body.col4) + "',s_col_5='" + dbValidation.replace(typeSeq) + "',s_col_6='" + dbValidation.replace(req.body.col6) + "'" + col8Update + col9Update + statusUpdatePart + statusUpdateDate + " where ";
                } else {
                    var queryString = "update tbl_qlty_details_table set s_col_1='" + dbValidation.replace(req.body.col1) + "',s_reviw_detail='" + dbValidation.replace(req.body.s_reviw_detail) + "',s_col_2='" + dbValidation.replace(req.body.col2) + "',s_col_3='" + dbValidation.replace(req.body.col3) + "',s_col_4='" + dbValidation.replace(req.body.col4) + "',s_col_5='" + dbValidation.replace(typeSeq) + "',s_col_6='" + dbValidation.replace(req.body.col6) + "'" + col8Update + col9Update + statusUpdatePart + statusUpdateDate + " where ";
                }

                if (req.body.s_type == 'RDS') {
                    var sss = req.body.rdsid;
                } else {
                    var sss = req.body.idd;
                }
                if (sss == 'RDS' || sss == undefined || sss == '' || sss == '-') {
                    queryString += "s_type='" + req.body.s_type + "' and s_ncp_no='" + req.body.s_ncp_no + "' and s_col_1='" + dbValidation.replace(req.body.col1) + "'";
                } else {
                    queryString += "n_qly_details_no=" + sss;
                }
            }
            console.log(queryString);
            return queryString;

        } catch (error) {
            console.log(error);
        }
    },
    getUserDept: function (req, res) {
        try {
            var userName = (req.body.user_name || '').replace(/'/g, "''");
            queryString = "SELECT s_dept FROM tbl_qlt_user WHERE s_user_name = '" + userName + "' LIMIT 1";
            console.log(queryString);
            return queryString;
        } catch (err) {
            console.log(err);
        }
    },
    get_defectClsList: function (req, res) {
        try {
            queryString = "SELECT s_defect_cls FROM tbl_defect_cate_type where s_defect_cat_name='" + req.body.defect_cat + "' AND s_defect_typ='" + req.body.defect_typ + "' order by s_defect_typ asc";

            return queryString;
        } catch (err) {
            console.log(err)
        }
    },
    pro_report_without8D: function (req, res) {
        try {
            queryString = "SELECT * FROM tbl_qlt_notifi where s_ncp_no ='" + req.query.id + "';";
            console.log(queryString)
            return queryString;
        } catch (err) {
            console.log(err)
        }
    },

    selectOccNod_cause_lib: function (req, res) {
        try {
            var problem = req.body.val1 ? req.body.val1.replace(/'/g, "\\'") : '';
            var ncp_ref = req.body.ncp_ref ? req.body.ncp_ref.replace(/'/g, "\\'") : '';
            var queryString = "SELECT count(*) as rc_confirmed_occ_count FROM tbl_qlty_details_table WHERE s_type='RC' AND s_ncp_no ='" + ncp_ref + "' AND s_status LIKE '%Occurrence;Non-Detection%' AND s_col_1 != '" + problem + "';";
            console.log(queryString);
            return queryString;
        } catch (err) {
            console.log(err);
        }
    },

    update_nonD_tbl: function (req, res) {
        try {
            var data = req.body;
            var n_comp_type = data.comp_type == undefined ? 0 : dbValidation.replace(parseInt(data.comp_type));
            var n_comp_due = data.comp_due == undefined ? 0 : dbValidation.replace(parseInt(data.comp_due));
            var n_comp_natu = data.comp_natu == undefined ? 0 : dbValidation.replace(parseInt(data.comp_natu));
            var n_bussi_center = data.bussi_center == undefined ? 0 : dbValidation.replace(parseInt(data.bussi_center));
            var n_proces_name = data.proces_name == undefined ? 0 : dbValidation.replace(parseInt(data.proces_name));

            var queryString = "update tbl_qlt_notifi set n_comp_type=" + n_comp_type + ",n_comp_due=" + n_comp_due + ",n_comp_natu=" + n_comp_natu + ",n_bussi_center=" + n_bussi_center + ",n_proces_name=" + n_proces_name + ",s_defect_cat_name='" + data.defect_category + "',s_defect_typ='" + data.defect_typ + "',s_defect_cls='" + data.defect_cls + "',n_cost_risk=" + n_cost_risk + ",n_comp_samp=" + n_comp_samp + ",n_8d_approval=" + n_8d_approval + ",s_no_reasion_8d_json='" + dbValidation.replace(data.s_no_reasion_8d_json) + "',n_keep_retained_sample=" + n_keep_retained_sample + ",n_keep_retained_sample_checked=" + n_keep_retained_sample_checked + ",s_keep_retained_text='" + s_keep_retained_text + "',n_prod_log_book_radio=" + n_prod_log_book_radio + ",s_prod_log_book_text='" + s_prod_log_book_text + "',s_current_control_text='" + s_current_control_text + "',n_adequet_radio=" + n_adequet_radio + ",n_status='" + n_status + "',s_sampl_req_date='" + data.sampl_req_date + "',s_sampl_recipt_date='" + data.sampl_recipt_date + "',s_updated_by='" + data.uid + "' where s_ncp_no='" + data.ncp_no + "'";

            return queryString;


        } catch (error) {
            console.log(error);
        }
    },

    getQHApprovalStatus: function(req, res) {
        var ncp_ref = req.body.ncp_ref;
       //return "SELECT s_quality_head, s_quality_head_plant, n_quality_appr_status FROM tbl_qlt_notifi WHERE s_ncp_no = '" + ncp_ref + "'";
        //return "SELECT s_quality_head, s_quality_head_plant, n_quality_appr_status, s_created_by FROM tbl_qlt_notifi WHERE s_ncp_no = '" + ncp_ref + "'";
	 return "SELECT s_quality_head, s_quality_head_plant, n_quality_appr_status, n_unit_appr_status,s_qh_remarks, s_created_by FROM tbl_qlt_notifi WHERE s_ncp_no = '" + ncp_ref + "'";

},

    getUHApprovalStatus: function(req, res) {
        var ncp_ref = req.body.ncp_ref;
        //return "SELECT s_unit_head, s_unit_head_plant, n_unit_appr_status FROM tbl_qlt_notifi WHERE s_ncp_no = '" + ncp_ref + "'";
        return "SELECT s_unit_head, s_unit_head_plant, n_unit_appr_status,s_uh_remarks, s_created_by FROM tbl_qlt_notifi WHERE s_ncp_no = '" + ncp_ref + "'";
 },


    sendQHApproval: function(req, res) {
        var data = req.body;
        // Reset Unit Head status when sending back to Quality Head
        return "UPDATE tbl_qlt_notifi SET s_quality_head='" + data.qh_id + "', s_quality_head_plant='" + data.qh_plant + "', n_quality_appr_status=1, n_unit_appr_status=0 WHERE s_ncp_no='" + data.ncp_ref + "'";
    },

    sendUHApproval: function(req, res) {
        var data = req.body;
        return "UPDATE tbl_qlt_notifi SET s_unit_head='" + data.uh_id + "', s_unit_head_plant='" + data.uh_plant + "', n_unit_appr_status=1 WHERE s_ncp_no='" + data.ncp_ref + "'";
    },


    updateQHStatus: function(req, res) {
        var data = req.body;
        var status_code = (data.status === 'Approved') ? 2 : 3;
        //return "UPDATE tbl_qlt_notifi SET n_quality_appr_status=" + status_code + " WHERE s_ncp_no='" + data.ncp_ref + "'";
	var remarks = data.remarks ? data.remarks.replace(/'/g, "\\'") : "";
        return "UPDATE tbl_qlt_notifi SET n_quality_appr_status=" + status_code + ", s_qh_remarks='" + remarks + "' WHERE s_ncp_no='" + data.ncp_ref + "'";
    },

    updateUHStatus: function (req, res) {
        var data = req.body;
        var status_code = (data.status === 'Approved') ? 2 : 3;
        var remarks = data.remarks ? data.remarks.replace(/'/g, "\\'") : "";
        // Requirement Update: If Unit Head rejects, also set QH status to Rejected (3) 
        // so the Initiator can restart the workflow by sending to QH again.
        if (status_code === 3) {
            //return "UPDATE tbl_qlt_notifi SET n_unit_appr_status=3, n_quality_appr_status=3 WHERE s_ncp_no='" + data.ncp_ref + "'";
            return "UPDATE tbl_qlt_notifi SET n_unit_appr_status=3, n_quality_appr_status=3, s_uh_remarks='" + remarks + "' WHERE s_ncp_no='" + data.ncp_ref + "'";
        } else {
            //return "UPDATE tbl_qlt_notifi SET n_unit_appr_status=" + status_code + " WHERE s_ncp_no='" + data.ncp_ref + "'";
            return "UPDATE tbl_qlt_notifi SET n_unit_appr_status=" + status_code + ", s_uh_remarks='" + remarks + "' WHERE s_ncp_no='" + data.ncp_ref + "'";
        }
    },

    getMatchingCompletedReport: function (matCode, matDesc, defectText, currentNcpNo, currentDate) {
        try {
            // Sanitize inputs
            var safeMatCode = dbValidation.replace(matCode);
            var safeMatDesc = dbValidation.replace(matDesc);
            var safeDefect = dbValidation.replace(defectText);
            var safeCurrentNcp = dbValidation.replace(currentNcpNo);
            var safeCurrentDate = dbValidation.replace(currentDate);

            // Use CASE WHEN to intelligently detect d_cmplt_rcv_date format and parse it once.
            // Also use CASE WHEN for currentDate format detection.
            var queryString =
                "SELECT a.* FROM tbl_qlt_notifi a " +
                "WHERE TRIM(a.s_compl_on_mat_code) = TRIM('" + safeMatCode + "') " +
                "AND TRIM(a.s_compl_on_mat_desc) = TRIM('" + safeMatDesc + "') " +
                "AND CONCAT(TRIM(a.s_damage_code), ':', TRIM(a.s_damage_code_desc)) = TRIM('" + safeDefect + "') " +
                "AND a.s_ncp_no != '" + safeCurrentNcp + "' " +
                "AND a.n_status = 0 " +
                "AND (a.s_sap_noti_status IS NULL OR a.s_sap_noti_status != 'DELETED') " +
                "AND ( " +
                "  CASE " +
                "    WHEN a.d_cmplt_rcv_date REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN STR_TO_DATE(a.d_cmplt_rcv_date, '%Y-%m-%d') " +
                "    WHEN a.d_cmplt_rcv_date REGEXP '^[0-9]{2}/[0-9]{2}/[0-9]{4}' THEN STR_TO_DATE(a.d_cmplt_rcv_date, '%d/%m/%Y') " +
                "    ELSE STR_TO_DATE(a.d_cmplt_rcv_date, '%d-%m-%Y') " +
                "  END " +
                "  BETWEEN " +
                "    DATE_SUB(" +
                "      CASE " +
                "        WHEN '" + safeCurrentDate + "' REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN STR_TO_DATE('" + safeCurrentDate + "', '%Y-%m-%d') " +
                "        WHEN '" + safeCurrentDate + "' REGEXP '^[0-9]{2}/[0-9]{2}/[0-9]{4}' THEN STR_TO_DATE('" + safeCurrentDate + "', '%d/%m/%Y') " +
                "        ELSE STR_TO_DATE('" + safeCurrentDate + "', '%d-%m-%Y') " +
                "      END, INTERVAL 15 DAY " +
                "    ) " +
                "    AND " +
                "    CASE " +
                "      WHEN '" + safeCurrentDate + "' REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN STR_TO_DATE('" + safeCurrentDate + "', '%Y-%m-%d') " +
                "      WHEN '" + safeCurrentDate + "' REGEXP '^[0-9]{2}/[0-9]{2}/[0-9]{4}' THEN STR_TO_DATE('" + safeCurrentDate + "', '%d/%m/%Y') " +
                "      ELSE STR_TO_DATE('" + safeCurrentDate + "', '%d-%m-%Y') " +
                "    END " +
                ") " +
                "ORDER BY " +
                "  CASE " +
                "    WHEN a.d_cmplt_rcv_date REGEXP '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN STR_TO_DATE(a.d_cmplt_rcv_date, '%Y-%m-%d') " +
                "    WHEN a.d_cmplt_rcv_date REGEXP '^[0-9]{2}/[0-9]{2}/[0-9]{4}' THEN STR_TO_DATE(a.d_cmplt_rcv_date, '%d/%m/%Y') " +
                "    ELSE STR_TO_DATE(a.d_cmplt_rcv_date, '%d-%m-%Y') " +
                "  END DESC LIMIT 1";

            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

        createQHMasterTable: function () {
            return `CREATE TABLE IF NOT EXISTS tbl_qh_uh_master (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255),
                plant VARCHAR(255),
                role ENUM('QH', 'UH'),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );`;
        },
    
        addQHUser: function (req) {
            var data = req.body;
            return "INSERT INTO tbl_qh_uh_master (name, email, plant, role) VALUES ('" + 
                    dbValidation.replace(data.name) + "', '" + 
                    dbValidation.replace(data.email) + "', '" + 
                    dbValidation.replace(data.plant) + "', '" + 
                    dbValidation.replace(data.role) + "')";
        },
    
        getQHUsers: function () {
            return "SELECT * FROM tbl_qh_uh_master ORDER BY name ASC";
        },
    
    cloneTeamData: function (oldNcp, newNcp, uid) {
        return "INSERT INTO tbl_qlt_user (s_ncp_no, s_user_name, s_created_by, d_created_date, s_area, s_dept, s_type, s_date) " +
            "SELECT '" + newNcp + "', s_user_name, '" + uid + "', NOW(), s_area, s_dept, s_type, s_date " +
            "FROM tbl_qlt_user WHERE s_ncp_no = '" + oldNcp + "' " +
            "AND s_type NOT IN (SELECT DISTINCT s_type FROM tbl_qlt_user WHERE s_ncp_no = '" + newNcp + "'); ";
    },

    cloneActionData: function (oldNcp, newNcp) {
        return "INSERT INTO tbl_qlty_details_table (s_ncp_no, s_type, s_col_1, s_col_2, s_col_3, s_col_4, s_col_5, s_col_6, s_col_7, s_col_8, s_col_9, s_col_10, s_col_11, s_col_12, s_col_13, s_col_14, s_col_15, s_col_16, s_col_17, s_col_18, s_col_19, s_col_20, s_col_21, s_col_22, s_col_23, s_col_24, s_col_25, s_reviw_detail, s_status, s_type_seq_no) " +
            "SELECT '" + newNcp + "', s_type, s_col_1, s_col_2, s_col_3, s_col_4, s_col_5, s_col_6, s_col_7, s_col_8, s_col_9, s_col_10, s_col_11, s_col_12, s_col_13, s_col_14, s_col_15, s_col_16, s_col_17, s_col_18, s_col_19, s_col_20, s_col_21, s_col_22, s_col_23, s_col_24, s_col_25, s_reviw_detail, s_status, s_type_seq_no " +
            "FROM tbl_qlty_details_table WHERE s_ncp_no = '" + oldNcp + "' " +
            "AND s_type NOT IN (SELECT DISTINCT s_type FROM tbl_qlty_details_table WHERE s_ncp_no = '" + newNcp + "'); ";
    },

    cloneD2Data: function (oldNcp, newNcp) {
        return "INSERT INTO tbl_qlty_details (s_ncp_ref_no, s_problem_scope, s_problem_severity, s_problem_in_house, s_problem_by_customer, s_problem_by_other, s_problem_defination, s_problem_break_down, s_attachments, s_root_analysis, s_present_ppm, s_pro_audit_rating_score, n_cp, n_cpk, s_total_time) " +
            "SELECT '" + newNcp + "', s_problem_scope, s_problem_severity, s_problem_in_house, s_problem_by_customer, s_problem_by_other, s_problem_defination, s_problem_break_down, s_attachments, s_root_analysis, s_present_ppm, s_pro_audit_rating_score, n_cp, n_cpk, s_total_time " +
            "FROM tbl_qlty_details WHERE s_ncp_ref_no = '" + oldNcp + "' " +
            "AND '" + newNcp + "' NOT IN (SELECT s_ncp_ref_no FROM tbl_qlty_details WHERE s_ncp_ref_no = '" + newNcp + "'); ";
    },

    claimReportOwnership: function (ncp_no, uid) {
        // Set the current user as creator and updater to unlock permissions
        return "UPDATE tbl_qlt_notifi SET s_created_by = '" + uid + "', s_updated_by = '" + uid + "', d_upadted_date = NOW() " +
            "WHERE s_ncp_no = '" + ncp_no + "' AND (s_created_by IS NULL OR s_created_by = ''); ";
    },

    getD1UsersForEmail: function (req, res) {
        try {
            var queryString = "SELECT * FROM tbl_qlt_user WHERE s_ncp_no = '" + req.body.ncp_ref + "' AND s_type = 'CREAETEAM'";
            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    checkClosureMailFlag: function (req, res) {
        try {
            var queryString = "SELECT * FROM tbl_qlt_notifi WHERE s_ncp_no = '" + req.body.ncp_ref + "'";
            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    updateClosureMailFlag: function (req, res) {
        try {
            var queryString = "UPDATE tbl_qlt_notifi SET closureMailSent = 1 WHERE s_ncp_no = '" + req.body.ncp_ref + "'";
            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    updateCauseLibShowInReport: function (req, res) {
        try {
            var ncpRef = (req.body.ncp_ref || '').toString().replace(/'/g, "''");
            var flagVal = (req.body.n_show_in_report == 1 || req.body.n_show_in_report === '1' || req.body.n_show_in_report === true) ? 1 : 0;
            var queryString = "UPDATE tbl_qlty_details_table SET n_show_in_report = " + flagVal +
                " WHERE s_ncp_no = '" + ncpRef + "' AND s_type = 'RCN';";
            return queryString;
        } catch (error) {
            console.log(error);
        }
    },

    saveSystematicFailureAssessment: function (req, res) {
        try {
            var ncpRef = (req.body.ncp_ref || '').toString().replace(/'/g, "''");
            var q1 = (req.body.q1_standard_exists || '').toString().replace(/'/g, "''");
            var q2Raw = (req.body.q2_standard_followed === null || req.body.q2_standard_followed === undefined)
                ? ''
                : req.body.q2_standard_followed.toString();
            var q2 = q2Raw.replace(/'/g, "''");
            if (q1 === 'No') {
                q2 = '';
            }
            var context = (req.body.sfa_context || '').toString().replace(/'/g, "''");

            var ncp = "'" + ncpRef + "'";
            var sType = "'SFA'";

            var existsSql = "SELECT n_qly_details_no FROM tbl_qlty_details_table WHERE s_ncp_no = " + ncp + " AND s_type = " + sType + " LIMIT 1;";
            var insertSql =
                "INSERT INTO `tbl_qlty_details_table` (s_ncp_no, s_type, s_col_1, s_col_2, s_col_13) VALUES (" +
                ncp + ", " + sType + ", " +
                "'" + q1 + "', " +
                "'" + q2 + "', " +
                "'" + context + "');";
            var updateSql =
                "UPDATE tbl_qlty_details_table SET " +
                "s_col_1='" + q1 + "', " +
                "s_col_2='" + q2 + "', " +
                "s_col_13='" + context + "' " +
                "WHERE s_ncp_no=" + ncp + " AND s_type=" + sType + ";";
            return [existsSql, insertSql, updateSql];
        } catch (error) {
            console.log(error);
        }
    },

    saveSfaWhy: function (req, res) {
        try {
            var ncpRef = (req.body.ncp_ref || '').toString().replace(/'/g, "''");
            var pkId = (req.body.pk_id || '').toString().replace(/'/g, "''");
            var whyLevel = (req.body.why_level || '').toString().replace(/'/g, "''");
            var whyDesc = (req.body.why_desc || '').toString().replace(/'/g, "''");
            var context = (req.body.context || '').toString().replace(/'/g, "''");
            var seqNo = parseInt(req.body.seq_no || 0);
            if (isNaN(seqNo)) seqNo = 0;

            if (pkId) {
                return "UPDATE tbl_qlty_details_table SET " +
                    "s_col_1='" + whyLevel + "', " +
                    "s_col_2='" + whyDesc + "', " +
                    "s_col_3='" + context + "', " +
                    "s_type_seq_no='" + seqNo + "' " +
                    "WHERE n_qly_details_no=" + pkId + " AND s_type='SFA_WHY';";
            }
            return "INSERT INTO tbl_qlty_details_table (s_ncp_no, s_type, s_col_1, s_col_2, s_col_3, s_type_seq_no) VALUES (" +
                "'" + ncpRef + "', 'SFA_WHY', " +
                "'" + whyLevel + "', '" + whyDesc + "', '" + context + "', '" + seqNo + "');";
        } catch (error) {
            console.log(error);
        }
    },

    deleteSfaWhy: function (req, res) {
        try {
            var pkId = (req.body.pk_id || '').toString().replace(/'/g, "''");
            return "DELETE FROM tbl_qlty_details_table WHERE n_qly_details_no=" + pkId + " AND s_type='SFA_WHY';";
        } catch (error) {
            console.log(error);
        }
    },

    deleteAllSfaWhys: function (req, res) {
        try {
            var ncpRef = (req.body.ncp_ref || '').toString().replace(/'/g, "''");
            return "DELETE FROM tbl_qlty_details_table WHERE s_ncp_no='" + ncpRef + "' AND s_type='SFA_WHY';";
        } catch (error) {
            console.log(error);
        }
    },

};
