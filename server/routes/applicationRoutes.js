
const express = require("express");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const auth = require("../middleware/auth");

const router = express.Router();

// Protect all application routes
router.use(auth);

// CREATE - Add a new application
router.post("/", async (req, res) => {
  try {
    const {
      company,
      role,
      location,
      status,
      appliedDate,
      interviewDate,
      notes
    } = req.body;

    if (!company?.trim() || !role?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company and role are required"
      });
    }

    const application = await Application.create({
      userId: req.userId,
      company: company.trim(),
      role: role.trim(),
      location,
      status,
      appliedDate,
      interviewDate,
      notes
    });

    res.status(201).json({
      success: true,
      message: "Application added successfully",
      application
    });

  } catch (error) {
    console.error("Create application error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to create application"
    });
  }
});


// READ - Get logged-in user's applications
router.get("/", async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {
      userId: req.userId
    };

    if (status) {
      const allowedStatuses = [
        "Applied",
        "Interview",
        "Selected",
        "Rejected"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application status"
        });
      }

      filter.status = status;
    }

    const applications = await Application.find(filter)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error("Get applications error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch applications"
    });
  }
});


// UPDATE - Edit an application
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const allowedFields = [
      "company",
      "role",
      "location",
      "status",
      "appliedDate",
      "interviewDate",
      "notes"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.company !== undefined &&
        (typeof updates.company !== "string" ||
         !updates.company.trim())) {
      return res.status(400).json({
        success: false,
        message: "Company name cannot be empty"
      });
    }

    if (updates.role !== undefined &&
        (typeof updates.role !== "string" ||
         !updates.role.trim())) {
      return res.status(400).json({
        success: false,
        message: "Job role cannot be empty"
      });
    }

    if (updates.company) updates.company = updates.company.trim();
    if (updates.role) updates.role = updates.role.trim();

    const application = await Application.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Application updated successfully",
      application
    });

  } catch (error) {
    console.error("Update application error:", error.message);

    res.status(400).json({
      success: false,
      message: "Unable to update application"
    });
  }
});


// DELETE - Remove an application
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID"
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      userId: req.userId
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully"
    });

  } catch (error) {
    console.error("Delete application error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete application"
    });
  }
});

module.exports = router;
