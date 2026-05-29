// Karte erstellen
var map = L.map('map').setView([47.265612, 11.359510], 12);

// Basemaps
var osm = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '© OpenStreetMap'
    }
);

var topo = L.tileLayer(
    'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    {
        attribution: '© OpenTopoMap'
    }
);

var esriSat = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
        attribution: '© Esri'
    }
);

// Standardlayer
topo.addTo(map);

// Startmarker Innsbruck
L.marker([47.265612, 11.359510]) 
    .addTo(map)
    .bindPopup("Hausi");

// Layer-Auswahl
var baseMaps = {
    "OpenStreetMap": osm,
    "Topo": topo,
    "Orthofoto": esriSat
};

L.control.layers(baseMaps).addTo(map);


// GPX laden Funktion
function loadGPX(file, color, trailName) {

    fetch(file)
        .then(res => res.text())
        .then(gpxText => {

            const parser = new DOMParser();
            const gpx = parser.parseFromString(gpxText, "text/xml");

            const trkpts = gpx.getElementsByTagName("trkpt");

            let coords = [];
            let elevations = [];

            for (let i = 0; i < trkpts.length; i++) {

                let lat = parseFloat(
                    trkpts[i].getAttribute("lat")
                );

                let lon = parseFloat(
                    trkpts[i].getAttribute("lon")
                );

                let eleNode =
                    trkpts[i].getElementsByTagName("ele")[0];

                let ele = eleNode
                    ? parseFloat(eleNode.textContent)
                    : 0;

                coords.push([lat, lon]);
                elevations.push(ele);
            }

            if (coords.length === 0) {
                console.error("Keine Punkte:", file);
                return;
            }

            // Track zeichnen
            var track = L.polyline(coords, {
                color: color,
                weight: 4
            }).addTo(map);


            // Distanz
            let distance = 0;

            for (let i = 1; i < coords.length; i++) {
                distance += map.distance(
                    coords[i - 1],
                    coords[i]
                );
            }

            // Höhenmeter
            let gain = 0;

            for (let i = 1; i < elevations.length; i++) {

                let diff =
                    elevations[i] - elevations[i - 1];

                if (diff > 0) gain += diff;
            }

            // Marker
            let midIndex =
                Math.floor(coords.length / 2);

            var marker =
                L.marker(coords[midIndex]).addTo(map);

            marker.bindPopup(`
                <b>${trailName}</b><br>
                ${(distance / 1000).toFixed(1)} km<br>
                ${Math.round(gain)} hm
            `);

        })
        .catch(err => {
            console.error("Fehler:", file, err);
        });
}

// Maßstab
        L.control.scale({
            imperial: false,
        }).addTo(map);

//Leaflet Locate Control
L.control.locate({
    strings: {
    title: "eigenen Standort anzeigen"
},
drawCircle: false,
}).addTo(map);

//Fullscreen
map.addControl(new L.Control.Fullscreen());

        

// ERSTER TRACK
loadGPX(
    "30_04_2026_Oberperfuss.gpx",
    "red",
    "1. Ausfahrt"
);

// ZWEITER TRACK
loadGPX(
    "13_05_2026_EisHall.gpx",
    "blue",
    "Schoko-Banane Eis in Hall"
);

// DRITTER TRACK
loadGPX(
    "29_05_2026_Sellrain.gpx",
    "purple",
    "Feierabend"
);

