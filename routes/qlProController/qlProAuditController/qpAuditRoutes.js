var express = require('express');
var qpAuditCtrl = require('./qlProAuditController');

/* -------------------------------------------Developed by Sushant------------------------------------------- */

var qlProAuditRoutes = express.Router();

qlProAuditRoutes.route('/getAllqlpauditdata').get(qpAuditCtrl.getAllqlpauditdata);
qlProAuditRoutes.route('/save').post(qpAuditCtrl.save);
qlProAuditRoutes.route('/Editdata').post(qpAuditCtrl.Editdata);
qlProAuditRoutes.route('/update').post(qpAuditCtrl.update);
qlProAuditRoutes.route('/getfileAudit').post(qpAuditCtrl.getfileAudit);
qlProAuditRoutes.route('/deletefile').post(qpAuditCtrl.deletefile);

module.exports = qlProAuditRoutes;