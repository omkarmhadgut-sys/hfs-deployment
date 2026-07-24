const {
  DisbursementMainProcessing,
  AuditManualPull,
  DisbursementMainProcessingArchive,
} = require("../models");
const { sequelize } = require("../config/database");
const { Op, literal } = require("sequelize");

const getAvailableCases = async ({
  page = 1,
  limit = 10,
  search = "",
  loanNo,
  customerName,
  product,
  processingStage,
  botStatus,
  processingStatus,
  fromDate,
  toDate,
}) => {
  const offset = (page - 1) * limit;

  const whereClause = {};

  if (botStatus) {
    whereClause.Bot_Status = botStatus;
  }

  if (processingStatus) {
    whereClause.Processing_Status = processingStatus;
  }

  if (processingStage) {
    whereClause.Processing_Stage = processingStage;
  }

  if (loanNo) {
    whereClause.Loan_No = {
      [Op.like]: `%${loanNo}%`,
    };
  }

  if (customerName) {
    whereClause.Customer_Name = {
      [Op.like]: `%${customerName}%`,
    };
  }

  if (product) {
    whereClause.Product = {
      [Op.like]: `%${product}%`,
    };
  }

  if (fromDate && toDate) {
    whereClause.Record_Insertion_Date = {
      [Op.between]: [new Date(fromDate), new Date(toDate)],
    };
  }

  if (search) {
    whereClause[Op.or] = [
      {
        Loan_No: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        Customer_Name: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        Product: {
          [Op.like]: `%${search}%`,
        },
      },
    ];
  }

  // const { rows, count } = await DisbursementMainProcessing.findAndCountAll({
  //   where: whereClause,
  //   limit,
  //   offset,
  //   order: [["Record_Insertion_Date", "DESC"]],
  // });

  const { rows, count } = await DisbursementMainProcessing.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: AuditManualPull,
        as: "manualPull",
        required: false,
        attributes: [
          "id",
          "Loan_No",
          "unassigned_status",
          "ready_for_unassigned_at",
          "created_by",
          "created_at",
        ],
      },
    ],
    attributes: [
      "Loan_No",
      // "Customer_Name",
      "Product",
      // "Sub_Product",
      "Scheme",
      // "Bot_Scheme_Code",
      "Processing_Stage",
      // "Processing_Sub_Stage",
      // ["Bot_Status", "Processing_Status"],
      "Bot_Status",
      "Processing_Status",
      "TAT",
      // "BotId_Execution",
      // "Record_Insertion_Date",
      // "Record_Completion_Date",
      // "To_Mail_Id",
      // "Cc_Mail_ID",
      ["Failure_Reason", "Remarks"],
      // "Sub_Scheme",
      // ["NumberOfRetry", "Number_Of_Retry"],
    ],
    limit,
    offset,
    order: [["Record_Insertion_Date", "DESC"]],
  });

  return {
    total: count,
    page,
    limit,
    data: rows,
  };
  const formattedData = rows.map((row) => {
    // const latestPull =
    //   row.manualPulls?.length > 0
    //     ? row.manualPulls.sort(
    //         (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    //       )[0]
    //     : null;
    // return {
    //   ...row.toJSON(),
    //   isPulled: !!latestPull,
    //   pulledBy: latestPull?.created_by || null,
    //   pulledAt: latestPull?.createdAt || null,
    // };
    // return {
    //   ...row.toJSON(),
    //   isPulled: !!row.manualPull,
    //   pulledBy: row.manualPull?.created_by,
    //   pulledAt: row.manualPull?.createdAt,
    // };
  });

  // return {
  //   total: count,
  //   page,
  //   limit,
  //   data: formattedData,
  // };
};

const getArchiveCases = async ({
  page = 1,
  limit = 10,
  search = "",
  loanNo,
  customerName,
  product,
  processingStage,
  botStatus,
  processingStatus,
  fromDate,
  toDate,
  sortBy = "Record_Insertion_Date",
  sortOrder = "DESC",
}) => {
  const offset = (page - 1) * limit;
  const whereClause = {};

  if (processingStage) {
    whereClause.Processing_Stage = processingStage;
  }

  if (processingStatus) {
    whereClause.Processing_Status = processingStatus;
  }

  if (botStatus) {
    whereClause.Bot_Status = botStatus;
  }

  if (loanNo) {
    whereClause.Loan_No = { [Op.like]: `%${loanNo}%` };
  }

  if (customerName) {
    whereClause.Customer_Name = { [Op.like]: `%${customerName}%` };
  }

  if (product) {
    whereClause.Product = { [Op.like]: `%${product}%` };
  }

  // --- FIXED DATE RANGE USING EXPLICIT SQL SERVER CONVERT STYLE 120 ---
  if (fromDate || toDate) {
    const conditions = [];

    if (fromDate) {
      // Style 120 guarantees yyyy-mm-dd hh:mi:ss parsing regardless of SQL Server language/locale config
      conditions.push(
        `[DisbursementMainProcessingArchive].[Record_Insertion_Date] >= CONVERT(DATETIME, '${fromDate} 00:00:00', 120)`
      );
    }

    if (toDate) {
      conditions.push(
        `[DisbursementMainProcessingArchive].[Record_Insertion_Date] <= CONVERT(DATETIME, '${toDate} 23:59:59', 120)`
      );
    }

    if (conditions.length > 0) {
      whereClause[Op.and] = conditions.map((cond) => literal(cond));
    }
  }

  if (search) {
    whereClause[Op.or] = [
      { Loan_No: { [Op.like]: `%${search}%` } },
      { Customer_Name: { [Op.like]: `%${search}%` } },
      { Product: { [Op.like]: `%${search}%` } },
    ];
  }

  const allowedSortColumns = [
    "Record_Insertion_Date",
    "Record_Completion_Date",
    "TAT",
    "Loan_No",
    "Product",
    "Scheme",
  ];
  const finalSortBy = allowedSortColumns.includes(sortBy)
    ? sortBy
    : "Record_Insertion_Date";
  const finalSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase())
    ? sortOrder.toUpperCase()
    : "DESC";

  const { rows, count } =
    await DisbursementMainProcessingArchive.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: AuditManualPull,
          as: "manualPull",
          required: false,
          attributes: [
            "id",
            "Loan_No",
            "unassigned_status",
            "ready_for_unassigned_at",
            "created_by",
            "created_at",
          ],
        },
      ],
      attributes: [
        "Loan_No",
        "Customer_Name",
        "Product",
        "Scheme",
        "Processing_Stage",
        "Bot_Status",
        "Processing_Status",
        "TAT",
        "Record_Insertion_Date",
        "Record_Completion_Date",
      ],
      limit,
      offset,
      order: [[finalSortBy, finalSortOrder]],
    });

  return {
    total: count,
    page,
    limit,
    data: rows,
  };
};

// const getArchiveCases = async ({
//   page = 1,
//   limit = 10,
//   search = "",
//   loanNo,
//   customerName,
//   product,
//   botStatus,
//   processingStatus,
//   fromDate,
//   toDate,
// }) => {
//   const offset = (page - 1) * limit;

//   const whereClause = {};

//   if (processingStatus) {
//     whereClause.Processing_Status = processingStatus;
//   }

//   if (loanNo) {
//     whereClause.Loan_No = {
//       [Op.like]: `%${loanNo}%`,
//     };
//   }

//   if (customerName) {
//     whereClause.Customer_Name = {
//       [Op.like]: `%${customerName}%`,
//     };
//   }

//   if (product) {
//     whereClause.Product = {
//       [Op.like]: `%${product}%`,
//     };
//   }

//   if (fromDate && toDate) {
//     whereClause.Record_Insertion_Date = {
//       [Op.between]: [new Date(fromDate), new Date(toDate)],
//     };
//   }

//   if (search) {
//     whereClause[Op.or] = [
//       {
//         Loan_No: {
//           [Op.like]: `%${search}%`,
//         },
//       },
//       {
//         Customer_Name: {
//           [Op.like]: `%${search}%`,
//         },
//       },
//       {
//         Product: {
//           [Op.like]: `%${search}%`,
//         },
//       },
//     ];
//   }

//   const { rows, count } =
//     await DisbursementMainProcessingArchive.findAndCountAll({
//       where: whereClause,
//       include: [
//         {
//           model: AuditManualPull,
//           as: "manualPull",
//           required: false,
//           attributes: [
//             "id",
//             "Loan_No",
//             "unassigned_status",
//             "ready_for_unassigned_at",
//             "created_by",
//             "created_at",
//           ],
//         },
//       ],
//       attributes: [
//         "Loan_No",
//         // "Customer_Name",
//         "Product",
//         // "Sub_Product",
//         "Scheme",
//         // "Bot_Scheme_Code",
//         "Processing_Stage",
//         // "Processing_Sub_Stage",
//         // ["Bot_Status", "Processing_Status"],
//         "Bot_Status",
//         "Processing_Status",
//         "TAT",
//         // "BotId_Execution",
//         "Record_Insertion_Date",
//         "Record_Completion_Date",
//         // "To_Mail_Id",
//         // "Cc_Mail_ID",
//         // "Failure_Reason",
//         // "Sub_Scheme",
//         // ["NumberOfRetry", "Number_Of_Retry"],
//       ],
//       limit,
//       offset,
//       order: [["Record_Insertion_Date", "DESC"]],
//     });

//   return {
//     total: count,
//     page,
//     limit,
//     data: rows,
//   };
// };

// const pullCase = async (caseId, user) => {
//   // const transaction = await sequelize.transaction();
//   try {
//     // Check if already pulled
//     const existingCase = await AuditManualPull.findOne({
//       where: {
//         case_id: caseId,
//         isActive: true,
//       },
//     });

//     if (existingCase) {
//       throw new Error("Case already pulled");
//     }

//     // Find case in main table
//     const caseData = await DisbursementMainProcessing.findOne(
//       {
//         where: {
//           Loan_No: caseId,
//         },
//       }
//       // { transaction }
//     );

//     if (!caseData) {
//       throw new Error("Case not found");
//     }

//     const formatToMssqlDateTime = (dateVal) => {
//       if (!dateVal) return null;
//       // Converts to 'YYYY-MM-DD THH:mm:ss.sss' and drops the 'Z' or offset
//       return new Date(dateVal).toISOString().slice(0, 23);
//     };

//     const record = caseData.get({ plain: true });

//     // const auditRecord = await AuditManualPull.create({
//     //   case_id: caseId,

//     //   ...record,

//     //   Stage: "Manual Pull",
//     //   Manual_Status: "Pulled",

//     //   created_by: user?.username || user?.user_name || "test",
//     //   updated_by: user?.username || user?.user_name || "test",
//     // });

//     const auditRecord = await AuditManualPull.create({
//       case_id: caseId,

//       ...record,

//       // Explicitly format the older DATETIME fields to drop timezone suffixes
//       Record_Insertion_Date: record?.Record_Insertion_Date
//         ? formatToMssqlDateTime(record.Record_Insertion_Date)
//         : null,
//       Record_Completion_Date: record?.Record_Insertion_Date
//         ? formatToMssqlDateTime(record.Record_Completion_Date)
//         : null,

//       created_at: new Date(),
//       updated_at: new Date(),

//       Stage: "Manual Pull",
//       Manual_Status: "Pulled",

//       created_by: user?.username || "test",
//       updated_by: user?.username || "test",
//     });

//     // await transaction.commit();

//     return auditRecord;
//   } catch (error) {
//     // await transaction.rollback();
//     throw error;
//   }
// };

const pullCase = async (caseId, user) => {
  try {
    // Check if already pulled
    const existingCase = await AuditManualPull.findOne({
      where: {
        case_id: caseId,
        isActive: true,
      },
    });

    if (existingCase) {
      throw new Error("Case already pulled");
    }

    // Find case in main table
    const caseData = await DisbursementMainProcessing.findOne({
      where: {
        Loan_No: caseId,
      },
    });

    if (!caseData) {
      throw new Error("Case not found");
    }

    const formatToMssqlDateTime = (dateVal) => {
      if (!dateVal) return null;
      // Returns a clean 'YYYY-MM-DD HH:mm:ss.sss' string
      return new Date(dateVal).toISOString().slice(0, 23).replace("T", " ");
    };

    const record = caseData.get({ plain: true });

    // Clean up the dates into completely standard strings or null
    const insertionDateStr = formatToMssqlDateTime(
      record.Record_Insertion_Date
    );
    const completionDateStr = formatToMssqlDateTime(
      record.Record_Completion_Date
    );

    // Extract fields we want to override from the spread operator
    const { Record_Insertion_Date, Record_Completion_Date, ...cleanRecord } =
      record;

    const userRequestedAt = new Date(
      new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      })
    );

    const getIndianDateTimeString = () => {
      const now = new Date();

      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).formatToParts(now);

      const get = (type) => parts.find((part) => part.type === type)?.value;

      return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get(
        "minute"
      )}:${get("second")}`;
    };

    const userRequestedAtIST = getIndianDateTimeString();

    const auditRecord = await AuditManualPull.create({
      ...cleanRecord,
      case_id: caseId,

      // Pass raw string data wrapped in sequelize.literal to force bypass date casting
      Record_Insertion_Date: insertionDateStr
        ? sequelize.literal(`'${insertionDateStr}'`)
        : null,
      Record_Completion_Date: completionDateStr
        ? sequelize.literal(`'${completionDateStr}'`)
        : null,

      // user_requested_at: new Date(),
      user_requested_at: sequelize.literal(`'${userRequestedAtIST}'`),

      // Stage: "Manual Pull",
      unassigned_status: "Requested for manual process",
      Manual_Status: "Pulled",

      created_by: user?.user_id || "test",
      updated_by: user?.user_id || "test",
    });

    return auditRecord;
  } catch (error) {
    throw error;
  }
};

const getMyWorklist = async ({
  user,
  page = 1,
  limit = 10,
  search = "",
  loanNo,
  createdBy,
  customerName,
  manualStatus,
  stage,
  fromDate,
  toDate,
}) => {
  const offset = (page - 1) * limit;

  const whereClause = {
    // created_by: user?.user_id || "",
    isActive: true,
  };

  if (createdBy) {
    whereClause.created_by = {
      [Op.like]: `%${createdBy}%`,
    };
  }

  if (manualStatus) {
    whereClause.Manual_Status = manualStatus;
  }

  if (stage) {
    whereClause.Stage = stage;
  }

  if (loanNo) {
    whereClause.Loan_No = {
      [Op.like]: `%${loanNo}%`,
    };
  }

  if (customerName) {
    whereClause.Customer_Name = {
      [Op.like]: `%${customerName}%`,
    };
  }

  if (fromDate || toDate) {
    const conditions = [];

    if (fromDate) {
      conditions.push(
        `[AuditManualPull].[unassigned_at] >= CONVERT(DATETIME, '${fromDate} 00:00:00', 120)`
      );
    }

    if (toDate) {
      conditions.push(
        `[AuditManualPull].[unassigned_at] <= CONVERT(DATETIME, '${toDate} 23:59:59', 120)`
      );
    }

    if (conditions.length > 0) {
      whereClause[Op.and] = conditions.map((cond) => literal(cond));
    }
  }

  if (search) {
    whereClause[Op.or] = [
      {
        case_id: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        Loan_No: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        Customer_Name: {
          [Op.like]: `%${search}%`,
        },
      },
    ];
  }

  const { rows, count } = await AuditManualPull.findAndCountAll({
    where: whereClause,
    limit,
    offset,
    order: [["created_at", "DESC"]],
  });

  return {
    total: count,
    page,
    limit,
    data: rows,
  };
};

const getProcessingStages = async () => {
  try {
    const mainStages = await DisbursementMainProcessing.findAll({
      attributes: [
        [
          sequelize.fn("DISTINCT", sequelize.col("Processing_Stage")),
          "Processing_Stage",
        ],
      ],
      where: {
        Processing_Stage: { [Op.ne]: null },
      },
      raw: true,
    });

    const archiveStages = await DisbursementMainProcessingArchive.findAll({
      attributes: [
        [
          sequelize.fn("DISTINCT", sequelize.col("Processing_Stage")),
          "Processing_Stage",
        ],
      ],
      where: {
        Processing_Stage: { [Op.ne]: null },
      },
      raw: true,
    });

    const allStages = new Set([
      ...mainStages.map((s) => s.Processing_Stage),
      ...archiveStages.map((s) => s.Processing_Stage),
    ]);

    return Array.from(allStages).filter(Boolean);
  } catch (error) {
    console.error("Error fetching processing stages:", error);
    return [];
  }
};

module.exports = {
  getAvailableCases,
  pullCase,
  getMyWorklist,
  getArchiveCases,
  getProcessingStages,
};
