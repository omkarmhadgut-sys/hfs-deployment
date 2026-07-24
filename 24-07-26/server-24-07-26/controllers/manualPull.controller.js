const manualPullService = require("../services/manualPull.service");

const getAvailableCases = async (req, res) => {
  try {
    const {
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
    } = req.query;

    const result = await manualPullService.getAvailableCases({
      page: Number(page),
      limit: Number(limit),
      search,
      loanNo,
      customerName,
      product,
      processingStage,
      botStatus,
      processingStatus,
      fromDate,
      toDate,
    });

    return res.status(200).json({
      success: true,
      message: "Available cases fetched successfully",
      data: result,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getArchiveCases = async (req, res) => {
  try {
    const {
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
      sortBy,
      sortOrder,
    } = req.query;

    const result = await manualPullService.getArchiveCases({
      page: Number(page),
      limit: Number(limit),
      search,
      loanNo,
      customerName,
      product,
      processingStage,
      botStatus,
      processingStatus,
      fromDate,
      toDate,
      sortBy,
      sortOrder,
    });

    return res.status(200).json({
      success: true,
      message: "Available cases fetched successfully",
      data: result,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getProcessingStages = async (req, res) => {
  try {
    const stages = await manualPullService.getProcessingStages();
    return res.status(200).json({
      success: true,
      data: stages,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const pullCase = async (req, res) => {
  try {
    console.log({ req });
    const { case_id } = req.body;

    if (!case_id) {
      return res.status(400).json({
        success: false,
        message: "case_id is required",
      });
    }

    const result = await manualPullService.pullCase(case_id, req.user);

    return res.status(201).json({
      success: true,
      message: "Case pulled successfully",
      data: result,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getMyWorklist = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      loanNo,
      customerName,
      createdBy,
      manualStatus,
      stage,
      fromDate,
      toDate,
    } = req.query;

    const result = await manualPullService.getMyWorklist({
      user: req?.user || { username: "test" },
      page: Number(page),
      limit: Number(limit),
      search,
      loanNo,
      customerName,
      createdBy,
      manualStatus,
      stage,
      fromDate,
      toDate,
    });

    return res.status(200).json({
      success: true,
      message: "Worklist fetched successfully",
      data: result,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAvailableCases,
  pullCase,
  getMyWorklist,
  getArchiveCases,
  getProcessingStages,
};
