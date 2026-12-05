
const restaurantPasswords = {
    byanjan: "byanjan123",
    nanglo: "nanglo123"
};

const dashboardPages = {
    byanjan: "byanjan.html",
    nanglo: "nanglo.html"
};

const restaurantSelect = document.getElementById("restaurantChoice");
const loginForm = document.getElementById("loginForm");
const feedback = document.getElementById("loginFeedback");

// Preselect the restaurant if the visitor clicked its login link.
const parameters = new URLSearchParams(window.location.search);
const requestedRestaurant = parameters.get("restaurant");

if (requestedRestaurant && restaurantPasswords[requestedRestaurant]) {
    restaurantSelect.value = requestedRestaurant;
}

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const restaurant = restaurantSelect.value;
    const password = document.getElementById("restaurantPassword").value;

    if (!restaurantPasswords[restaurant]) {
        feedback.textContent = "Please select a restaurant.";
        feedback.className = "feedback error";
        return;
    }

    if (password !== restaurantPasswords[restaurant]) {
        feedback.textContent = "Incorrect password. Please try again.";
        feedback.className = "feedback error";
        return;
    }

    // Demo login only: this is not secure production authentication.
    sessionStorage.setItem("mealshareLoggedIn", restaurant);

    window.location.href = dashboardPages[restaurant];
});
