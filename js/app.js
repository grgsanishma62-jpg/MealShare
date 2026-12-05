
/* =========================================
   MEALSHARE ALDERSHOT
   MAIN APPLICATION JAVASCRIPT
   LocalStorage demonstration
========================================= */

const RESTAURANTS = {
    byanjan: {
        name: "BYANJAN RESTAURANT & CAFE",
        colour: "#26734d"
    },
    nanglo: {
        name: "NANGLO CAFE RESTAURANT",
        colour: "#bd6738"
    }
};

const STORAGE_KEYS = {
    donations: "mealshare_donations",
    requests: "mealshare_requests"
};

function readData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        console.error("Could not read saved data:", error);
        return [];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Could not save data:", error);
        alert("Browser storage is full. Try removing some old photos or records.");
        return false;
    }
}

function makeId() {
    return Date.now().toString() + Math.random().toString(16).slice(2);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}

function formatDate(date) {
    if (!date) return "Not specified";

    const parts = date.split("-");
    if (parts.length !== 3) return date;

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function restaurantName(id) {
    return RESTAURANTS[id]?.name || "Unknown restaurant";
}

function setFeedback(element, message, isError = false) {
    if (!element) return;

    element.textContent = message;
    element.className = isError ? "feedback error" : "feedback";
}

/* =========================================
   HOME PAGE
========================================= */

function loadPublicDonations() {
    const container = document.getElementById("publicDonations");
    if (!container) return;

    const donations = readData(STORAGE_KEYS.donations);

    const available = donations.filter(function (donation) {
        return Number(donation.portions) > Number(donation.distributed || 0)
            && donation.status !== "removed";
    });

    if (available.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                There are currently no food donations listed.
                Please check again later.
            </p>`;
        return;
    }

    container.innerHTML = available.map(function (donation) {
        const restaurantClass = donation.restaurant === "nanglo"
            ? "nanglo-text"
            : "byanjan-text";

        const remaining = Math.max(
            0,
            Number(donation.portions) - Number(donation.distributed || 0)
        );

        const image = donation.photo
            ? `<img src="${donation.photo}" alt="Food donation from ${escapeHTML(restaurantName(donation.restaurant))}">`
            : `<div class="empty-message">No photo provided</div>`;

        return `
            <article class="donation-card">
                ${image}
                <div class="donation-card-content">
                    <p class="donation-partner ${restaurantClass}">
                        ${escapeHTML(restaurantName(donation.restaurant))}
                    </p>
                    <h3>${escapeHTML(donation.description)}</h3>
                    <p><strong>Available portions:</strong> ${remaining}</p>
                    <p><strong>Available date:</strong> ${escapeHTML(formatDate(donation.date))}</p>
                    <p><strong>Collection information:</strong> ${escapeHTML(donation.notes || "Contact the restaurant for details.")}</p>
                    <span class="donation-status">Available</span>
                </div>
            </article>
        `;
    }).join("");
}

function setupPublicRequestForm() {
    const form = document.getElementById("publicRequestForm");
    if (!form) return;

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const restaurant = document.getElementById("requestRestaurant").value;
        const name = document.getElementById("requestName").value.trim();
        const contact = document.getElementById("requestContact").value.trim();
        const quantity = Number(document.getElementById("requestQuantity").value);
        const message = document.getElementById("requestMessage").value.trim();

        const feedback = document.getElementById("requestFeedback");

        if (!RESTAURANTS[restaurant]) {
            setFeedback(feedback, "Please select a restaurant.", true);
            return;
        }

        if (!name || !contact || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
            setFeedback(feedback, "Please enter valid request details.", true);
            return;
        }

        const requests = readData(STORAGE_KEYS.requests);

        const newRequest = {
            id: makeId(),
            restaurant: restaurant,
            name: name,
            contact: contact,
            quantity: quantity,
            message: message,
            status: "Pending",
            createdAt: new Date().toISOString()
        };

        requests.push(newRequest);

        if (!saveData(STORAGE_KEYS.requests, requests)) return;

        form.reset();

        setFeedback(
            feedback,
            "Your request has been submitted successfully. Thank you!"
        );
    });
}

/* =========================================
   DASHBOARD ACCESS
========================================= */

function checkDashboardLogin(restaurant) {
    const loggedIn = sessionStorage.getItem("mealshareLoggedIn");

    if (loggedIn !== restaurant) {
        alert("Please log in to access this restaurant dashboard.");
        window.location.href = "login.html";
        return false;
    }

    return true;
}

function setupLogout() {
    const button = document.getElementById("logoutButton");
    if (!button) return;

    button.addEventListener("click", function () {
        sessionStorage.removeItem("mealshareLoggedIn");
        window.location.href = "login.html";
    });
}

/* =========================================
   PHOTO READER
========================================= */

function readPhoto(file) {
    return new Promise(function (resolve, reject) {
        if (!file) {
            resolve("");
            return;
        }

        if (!file.type.startsWith("image/")) {
            reject(new Error("Please select an image file."));
            return;
        }

        if (file.size > 700 * 1024) {
            reject(new Error("Please choose a photo smaller than 700 KB."));
            return;
        }

        const reader = new FileReader();

        reader.onload = function () {
            resolve(reader.result);
        };

        reader.onerror = function () {
            reject(new Error("Could not read the selected photo."));
        };

        reader.readAsDataURL(file);
    });
}

/* =========================================
   ADD DONATION
========================================= */

function setupDonationForm(restaurant) {
    const form = document.getElementById("donationForm");
    if (!form) return;

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const feedback = document.getElementById("donationFeedback");
        const description = document.getElementById("foodDescription").value.trim();
        const portions = Number(document.getElementById("foodPortions").value);
        const date = document.getElementById("foodDate").value;
        const notes = document.getElementById("foodNotes").value.trim();
        const photoFile = document.getElementById("foodPhoto").files[0];

        if (!description || !date || !Number.isInteger(portions) || portions < 1 || portions > 100) {
            setFeedback(feedback, "Please complete the donation details correctly.", true);
            return;
        }

        try {
            const photo = await readPhoto(photoFile);
            const donations = readData(STORAGE_KEYS.donations);

            donations.push({
                id: makeId(),
                restaurant: restaurant,
                description: description,
                portions: portions,
                date: date,
                notes: notes,
                photo: photo,
                distributed: 0,
                collected: 0,
                status: "available",
                createdAt: new Date().toISOString()
            });

            if (!saveData(STORAGE_KEYS.donations, donations)) return;

            form.reset();

            setFeedback(feedback, "Your food donation has been published!");

            renderDashboard(restaurant);
        } catch (error) {
            setFeedback(feedback, error.message, true);
        }
    });
}

/* =========================================
   UPDATE COLLECTION AND DISTRIBUTION
========================================= */

function updateDonationAmounts(restaurant, donationId) {
    const donations = readData(STORAGE_KEYS.donations);

    const donation = donations.find(function (item) {
        return item.id === donationId && item.restaurant === restaurant;
    });

    if (!donation) return;

    const collectedInput = document.getElementById("collected-" + donationId);
    const distributedInput = document.getElementById("distributed-" + donationId);

    if (!collectedInput || !distributedInput) return;

    const collected = Number(collectedInput.value);
    const distributed = Number(distributedInput.value);
    const total = Number(donation.portions);

    if (
        !Number.isInteger(collected) ||
        !Number.isInteger(distributed) ||
        collected < 0 ||
        distributed < 0 ||
        collected > total ||
        distributed > collected
    ) {
        alert("Enter valid amounts. Distributed portions cannot exceed collected portions, and collected portions cannot exceed the total.");
        renderDashboard(restaurant);
        return;
    }

    donation.collected = collected;
    donation.distributed = distributed;

    saveData(STORAGE_KEYS.donations, donations);
    renderDashboard(restaurant);
    loadPublicDonations();
}

function deleteDonation(restaurant, donationId) {
    const confirmed = confirm("Are you sure you want to delete this donation?");

    if (!confirmed) return;

    const donations = readData(STORAGE_KEYS.donations);

    const updated = donations.filter(function (item) {
        return !(item.id === donationId && item.restaurant === restaurant);
    });

    saveData(STORAGE_KEYS.donations, updated);
    renderDashboard(restaurant);
    loadPublicDonations();
}

/* =========================================
   REQUEST MANAGEMENT
========================================= */

function updateRequestStatus(restaurant, requestId, newStatus) {
    const requests = readData(STORAGE_KEYS.requests);

    const request = requests.find(function (item) {
        return item.id === requestId && item.restaurant === restaurant;
    });

    if (!request) return;

    request.status = newStatus;

    saveData(STORAGE_KEYS.requests, requests);
    renderDashboard(restaurant);
}

function renderRequests(restaurant) {
    const container = document.getElementById("restaurantRequests");
    if (!container) return;

    const requests = readData(STORAGE_KEYS.requests).filter(function (request) {
        return request.restaurant === restaurant;
    });

    if (requests.length === 0) {
        container.innerHTML = `<p class="empty-message">No food requests yet.</p>`;
        return;
    }

    container.innerHTML = requests.map(function (request) {
        const statusClass = "status-" + request.status.toLowerCase();

        let buttons = "";

        if (request.status === "Pending") {
            buttons = `
                <button class="accept-button"
                    data-action="request-status"
                    data-id="${escapeHTML(request.id)}"
                    data-status="Accepted">Accept</button>

                <button class="reject-button"
                    data-action="request-status"
                    data-id="${escapeHTML(request.id)}"
                    data-status="Rejected">Reject</button>`;
        } else if (request.status === "Accepted") {
            buttons = `
                <button class="complete-button"
                    data-action="request-status"
                    data-id="${escapeHTML(request.id)}"
                    data-status="Completed">Mark Completed</button>`;
        }

        return `
            <article class="management-card">
                <div>
                    <div class="feature-icon">🙋</div>
                </div>

                <div>
                    <h3>Request from ${escapeHTML(request.name)}</h3>
                    <p><strong>Contact:</strong> ${escapeHTML(request.contact)}</p>
                    <p><strong>Requested portions:</strong> ${Number(request.quantity)}</p>
                    <p><strong>Message:</strong> ${escapeHTML(request.message || "No additional message")}</p>
                    <p><strong>Submitted:</strong> ${escapeHTML(new Date(request.createdAt).toLocaleString())}</p>

                    <span class="status-label ${statusClass}">
                        ${escapeHTML(request.status)}
                    </span>

                    <div class="management-actions">
                        ${buttons}
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

/* =========================================
   RENDER DONATIONS IN DASHBOARD
========================================= */

function renderDonations(restaurant) {
    const container = document.getElementById("restaurantDonations");
    if (!container) return;

    const donations = readData(STORAGE_KEYS.donations).filter(function (item) {
        return item.restaurant === restaurant;
    });

    if (donations.length === 0) {
        container.innerHTML = `<p class="empty-message">You have not added any donations yet.</p>`;
        return;
    }

    container.innerHTML = donations.map(function (donation) {
        const remaining = Number(donation.portions) - Number(donation.distributed || 0);

        const photo = donation.photo
            ? `<img src="${donation.photo}" alt="Donation photo">`
            : `<div class="empty-message">No photo</div>`;

        return `
            <article class="management-card">
                <div>${photo}</div>

                <div>
                    <h3>${escapeHTML(donation.description)}</h3>

                    <p><strong>Available date:</strong> ${escapeHTML(formatDate(donation.date))}</p>
                    <p><strong>Total portions:</strong> ${Number(donation.portions)}</p>
                    <p><strong>Remaining portions:</strong> ${remaining}</p>
                    <p><strong>Notes:</strong> ${escapeHTML(donation.notes || "No notes")}</p>

                    <div class="management-actions">
                        <label>
                            Collected:
                            <input type="number" min="0"
                                max="${Number(donation.portions)}"
                                id="collected-${escapeHTML(donation.id)}"
                                value="${Number(donation.collected || 0)}">
                        </label>

                        <label>
                            Distributed:
                            <input type="number" min="0"
                                max="${Number(donation.portions)}"
                                id="distributed-${escapeHTML(donation.id)}"
                                value="${Number(donation.distributed || 0)}">
                        </label>

                        <button class="action-button"
                            data-action="save-donation"
                            data-id="${escapeHTML(donation.id)}">
                            Save Tracking
                        </button>

                        <button class="delete-button"
                            data-action="delete-donation"
                            data-id="${escapeHTML(donation.id)}">
                            Delete
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

/* =========================================
   DASHBOARD STATISTICS
========================================= */

function updateStatistics(restaurant) {
    const donations = readData(STORAGE_KEYS.donations).filter(function (item) {
        return item.restaurant === restaurant;
    });

    const requests = readData(STORAGE_KEYS.requests).filter(function (item) {
        return item.restaurant === restaurant;
    });

    const totalPortions = donations.reduce(function (sum, item) {
        return sum + Number(item.portions);
    }, 0);

    const totalDistributed = donations.reduce(function (sum, item) {
        return sum + Number(item.distributed || 0);
    }, 0);

    document.getElementById("statDonations").textContent = donations.length;
    document.getElementById("statPortions").textContent = totalPortions;
    document.getElementById("statRequests").textContent = requests.length;
    document.getElementById("statDistributed").textContent = totalDistributed;
}

/* =========================================
   CSV EXPORT
========================================= */

function exportCSV(restaurant) {
    const donations = readData(STORAGE_KEYS.donations).filter(function (item) {
        return item.restaurant === restaurant;
    });

    const requests = readData(STORAGE_KEYS.requests).filter(function (item) {
        return item.restaurant === restaurant;
    });

    const rows = [
        [
            "Record Type",
            "Description / Name",
            "Date / Contact",
            "Total Portions",
            "Collected Portions",
            "Distributed Portions",
            "Status",
            "Notes"
        ]
    ];

    donations.forEach(function (item) {
        rows.push([
            "Donation",
            item.description,
            item.date,
            item.portions,
            item.collected || 0,
            item.distributed || 0,
            item.status,
            item.notes
        ]);
    });

    requests.forEach(function (item) {
        rows.push([
            "Request",
            item.name,
            item.contact,
            item.quantity,
            "",
            "",
            item.status,
            item.message
        ]);
    });

    function csvCell(value) {
        return '"' + String(value ?? "").replace(/"/g, '""') + '"';
    }

    const csv = "\uFEFF" + rows.map(function (row) {
        return row.map(csvCell).join(",");
    }).join("\r\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = restaurant + "-mealshare-records.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}

/* =========================================
   DASHBOARD BUTTON EVENTS
========================================= */

function setupDashboardActions(restaurant) {
    const donationsContainer = document.getElementById("restaurantDonations");
    const requestsContainer = document.getElementById("restaurantRequests");

    if (donationsContainer) {
        donationsContainer.addEventListener("click", function (event) {
            const button = event.target.closest("button[data-action]");
            if (!button) return;

            const id = button.dataset.id;
            const action = button.dataset.action;

            if (action === "save-donation") {
                updateDonationAmounts(restaurant, id);
            }

            if (action === "delete-donation") {
                deleteDonation(restaurant, id);
            }
        });
    }

    if (requestsContainer) {
        requestsContainer.addEventListener("click", function (event) {
            const button = event.target.closest("button[data-action]");
            if (!button) return;

            if (button.dataset.action === "request-status") {
                updateRequestStatus(
                    restaurant,
                    button.dataset.id,
                    button.dataset.status
                );
            }
        });
    }

    const exportButton = document.getElementById("exportButton");

    if (exportButton) {
        exportButton.addEventListener("click", function () {
            exportCSV(restaurant);
        });
    }
}

/* =========================================
   REFRESH DASHBOARD
========================================= */

function renderDashboard(restaurant) {
    renderDonations(restaurant);
    renderRequests(restaurant);
    updateStatistics(restaurant);
}

/* =========================================
   START APPLICATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.dataset.page;

    if (page === "home") {
        loadPublicDonations();
        setupPublicRequestForm();
    }

    if (page === "dashboard") {
        const restaurant = document.body.dataset.restaurant;

        if (!RESTAURANTS[restaurant]) {
            window.location.href = "index.html";
            return;
        }

        if (!checkDashboardLogin(restaurant)) return;

        setupLogout();
        setupDonationForm(restaurant);
        setupDashboardActions(restaurant);
        renderDashboard(restaurant);
    }
});
