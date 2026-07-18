const express = require("express");

const router = express.Router();

const {
  borrowBook,
  returnBook,
  getUserBorrowHistory,
  getAllBorrowRecords,
} = require("../controllers/borrowController");

// Borrow Book
router.post("/borrow", borrowBook);

// Return Book
router.post("/return", returnBook);

// User Borrow History
router.get("/user", getUserBorrowHistory);

// All Borrow Records
router.get("/all", getAllBorrowRecords);

module.exports = router;