const map = L.map("map").setView([0, 0], 18);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: 'Barrackpore'
}).addTo(map);

const markers = {};

function fitAllMarkers(){
    const ids = Object.keys(markers);
    if(ids.length === 0) return;

    if(ids.length === 1){
        // Only one device: zoom in normally on it
        map.setView(markers[ids[0]].getLatLng(), 18);
    } else {
        // Multiple devices: zoom/pan so all markers are visible
        const group = L.featureGroup(ids.map(id => markers[id]));
        map.fitBounds(group.getBounds().pad(0.2));
    }
}

socket.on("receive-location", (data) => {
    const {id, latitude, longitude} = data;
    if(markers[id]){
        markers[id].setLatLng([latitude, longitude]);
    }
    else{
        markers[id] = L.marker([latitude, longitude]).addTo(map);
    }
    fitAllMarkers();
})

socket.on("user-disconnected", (id) => {
    if(markers[id]){
        map.removeLayer(markers[id]);
        delete markers[id];
        fitAllMarkers();
    }
})