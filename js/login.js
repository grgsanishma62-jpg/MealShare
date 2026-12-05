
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
const passwordInput = document.getElementById("restaurantPassword");
const togglePassword = document.getElementById("togglePassword");
const feedback = document.getElementById("loginFeedback");

const loginBody = document.body;
const loginTitle = document.getElementById("loginTitle");
const loginEyebrow = document.getElementById("loginEyebrow");

// Read restaurant selection from URL if provided.
const parameters = new URLSearchParams(window.location.search);
const requestedRestaurant = parameters.get("restaurant");

if (requestedRestaurant && restaurantPasswords[requestedRestaurant]) {
    restaurantSelect.value = requestedRestaurant;
}

// Change login theme when a restaurant is selected.
function updateLoginTheme() {
    const restaurant = restaurantSelect.value;

    loginBody.classList.remove(
        "login-default",
        "login-byanjan",
        "login-nanglo"
    );

    if (restaurant === "byanjan") {
        loginBody.classList.add("login-byanjan");
        loginTitle.textContent = "BYANJAN Login";
        loginEyebrow.textContent = "BYANJAN RESTAURANT & CAFE";
    } else if (restaurant === "nanglo") {
        loginBody.classList.add("login-nanglo");
        loginTitle.textContent = "NANGLO Login";
        loginEyebrow.textContent = "NANGLO CAFE & RESTAURANT";
    } else {
        loginBody.classList.add("login-default");
        loginTitle.textContent = "Restaurant Login";
        loginEyebrow.textContent = "PARTNER ACCESS";
    }

    feedback.textContent = "";
    feedback.className = "feedback";
}

restaurantSelect.addEventListener("change", updateLoginTheme);

// Show or hide password.
togglePassword.addEventListener("click", function () {
    const showing = passwordInput.type === "text";

    passwordInput.type = showing ? "password" : "text";

    togglePassword.textContent = showing ? "Show" : "Hide";

    togglePassword.setAttribute(
        "aria-label",
        showing ? "Show password" : "Hide password"
    );

    togglePassword.setAttribute(
        "aria-pressed",
        String(!showing)
    );
});

// Login validation.
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const restaurant = restaurantSelect.value;
    const password = passwordInput.value;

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

    // Demonstration login only.
    sessionStorage.setItem("mealshareLoggedIn", restaurant);

    window.location.href = dashboardPages[restaurant];
});

// Apply the correct theme on initial page load.
updateLoginTheme();
