const statisticsService = require("../services/statistics.service");

const getSectorStatistics = async (req, res, next) => {
  try {
    const { from, to } = req.dateRange;
    const data = await statisticsService.getSectorStatistics(req.user._id, from, to);
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getSectorStatistics };
