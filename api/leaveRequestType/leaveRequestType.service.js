const pool = require('../../config/database');

module.exports = {
    create: (data, callBack) => {
        pool.query(
            `INSERT INTO hrm_leave_request_type (lrequest_type,lrequest_short,lrequest_status,create_user)
            VALUES (?,?,?,?)`,
            [
                data.lrequest_type,
                data.lrequest_short,
                data.lrequest_status,
                data.create_user,
            ],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error);
                }
                return callBack(null, results);
            }
        )
    },
    update: (data, callBack) => {
        pool.query(
            `UPDATE hrm_leave_request_type
                SET lrequest_type = ?,
                lrequest_short=?,
                lrequest_status = ?,
                    edit_user = ?
                WHERE lrequest_slno = ?`,
            [
                data.lrequest_type,
                data.lrequest_short,
                data.lrequest_status,
                data.edit_user,
                data.lrequest_slno
            ],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error);
                }
                return callBack(null, results);
            }
        )
    },
    checkInsertVal: (data, callBack) => {
        pool.query(
            `SELECT lrequest_type,
            lrequest_status
                FROM hrm_leave_request_type
                WHERE lrequest_type = ?`,
            [
                data.lrequest_type,
            ],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error)
                }
                return callBack(null, results)
            }
        )
    },
    checkUpdateVal: (data, callBack) => {
        pool.query(
            `SELECT lrequest_type,               
                lrequest_slno
                FROM hrm_leave_request_type
                WHERE lrequest_type = ?  AND lrequest_slno != ?`,
            [
                data.lrequest_type,
                data.lrequest_slno
            ],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error)
                }
                return callBack(null, results)
            }
        )
    },
    deleteByID: (data, callBack) => {
        pool.query(
            `UPDATE hrm_leave_request_type SET lrequest_status = 0 WHERE lrequest_slno = ?`,
            [
                data.lrequest_slno
            ],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error);
                }
                return callBack(null, results);
            }
        )
    },
    getData: (callBack) => {
        pool.query(
            `SELECT 
            lrequest_slno,
             lrequest_type,
             lrequest_short,
             lrequest_status,
                if(lrequest_status = 1 ,'Yes','No')status
            FROM hrm_leave_request_type `,
            [],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error);
                }
                return callBack(null, results);
            }
        )
    },
    getDataById: (id, callBack) => {
        pool.query(
            `SELECT 
            lrequest_slno,
                lrequest_type,
                lrequest_short,
                lrequest_status
            FROM hrm_leave_request_type
            WHERE lrequest_slno = ?`,
            [
                id
            ],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error);
                }
                return callBack(null, results);
            }
        )
    },
    getSelect: (callBack) => {
        pool.query(
            `SELECT 	
            lrequest_slno,
            lrequest_short,
            lrequest_type
            FROM hrm_leave_request_type
            WHERE lrequest_status = 1`,
            [],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error);
                }
                return callBack(null, results);
            }
        )
    },
    // emplv_list: (data, callBack) => {
    //     pool.query(
    //         `call GET_LEAVEDETL(?)`,
    //         [data],
    //         (error, results, feilds) => {
    //             if (error) {
    //                 return callBack(error);
    //             }
    //             return callBack(null, results);
    //         }
    //     )
    // },
    emplv_list: (data, callBack) => {
        const emId = typeof data === 'object' && data !== null ? (data.em_id ?? data.emId ?? data.id) : data;
        const rawYear = typeof data === 'object' && data !== null ? (data.leaveYear ?? data.leaveyear) : null;
        const leaveYear = rawYear ? String(rawYear).trim().slice(0, 4) : null;

        pool.query(
            `SELECT 
    'NATIONAL HOLIDAY' typeleve,
    IFNULL(SUM(hl_lv_allowed), 0) allowed,
    IFNULL(SUM(hl_lv_credit), 0) credited,
    IFNULL(SUM(hl_lv_taken), 0) taken,
    IFNULL(SUM(hl_lv_credit - hl_lv_taken - hl_lv_tkn_status),
            0) balance,
    IFNULL(SUM(hl_lv_tkn_status), 0) req,
    IFNULL(hrm_yearly_holiday_list.lvetype_slno, 0) type
FROM
    hrm_leave_holiday
        LEFT JOIN
    hrm_yearly_holiday_list ON hrm_yearly_holiday_list.hld_slno = hrm_leave_holiday.hd_slno
        LEFT JOIN
    hrm_emp_master ON hrm_emp_master.em_id = hrm_leave_holiday.em_id
WHERE
    lvetype_slno = 3
        AND ((hrm_leave_holiday.special_type = 3
        && holiday_type = 1)
        OR ((hrm_leave_holiday.special_type = 2
        || hrm_leave_holiday.special_type = 3)
        && holiday_type = 2))
        AND YEAR(hl_lv_year) = ?
        AND hrm_leave_holiday.em_id = ?
        AND hl_lv_active = 0 
UNION ALL SELECT 
    'FESTIVAL LEAVE' typeleve,
    IFNULL(SUM(hl_lv_allowed), 0) allowed,
    IFNULL(SUM(hl_lv_credit), 0) credited,
    IFNULL(SUM(hl_lv_taken), 0) taken,
    IFNULL(SUM(hl_lv_credit - hl_lv_taken - hl_lv_tkn_status),
            0) balance,
    IFNULL(SUM(hl_lv_tkn_status), 0) req,
    IFNULL(hrm_yearly_holiday_list.lvetype_slno, 0) type
FROM
    hrm_leave_holiday
        LEFT JOIN
    hrm_yearly_holiday_list ON hrm_yearly_holiday_list.hld_slno = hrm_leave_holiday.hd_slno
        LEFT JOIN
    hrm_emp_master ON hrm_emp_master.em_id = hrm_leave_holiday.em_id
WHERE
    lvetype_slno = 4
        AND ((hrm_leave_holiday.special_type = 3
        && holiday_type = 1)
        OR ((hrm_leave_holiday.special_type = 2
        || hrm_leave_holiday.special_type = 3)
        && holiday_type = 2))
        AND YEAR(hl_lv_year) = ?
        AND hrm_leave_holiday.em_id = ?
        AND hl_lv_active = 0 
UNION ALL SELECT 
    'CASUAL LEAVE' typeleve,
    IFNULL(SUM(cl_lv_allowed), 0) allowed,
    IFNULL(SUM(cl_lv_credit), 0) credited,
    IFNULL(SUM(cl_lv_taken), 0) taken,
    IFNULL(SUM(cl_lv_credit - cl_lv_taken - hl_lv_tkn_status),
            0) balance,
    IFNULL(SUM(hl_lv_tkn_status), 0) req,
    1 type
FROM
    hrm_leave_cl
WHERE
    YEAR(cl_lv_year) = ?
        AND em_id = ?
        AND cl_lv_active = 0 
UNION ALL SELECT 
    'EARN LEAVE' typeleve,
    IFNULL(SUM(ernlv_allowed), 0) allowed,
    IFNULL(SUM(ernlv_credit), 0) credited,
    IFNULL(SUM(ernlv_taken), 0) taken,
    IFNULL(SUM(ernlv_credit - ernlv_taken - hl_lv_tkn_status),
            0) balance,
    IFNULL(SUM(hl_lv_tkn_status), 0) req,
    8 type
FROM
    hrm_leave_earnlv
WHERE
    credit_year = ?
        AND em_id = ?
        AND earn_lv_active = 0 
UNION ALL SELECT 
    'COMPANSATORY OFF' typeleve,
    IFNULL(SUM(credited), 0) allowed,
    IFNULL(SUM(credited), 0) credited,
    IFNULL(SUM(taken), 0) taken,
    IFNULL(SUM(credited - taken - hl_lv_tkn_status),
            0) balance,
    IFNULL(SUM(hl_lv_tkn_status), 0) req,
    IFNULL(lvetype_slno, 0) type
FROM
    hrm_leave_calculated
WHERE
    YEAR(credited_date) = ?
        AND emp_id = ? 
UNION ALL SELECT 
    hrm_leave_type.lvetype_desc typeleve,
    hrm_leave_common.cmn_lv_allowed allowed,
    hrm_leave_common.cmn_lv_allowed credited,
    hrm_leave_common.cmn_lv_taken taken,
    hrm_leave_common.cmn_lv_balance balance,
    0 req,
    IFNULL(hrm_leave_common.llvetype_slno, 0) type
FROM
    hrm_leave_common
        LEFT JOIN
    hrm_leave_type ON hrm_leave_type.lvetype_slno = hrm_leave_common.llvetype_slno
WHERE
    hrm_leave_common.em_id = ?
        AND YEAR(hrm_leave_common.cmn_lv_year) = ?
        AND cmn_status = 0;`,
            [
                leaveYear, emId,
                leaveYear, emId,
                leaveYear, emId,
                leaveYear, emId,
                leaveYear, emId,
                emId, leaveYear
            ],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error);
                }
                return callBack(null, results);
            }
        )
    },
    employeeCommonLveType: (no, callBack) => {
        pool.query(
            `SELECT 
                C.hrm_lv_cmn,
                C.llvetype_slno, 
                L.lvetype_desc,
                C.cmn_lv_allowed, 
                C.cmn_lv_taken, 
                C.cmn_lv_balance 
            FROM hrm_leave_common C
            LEFT JOIN hrm_leave_type L ON C.llvetype_slno = L.lvetype_slno 
            WHERE C.em_no = ? AND C.cmn_status = 0 AND year(cmn_lv_year) = year(curdate())`,
            [no],
            (error, results, feilds) => {
                if (error) {
                    return callBack(error);
                }
                return callBack(null, results);
            }
        )
    },
}