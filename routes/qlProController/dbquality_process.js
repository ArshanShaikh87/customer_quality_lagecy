var dbValidation = require("./../../utils/dbValidation.js");  // this is contain all Validation part

module.exports = {
    quality_processfile: function (fields, files, req, res, con) {

        try {
            var data = files;
            console.log(fields);

            var query = "INSERT INTO tbl_qlt_upload(s_ncp_no,s_file_path,s_file_name,s_new_name,s_uploaded_by,s_uploaded_date,s_file_desc)values('" + fields.ncp + "','" + data[0].path + "','" + data[0].oginame + "','" + data[0].name + "','" + fields.usrid + "',now(),'" + dbValidation.replace(fields.desc_file) + "')";

            con.query(query, function (error, results) {
                try {
                    if (error) {
                        throw error;
                    } else {
                        var query1 = "update tbl_qlt_notifi set n_status=0 where s_ncp_no='" + fields.ncp + "'";
                        con.query(query1, function (error, resultss) {
                            try {
                                if (error) {
                                    throw error;
                                }
                                else {

                                    res.redirect('/customer_quality');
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

        } catch (err) {
            console.log('Error in user insert: ' + err);
        }
    },

    D6_file_upload: function (fields, files, req, res, con) {
        try {
            console.log(fields);
            var query = "INSERT INTO tbl_qlt_upload(s_ncp_no,s_file_path,s_file_name,s_new_name,s_uploaded_by,s_uploaded_date,s_file_desc)values"
            for (var i = 0; i < files.length; i++) {
                query += "('" + fields.ncp_no + "','" + files[i].path + "','" + files[i].oginame + "','" + files[i].name + "','D6_tab',now(),'" + dbValidation.replace(fields.d6_description) + "')";
                if (i == files.length - 1) {
                    query += ";"
                } else {
                    query += ","
                }
            }
            query += "Select Distinct s_ncp_no from tbl_qlt_upload where s_uploaded_by='D6_tab' and s_ncp_no=" + fields.ncp_no;

            con.query(query, function (error, results) {
                try {
                    if (error) {
                        throw error;
                    } else {
                        results[1].message = "Success";
                        res.status(200).json(results[1]);
                    }
                } catch (err) {
                    console.log("Json Error : " + err)
                }
            });

        } catch (err) {
            console.log('Error in user insert: ' + err);
        }
    },

    D5_file_upload: function (fields, files, req, res, con) {
        try {
            console.log(fields);
            var query = "INSERT INTO tbl_qlt_upload(s_ncp_no,s_file_path,s_file_name,s_new_name,s_uploaded_by,s_uploaded_date,s_file_desc)values"
            for (var i = 0; i < files.length; i++) {
                query += "('" + fields.ncp_no + "','" + files[i].path + "','" + files[i].oginame + "','" + files[i].name + "','D5_tab',now(),'" + dbValidation.replace(fields.d5_description) + "')";
                if (i == files.length - 1) {
                    query += ";"
                } else {
                    query += ","
                }
            }
            query += "Select Distinct s_ncp_no from tbl_qlt_upload where s_uploaded_by='D5_tab' and s_ncp_no=" + fields.ncp_no;

            con.query(query, function (error, results) {
                try {
                    if (error) {
                        throw error;
                    } else {
                        results[1].message = "Success";
                        res.status(200).json(results[1]);
                    }
                } catch (err) {
                    console.log("Json Error : " + err)
                }
            });

        } catch (err) {
            console.log('Error in user insert: ' + err);
        }
    },

    D7_file_upload: function (fields, files, req, res, con) {
        try {
            console.log(fields);
            var query = "INSERT INTO tbl_qlt_upload(s_ncp_no,s_file_path,s_file_name,s_new_name,s_uploaded_by,s_uploaded_date,s_file_desc)values"
            for (var i = 0; i < files.length; i++) {
                query += "('" + fields.ncp_no + "','" + files[i].path + "','" + files[i].oginame + "','" + files[i].name + "','D7_tab',now(),'" + dbValidation.replace(fields.d7_description) + "')";
                if (i == files.length - 1) {
                    query += ";"
                } else {
                    query += ","
                }
            }
            query += "Select Distinct s_ncp_no from tbl_qlt_upload where s_uploaded_by='D7_tab' and s_ncp_no=" + fields.ncp_no;

            con.query(query, function (error, results) {
                try {
                    if (error) {
                        throw error;
                    } else {
                        results[1].message = "Success";
                        res.status(200).json(results[1]);
                    }
                } catch (err) {
                    console.log("Json Error : " + err)
                }
            });

        } catch (err) {
            console.log('Error in user insert: ' + err);
        }
    }

}