/**
 * Sample Module Routes
 * 
 * Maps URI endpoints to respective controller handler functions.
 */

const express = require('express');
const router = express.Router();
const {
  getSamples,
  getSampleById,
  createSample,
  updateSample,
  deleteSample
} = require('./sampleController');

// 1. Fetch all items and create items
router.route('/')
  .get(getSamples)
  .post(createSample);

// 2. Fetch, update, and delete individual items by parameter id
router.route('/:id')
  .get(getSampleById)
  .put(updateSample)
  .delete(deleteSample);

module.exports = router;
