const API_URL = 'http://127.0.0.1:5000/api/v1';

// Get a cookie value
function getCookie(name) {
    const cookies = document.cookie.split(';');

    for (let cookie of cookies) {
        cookie = cookie.trim();

        if (cookie.startsWith(name + '=')) {
            return cookie.substring(name.length + 1);
        }
    }

    return null;
}

// Login user
async function loginUser(email, password) {
    try {
        const response = await fetch(
            `${API_URL}/auth/login`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );

        const data = await response.json();

        if (response.ok) {
            document.cookie =
                `token=${data.access_token}; path=/`;

            window.location.href = 'index.html';
        } else {
            alert(
                'Login failed: ' +
                (
                    data.message ||
                    data.msg ||
                    'Invalid email or password'
                )
            );
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('An error occurred while logging in.');
    }
}

// Set up login form
function setupLogin() {
    const loginForm =
        document.getElementById('login-form');

    if (!loginForm) {
        return;
    }

    loginForm.addEventListener(
        'submit',
        async (event) => {
            event.preventDefault();

            const email =
                document.getElementById('email').value.trim();

            const password =
                document.getElementById('password').value;

            await loginUser(email, password);
        }
    );
}

// Check authentication and display login link
function checkAuthentication() {
    const token = getCookie('token');

    const loginLink =
        document.getElementById('login-link');

    if (loginLink) {
        if (token) {
            loginLink.style.display = 'none';
        } else {
            loginLink.style.display = 'block';
        }
    }

    // Fetch places whether a user is logged in or not
    fetchPlaces(token);
}

// Fetch places from API
async function fetchPlaces(token) {
    try {
        const headers = {};

        if (token) {
            headers['Authorization'] =
                `Bearer ${token}`;
        }

        const response = await fetch(
            `${API_URL}/places/`,
            {
                method: 'GET',
                headers: headers
            }
        );

        if (!response.ok) {
            console.error(
                'Failed to fetch places:',
                response.status
            );
            return;
        }

        const places = await response.json();
        displayPlaces(places);
    } catch (error) {
        console.error(
            'Error fetching places:',
            error
        );
    }
}

// Display all places on index.html
function displayPlaces(places) {
    const placesList =
        document.getElementById('places-list');

    if (!placesList) {
        return;
    }

    placesList.innerHTML = '';

    if (!places || places.length === 0) {
        placesList.innerHTML =
            '<p>No places available.</p>';
        return;
    }

    places.forEach((place) => {
        const placeCard =
            document.createElement('article');

        placeCard.className = 'place-card';
        placeCard.dataset.price = place.price;

        placeCard.innerHTML = `
            <h2>${place.name || place.title || 'Place'}</h2>
            <p>Price per night: $${place.price}</p>
            <p>${place.description || ''}</p>
            <a
                href="place.html?id=${encodeURIComponent(place.id)}"
                class="details-button"
            >
                View Details
            </a>
        `;

        placesList.appendChild(placeCard);
    });
}

// Set up price filter options
function setupPriceFilter() {
    const priceFilter =
        document.getElementById('price-filter');

    if (!priceFilter) {
        return;
    }

    const prices = [
        'All',
        10,
        50,
        100
    ];

    priceFilter.innerHTML = '';

    prices.forEach((price) => {
        const option =
            document.createElement('option');

        option.value = price;

        option.textContent =
            price === 'All'
                ? 'All'
                : `$${price}`;

        priceFilter.appendChild(option);
    });

    priceFilter.value = 'All';
}

// Filter displayed places without reloading the page
function filterPlaces() {
    const priceFilter =
        document.getElementById('price-filter');

    if (!priceFilter) {
        return;
    }

    const selectedPrice =
        priceFilter.value;

    const placeCards =
        document.querySelectorAll('.place-card');

    placeCards.forEach((card) => {
        const price =
            parseFloat(card.dataset.price);

        if (
            selectedPrice === 'All' ||
            price <= parseFloat(selectedPrice)
        ) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Set up index.html
function setupIndex() {
    const placesList =
        document.getElementById('places-list');

    if (!placesList) {
        return;
    }

    setupPriceFilter();
    checkAuthentication();

    const priceFilter =
        document.getElementById('price-filter');

    if (priceFilter) {
        priceFilter.addEventListener(
            'change',
            filterPlaces
        );
    }
}

// Get a place ID from ?id= in the URL
function getPlaceIdFromURL() {
    const params =
        new URLSearchParams(window.location.search);

    return params.get('id');
}

// Fetch selected place details
async function fetchPlaceDetails(token, placeId) {
    try {
        const headers = {};

        if (token) {
            headers['Authorization'] =
                `Bearer ${token}`;
        }

        const response = await fetch(
            `${API_URL}/places/${placeId}`,
            {
                method: 'GET',
                headers: headers
            }
        );

        if (!response.ok) {
            throw new Error(
                `Failed to fetch place details: ${response.status}`
            );
        }

        const place = await response.json();

        displayPlaceDetails(place);
        displayReviews(place.reviews || []);
    } catch (error) {
        console.error(
            'Error fetching place details:',
            error
        );

        const placeDetails =
            document.getElementById('place-details');

        if (placeDetails) {
            placeDetails.innerHTML =
                '<p>Unable to load place details.</p>';
        }
    }
}

// Display selected place details on place.html
function displayPlaceDetails(place) {
    const placeDetails =
        document.getElementById('place-details');

    if (!placeDetails) {
        return;
    }

    placeDetails.innerHTML = '';

    const title = document.createElement('h1');
    title.textContent =
        place.name || place.title || 'Place Details';

    const description = document.createElement('p');
    description.textContent =
        place.description || 'No description available.';

    const price = document.createElement('p');
    price.textContent =
        `Price per night: $${place.price}`;

    const amenitiesTitle =
        document.createElement('h2');
    amenitiesTitle.textContent = 'Amenities';

    const amenitiesList =
        document.createElement('ul');

    if (place.amenities && place.amenities.length > 0) {
        place.amenities.forEach((amenity) => {
            const amenityItem =
                document.createElement('li');

            amenityItem.textContent =
                amenity.name || amenity;

            amenitiesList.appendChild(amenityItem);
        });
    } else {
        const noAmenities =
            document.createElement('li');

        noAmenities.textContent =
            'No amenities available.';

        amenitiesList.appendChild(noAmenities);
    }

    placeDetails.appendChild(title);
    placeDetails.appendChild(description);
    placeDetails.appendChild(price);
    placeDetails.appendChild(amenitiesTitle);
    placeDetails.appendChild(amenitiesList);
}

// Display reviews on place.html
function displayReviews(reviews) {
    const reviewsSection =
        document.getElementById('reviews');

    if (!reviewsSection) {
        return;
    }

    reviewsSection.innerHTML = '<h2>Reviews</h2>';

    if (!reviews || reviews.length === 0) {
        reviewsSection.innerHTML +=
            '<p>No reviews yet.</p>';
        return;
    }

    reviews.forEach((review) => {
        const reviewCard =
            document.createElement('article');

        reviewCard.className = 'review-card';

        const rating = review.rating || 'N/A';
        const reviewText =
            review.text || review.comment || '';

        reviewCard.innerHTML = `
            <p>Rating: ${rating}/5</p>
            <p>${reviewText}</p>
        `;

        reviewsSection.appendChild(reviewCard);
    });
}

// Set up place.html
function setupPlacePage() {
    const placeDetails =
        document.getElementById('place-details');

    if (!placeDetails) {
        return;
    }

    const placeId = getPlaceIdFromURL();
    const token = getCookie('token');

    const addReviewSection =
        document.getElementById('add-review');

    const addReviewLink =
        document.getElementById('add-review-link');

    // Show Add a Review only for authenticated users
    if (addReviewSection) {
        if (token) {
            addReviewSection.style.display = 'block';

            if (addReviewLink && placeId) {
                addReviewLink.href =
                    `add_review.html?id=${encodeURIComponent(placeId)}`;
            }
        } else {
            addReviewSection.style.display = 'none';
        }
    }

    if (!placeId) {
        placeDetails.innerHTML =
            '<p>Place ID is missing from the URL.</p>';
        return;
    }

    fetchPlaceDetails(token, placeId);
}

// Submit review to API
async function submitReview(token, placeId, reviewText, rating) {
    try {
        const response = await fetch(
            `${API_URL}/reviews/`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    text: reviewText,
                    rating: Number(rating),
                    place_id: placeId
                })
            }
        );

        if (response.ok) {
            alert('Review submitted successfully!');

            const reviewForm =
                document.getElementById('review-form');

            if (reviewForm) {
                reviewForm.reset();
            }
        } else {
            const data = await response.json();

            alert(
                'Failed to submit review: ' +
                (
                    data.message ||
                    data.msg ||
                    'Please try again.'
                )
            );
        }
    } catch (error) {
        console.error(
            'Error submitting review:',
            error
        );

        alert(
            'An error occurred while submitting the review.'
        );
    }
}

// Set up add_review.html
function setupAddReviewPage() {
    const reviewForm =
        document.getElementById('review-form');

    const ratingSelect =
        document.getElementById('rating');

    // This prevents the code from running on place.html
    if (!reviewForm || !ratingSelect) {
        return;
    }

    const token = getCookie('token');

    // Redirect unauthenticated user to index page
    if (!token) {
        window.location.href = 'index.html';
        return;
    }

    const placeId = getPlaceIdFromURL();

    if (!placeId) {
        alert('Place ID is missing from the URL.');
        window.location.href = 'index.html';
        return;
    }

    const placeIdDisplay =
        document.getElementById('place-id-display');

    if (placeIdDisplay) {
        placeIdDisplay.textContent =
            `Adding a review for place: ${placeId}`;
    }

    reviewForm.addEventListener(
        'submit',
        async (event) => {
            event.preventDefault();

            const reviewText =
                document.getElementById('review').value.trim();

            const rating =
                ratingSelect.value;

            await submitReview(
                token,
                placeId,
                reviewText,
                rating
            );
        }
    );
}

// Initialize correct functions for each page
document.addEventListener(
    'DOMContentLoaded',
    () => {
        setupLogin();
        setupIndex();
        setupPlacePage();
        setupAddReviewPage();
    }
);