const API_URL = "http://localhost:3000";

// Charger les véhicules en vedette
async function loadFeaturedVehicles() {
    try {
        const response = await fetch(`${API_URL}/vehicules`);
        const vehicles = await response.json();
        
        // Prendre les 6 premiers véhicules comme featured
        const featuredVehicles = vehicles.slice(0, 6);
        const carouselTrack = document.getElementById('carouselTrack');
        
        if (carouselTrack) {
            if (featuredVehicles.length === 0) {
                carouselTrack.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 40px;">Aucun véhicule disponible pour le moment.</p>';
                return;
            }
            
            carouselTrack.innerHTML = featuredVehicles.map(vehicle => {
                const imageUrl = vehicle.image_url 
                    ? `${API_URL}/${vehicle.image_url}` 
                    : 'https://via.placeholder.com/300x200?text=No+Image';
                
                return `
                <div class="vehicle-card" onclick="window.location.href='vehicules.html'" style="cursor: pointer;">
                    <div class="vehicle-image-wrapper">
                        <img src="${imageUrl}" 
                             alt="${vehicle.marque || ''} ${vehicle.modele || ''}" 
                             onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                        <span class="featured-badge">Featured</span>
                        <button class="favorite-btn" aria-label="Ajouter aux favoris" onclick="event.stopPropagation();">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                    <div class="vehicle-info">
                        <h3 class="vehicle-name">${vehicle.marque || 'Marque'} ${vehicle.modele || 'Modèle'}</h3>
                        <p class="vehicle-price">$${(vehicle.prix_jour || 0).toLocaleString()}</p>
                        <div class="vehicle-details">
                            <span class="detail-item">
                                <i class="fas fa-map-marker-alt"></i>
                                Morocco
                            </span>
                            <span class="detail-item">
                                <i class="fas fa-gas-pump"></i>
                                ${vehicle.carburant || 'Diesel'}
                            </span>
                            <span class="detail-item">
                                <i class="fas fa-calendar"></i>
                                ${vehicle.annee || '2010'}
                            </span>
                        </div>
                    </div>
                </div>
            `;
            }).join('');
            
            // Recalculer le carousel après l'insertion des cartes
            setTimeout(() => {
                updateCarousel();
            }, 100);
        }
    } catch (error) {
        console.error('Erreur lors du chargement des véhicules:', error);
    }
}

// Carousel functionality
let currentIndex = 0;
const cardsPerView = 4;

function updateCarousel() {
    const track = document.getElementById('carouselTrack');
    if (!track) return;
    
    const cards = track.querySelectorAll('.vehicle-card');
    if (cards.length === 0) return;
    
    const cardWidth = cards[0].offsetWidth || 300;
    const gap = 20;
    const offset = -(currentIndex * (cardWidth + gap));
    track.style.transform = `translateX(${offset}px)`;
    
    // Mettre à jour l'état des boutons
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (prevBtn) {
        prevBtn.style.opacity = currentIndex === 0 ? '0.5' : '1';
        prevBtn.style.cursor = currentIndex === 0 ? 'not-allowed' : 'pointer';
    }
    
    if (nextBtn) {
        const totalCards = cards.length;
        const maxIndex = Math.max(0, totalCards - cardsPerView);
        nextBtn.style.opacity = currentIndex >= maxIndex ? '0.5' : '1';
        nextBtn.style.cursor = currentIndex >= maxIndex ? 'not-allowed' : 'pointer';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedVehicles();
    
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const track = document.getElementById('carouselTrack');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                updateCarousel();
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const cards = track?.querySelectorAll('.vehicle-card');
            if (!cards) return;
            
            const totalCards = cards.length;
            const maxIndex = Math.max(0, totalCards - cardsPerView);
            if (currentIndex < maxIndex) {
                currentIndex++;
                updateCarousel();
            }
        });
    }
    
    // Gestion des favoris
    document.addEventListener('click', (e) => {
        if (e.target.closest('.favorite-btn')) {
            const btn = e.target.closest('.favorite-btn');
            const icon = btn.querySelector('i');
            if (icon) {
                icon.classList.toggle('far');
                icon.classList.toggle('fas');
                icon.classList.toggle('favorited');
            }
        }
    });
    
    // Recalculer le carousel après le chargement des images
    setTimeout(() => {
        updateCarousel();
    }, 500);
    
    // Recalculer lors du redimensionnement de la fenêtre
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            updateCarousel();
        }, 250);
    });
});
