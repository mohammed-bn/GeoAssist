
const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
const Intervention = require("../models/Intervention");
const createError = require("../utils/createError");

const secteurFields = "code name";

const getClientSites = async (clientId) => {

    const sites = await Site.find({
        user: clientId
    })
        .populate("secteur", secteurFields)
        .sort({ createdAt: -1 });

    return sites;
};


const createSite = async (clientId, siteData) => {

    const { name, address, secteur, location } = siteData;

    const existingSecteur = await Secteur.findById(secteur);

    if (!existingSecteur) {
        throw createError(
            400,
            "The selected secteur does not exist or is inactive."
        );
    }

    const site = await Site.create({
        name,
        address,
        user: clientId,
        secteur: existingSecteur._id,
        geoPoint: {
            type: "Point",
            coordinates: location.coordinates,
        },
    });

    await site.populate("secteur", secteurFields);

    return site;
};

const updateSite = async (siteId, clientId, updates) => {

    const site = await Site.findOne({ _id: siteId, user: clientId });

    if (!site) { return null;}

    const needsFrozenFieldCheck =
        Object.prototype.hasOwnProperty.call(updates, "location") ||
        Object.prototype.hasOwnProperty.call(updates, "secteur");

    const hasInterventions = needsFrozenFieldCheck
        ? Boolean(await Intervention.exists({ site: site._id }))
        : false;

   
    if (updates.name !== undefined) {site.name = updates.name;}
    if (updates.address !== undefined) {site.address = updates.address;}
    if (updates.location !== undefined) {

        const locationChanged =
            JSON.stringify(site.geoPoint.coordinates) !==
            JSON.stringify(updates.location.coordinates);

        if (locationChanged && hasInterventions) {
            throw createError(
                409,
                "Location cannot be modified after the first intervention."
            );
        }

        if (locationChanged) {
            site.geoPoint = {
                type: "Point",
                coordinates: updates.location.coordinates,
            };
        }
    }

 
    if (updates.secteur !== undefined) {

        const secteurChanged =
            site.secteur.toString() !== updates.secteur.toString();

        if (secteurChanged && hasInterventions) {
            throw createError(
                409,
                "Secteur cannot be modified after the first intervention."
            );
        }

        if (secteurChanged) {

            const existingSecteur = await Secteur.findById(updates.secteur);

            if (!existingSecteur) {
                throw createError(
                    400,
                    "The selected secteur does not exist or is inactive."
                );
            }

            site.secteur = existingSecteur._id;
        }
    }

    await site.save();
    await site.populate("secteur", secteurFields);
    return site;
};

module.exports = {
    getClientSites,
    createSite,
    updateSite
};
