const mongoose = require('mongoose');
const { HttpError } = require('../utils/helpers');

module.exports = (req, res, next) =>
  mongoose.connection.readyState === 1
    ? next()
    : next(new HttpError(503, 'Database is not connected yet. Please try again in a few seconds.'));