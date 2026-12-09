
const siteService = require("../services/site.service");


const getMySites = async (req, res, next) => {
  try {
    const clientId = req.user._id;
    const sites = await siteService.getClientSites(clientId);
    return res.status(200).json({
      success: true,
      count: sites.length,
      data: sites,
    });
  } catch (error) {
    return next(error);
  }
};

const createSite = async (req, res, next) => {
  try {
    const clientId = req.user._id;
    const { name, address, secteur, location } = req.body;

    const site = await siteService.createSite(clientId, {
      name,
      address,
      secteur,
      location,
    });

    return res.status(201).json({
      success: true,
      message: "Site created successfully.",
      data: site,
    });
  } catch (error) {
    return next(error);
  }
};

const updateSite = async (req, res, next) => {
  try {
    const clientId = req.user._id;
    const updates = req.body;
    const updatedSite = await siteService.updateSite(req.params.id, clientId, updates);

    if (!updatedSite) {
      return res.status(404).json({
        success: false,
        message: "Site not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Site updated successfully.",
      data: updatedSite,
    });
  } catch (error) {
    return next(error);
  }
};


module.exports = {
  getMySites,
  createSite,
  updateSite,
};
