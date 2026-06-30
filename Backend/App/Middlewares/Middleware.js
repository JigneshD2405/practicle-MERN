"use strict";

const middleware = {
  authMiddleware: async function (req, res, next) {
    // No auth required — just pass through
    next();
  },
};

export default middleware;
