const express = require("express");
const router = express.Router();
const expenseController = require("../controllers/expenseController");
const userAuth = require("../middleware/userAuth");

router.post("/expenses",userAuth, expenseController.addExpense);
router.get("/expenses", userAuth, expenseController.getExpenses);
router.put("/expenses/:id", userAuth, expenseController.updateExpense);
router.delete("/expenses/:id", userAuth, expenseController.deleteExpense);

module.exports = router;
