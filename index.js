const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");

// Load Firebase service account key
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
const booksCollection = db.collection("books");

const app = express();
app.use(cors());
app.use(express.json());

/**
 * 📚 ROUTES
 */

// ✅ Get all books
app.get("/books", async (req, res) => {
  try {
    const snapshot = await booksCollection.get();
    const books = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get single book by ID
app.get("/books/:id", async (req, res) => {
  try {
    const doc = await booksCollection.doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: "Book not found" });
    }
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Add new book
app.post("/books", async (req, res) => {
  try {
    const { name, image, author, published, description } = req.body;
    if (!name || !author) {
      return res.status(400).json({ error: "Name and author are required" });
    }
    const newBook = { name, image, author, published, description };
    const docRef = await booksCollection.add(newBook);
    res.json({ id: docRef.id, ...newBook });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Update book by ID
app.put("/books/:id", async (req, res) => {
  try {
    await booksCollection.doc(req.params.id).update(req.body);
    res.json({ message: "Book updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Delete book by ID
app.delete("/books/:id", async (req, res) => {
  try {
    await booksCollection.doc(req.params.id).delete();
    res.json({ message: "Book deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
