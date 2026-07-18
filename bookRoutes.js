const express = require("express");

const router = express.Router();

const {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

// Add Book
router.post("/add", addBook);

// Get All Books
router.get("/", getBooks);

// Get Single Book
router.get("/:id", getBookById);

// Update Book
router.put("/update/:id", updateBook);

// Delete Book
router.delete("/delete/:id", deleteBook);

module.exports = router;