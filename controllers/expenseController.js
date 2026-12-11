const Expense = require("../models/Expense");
const mongoose = require("mongoose");

//create Expence(POST)
const addExpense = async (req, res) => {
  try {
    console.log("Request body:", req.body);

    const { amount, description, category } = req.body;

    // console.log("userId:", userId);
    const userId = req.user._id;

    const newExpense = await Expense.create({
      amount,
      description,
      category,
      userId,
    });

    res.status(201).json({
      success: true,
      expense: newExpense,
    });
  } catch (error) {
    console.error("Add expense error:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

//get All expence (GET)
const getExpenses = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5; // Fixed 5 items per page
    const offset = (page - 1) * limit;

    const [expenses, count] = await Promise.all([
      Expense.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .lean({ virtuals: true }),
      Expense.countDocuments({ userId: req.user._id }),
    ]);

    const totalPages = Math.ceil(count / limit);

    return res.status(200).json({
      expenses,
      currentPage: page,
      totalPages: totalPages,
      totalExpenses: count,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    });
  } catch (error) {
    console.error("Pagination Error:", error);
    return res.status(500).json({ message: "Failed to fetch expenses" });
  }
};

//update all expense
const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, description, category } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid expense id" });
    }

    const expense = await Expense.findOne({ _id: id, userId: req.user._id });
    if (!expense) {
      return res
        .status(404)
        .json({ success: false, message: "Expense not found" });
    }

    expense.amount = amount;
    expense.description = description;
    expense.category = category;
    await expense.save();

    res.status(200).json({ success: true, expense });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

//delete expense
const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid expense id" });
    }

    const deletedExpense = await Expense.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!deletedExpense) {
      return res
        .status(404)
        .json({ success: false, message: "Expense not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  addExpense,
  updateExpense,
  getExpenses,
  deleteExpense,
};
