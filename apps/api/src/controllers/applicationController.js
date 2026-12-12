import fs from 'fs';
import Application from '../models/Application.js';
import { storageService } from '../services/storageService.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function computeStats(allApplications) {
  const totalApplications = allApplications.length;
  let wishlistCount = 0;
  let interviewCount = 0;
  let offerCount = 0;
  let rejectedCount = 0;

  for (const app of allApplications) {
    if (app.status === 'Wishlist') wishlistCount += 1;
    else if (app.status === 'Interview') interviewCount += 1;
    else if (app.status === 'Offer') offerCount += 1;
    else if (app.status === 'Rejected') rejectedCount += 1;
  }

  const submittedCount = totalApplications - wishlistCount;
  const respondedCount = interviewCount + offerCount + rejectedCount;
  const responseRate = submittedCount > 0 ? Math.round((respondedCount / submittedCount) * 100) : 0;

  return {
    totalApplications,
    activeInterviews: interviewCount,
    offersReceived: offerCount,
    responseRate,
  };
}

export async function getApplications(req, res, next) {
  try {
    const { search, priority, workMode, dueSoon } = req.query;
    const baseFilter = { userId: req.user._id };
    const queryFilter = { ...baseFilter };

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      queryFilter.$or = [
        { company: regex },
        { role: regex },
        { tags: regex },
      ];
    }

    if (priority) {
      queryFilter.priority = priority;
    }

    if (workMode) {
      queryFilter.workMode = workMode;
    }

    if (dueSoon === 'true') {
      const now = new Date();
      const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      queryFilter.deadline = { $gte: now, $lte: sevenDaysLater };
    }

    const [applications, allUserApps] = await Promise.all([
      Application.find(queryFilter).sort({ position: 1, updatedAt: -1 }),
      Application.find(baseFilter).select('status'),
    ]);

    return res.status(200).json({
      applications,
      stats: computeStats(allUserApps),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createApplication(req, res, next) {
  try {
    const payload = { ...req.body, userId: req.user._id };

    if (payload.position === undefined) {
      const lastInColumn = await Application.findOne({
        userId: req.user._id,
        status: payload.status,
      })
        .sort({ position: -1 })
        .select('position');

      payload.position = lastInColumn ? lastInColumn.position + 1 : 0;
    }

    const application = await Application.create(payload);
    return res.status(201).json({ application });
  } catch (err) {
    return next(err);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const { id } = req.params;
    const application = await Application.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const previousStatus = application.status;
    Object.assign(application, req.body);

    if (req.body.status && req.body.status !== previousStatus && req.body.position === undefined) {
      const lastInColumn = await Application.findOne({
        userId: req.user._id,
        status: req.body.status,
        _id: { $ne: application._id },
      })
        .sort({ position: -1 })
        .select('position');
      application.position = lastInColumn ? lastInColumn.position + 1 : 0;
    }

    await application.save();
    return res.status(200).json({ application });
  } catch (err) {
    return next(err);
  }
}

export async function updateApplicationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, position, order } = req.body;

    const application = await Application.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const sourceStatus = application.status;
    const targetStatus = status;
    const requestedPos = position ?? order;

    // Fetch destination column cards (excluding moved card) sorted by position
    const destCards = await Application.find({
      userId: req.user._id,
      status: targetStatus,
      _id: { $ne: application._id },
    }).sort({ position: 1, updatedAt: -1 });

    const targetIndex =
      requestedPos !== undefined
        ? Math.max(0, Math.min(requestedPos, destCards.length))
        : destCards.length;

    application.status = targetStatus;
    destCards.splice(targetIndex, 0, application);

    const bulkOps = destCards.map((card, idx) => ({
      updateOne: {
        filter: { _id: card._id, userId: req.user._id },
        update: { $set: { status: targetStatus, position: idx } },
      },
    }));

    // Re-pack source column positions if moved across columns
    if (sourceStatus !== targetStatus) {
      const sourceCards = await Application.find({
        userId: req.user._id,
        status: sourceStatus,
        _id: { $ne: application._id },
      }).sort({ position: 1, updatedAt: -1 });

      sourceCards.forEach((card, idx) => {
        bulkOps.push({
          updateOne: {
            filter: { _id: card._id, userId: req.user._id },
            update: { $set: { position: idx } },
          },
        });
      });
    }

    if (bulkOps.length > 0) {
      await Application.bulkWrite(bulkOps);
    }

    const updated = await Application.findOne({ _id: id, userId: req.user._id });
    return res.status(200).json({ application: updated });
  } catch (err) {
    return next(err);
  }
}

export async function uploadApplicationResume(req, res, next) {
  try {
    const { id } = req.params;
    const application = await Application.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please attach a PDF file under the "resume" field.' });
    }

    const previousUrl = application.resume?.fileUrl;
    const saved = await storageService.saveResume({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
    });

    application.resume = {
      fileName: saved.fileName,
      fileUrl: saved.fileUrl,
      uploadedAt: saved.uploadedAt,
    };

    await application.save();

    if (previousUrl && previousUrl !== saved.fileUrl) {
      await storageService.deleteResume(previousUrl).catch(() => {});
    }

    return res.status(200).json({ application });
  } catch (err) {
    return next(err);
  }
}

export async function getApplicationResume(req, res, next) {
  try {
    const { id } = req.params;
    const application = await Application.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!application || !application.resume?.fileUrl) {
      return res.status(404).json({ message: 'Resume not found for this application.' });
    }

    const filePath = storageService.resolveLocalPath(application.resume.fileUrl);
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Stored resume file could not be located.' });
    }

    const disposition = req.query.download === 'true' ? 'attachment' : 'inline';
    const safeName = (application.resume.fileName || 'resume.pdf').replace(/["\r\n]/g, '_');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
    return res.sendFile(filePath);
  } catch (err) {
    return next(err);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    const { id } = req.params;
    const application = await Application.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (application.resume?.fileUrl) {
      await storageService.deleteResume(application.resume.fileUrl).catch(() => {});
    }

    return res.status(200).json({ message: 'Application deleted.', id: application._id });
  } catch (err) {
    return next(err);
  }
}
