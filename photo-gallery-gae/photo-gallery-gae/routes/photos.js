const express = require("express");
const multer = require("multer");
const { Storage } = require("@google-cloud/storage");
const db = require("../db");

const router = express.Router();
const storage = new Storage();
const bucket = storage.bucket(process.env.GCS_BUCKET);

// Use memory storage — files go to GCS, not local disk
const upload = multer({ storage: multer.memoryStorage() });

// Upload photo with metadata
router.post("/upload", upload.single("photo"), async (req, res) => {
  if (!req.session.user) return res.json({ success: false, error: "Not logged in" });

  const file = req.file;
  const { title, description, tags } = req.body;

  if (!file) return res.json({ success: false, error: "No file uploaded" });

  const filename = Date.now() + "-" + file.originalname;
  const blob = bucket.file(filename);

  const blobStream = blob.createWriteStream({
    resumable: false,
    contentType: file.mimetype,
    metadata: { cacheControl: "public, max-age=31536000" },
  });

  blobStream.on("error", (err) => {
    console.error(err);
    res.json({ success: false, error: "Upload to GCS failed" });
  });

  blobStream.on("finish", () => {
    const publicUrl = `https://storage.googleapis.com/${process.env.GCS_BUCKET}/${filename}`;

    db.query(
      `INSERT INTO photogallery (Title, Description, Tags, URL, EXIF, CreationTime) VALUES (?, ?, ?, ?, 'N/A', NOW())`,
      [title || "N/A", description || "N/A", tags || "N/A", publicUrl],
      (err) => {
        if (err) {
          console.error(err);
          return res.json({ success: false, error: "DB error" });
        }
        res.json({ success: true, message: "Photo uploaded successfully" });
      }
    );
  });

  blobStream.end(file.buffer);
});

// Search photos by title (or load all if query empty)
router.get("/search", (req, res) => {
  const query = "%" + (req.query.q || "") + "%";

  db.query(
    "SELECT * FROM photogallery WHERE Title LIKE ?",
    [query],
    (err, results) => {
      if (err) {
        console.error(err);
        return res.json({ success: false, error: "DB error" });
      }
      res.json(results);
    }
  );
});

// Download photo by PhotoID — redirect to GCS public URL
router.get("/download/:id", (req, res) => {
  db.query(
    "SELECT * FROM photogallery WHERE PhotoID = ?",
    [req.params.id],
    (err, results) => {
      if (err || results.length === 0) {
        return res.send("File not found");
      }
      const file = results[0];
      if (!file.URL) return res.send("No file URL found");
      res.redirect(file.URL);
    }
  );
});

module.exports = router;
