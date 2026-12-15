const reject = (res, message) =>
  res.status(400).json({ success: false, message });

function validateDateRange(req, res, next) {
  const { from, to } = req.query;
  const start = new Date(from);
  const end = new Date(to);

  if (!from || !to || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return reject(res, "Les dates de début et de fin sont obligatoires et doivent être valides.");
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    end.setUTCHours(23, 59, 59, 999);
  }
  if (start > end) {
    return reject(res, "La date de début doit être antérieure ou égale à la date de fin.");
  }

  req.dateRange = { from: start, to: end };
  return next();
}

module.exports = { validateDateRange };
