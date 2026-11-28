var dbqyeryexecute = require("./../../../utils/dbqyeryexecute"); // this is for Query execution phase
var qpAuditSqlc = require("./qlProAuditSqlc");
var config = require("./../../../config/config"); // this is for Query execution phase with COnnection
var con = config.connection;


module.exports = {
    getAllqlpauditdata: function (req, res) {
        dbqyeryexecute.executeSelect(qpAuditSqlc.getAllqlpauditdata(req, res), con).then(data => {
            res.status(200).json(data)
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({ errMess: err });
            });
    },
    save: function (req, res) {
        dbqyeryexecute.executeSelect(qpAuditSqlc.save(req, res), con).then(data => {
            res.status(200).json(data)
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({ errMess: err });
            });
    },
    Editdata: function (req, res) {
        dbqyeryexecute.executeSelect(qpAuditSqlc.Editdata(req, res), con).then(data => {
            res.status(200).json(data)
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({ errMess: err });
            });
    },
    update: function (req, res) {
        dbqyeryexecute.executeSelect(qpAuditSqlc.update(req, res), con).then(data => {
            res.status(200).json(data)
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({ errMess: err });
            });
    },
    getfileAudit: function (req, res) {
        dbqyeryexecute.executeSelect(qpAuditSqlc.getfileAudit(req, res), con).then(data => {
            res.status(200).json(data)
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({ errMess: err });
            });
    },
    deletefile: function (req, res) {
        dbqyeryexecute.executeSelect(qpAuditSqlc.deletefile(req, res), con).then(data => {
            res.status(200).json({messege:'Success'})
        })
            .catch(err => {
                console.log("Json Error : " + err)
                var errMess = '';
                res.status(200).json({ errMess: err });
            });
    }

}