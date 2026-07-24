const socket = io()

console.log("huihui")

// Fix: default Leaflet marker icons not loading from CDN
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

if(navigator.geolocation){
    navigator.geolocation.watchPosition(function(position) {
        const {latitude, longitude} = position.coords;
        socket.emit("send-location", {latitude, longitude});
    },(err)=>{
        console.error(err);
    },
    {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5000
    }
);
}

// Fix: don't start at Null Island [0,0] — start at a neutral world view,
// map will snap to the real location as soon as first coordinates arrive
const map = L.map("map").setView([20, 0], 2);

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