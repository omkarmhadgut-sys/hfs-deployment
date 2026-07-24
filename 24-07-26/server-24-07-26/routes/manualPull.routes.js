const router = require("express").Router();

const manualPullController = require("../controllers/manualPull.controller");

router.get("/available-cases", manualPullController.getAvailableCases);
router.get("/archive-cases", manualPullController.getArchiveCases);
router.post(
  "/pull-case",
  //   authenticate,
  manualPullController.pullCase
);

router.get(
  "/worklist",
  //   authenticate,
  manualPullController.getMyWorklist
);

router.get("/processing-stages", manualPullController.getProcessingStages);

module.exports = router;
