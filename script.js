document.addEventListener('DOMContentLoaded', () => {
    // Select DOM elements
    const zoomWrapper = document.getElementById('zoom-wrapper');
    const infoOverlay = document.getElementById('info-overlay');
    const placeName = document.getElementById('place-name');
    const placeDescription = document.getElementById('place-description');
    const hotspots = document.querySelectorAll('.hotspot');
    const resetBtn = document.getElementById('reset-btn');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    const markerContainer = document.getElementById('marker-container');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeLightbox = document.querySelector('.close-lightbox');
    const spotDialog = document.getElementById('spot-dialog');
    const spotDialogTitle = document.getElementById('spot-dialog-title');
    const spotDialogDescription = document.getElementById('spot-dialog-description');
    const spotDialogDelicacies = document.getElementById('spot-dialog-delicacies');
    const closeSpotDialog = document.querySelector('.spot-dialog-close');

    let municipalityData = {};

    // Load data from JSON
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            municipalityData = data;
            initSearch();
        })
        .catch(err => console.error('Error loading municipality data:', err));

    // Handle hotspot clicks
    hotspots.forEach(hotspot => {
        hotspot.addEventListener('click', (e) => {
            const name = hotspot.getAttribute('data-name');
            selectMunicipality(name, hotspot);
        });
    });

    // Reset button
    resetBtn.addEventListener('click', resetMap);

    // Lightbox interactions
    closeLightbox.addEventListener('click', () => {
        lightbox.classList.add('hidden');
    });

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.classList.add('hidden');
        }
    });

    // Spot Dialog interactions
    closeSpotDialog.addEventListener('click', () => {
        spotDialog.classList.add('hidden');
    });

    spotDialog.addEventListener('click', (e) => {
        if (e.target === spotDialog) {
            spotDialog.classList.add('hidden');
        }
    });

    // Search functionality
    function initSearch() {
        const names = Object.keys(municipalityData).sort();
        
        searchInput.addEventListener('input', (e) => {
            const val = e.target.value.toLowerCase();
            if (!val) {
                searchResults.style.display = 'none';
                return;
            }

            const matches = names.filter(n => n.toLowerCase().includes(val));
            if (matches.length > 0) {
                searchResults.innerHTML = matches.map(m => `<li>${m}</li>`).join('');
                searchResults.style.display = 'block';
            } else {
                searchResults.style.display = 'none';
            }
        });

        searchResults.addEventListener('click', (e) => {
            if (e.target.tagName === 'LI') {
                const name = e.target.textContent;
                searchInput.value = name;
                searchResults.style.display = 'none';
                
                const hotspot = Array.from(hotspots).find(h => h.getAttribute('data-name') === name);
                selectMunicipality(name, hotspot);
            }
        });

        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.style.display = 'none';
            }
        });
    }

    // Select municipality and zoom
    function selectMunicipality(name, element) {
        const data = municipalityData[name];
        if (!data) return;

        // Clear existing markers
        markerContainer.innerHTML = '';

        // Highlight
        hotspots.forEach(h => h.classList.remove('active'));
        if (element) element.classList.add('active');

        // Update Info Overlay
        placeName.textContent = name;
        placeDescription.textContent = data.description;
        infoOverlay.classList.remove('hidden');

        // Zoom Animation
        if (element) {
            const rect = element.querySelector('rect');
            const x = parseFloat(rect.getAttribute('x')) + parseFloat(rect.getAttribute('width')) / 2;
            const y = parseFloat(rect.getAttribute('y')) + parseFloat(rect.getAttribute('height')) / 2;
            
            const mapWidth = 1040;
            const mapHeight = 692;
            const displayScale = 1000 / mapWidth;
            
            const scale = 2.5;
            const translateX = (mapWidth / 2 - x) * scale * displayScale;
            const translateY = (mapHeight / 2 - y) * scale * displayScale;
            
            zoomWrapper.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
            
            // Wait for zoom to finish before showing markers
            setTimeout(() => {
                createMarkers(name, data, x, y);
            }, 500);
        }
    }

    function createMarkers(name, data, centerX, centerY) {
        const spots = data.tourist_spots || [];
        if (!Array.isArray(spots) || spots.length === 0) return;

        // Position markers in a semi-circle around the center
        const radius = 80; // Distance from center
        const startAngle = -Math.PI / 2; // Start from top
        const angleStep = (Math.PI * 1.5) / Math.max(1, spots.length - 1); // Spread over 270 degrees

        spots.forEach((spot, index) => {
            const angle = startAngle + (index * angleStep);
            const posX = centerX + Math.cos(angle) * radius;
            const posY = centerY + Math.sin(angle) * radius;

            const marker = document.createElement('div');
            marker.className = 'spot-marker';
            marker.style.left = `${posX}px`;
            marker.style.top = `${posY}px`;
            
            // Use transition delay for staggered entrance
            marker.style.transitionDelay = `${index * 0.1}s`;

            marker.innerHTML = `
                <div class="spot-marker-inner">
                    <img src="https://via.placeholder.com/100x100?text=${encodeURIComponent(spot.name)}" alt="${spot.name}">
                </div>
            `;

            marker.addEventListener('click', (e) => {
                e.stopPropagation();
                showSpotDialog(spot);
            });

            markerContainer.appendChild(marker);
            
            // Force reflow and add visible class
            setTimeout(() => marker.classList.add('visible'), 50);
        });
    }

    function showSpotDialog(spot) {
        spotDialogTitle.textContent = spot.name;
        spotDialogDescription.textContent = spot.description;
        spotDialogDelicacies.textContent = spot.delicacies;
        spotDialog.classList.remove('hidden');
    }

    function showLightbox(spot) {
        lightboxImg.src = `https://via.placeholder.com/1200x800?text=${encodeURIComponent(spot)}`;
        lightboxCaption.textContent = spot;
        lightbox.classList.remove('hidden');
    }

    function resetMap() {
        zoomWrapper.style.transform = 'translate(0, 0) scale(1)';
        hotspots.forEach(h => h.classList.remove('active'));
        infoOverlay.classList.add('hidden');
        markerContainer.innerHTML = '';
        searchInput.value = '';
    }
});
