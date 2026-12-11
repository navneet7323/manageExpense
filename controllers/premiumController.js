const Expense = require("../models/Expense");

// ======================================================
// GET LEADERBOARD
// ======================================================

const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Expense.aggregate([
      {
        $group: {
          _id: "$userId",
          totalExpense: { $sum: "$amount" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "User",
        },
      },
      { $unwind: "$User" },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          totalExpense: 1,
          User: {
            id: "$User._id",
            name: "$User.name",
          },
        },
      },
      { $sort: { totalExpense: -1 } },
    ]);

    res.status(200).json({
      success: true,
      leaderboard,
    });
  } catch (error) {
    console.error("Leaderboard error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch leaderboard",
      error: error.message,
    });
  }
};

module.exports = {
  getLeaderboard,
};
