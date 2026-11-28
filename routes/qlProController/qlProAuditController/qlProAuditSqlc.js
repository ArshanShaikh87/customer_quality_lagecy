var dbValidation = require("./../../../utils/dbValidation.js");  // this is contain all Validation part
var data;
module.exports = {
    getAllqlpauditdata:function(req, res){
        var queryString="select * from tbl_qlt_audit_data";

        return queryString; 
    },
    save:function(req, res){
        data=req.body;
        var queryString="insert into tbl_qlt_audit_data(s_business_center,s_region,s_plant,s_process,s_machine_center_grp,s_audit_type,d_audit_date,s_audit_name,s_audit_done_by,s_audit_agency_name,s_lead_auditor,s_lead_auditee,s_audit_score,s_non_confirmatives,s_critical_ovservation,s_created_by,d_created_date) values('"+data.s_business_center+"','"+data.s_region+"','"+data.s_plant+"','"+data.s_process+"','"+data.s_machine_center_grp+"','"+data.s_audit_type+"','"+data.s_audit_date+"','"+data.d_audit_name+"','"+data.s_audit_done_by+"','"+data.s_audit_agency_name+"','"+data.s_lead_auditor+"','"+data.s_lead_auditee+"','"+data.s_audit_score+"','"+data.s_non_confirmatives+"','"+data.s_critical_ovservation+"','"+req.body.uid+"',now())";

        return queryString; 
    },
    Editdata:function(req, res){
        var queryString="select * from tbl_qlt_audit_data where n_audit_id="+req.body.id;

        return queryString; 
    },
    update:function(req, res){
        var queryString="update tbl_qlt_audit_data set s_business_center='"+req.body.s_business_center+"',s_region='"+req.body.s_region+"',s_plant='"+req.body.s_plant+"',s_process='"+req.body.s_process+"',s_machine_center_grp='"+req.body.s_machine_center_grp+"',s_audit_type='"+req.body.s_audit_type+"',d_audit_date='"+req.body.d_audit_date+"',s_audit_name='"+req.body.s_audit_name+"',s_audit_done_by='"+req.body.s_audit_done_by+"',s_audit_agency_name='"+req.body.s_audit_agency_name+"',s_lead_auditor='"+req.body.s_lead_auditor+"',s_lead_auditee='"+req.body.s_lead_auditee+"',s_audit_score='"+req.body.s_audit_score+"',s_non_confirmatives='"+req.body.s_non_confirmatives+"',s_critical_ovservation='"+req.body.s_critical_ovservation+"',s_modified_by='"+req.body.uid+"',d_modified_date=now() where n_audit_id="+req.body.id;

        return queryString; 
    },
    getfileAudit:function(req, res){
        var queryString="select * from tbl_qlt_audit_files where n_audit_id="+req.body.id;

        return queryString; 
    },
    deletefile:function(req, res){
        var queryString="delete from tbl_qlt_audit_files where n_audit_file_id="+req.body.id;

        return queryString; 
    }

}