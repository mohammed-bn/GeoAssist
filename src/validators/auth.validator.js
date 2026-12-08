function validateAuthPayload(payload) {
  if (!payload || !payload.email || !payload.password) {
    return "Email and password are required";
  }

  return null;
}

module.exports = { validateAuthPayload };

