// File origin: VS1LAB A3

/**
 * A class representing geotags.
 * GeoTag objects contain all fields of the tagging form.
 */
class GeoTag {
  /**
   * @param {string|{name:string, latitude:number|string, longitude:number|string, hashtag:string}} name
   *   Tag name, or an object with all tag fields.
   * @param {number|string} [latitude] Latitude in degrees.
   * @param {number|string} [longitude] Longitude in degrees.
   * @param {string} [hashtag] Hashtag of the tag, e.g. '#fun'.
   */
  constructor(name, latitude, longitude, hashtag) {
    if (name !== null && typeof name === 'object') {
      ({ name, latitude, longitude, hashtag } = name);
    }
    this.name = name;
    this.latitude = parseFloat(latitude);
    this.longitude = parseFloat(longitude);
    this.hashtag = hashtag;
  }
}

module.exports = GeoTag;
