const BorrowRecord = require("../models/BorrowRecord");
const User = require("../models/User");
const Book = require("../models/Book");

const BORROW_LIMIT = 3;

// Borrow Book
const borrowBook = async (req, res) => {
  try {
    const { userId, bookId } = req.body;

    // Validate
    if (!userId || !bookId) {
      return res.status(400).json({
        message: "userId and bookId are required",
      });
    }

    // Check user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check book
    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    // Check availability
    if (book.availableCopies <= 0) {
      return res.status(400).json({
        message: "Book is not available",
      });
    }

    // Borrow limit
    const activeBorrows = await BorrowRecord.countDocuments({
      user: userId,
      status: "borrowed",
    });

    if (activeBorrows >= BORROW_LIMIT) {
      return res.status(400).json({
        message: "Borrow limit reached (Maximum 3 books)",
      });
    }

    // Already borrowed
    const existingBorrow = await BorrowRecord.findOne({
      user: userId,
      book: bookId,
      status: "borrowed",
    });

    if (existingBorrow) {
      return res.status(400).json({
        message: "User already borrowed this book",
      });
    }

    // Update available copies
    book.availableCopies -= 1;
    await book.save();

    // Create borrow record
    const record = await BorrowRecord.create({
      user: userId,
      book: bookId,
    });

    res.status(201).json({
      message: "Book borrowed successfully",
      record,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Return Book
const returnBook = async (req, res) => {
  try {
    const { userId, bookId } = req.body;

    if (!userId || !bookId) {
      return res.status(400).json({
        message: "userId and bookId are required",
      });
    }

    const record = await BorrowRecord.findOne({
      user: userId,
      book: bookId,
      status: "borrowed",
    });

    if (!record) {
      return res.status(404).json({
        message: "Borrow record not found",
      });
    }

    record.status = "returned";
    record.returnedAt = new Date();

    await record.save();

    const book = await Book.findById(bookId);

    book.availableCopies += 1;

    await book.save();

    res.status(200).json({
      message: "Book returned successfully",
      record,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// User Borrow History
const getUserBorrowHistory = async (req, res) => {
  try {
    const { userId } = req.query;

    const records = await BorrowRecord.find({
      user: userId,
    })
      .populate("book")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: records.length,
      records,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// All Borrow Records
const getAllBorrowRecords = async (req, res) => {
  try {
    const records = await BorrowRecord.find()
      .populate("user", "username email")
      .populate("book", "title author")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: records.length,
      records,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  borrowBook,
  returnBook,
  getUserBorrowHistory,
  getAllBorrowRecords,
};