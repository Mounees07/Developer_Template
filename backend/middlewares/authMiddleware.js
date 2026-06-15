/**
 * Authentication & Role Authorization Middleware
 */
const protect = (req, res, next) => {
  // Demo/Boilerplate: allows all requests. Integrate JWT or session verification here.
  next();
};

const authorize = (...roles) => {
  return (req, res, next) => {
    // Demo/Boilerplate: matches user roles.
    next();
  };
};

module.exports = { protect, authorize };
