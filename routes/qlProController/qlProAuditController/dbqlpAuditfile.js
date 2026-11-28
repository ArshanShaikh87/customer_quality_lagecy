module.exports = {
    file_save: function (fields, files, req, res, con) {

        var query="insert into tbl_qlt_audit_files(n_audit_id,s_file_type,s_file_description,s_file_name,s_created_by,d_created_date,s_file_path,s_new_name)values("+fields.n_audit_idd+",'"+fields.s_file_type+"','"+fields.s_file_description+"','"+files[0].oginame+"','"+req.ntlm.UserName+"',now(),'"+files[0].path+"','"+files[0].name+"')";

        con.query(query, function (error, results) {
            try {
                if (error) {
                    throw error;
                } else {
                    console.log('Success');
                   res.sendfile('./public/views/quality_process/views/qlpAudit/file_uploadAudit.html')
                }
            }catch(err){
                console.log("Json Error : " + err)
            }
        });
    }
}