// Backend/routes/members.js
const express = require("express");
const router = express.Router();
const db = require("../config/firebase");

// Update token
router.put("/update_token", async (req, res) => {
  try {
    const { id, token } = req.body;
    if (!id) return res.status(400).json({ message: "Missing id in request body" });

    const ref = db.ref("members").child(id);
    await ref.update({ token });
    res.status(200).json({ message: "Token updated successfully", id });
  } catch (error) {
    console.error("Error during data updating:", error);
    res.status(500).json({ message: "Failed to update data", error: error.message });
  }
});

// Add new member
router.post("/", async (req, res) => {
  try {
    const { end_date, name, reg_no, start_date, token } = req.body;
    const ref = db.ref("members").push();

    await ref.set({
      end_date,
      name,
      reg_no,
      start_date,
      token,
      createdAt: new Date().toISOString(),
    });

    res.status(200).json({ message: "Data added successfully", id: ref.key });
  } catch (error) {
    console.error("Error adding data:", error);
    res.status(500).json({ message: "Failed to add data", error: error.message });
  }
});

// Get all members
router.get("/", async (req, res) => {
  try {
    const snapshot = await db.ref("members").once("value");
    const data = snapshot.val();

    const members = data
      ? Object.keys(data).map((key) => ({ id: key, ...data[key] }))
      : [];

    res.status(200).json(members);
  } catch (error) {
    console.error("Error fetching members:", error);
    res.status(500).json({ message: "Failed to fetch data", error: error.message });
  }
});

module.exports = router;
