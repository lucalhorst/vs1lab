// File origin: VS1LAB A3

/**
 * This script defines the main router of the GeoTag server.
 * It's a template for exercise VS1lab/Aufgabe3
 * Complete all TODOs in the code documentation.
 */

/**
 * Define module dependencies.
 */

const express = require('express');
const router = express.Router();

/**
 * The module "geotag" exports a class GeoTagStore.
 * It represents geotags.
 */
const GeoTag = require('../models/geotag');

/**
 * The module "geotag-store" exports a class GeoTagStore.
 * It provides an in-memory store for geotag objects.
 */
const GeoTagStore = require('../models/geotag-store');

/**
 * The module "geotag-examples" provides example geotag data.
 */
const GeoTagExamples = require('../models/geotag-examples');

// Shared in-memory store, populated once with the example geotags.
// State only lives in this process and resets on server restart.
const geotagStore = new GeoTagStore();
GeoTagExamples.tagList.forEach(([name, latitude, longitude, hashtag]) => {
  geotagStore.addGeoTag(new GeoTag(name, latitude, longitude, hashtag));
});

/**
 * Route '/' for HTTP 'GET' requests.
 * (http://expressjs.com/de/4x/api.html#app.get.method)
 *
 * Requests carry no parameters.
 *
 * Show the examples while the browser determines the user's location.
 */
router.get('/', (req, res) => {
  res.render('index', {
    taglist: geotagStore.getGeoTags(),
    latitude: '',
    longitude: '',
  });
});

/**
 * Route '/tagging' for HTTP 'POST' requests.
 * (http://expressjs.com/de/4x/api.html#app.post.method)
 *
 * Requests carry the fields of the tagging form in the body.
 * (http://expressjs.com/de/4x/api.html#req.body)
 *
 * Based on the form data, a new geotag is created and stored.
 *
 * As response, the ejs-template is rendered with geotag objects.
 * All result objects are located in the proximity of the new geotag.
 */
router.post('/tagging', (req, res) => {
  const { latitude, longitude, name, hashtag } = req.body ?? {};
  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);

  if (!Number.isNaN(lat) && !Number.isNaN(lon) && name) {
    geotagStore.addGeoTag(new GeoTag(name, lat, lon, hashtag));
  }

  const taglist = Number.isNaN(lat) || Number.isNaN(lon) ? [] : geotagStore.getNearbyGeoTags(lat, lon);
  res.render('index', {
    taglist,
    latitude: latitude ?? '',
    longitude: longitude ?? '',
  });
});

/**
 * Route '/discovery' for HTTP 'POST' requests.
 * (http://expressjs.com/de/4x/api.html#app.post.method)
 *
 * Requests carry the fields of the discovery form in the body.
 * This includes coordinates and an optional search term.
 * (http://expressjs.com/de/4x/api.html#req.body)
 *
 * As response, the ejs-template is rendered with geotag objects.
 * All result objects are located in the proximity of the given coordinates.
 * If a search term is given, the results are further filtered to contain
 * the term as a part of their names or hashtags.
 */
router.post('/discovery', (req, res) => {
  const { latitude, longitude, searchterm } = req.body ?? {};
  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);

  const taglist = Number.isNaN(lat) || Number.isNaN(lon) ? [] : geotagStore.searchNearbyGeoTags(lat, lon, searchterm);

  res.render('index', {
    taglist,
    latitude: latitude ?? '',
    longitude: longitude ?? '',
  });
});

module.exports = router;
