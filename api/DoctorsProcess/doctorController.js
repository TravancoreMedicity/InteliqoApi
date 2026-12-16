const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
    validateDoctorDuty
} = require("../../validation/validation_schema");
const logger = require('../../logger/logger');

// Multer storage for Doctor Leave / Examination QR uploaded files
const doctorFileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const sessionId = req.body.sessionId || req.params.sessionId || req.query.sessionId || 'default';
        const cleanSessionId = String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '_');
        const folderPath = path.join('D:/DocMeliora/Inteliqo/DoctorLeaveFiles', cleanSessionId);
        if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
        }
        cb(null, folderPath);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
        const filename = `${base}_${Date.now()}${ext}`;
        cb(null, filename);
    }
});

const uploadDoctorMulter = multer({
    storage: doctorFileStorage,
    limits: { fileSize: 20 * 1024 * 1024 }, // 20MB limit
    fileFilter: (req, file, cb) => {
        const allowedExt = /jpeg|jpg|png|pdf|doc|docx/;
        const extname = allowedExt.test(path.extname(file.originalname).toLowerCase());
        const mimetype = [
            'image/jpeg',
            'image/png',
            'image/jpg',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ].includes(file.mimetype);
        if (extname || mimetype) {
            cb(null, true);
        } else {
            cb(new Error('Only Images (JPG, PNG) and Documents (PDF, DOC) are allowed!'));
        }
    }
}).array('files', 10);
const {
    checkDoctorDutyplan,
    insertDutyplan,
    createDoctorDuty,
    getDutyList,
    updateDoctorduty,
    updateDoctorDutyPlan,
    getDutyplan,
    getDoctorById,
    getdoctorDept,
    getDoctorSectionByDept,
    createDoctorPunch,
    getDoctorsByNMC,
    updateNMCpunch,
    getDoctorPunchmastData,
    logDoctorPunch,
    getDoctorpunchLog,
    activeDoctorsList,
    clinicalDoctorsList,
    accademicDoctorsList,
    getDoctorpunch,
    nmcDoctorPunch,
    gettodayPresentDoctor,
    checkInsertVal,
    getDutyplanByDate,
    createRights,
    checkEmployeeHasRights,
    getEmployeeDocDepartments,
    updateDeptRights,
    getEmployeeDepartments,
    createDoctorCoff,
    getSelectedDateShift,
    updateDoctorLeavePunchMaster,
    getDoctorsPunchData,
    getDoctorPunchMaster,
    getSingleDoctorPunch,
    getSingleDoctorPunchmast,
    getLeaveRequest,
    getDoctorCoff,
    createAccademicRequest,
    getAllCoffRequest,
    msCoffStatus,
    getAllAccademicRequest,
    msAccademicStatus,
    arrayUpdateDoctorPunchMast,
    getAllLeaveRequest,
    getDoctorLeaveDetl,
    msLeaveReqStatus,
    hodAccademicStatus,
    dmsAccademicStatus,
    hodCoffStatus,
    dmsCoffStatus,
    hodleaveReqStatus,
    dmsleavereqStatus,
    updatePunchMasterLeave,
    deleteDoctorLeave,
    deleteDoctorCoff,
    deleteDoctorAccademic,
    getDoctorAccademic,
    deleteDoctorLeavePunchMaster,
    CancelpunchMastLeave,
    getDoctorLeaveReport,
    getDoctorCoffReport,
    getDoctorAccademicReport,
    createRemark,
    getOpdRemarksByDate
} = require("./doctorService");

module.exports = {
    checkDoctorDutyplan: (req, res) => {
        const body = req.body;
        checkDoctorDutyplan(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err,
                    data: []
                });
            }
            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found",
                    data: []
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        })
    },
    insertDutyplan: (req, res) => {
        const body = req.body;
        var a1 = body.map((value, index) => {
            return [value.date, value.emp_id, value.em_no, value.shift,
            value.holidayStatus, value.holidayName, value.holidaySlno,
            value.plan_user
            ]
        })

        insertDutyplan(a1, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success1: 2,
                    message: err
                });
            }
            if (!results) {
                return res.status(200).json({
                    success1: 0,
                    message: "No Results Found"
                });
            }
            return res.status(200).json({
                success1: 1,
                message: "Data Created Successfully"
            });
        });
    },
    createDoctorDuty: (req, res) => {
        const body = req.body;
        //validate department Inster function
        const body_result = validateDoctorDuty.validate(body);
        if (body_result.error) {
            return res.status(200).json({
                success: 2,
                message: body_result.error.details[0].message
            });
        }

        body.duty_name = body_result.value.duty_name;
        checkInsertVal(body, (err, results) => {
            const value = JSON.parse(JSON.stringify(results))
            if (Object.keys(value).length === 0) {

                createDoctorDuty(body, (err, results) => {
                    if (err) {
                        return res.status(200).json({
                            success: 0,
                            message: err
                        });
                    }
                    if (results.length == 0) {
                        return res.status(200).json({
                            success: 0,
                            message: "No Record Found"
                        });
                    }
                    return res.status(200).json({
                        success: 1,
                        message: "Data Created Successfully"
                    });
                });
            } else {
                return res.status(200).json({
                    success: 7,
                    message: "Doctor Duty Already Exist"
                })
            }
        })
    },
    getDutyList: (req, res) => {
        getDutyList((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    updateDoctorduty: (req, res) => {
        const body = req.body;
        updateDoctorduty(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 1,
                    message: "Record Not Found"
                });
            }

            return res.status(200).json({
                success: 2,
                message: "Data Updated Successfully"
            });

        });
    },
    updateDoctorDutyPlan: (req, res) => {
        const body = req.body;
        const result = updateDoctorDutyPlan(body)
            .then((r) => {
                return res.status(200).json({
                    success: 1,
                    message: r
                });
            }).catch((e) => {
                return res.status(200).json({
                    success: 0,
                    message: e.sqlMessage
                });
            })
    },
    getDutyplan: (req, res) => {
        const body = req.body;
        getDutyplan(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err,
                    data: []
                });
            }

            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found",
                    data: []
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        })
    },
    getDoctorById: (req, res) => {
        const id = req.params.id;
        getDoctorById(id, (err, results) => {
            if (err) {
                //  logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });

    },
    getdoctorDept: (req, res) => {
        getdoctorDept((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getDoctorSectionByDept: (req, res) => {
        const id = req.params.id;
        getDoctorSectionByDept(id, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }
            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Department Section under this Department"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        })
    },
    insertDutyplan: (req, res) => {
        const body = req.body;
        var a1 = body?.map((value, index) => {
            return [value.date, value.emp_id, value.em_no, value.shift,
            value.holidayStatus, value.holidayName, value.holidaySlno,
            value.plan_user
            ]
        })

        insertDutyplan(a1, (err, results) => {
            if (err) {
                //logger.errorLogger(err)
                return res.status(200).json({
                    success1: 2,
                    message: err
                });
            }
            if (!results) {
                return res.status(200).json({
                    success1: 0,
                    message: "No Results Found"
                });
            }
            return res.status(200).json({
                success1: 1,
                message: "Data Created Successfully"
            });
        });
    },
    createDoctorPunch: (req, res) => {
        const body = req.body;
        const { insertArray } = body

        var a1 = insertArray?.map((value, index) => {
            return [
                value.attendanceId,
                value.inTime,
                value.outTime,
                value.status,
            ]
        })

        const nmc_regnoList = insertArray?.map((val) => val?.attendanceId)
        createDoctorPunch(a1, (err, results) => {

            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }
            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }

            getDoctorsByNMC(nmc_regnoList, (err, results) => {
                if (err) {
                    return res.status(200).json({
                        success: 0,
                        message: err,
                        data: []
                    });
                }
                if (results.length == 0) {
                    return res.status(200).json({
                        success: 0,
                        message: "No Record Found",
                        data: []
                    });
                }
                return res.status(200).json({
                    success: 1,
                    message: "Punch Updated Successfully",
                    data: results
                });
            })
        });
    },
    getDoctorsByNMC: (req, res) => {
        const body = req.body;
        getDoctorsByNMC(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err,
                    data: []
                });
            }
            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found",
                    data: []
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        })
    },
    getDoctorPunchmastData: (req, res) => {
        const body = req.body
        getDoctorPunchmastData(body, (err, results) => {
            if (err) {
                return res.status(400).json({
                    success: 0,
                    message: err
                });
            }
            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found"
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getDoctorpunchLog: (req, res) => {
        getDoctorpunchLog((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results[results?.length - 1]
            });
        });
    },
    activeDoctorsList: (req, res) => {
        activeDoctorsList((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    clinicalDoctorsList: (req, res) => {
        clinicalDoctorsList((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    accademicDoctorsList: (req, res) => {
        accademicDoctorsList((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    tmcPunchedDoctorList: (req, res) => {
        getDoctorpunch((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err,
                    data: []
                });
            }

            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found",
                    data: []
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        })
    },
    nmcPunchedDoctorList: (req, res) => {
        activeDoctorsList((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }

            const nmcArr = results?.map((val) => val?.nmc_regno)?.filter(val => val != null);
            const post = {
                id: nmcArr
            }
            nmcDoctorPunch(post, (err, results) => {
                if (err) {
                    return res.status(400).json({
                        success: 0,
                        message: err
                    });
                }
                if (results.length == 0) {
                    return res.status(200).json({
                        success: 0,
                        message: "No Record Found"
                    });
                }
                return res.status(200).json({
                    success: 1,
                    data: results
                });
            });
        });
    },
    gettodayPresentDoctor: (req, res) => {
        gettodayPresentDoctor((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err,
                    data: []
                });
            }

            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found",
                    data: []
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        })
    },
    getDutyplanByDate: (req, res) => {
        const body = req.body;
        getDutyplanByDate(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err,
                    data: []
                });
            }

            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found",
                    data: []
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        })
    },
    createRights: (req, res) => {
        const body = req.body;
        var a1 = body.map((value, index) => {
            return [value.em_id, value.department, value.right_status]
        })
        createRights(a1, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found"
                });
            }
            return res.status(200).json({
                success: 1,
                message: "Data Created Successfully"
            });
        });
    },
    getEmployeeDocDepartments: (req, res) => {
        getEmployeeDocDepartments((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    updateDeptRights: (req, res) => {
        const body = req.body;
        checkEmployeeHasRights(body, (err, results) => {
            const value = JSON.parse(JSON.stringify(results))
            if (Object.keys(value).length === 0) {
                updateDeptRights(body, (err, results) => {
                    if (err) {
                        return res.status(200).json({
                            success: 0,
                            message: err
                        });
                    }

                    if (!results) {
                        return res.status(200).json({
                            success: 1,
                            message: "Record Not Found"
                        });
                    }

                    return res.status(200).json({
                        success: 2,
                        message: "Data Updated Successfully"
                    });
                });
            } else {
                return res.status(200).json({
                    success: 7,
                    message: "Employee Rights Already Exist"
                })
            }
        })
    },
    getEmployeeDepartments: (req, res) => {
        const body = req.body;
        getEmployeeDepartments(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err,
                    data: []
                });
            }

            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found",
                    data: []
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        })
    },
    createDoctorCoff: (req, res) => {
        const body = req.body;
        createDoctorCoff(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found"
                });
            }
            return res.status(200).json({
                success: 2,
                message: "OFF request Submitted Successfully"
            });
        });
    },
    updatePunchMasterLeave: async (req, res) => {
        const body = req.body;
        updatePunchMasterLeave(body).then(results => {
            return res.status(200).json({
                success: 1,
                message: "Leave Request Submitted Successfully"
            });
        }).catch(err => {
            return res.status(200).json({
                success: 0,
                message: "Error Occured , Please Contact HRD / IT"
            });
        })
    },
    getSelectedDateShift: (req, res) => {
        const body = req.body;
        getSelectedDateShift(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (results?.length === 0) {
                return res.status(200).json({
                    success: 2,
                    message: "No Record Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    data: results
                });
            }
        });
    },
    updateDoctorPunchMast: (req, res) => {
        const body = req.body;
        const { em_id, insertArray } = body;
        const result = updateNMCpunch(insertArray)
            .then((r) => {
                logDoctorPunch(em_id, (err, results) => {
                    if (err) {
                        return res.status(200).json({
                            success: 2,
                            message: err
                        });
                    }
                    if (!results) {
                        return res.status(200).json({
                            success: 0,
                            message: "No Results Found"
                        });
                    }
                    return res.status(200).json({
                        success: 1,
                        message: "Punch Updated Successfully"
                    });
                });
            }).catch((e) => {
                return res.status(200).json({
                    success: 0,
                    message: e.sqlMessage
                });
            })
    },
    getDoctorsPunchData: (req, res) => {
        const body = req.body
        getDoctorsPunchData(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getDoctorPunchMaster: (req, res) => {
        const body = req.body
        getDoctorPunchMaster(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getSingleDoctorPunch: (req, res) => {
        const body = req.body
        getSingleDoctorPunch(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getSingleDoctorPunchmast: (req, res) => {
        const body = req.body
        getSingleDoctorPunchmast(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getLeaveRequest: (req, res) => {
        const body = req.body
        getLeaveRequest(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getDoctorCoff: (req, res) => {
        const body = req.body
        getDoctorCoff(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    createAccademicRequest: (req, res) => {
        const body = req.body;
        createAccademicRequest(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            if (results.length == 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No Record Found"
                });
            }

            // Copy files from file_session_id to leave_slno folder
            const newSlno = results.insertId;
            if (newSlno && body.file_session_id) {
                try {
                    const cleanSessionId = String(body.file_session_id).replace(/[^a-zA-Z0-9_-]/g, '_');
                    const srcDir = path.join('D:/DocMeliora/Inteliqo/DoctorLeaveFiles', cleanSessionId);
                    const targetDir = path.join('D:/DocMeliora/Inteliqo/DoctorLeaveFiles', String(newSlno));

                    if (fs.existsSync(srcDir)) {
                        if (!fs.existsSync(targetDir)) {
                            fs.mkdirSync(targetDir, { recursive: true });
                        }
                        const files = fs.readdirSync(srcDir);
                        for (const file of files) {
                            fs.copyFileSync(path.join(srcDir, file), path.join(targetDir, file));
                        }
                    }
                } catch (copyErr) {
                    logger.errorLogger(copyErr);
                }
            }

            return res.status(200).json({
                success: 1,
                message: "Request Submitted Successfully",
                insertId: results.insertId
            });
        });
    },
    getAllCoffRequest: (req, res) => {
        getAllCoffRequest((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    msCoffRejectStatus: (req, res) => {
        const body = req.body;
        msCoffStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "OFF Request Rejected"
                });

            }
        });
    },
    msCoffApproveStatus: (req, res) => {
        const body = req.body;
        updateDoctorLeavePunchMaster(body, (err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 1,
                    message: "Record Not Found"
                });
            }

            msCoffStatus(body, (err, results) => {
                if (err) {
                    logger.errorLogger(err)
                    return res.status(200).json({
                        success: 0,
                        message: err
                    });
                }
                else if (!results) {
                    return res.status(200).json({
                        success: 2,
                        message: "Record Not Found"
                    });
                }
                else {
                    return res.status(200).json({
                        success: 1,
                        message: "OFF Request Rejected"
                    });
                }
            });
        });
    },
    getAllAccademicRequest: (req, res) => {
        getAllAccademicRequest((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    msAccademicRejectStatus: (req, res) => {
        const body = req.body;
        msAccademicStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Accademic/Exam Request Rejected"
                });

            }
        });
    },
    msAccApproveStatus: (req, res) => {
        const body = req.body;
        const { punchmastLeave, tableLeave } = body;
        const result = arrayUpdateDoctorPunchMast(punchmastLeave)
            .then((r) => {
                msAccademicStatus(tableLeave, (err, results) => {
                    if (err) {
                        return res.status(200).json({
                            success: 2,
                            message: err
                        });
                    }
                    if (!results) {
                        return res.status(200).json({
                            success: 0,
                            message: "No Results Found"
                        });
                    }
                    return res.status(200).json({
                        success: 1,
                        message: "Leave Request Approved"
                    });
                });
            }).catch((e) => {
                return res.status(200).json({
                    success: 0,
                    message: e.sqlMessage
                });
            })
    },
    getAllLeaveRequest: (req, res) => {
        getAllLeaveRequest((err, results) => {
            if (err) {
                return res.status(200).json({
                    success: 2,
                    message: err
                });
            }

            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "No Results Found"
                });
            }

            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getDoctorLeaveDetl: (req, res) => {
        const id = req.params.id;
        getDoctorLeaveDetl(id, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (results.length == 0) {
                return res.status(200).json({
                    success: 2,
                    message: "No Record Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    data: results
                });
            }
        });
    },
    msLeaveReqRejectStatus: (req, res) => {
        const body = req.body;
        msLeaveReqStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Leave Request Rejected"
                });
            }
        });
    },
    msLeaveReqApproveStatus: (req, res) => {
        const body = req.body;
        msLeaveReqStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Leave Request Approved"
                });

            }
        });
    },
    hodAccademicStatus: (req, res) => {
        const body = req.body;
        hodAccademicStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Accademic/Exam Request Updated"
                });
            }
        });
    },
    dmsAccademicStatus: (req, res) => {
        const body = req.body;
        dmsAccademicStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Accademic/Exam Request Updated"
                });

            }
        });
    },
    hodCoffStatus: (req, res) => {
        const body = req.body;
        hodCoffStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "OFF Request Updated"
                });
            }
        });
    },
    dmsCoffStatus: (req, res) => {
        const body = req.body;
        dmsCoffStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "OFF Request Updated"
                });
            }
        });
    },
    hodLeaveReqApproveStatus: (req, res) => {
        const body = req.body;
        hodleaveReqStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Leave Request Approved"
                });
            }
        });
    },
    hodLeaveReqrejectStatus: (req, res) => {
        const body = req.body;
        hodleaveReqStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Leave Request Rejected"
                });
            }
        });
    },
    dmsLeaveReqApproveStatus: (req, res) => {
        const body = req.body;
        dmsleavereqStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Leave Request Approved"
                });
            }
        });
    },
    dmsLeaveReqRejectStatus: (req, res) => {
        const body = req.body;
        dmsleavereqStatus(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Leave Request Rejected"
                });
            }
        });
    },
    deleteDoctorLeave: (req, res) => {
        const body = req.body;
        deleteDoctorLeave(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Leave Request Deleted Successfully"
                });
            }
        });
    },
    deleteDoctorCoff: (req, res) => {
        const body = req.body;
        deleteDoctorLeavePunchMaster(body, (err, results) => {
            if (err) {
                logger.errorLogger(err)
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            deleteDoctorCoff(body, (err, results) => {
                if (err) {
                    logger.errorLogger(err);
                    return res.status(200).json({
                        success: 0,
                        message: err
                    });
                }
                else if (!results) {
                    return res.status(200).json({
                        success: 2,
                        message: "Record Not Found"
                    });
                }
                else {
                    return res.status(200).json({
                        success: 1,
                        message: "COFF Request Deleted Successfully"
                    });
                }
            });
        });
    },
    deleteDoctorAccademic: (req, res) => {
        const body = req.body;
        deleteDoctorAccademic(body, (err, results) => {
            if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (!results) {
                return res.status(200).json({
                    success: 2,
                    message: "Record Not Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    message: "Academic Leave Request Deleted Successfully"
                });
            }
        });
    },
    getDoctorAccademic: (req, res) => {
        const body = req.body;
        getDoctorAccademic(body, (err, results) => {
            if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            else if (results?.length === 0) {
                return res.status(200).json({
                    success: 2,
                    message: "No Record Found"
                });
            }
            else {
                return res.status(200).json({
                    success: 1,
                    data: results
                });
            }
        });
    },
    CancelpunchMastLeave: async (req, res) => {
        const body = req.body;
        CancelpunchMastLeave(body).then(results => {
            return res.status(200).json({
                success: 1,
                message: 'Update Successfully'
            });
        }).catch(err => {
            logger.errorLogger(err);
            return res.status(200).json({
                success: 0,
                message: "Error Occured , Please Contact HRD / IT"
            });
        });
    },
    getDoctorLeaveReport: (req, res) => {
        const body = req.body;
        getDoctorLeaveReport(body, (err, results) => {
            if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            if (!results || results.length === 0) {
                return res.status(200).json({
                    success: 2,
                    message: "No Record Found",
                    data: []
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getDoctorCoffReport: (req, res) => {
        const body = req.body;
        getDoctorCoffReport(body, (err, results) => {
            if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            if (!results || results.length === 0) {
                return res.status(200).json({
                    success: 2,
                    message: "No Record Found",
                    data: []
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
    getDoctorAccademicReport: (req, res) => {
        const body = req.body;
        getDoctorAccademicReport(body, (err, results) => {
            if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: err
                });
            }
            if (!results || results.length === 0) {
                return res.status(200).json({
                    success: 2,
                    message: "No Record Found",
                    data: []
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },

    uploadDoctorFiles: (req, res) => {
        uploadDoctorMulter(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                return res.status(200).json({
                    success: 0,
                    message: `Upload error: ${err.message}`
                });
            } else if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: err.message
                });
            }

            if (!req.files || req.files.length === 0) {
                return res.status(200).json({
                    success: 0,
                    message: "No files selected for upload."
                });
            }

            const uploadedFiles = req.files.map((file) => ({
                originalname: file.originalname,
                filename: file.filename,
                size: file.size,
                mimetype: file.mimetype
            }));


                // Emit socket event
        req.io.emit("doctorFilesUploaded", {
            success: 1,
            message: "Files uploaded successfully",
            data: uploadedFiles
        });
            return res.status(200).json({
                success: 1,
                message: "Files uploaded successfully",
                data: uploadedFiles
            });
        });
    },

    getDoctorUploadedFiles: (req, res) => {
        const sessionId = req.params.sessionId;
        const emNo = req.query.em_no;
        if (!sessionId) {
            return res.status(200).json({
                success: 0,
                message: "Session ID required"
            });
        }
        const cleanSessionId = String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '_');
        const baseStorageDir = 'D:/DocMeliora/Inteliqo/DoctorLeaveFiles';
        let folderPath = path.join(baseStorageDir, cleanSessionId);
        let actualSessionId = cleanSessionId;

        // If folder doesn't exist or is empty, try fallback search by em_no if available
        let folderFiles = [];
        try {
            if (fs.existsSync(folderPath)) {
                folderFiles = fs.readdirSync(folderPath);
            }
        } catch (e) {}

        if (folderFiles.length === 0 && fs.existsSync(baseStorageDir)) {
            try {
                const allDirs = fs.readdirSync(baseStorageDir, { withFileTypes: true })
                    .filter(dirent => dirent.isDirectory())
                    .map(dirent => dirent.name);

                if (emNo) {
                    const cleanEmNo = String(emNo).replace(/[^a-zA-Z0-9_-]/g, '_');
                    const matchingDirs = allDirs.filter(d => d.startsWith(`doc_exam_${cleanEmNo}_`));
                    if (matchingDirs.length > 0) {
                        // Sort by mtime descending (most recent first)
                        matchingDirs.sort((a, b) => {
                            const statA = fs.statSync(path.join(baseStorageDir, a));
                            const statB = fs.statSync(path.join(baseStorageDir, b));
                            return statB.mtimeMs - statA.mtimeMs;
                        });

                        for (const dir of matchingDirs) {
                            const checkDir = path.join(baseStorageDir, dir);
                            const fNames = fs.readdirSync(checkDir);
                            if (fNames.length > 0) {
                                // If cleanSessionId was numeric (leave_slno), copy files into targetDir for future instant hits
                                const targetDir = path.join(baseStorageDir, cleanSessionId);
                                if (!fs.existsSync(targetDir)) {
                                    fs.mkdirSync(targetDir, { recursive: true });
                                }
                                for (const f of fNames) {
                                    const srcF = path.join(checkDir, f);
                                    const destF = path.join(targetDir, f);
                                    if (!fs.existsSync(destF)) {
                                        fs.copyFileSync(srcF, destF);
                                    }
                                }
                                folderPath = targetDir;
                                actualSessionId = cleanSessionId;
                                break;
                            }
                        }
                    }
                }
            } catch (fallbackErr) {
                logger.errorLogger(fallbackErr);
            }
        }

        if (!fs.existsSync(folderPath)) {
            return res.status(200).json({
                success: 1,
                data: []
            });
        }

        fs.readdir(folderPath, (err, filenames) => {
            if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: "Error reading uploaded files",
                    data: []
                });
            }

            const fileList = filenames.map((file) => {
                const filePath = path.join(folderPath, file);
                let stat = {};
                try {
                    stat = fs.statSync(filePath);
                } catch (e) {}

                return {
                    filename: file,
                    size: stat.size || 0,
                    createdAt: stat.birthtime || stat.mtime || new Date(),
                    sessionId: actualSessionId,
                    url: `/DoctorsProcess/viewDoctorFile/${actualSessionId}/${encodeURIComponent(file)}`
                };
            });

            return res.status(200).json({
                success: 1,
                data: fileList
            });
        });
    },

    deleteDoctorUploadedFile: (req, res) => {
        const { sessionId, filename } = req.params;
        if (!sessionId || !filename) {
            return res.status(200).json({
                success: 0,
                message: "Session ID and Filename required"
            });
        }
        const cleanSessionId = String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '_');
        const cleanFilename = path.basename(filename);
        const filePath = path.join('D:/DocMeliora/Inteliqo/DoctorLeaveFiles', cleanSessionId, cleanFilename);

        if (fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
                return res.status(200).json({
                    success: 1,
                    message: "File deleted successfully"
                });
            } catch (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: "Failed to delete file"
                });
            }
        } else {
            return res.status(200).json({
                success: 0,
                message: "File not found"
            });
        }
    },

    getDoctorFileView: (req, res) => {
        const { sessionId, filename } = req.params;
        const cleanSessionId = String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '_');
        const cleanFilename = path.basename(filename);
        const baseStorageDir = 'D:/DocMeliora/Inteliqo/DoctorLeaveFiles';
        const filePath = path.join(baseStorageDir, cleanSessionId, cleanFilename);

        if (fs.existsSync(filePath)) {
            return res.sendFile(filePath);
        }

        // Fallback: search across subdirectories in DoctorLeaveFiles
        try {
            if (fs.existsSync(baseStorageDir)) {
                const dirs = fs.readdirSync(baseStorageDir, { withFileTypes: true })
                    .filter(d => d.isDirectory())
                    .map(d => d.name);

                for (const d of dirs) {
                    const candidate = path.join(baseStorageDir, d, cleanFilename);
                    if (fs.existsSync(candidate)) {
                        return res.sendFile(candidate);
                    }
                }
            }
        } catch (searchErr) {
            logger.errorLogger(searchErr);
        }

        return res.status(404).send("File not found");
    },

    downloadDoctorFile: (req, res) => {
        const { sessionId, filename } = req.params;
        const cleanSessionId = String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '_');
        const cleanFilename = path.basename(filename);
        const baseStorageDir = 'D:/DocMeliora/Inteliqo/DoctorLeaveFiles';
        const filePath = path.join(baseStorageDir, cleanSessionId, cleanFilename);

        if (fs.existsSync(filePath)) {
            return res.download(filePath, cleanFilename);
        }

        // Fallback: search across subdirectories in DoctorLeaveFiles
        try {
            if (fs.existsSync(baseStorageDir)) {
                const dirs = fs.readdirSync(baseStorageDir, { withFileTypes: true })
                    .filter(d => d.isDirectory())
                    .map(d => d.name);

                for (const d of dirs) {
                    const candidate = path.join(baseStorageDir, d, cleanFilename);
                    if (fs.existsSync(candidate)) {
                        return res.download(candidate, cleanFilename);
                    }
                }
            }
        } catch (searchErr) {
            logger.errorLogger(searchErr);
        }

        return res.status(404).send("File not found");
    },

    createRemark: (req, res) => {
        const body = req.body;
        if (!Array.isArray(body) || body.length === 0) {
            return res.status(200).json({
                success: 0,
                message: "No Remark Data Found"
            });
        }

        const remarkValues = body.map((value) => [
            value.em_no ?? value.doctor_emno ?? null,
            value.em_id ?? value.emp_id ?? value.doctor_emid ?? null,
            value.duty_date ?? value.doctor_dutyday ?? null,
            value.shift_id ?? value.duty_shift ?? null,
            value.remarks ?? value.duty_remark ?? '',
            value.create_user ?? null,
            value.update_user ?? value.create_user ?? null
        ]);

        createRemark(remarkValues, (err, results) => {
            if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: err.sqlMessage || err.message || err
                });
            }
            if (!results) {
                return res.status(200).json({
                    success: 0,
                    message: "Failed to Save OPD Remarks"
                });
            }
            return res.status(200).json({
                success: 1,
                message: "OPD Remarks Submitted Successfully"
            });
        });
    },

    getOpdRemarksByDate: (req, res) => {
        const body = req.body;
        if (!body || !body.duty_date) {
            return res.status(200).json({
                success: 0,
                message: "Duty Date is required",
                data: []
            });
        }

        getOpdRemarksByDate(body, (err, results) => {
            if (err) {
                logger.errorLogger(err);
                return res.status(200).json({
                    success: 0,
                    message: err.sqlMessage || err.message || err,
                    data: []
                });
            }
            if (!results || results.length === 0) {
                return res.status(200).json({
                    success: 2,
                    message: "No Remarks Found",
                    data: []
                });
            }
            return res.status(200).json({
                success: 1,
                data: results
            });
        });
    },
}