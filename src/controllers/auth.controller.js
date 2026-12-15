const authService = require("../services/auth.service");

const login = async (req, res, next) => {
  try {
    const { emailAddress, password } = req.body || {};

    const result = await authService.login({
      emailAddress,
      password,
    });

    return res.status(200).json({
      success: true,
      message: "Connexion réussie.",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

const me = (req, res) =>
  res.status(200).json({
    success: true,
    data: req.user,
  });

const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Déconnexion réussie. Supprimez le jeton d’accès côté client.",
  });
};

module.exports = {
  login,
  me,
  logout,
};
