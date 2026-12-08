/**
 * Role-based access control middleware.
 * Must be used after authGuard so req.user is populated.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You do not have permission to perform this action.',
      });
    }
    next();
  };
};

module.exports = authorize;
