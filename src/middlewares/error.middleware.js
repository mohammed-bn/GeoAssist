function errorMiddleware(error, req, res, next) {
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message;

  if (error.name === "ValidationError" || error.name === "CastError") {
    statusCode = 400;
    message = "Les données fournies ne respectent pas les règles de validation.";
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "Une valeur fournie existe déjà.";
  } else if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Le corps de la requête JSON est mal formé.";
  } else if (error.type === "entity.too.large") {
    statusCode = 413;
    message = "Le corps de la requête dépasse la taille maximale autorisée.";
  } else if (statusCode >= 500) {
    message = "Une erreur interne est survenue.";
  } else if (!message) {
    message = "La requête ne peut pas être traitée.";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorMiddleware;

