const assert = require("node:assert/strict");
const test = require("node:test");
const Site = require("../src/models/Site");
const Secteur = require("../src/models/Secteur");
const Intervention = require("../src/models/Intervention");
const {
  getClientSites,
  createSite,
  updateSite,
} = require("../src/services/site.service");

const withStubs = async (stubs, run) => {
  const originals = stubs.map(([target, replacements]) => [
    target,
    Object.fromEntries(
      Object.keys(replacements).map((key) => [key, target[key]])
    ),
  ]);

  for (const [target, replacements] of stubs) {
    Object.assign(target, replacements);
  }

  try {
    await run();
  } finally {
    for (const [target, originalMethods] of originals) {
      Object.assign(target, originalMethods);
    }
  }
};

test("getClientSites returns the client's sites sorted by creation date", async () => {
  const clientId = "client-1";
  const sites = [{ _id: "site-1" }];
  const query = {
    populate(field, selection) {
      assert.equal(field, "secteur");
      assert.equal(selection, "code name");
      return this;
    },
    sort(sort) {
      assert.deepEqual(sort, { createdAt: -1 });
      return sites;
    },
  };

  await withStubs([[Site, {
    find(filter) {
      assert.deepEqual(filter, { user: clientId });
      return query;
    },
  }]], async () => {
    assert.equal(await getClientSites(clientId), sites);
  });
});

test("createSite creates a site using an active secteur", async () => {
  const clientId = "client-1";
  const secteurId = "secteur-1";
  const secteur = { _id: secteurId };
  const siteData = {
    name: "Atelier",
    address: "Agadir",
    secteur: secteurId,
    location: { coordinates: [-9.58, 30.42] },
  };
  const site = {
    async populate(field, selection) {
      assert.equal(field, "secteur");
      assert.equal(selection, "code name");
      return this;
    },
  };

  await withStubs([
    [Secteur, {
      async findOne(filter) {
        assert.deepEqual(filter, { _id: secteurId, active: true });
        return secteur;
      },
    }],
    [Site, {
      async create(data) {
        assert.deepEqual(data, {
          name: "Atelier",
          address: "Agadir",
          user: clientId,
          secteur: secteurId,
          geoPoint: { type: "Point", coordinates: [-9.58, 30.42] },
        });
        return site;
      },
    }],
  ], async () => {
    assert.equal(await createSite(clientId, siteData), site);
  });
});

test("createSite rejects an inactive or missing secteur", async () => {
  await withStubs([
    [Secteur, { async findOne() { return null; } }],
    [Site, {
      async create() {
        assert.fail("Site.create should not be called");
      },
    }],
  ], async () => {
    await assert.rejects(
      createSite("client-1", {
        name: "Atelier",
        address: "Agadir",
        secteur: "inactive",
        location: { coordinates: [-9.58, 30.42] },
      }),
      { statusCode: 400 }
    );
  });
});

test("updateSite saves editable fields for the matching client", async () => {
  const site = {
    _id: "site-1",
    name: "Old name",
    address: "Old address",
    geoPoint: { coordinates: [-9.58, 30.42] },
    secteur: "secteur-1",
    async save() {
      this.saved = true;
    },
    async populate(field, selection) {
      assert.equal(field, "secteur");
      assert.equal(selection, "code name");
      return this;
    },
  };

  await withStubs([
    [Site, {
      async findOne(filter) {
        assert.deepEqual(filter, { _id: "site-1", user: "client-1" });
        return site;
      },
    }],
  ], async () => {
    const result = await updateSite("site-1", "client-1", {
      name: "New name",
      address: "New address",
    });

    assert.equal(result, site);
    assert.equal(site.name, "New name");
    assert.equal(site.address, "New address");
    assert.equal(site.saved, true);
  });
});

test("updateSite prevents changing location after an intervention exists", async () => {
  const site = {
    _id: "site-1",
    geoPoint: { coordinates: [-9.58, 30.42] },
    secteur: "secteur-1",
    async save() {
      assert.fail("Site should not be saved");
    },
  };

  await withStubs([
    [Site, { async findOne() { return site; } }],
    [Intervention, {
      async exists(filter) {
        assert.deepEqual(filter, { site: site._id });
        return true;
      },
    }],
  ], async () => {
    await assert.rejects(
      updateSite("site-1", "client-1", {
        location: { coordinates: [-9.55, 30.4] },
      }),
      { statusCode: 409 }
    );
  });
});
