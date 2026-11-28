window.getAllAutho_record = function () {
	try {
		$.ajax({
			type: "GET",
			url: "/qlPro/getAllAutho_record",
			beforeSend: function () {
				$(".loader").fadeIn();
				// $('#loader').addClass('loader')
			},
			success: function (result) {
				// $(".loader").fadeOut(1000);
				$('#loader').removeClass('loader')
				if (result.length > 0) {
					if ($.fn.dataTable.isDataTable('#Autho_table')) {
						$('#Autho_table').DataTable().destroy();
					}
					$('#Autho_table').DataTable({
						"data": result,
						"aoColumns": [{
							"data": "N_NO"
						},
						{
							"data": "S_EMAIL_ID"
						},
						{
							"data": "N_PLANT"
						}
						]
					});
				}
				getEmail();
			}
		});
	} catch (error) {
		alert(error);
	}
}
window.getEmail = function () {
	try {
		$.ajax({
			type: "GET",
			url: "/global/getEmail",
			beforeSend: function () {
				// $(".loader").fadeIn();
				$('#loader').addClass('loader')
			},
			success: function (result) {
				// $(".loader").fadeOut(1000);
				$('#loader').removeClass('loader')
				if (result.length > 0) {
					var dropdown_data = "", guide_dropdown_data = '';
					guide_dropdown_data += "<label>Emplyoee Name</label>";
					guide_dropdown_data += "<select class='form-control' name='emp_name' id='emp_name' multiple>";
					// guide_dropdown_data += "<option label='Select Employee'></option>";

					dropdown_data += "<label>Emplyoee Name</label>";
					dropdown_data += "<select class='form-control' name='employe_id_drpdwn' id='employe_id_drpdwn' multiple>";
					// dropdown_data += "<option label='Select Employee'></option>";
					for (var i = 0; i < result.length; i++) {

						dropdown_data += "<option value='" + result[i].S_EMAIL_ID + "'>" + result[i].S_EMP_NAME + "</option>";
						guide_dropdown_data += "<option value='" + result[i].S_EMAIL_ID + "'>" + result[i].S_EMP_NAME + "</option>";
					}

					dropdown_data += "</select>";
					document.getElementById("email_id").innerHTML = dropdown_data;

					guide_dropdown_data += "</select>";
					//document.getElementById("employe_id_drpdwn_guide").innerHTML = guide_dropdown_data;
					multiselect('emp_name');
					multiselect('employe_id_drpdwn');
				}
				getcompany();
			}
		})
	} catch (error) {
		alert(error);
	}
}


window.multiselect = function (id) {
	try {
		$emp_name_list = $('#' + id);
		$emp_name_list.multiselect({
			listWidth: 400
		});
	} catch (error) {
	}
}
window.getcompany = function () {
	$.ajax({
		type: "GET",
		url: "/global/allComp_code",
		beforeSend: function () {

			// $(".loader").fadeIn();
			$('#loader').addClass('loader')
		},
		success: function (result) {
			$('#loader').removeClass('loader')
			if (result.length > 0) {
				dropdown_data1 = "";
				dropdown_data1 += "<label>Plant Name</label><select class='form-control' name='plant_id' id='plant_id' multiple>";
				for (var i = 0; i < result.length; i++) {
					dropdown_data1 += "<option value=" + result[i].N_LOCATION_ID + ">" + result[i].S_LOCATION + "</option>";
				}
				dropdown_data1 += "</select>";
				document.getElementById("comp_plant").innerHTML = dropdown_data1;
				// $company_list = $('#plant_id');
				multiselect("plant_id");
			}
		}
	})
}

window.save_autho = function () {
	var comp = []; var emp = [];
	var dataset = $("input[type='checkbox']:checked").serializeArray();
	for (var j = 0; j < dataset.length; j++) {
		if (dataset[j].name == "plant_id[]") {
			comp.push(dataset[j].value);
		} else if (dataset[j].name == "employe_id_drpdwn[]") {
			emp.push(dataset[j].value);
		}
	}
	var dataa = {
		name: emp,
		comp: comp
	}
	$.ajax({
		type: "POST",
		contentType: "application/json",
		url: "/qlPro/save_autho",
		data: JSON.stringify(dataa),
		dataType: 'json',
		success: function (results) {
			if (results.message == "Success") {
				alert("Record Save Successfully !!!");
				getAllAutho_record();
			}
		}
	});
}

window.callOnload = function () {
	getAllAutho_record();
	//getallEmail_auth();
};



callOnload();
/*function addEmail() {
	try {
		var notificationId = [], empname = [];
		var dataset = $("input[type='checkbox']:checked").serializeArray();
		for (j = 0; j < dataset.length; j++) {
			if (dataset[j].name == "emp_name[]") {
				empname.push(dataset[j].value);
			}
			if (dataset[j].name == "notifi_id[]") {
				notificationId.push(dataset[j].value);
			}
		}
		if(empname.length == 0 || notificationId.length == 0){
			return alert("Missed Something to select !");
		}
		var data = {
			notificationId: notificationId,
			empname: empname,
			login: localStorage.getItem("uid")
		};
		$.ajax({
			type: "POST",
			// contentType: "application/json",
			url: "/qlPro/add_email_8d",
			data: data,
			// dataType: 'json',
			beforeSend: function () {
				// alert("beforeSend");
			},
			success: function (results) {
				alert(results.message);
				//getallEmail_auth();
			}
		});

	} catch (error) {
		alert(error);
	}
}

function getallEmail_auth() {
	try {
		var data = {
			login: localStorage.getItem("uid"),
		};

		$.ajax({
			type: "POST",
			url: "/qlPro/getAllAutho_email_record",
			data: data,
			beforeSend: function () {},
			success: function (result) {
				if (result.length > 0) {
					
					if($.fn.dataTable.isDataTable( '#email_auth' ) ){
						$('#email_auth').DataTable().destroy();
					}
					var i = 0;
					$('#email_auth').DataTable({
						"data": result,
						"aoColumns": [
							{
								"render": function (data, type, row, meta) {
									i++;
									return i;
								}
							},
							{
								"data": "n_project_id"
							},
							{
								"data": "s_email_id"
							},
							{
								"data": "s_created_by"
							},
							{
								"data": "createddate"
							},
						]
					});
				}
			}
		});
	} catch (error) {
		alert(error);
	}
}*/