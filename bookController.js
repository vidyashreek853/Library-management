const Book = require("../models/Book");

// Add Book
const addBook = async (req, res) => {
  try {
    const { title, author, genre, totalCopies } = req.body;

    // Validation
    if (!title || !author || !totalCopies) {
      return res.status(400).json({
        message: "Title, author and totalCopies are required",
      });
    }

    // Check duplicate book
    const existingBook = await Book.findOne({ title, author });

    if (existingBook) {
      return res.status(400).json({
        message: "Book already exists",
      });
    }

    // Create book
    const book = await Book.create({
      title,
      author,
      genre,
      totalCopies,
      availableCopies: totalCopies,
    });

    res.status(201).json({
      message: "Book added successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

// Get All Books
const getBooks = async (req, res) => {
  try {
    const { search, genre } = req.query;

    let filter = {};

    if (search) {
      filter.title = {
        $regex: search,
        $options: "i",
      };
    }

    if (genre) {
      filter.genre = genre;
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      count: books.length,
      books,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get Single Book
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update Book
const updateBook = async (req, res) => {
  try {
    const { title, author, genre, totalCopies } = req.body;

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    let updatedFields = {};

    if (title) updatedFields.title = title;
    if (author) updatedFields.author = author;
    if (genre) updatedFields.genre = genre;

    if (totalCopies !== undefined) {
      const borrowed = book.totalCopies - book.availableCopies;

      if (totalCopies < borrowed) {
        return res.status(400).json({
          message: "Total copies cannot be less than borrowed copies",
        });
      }

      updatedFields.totalCopies = totalCopies;
      updatedFields.availableCopies = totalCopies - borrowed;
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: updatedFields },
      { new: true }
    );

    res.status(200).json({
      message: "Book updated successfully",
      book: updatedBook,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete Book
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    if (book.availableCopies !== book.totalCopies) {
      return res.status(400).json({
        message: "Cannot delete. Some copies are currently borrowed.",
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Book deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
};