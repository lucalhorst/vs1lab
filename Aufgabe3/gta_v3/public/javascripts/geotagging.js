// File origin: VS1LAB A2

/* eslint-disable no-unused-vars */

// This script is executed when the browser loads index.html.

// "console.log" writes to the browser's console.
// The console window must be opened explicitly in the browser.
// Try to find this output in the browser...
console.log('The geoTagging script is going to start...');

/**
 * A function to retrieve the current location and update the page.
 * It is called once the page has been fully loaded.
 */
function updateLocation() {
  const latitudeField = document.getElementById('add_tag__lat');
  const longitudeField = document.getElementById('add_tag__long');
  const latitude = latitudeField.value.trim();
  const longitude = longitudeField.value.trim();

  const updatePage = (location) => {
    console.log('Location: ', location);
    latitudeField.value = location.latitude;
    longitudeField.value = location.longitude;
    document.getElementById('search__lat').value = location.latitude;
    document.getElementById('search__long').value = location.longitude;
    document.getElementById('mapView').remove();
    document.getElementById('mapCaption').remove();

    const mapManager = new MapManager();
    mapManager.initMap(location.latitude, location.longitude);
    // GeoTags of the current search result, embedded by the server as JSON in the data-tags attribute
    const tags = JSON.parse(document.getElementById('map').dataset.tags || '[]');
    mapManager.updateMarkers(location.latitude, location.longitude, tags);
  };

  if (latitude && longitude) {
    updatePage(new LocationHelper(latitude, longitude));
  } else {
    LocationHelper.findLocation(updatePage);
  }
}

// Wait for the page to fully load its DOM content, then call updateLocation
document.addEventListener('DOMContentLoaded', () => {
  //alert("Please change the script 'geotagging.js'");
  updateLocation();
});
