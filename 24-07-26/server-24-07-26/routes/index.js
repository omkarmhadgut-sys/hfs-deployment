const express = require("express");
const router = express.Router();

// Mount all route modules
router.use("/auth", require("./auth.routes"));

// Manual Pull
router.use("/manual-pull", require("./manualPull.routes"));

router.use("/users", require("./user.routes"));

router.use("/dashboard", require("./dashboard.routes"));

module.exports = router;
