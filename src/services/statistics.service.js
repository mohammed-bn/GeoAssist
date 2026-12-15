const mongoose = require("mongoose");
const Intervention = require("../models/Intervention");
const Secteur = require("../models/Secteur");
const { INTERVENTION_STATUS } = require("../constants/intervention");

const getSectorStatistics = (clientId, from, to) =>
  Intervention.aggregate([
    {
      $match: {
        createdBy: new mongoose.Types.ObjectId(clientId),
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: "$secteur",
        total: { $sum: 1 },
        completed: {
          $sum: {
            $cond: [
              { $eq: ["$status", INTERVENTION_STATUS.COMPLETED] },
              1,
              0,
            ],
          },
        },
        averageResolutionMinutes: {
          $avg: {
            $cond: [
              {
                $and: [
                  { $eq: ["$status", INTERVENTION_STATUS.COMPLETED] },
                  { $ne: ["$endingDate", null] },
                ],
              },
              {
                $divide: [
                  { $subtract: ["$endingDate", "$createdAt"] },
                  60000,
                ],
              },
              null,
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: Secteur.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "secteur",
      },
    },
    {
      $unwind: {
        path: "$secteur",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 0,
        secteurId: "$_id",
        code: "$secteur.code",
        name: "$secteur.name",
        active: "$secteur.active",
        total: 1,
        completed: 1,
        averageResolutionMinutes: 1,
      },
    },
    { $sort: { name: 1 } },
  ]);

module.exports = { getSectorStatistics };
