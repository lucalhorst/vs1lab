// File origin: VS1LAB A3

/** Default search radius in meters around a location (~ HKA campus area). */
const SEARCH_RADIUS_METERS = 2000;

/**
 * A class for in-memory-storage of geotags.
 *
 * The internal array is private and not accessible from outside the store.
 */
class InMemoryGeoTagStore {
  #geotags = [];

  /**
   * Add a geotag to the store.
   * @param {object} geoTag the geotag to add
   */
  addGeoTag(geoTag) {
    this.#geotags.push(geoTag);
  }

  getGeoTags() {
    return this.#geotags;
  }

  /**
   * Delete all geotags with the given name from the store.
   * @param {string} name name of the geotag(s) to delete
   * @returns {boolean} true if at least one geotag was removed
   */
  removeGeoTag(name) {
    const sizeBefore = this.#geotags.length;
    this.#geotags = this.#geotags.filter((geoTag) => geoTag.name !== name);
    return this.#geotags.length < sizeBefore;
  }

  /**
   * Normalize the location arguments: either (latitude, longitude)
   * or a single location object {latitude, longitude}.
   */
  #location(latitude, longitude) {
    if (latitude !== null && typeof latitude === 'object') {
      return {
        latitude: parseFloat(latitude.latitude),
        longitude: parseFloat(latitude.longitude),
      };
    }
    return { latitude: parseFloat(latitude), longitude: parseFloat(longitude) };
  }

  /**
   * Great-circle (haversine) distance in meters between two coordinates.
   */
  static #distanceMeters(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const earthRadiusMeters = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * earthRadiusMeters * Math.asin(Math.sqrt(a));
  }

  /**
   * Return all geotags in the proximity of a location.
   * @param {number|string|object} latitude latitude, or location object {latitude, longitude}
   * @param {number|string} [longitude] longitude (omitted when a location object is given)
   * @param {number} [radiusMeters] search radius in meters, defaults to SEARCH_RADIUS_METERS
   * @returns {object[]} geotags within the radius around the location
   */
  getNearbyGeoTags(latitude, longitude, radiusMeters = SEARCH_RADIUS_METERS) {
    const location = this.#location(latitude, longitude);
    if (Number.isNaN(location.latitude) || Number.isNaN(location.longitude)) {
      return [];
    }
    return this.#geotags.filter(
      (geoTag) =>
        InMemoryGeoTagStore.#distanceMeters(location.latitude, location.longitude, geoTag.latitude, geoTag.longitude) <=
        radiusMeters,
    );
  }

  /**
   * Return all geotags in the proximity of a location that match a keyword.
   * Keyword matching includes partial (case-insensitive) matches on the
   * name or hashtag fields. An empty keyword matches all nearby geotags.
   * @param {number|string|object} latitude latitude, or location object {latitude, longitude}
   * @param {number|string} [longitude] longitude (omitted when a location object is given)
   * @param {string} [searchterm] keyword to search for in name or hashtag
   * @returns {object[]} matching geotags within the radius around the location
   */
  searchNearbyGeoTags(latitude, longitude, searchterm) {
    // Support searchNearbyGeoTags(locationObject, searchterm)
    if (latitude !== null && typeof latitude === 'object' && typeof longitude === 'string') {
      searchterm = longitude;
      longitude = undefined;
    }
    const nearby = this.getNearbyGeoTags(latitude, longitude);
    const term = (searchterm ?? '').trim().toLowerCase();
    if (!term) {
      return nearby;
    }
    return nearby.filter(
      (geoTag) =>
        (geoTag.name ?? '').toLowerCase().includes(term) || (geoTag.hashtag ?? '').toLowerCase().includes(term),
    );
  }
}

module.exports = InMemoryGeoTagStore;
