const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;


app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));


const db = new sqlite3.Database("./guestbook.db", (err) => {
  if (err) {
    console.error("Database connection error:", err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});


db.run(`
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    message TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);


app.post("/api/entries", (req, res) => {
  let { name, message } = req.body;

  if (!message || message.trim() === "") {
    return res.status(400).json({ error: "Message cannot be empty" });
  }

  if (!name || name.trim() === "") {
    name = "Anonymous";
  }

  db.run(
    "INSERT INTO entries (name, message) VALUES (?, ?)",
    [name, message],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }

      res.json({
        id: this.lastID,
        name,
        message,
        timestamp: new Date().toISOString()
      });
    }
  );
});


app.get("/api/entries", (req, res) => {
  db.all(
    "SELECT * FROM entries ORDER BY timestamp DESC",
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      res.json(rows);
    }
  );
});


app.delete("/api/entries/:id", (req, res) => {
  const id = req.params.id;

  db.run("DELETE FROM entries WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Entry not found" });
    }

    res.json({ message: "Entry deleted successfully" });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
