const assert = require("node:assert/strict");
const test = require("node:test");
const User = require("../src/models/User");
const Intervention = require("../src/models/Intervention");
const {
  takeIntervention,
  changeInterventionStatus,
} = require("../src/services/intervention.service");
const { INTERVENTION_STATUS } = require("../src/constants/intervention");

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

test("a valid assignment prepares the status, technician and history update", async () => {
  const interventionId = "64b000000000000000000001";
  const technicianId = "64b000000000000000000002";
  let capturedFilter;
  let capturedUpdate;

  await withStubs([
    [User, {
      findById() {
        return {
          select() {
            return Promise.resolve({
              _id: technicianId,
              role: "technicien",
              disponibilite: true,
              geoPoint: { type: "Point", coordinates: [-9.58, 30.42] },
            });
          },
        };
      },
    }],
    [Intervention, {
      async exists() {
        return false;
      },
      async aggregate() {
        return [{ _id: interventionId }];
      },
      async findOneAndUpdate(filter, update, options) {
        capturedFilter = filter;
        capturedUpdate = update;
        assert.equal(options.new, true);
        assert.equal(options.runValidators, true);
        return { _id: interventionId, status: INTERVENTION_STATUS.ASSIGNED };
      },
    }],
  ], async () => {
    const result = await takeIntervention(interventionId, technicianId, 5);

    assert.equal(result.status, INTERVENTION_STATUS.ASSIGNED);
    assert.equal(capturedFilter.status, INTERVENTION_STATUS.OPEN);
    assert.equal(capturedFilter.assignedTechnicien, null);
    assert.equal(capturedUpdate.$set.assignedTechnicien, technicianId);
    assert.equal(capturedUpdate.$set.status, INTERVENTION_STATUS.ASSIGNED);
    assert.equal(capturedUpdate.$push.history.status, INTERVENTION_STATUS.ASSIGNED);
    assert.equal(capturedUpdate.$push.history.actor, technicianId);
    assert.ok(capturedUpdate.$push.history.date instanceof Date);
  });
});

test("an unavailable or occupied technician cannot take an intervention", async (t) => {
  const technicianId = "64b000000000000000000002";
  const interventionId = "64b000000000000000000001";

  await t.test("unavailable technician", async () => {
    await withStubs([
      [User, {
        findById() {
          return {
            select() {
              return Promise.resolve({
                _id: technicianId,
                role: "technicien",
                disponibilite: false,
                geoPoint: { type: "Point", coordinates: [-9.58, 30.42] },
              });
            },
          };
        },
      }],
      [Intervention, {
        async exists() {
          assert.fail("Availability must be checked before the active-mission lookup");
        },
      }],
    ], async () => {
      await assert.rejects(
        takeIntervention(interventionId, technicianId, 5),
        { statusCode: 409 }
      );
    });
  });

  await t.test("technician already has an active mission", async () => {
    await withStubs([
      [User, {
        findById() {
          return {
            select() {
              return Promise.resolve({
                _id: technicianId,
                role: "technicien",
                disponibilite: true,
                geoPoint: { type: "Point", coordinates: [-9.58, 30.42] },
              });
            },
          };
        },
      }],
      [Intervention, {
        async exists(filter) {
          assert.equal(filter.assignedTechnicien, technicianId);
          return true;
        },
      }],
    ], async () => {
      await assert.rejects(
        takeIntervention(interventionId, technicianId, 5),
        { statusCode: 409 }
      );
    });
  });
});

test("an assigned technician cannot close an intervention before starting it", async () => {
  const interventionId = "64b000000000000000000001";
  const technicianId = "64b000000000000000000002";

  await withStubs([
    [Intervention, {
      async findById(id) {
        assert.equal(id, interventionId);
        return {
          _id: interventionId,
          assignedTechnicien: technicianId,
          status: INTERVENTION_STATUS.ASSIGNED,
        };
      },
    }],
  ], async () => {
    await assert.rejects(
      changeInterventionStatus(
        interventionId,
        technicianId,
        INTERVENTION_STATUS.COMPLETED
      ),
      { statusCode: 409 }
    );
  });
});
