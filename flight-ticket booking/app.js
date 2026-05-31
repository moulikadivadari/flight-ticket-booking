/* --------------------------------------------------------------------------
   Premium Flight Ticket Booking - Application Logic
-------------------------------------------------------------------------- */

// Global Airports Database
const AIRPORTS = [
    { name: "New York", code: "JFK", full: "New York (JFK)" },
    { name: "Los Angeles", code: "LAX", full: "Los Angeles (LAX)" },
    { name: "London", code: "LHR", full: "London (LHR)" },
    { name: "Dubai", code: "DXB", full: "Dubai (DXB)" },
    { name: "Tokyo", code: "HND", full: "Tokyo (HND)" },
    { name: "Sydney", code: "SYD", full: "Sydney (SYD)" },
    { name: "Paris", code: "CDG", full: "Paris (CDG)" },
    { name: "Singapore", code: "SIN", full: "Singapore (SIN)" },
    { name: "Mumbai", code: "BOM", full: "Mumbai (BOM)" }
];

// Airlines config
const AIRLINES = [
    { name: "AeroLux", code: "AL", icon: "plane-takeoff", baseFactor: 1.25 },
    { name: "Oceanic Air", code: "OA", icon: "orbit", baseFactor: 0.95 },
    { name: "Skyline Airways", code: "SA", icon: "wind", baseFactor: 0.85 },
    { name: "JetStream Elite", code: "JS", icon: "zap", baseFactor: 1.15 },
    { name: "Horizon Airways", code: "HA", icon: "globe", baseFactor: 1.0 }
];

// Cabin class definitions
const CABIN_CLASSES = {
    Economy: { label: "Economy Class", priceMultiplier: 1.0, seatUpgradeRange: [0, 15], features: ["1x Carry-on bag", "Standard meal paid", "USB Outlet"] },
    Premium: { label: "Premium Economy", priceMultiplier: 1.5, seatUpgradeRange: [40, 75], features: ["1x Carry-on, 1x Checked", "Extra 5\" legroom", "Free soft drinks"] },
    Business: { label: "Business Class", priceMultiplier: 3.0, seatUpgradeRange: [150, 220], features: ["2x Checked bags", "Flat-bed seat", "Priority lounge access", "Free Wi-Fi"] },
    First: { label: "First Class", priceMultiplier: 6.0, seatUpgradeRange: [300, 450], features: ["Private suite cabin", "Fine dining champagne", "Luxury spa access", "Unlimited Wi-Fi"] }
};

// Application Booking State
const bookingState = {
    currentStep: 1,
    tripType: "one-way",
    from: { name: "New York", code: "JFK", full: "New York (JFK)" },
    to: { name: "London", code: "LHR", full: "London (LHR)" },
    departureDate: "",
    returnDate: "",
    travelers: {
        adults: 1,
        children: 0
    },
    cabinClass: "Economy", // Economy, Premium, Business, First
    
    // Search Results State
    flights: [],
    selectedFlight: null,
    selectedCabinClass: "Economy",
    
    // Seating State
    selectedSeats: [], // Array of seat IDs, e.g., ["12A"]
    seatFees: 0,
    
    // Passenger & Contact info
    passengers: [], // Array of passenger objects { name, gender, passport }
    contact: {
        email: "",
        mobile: ""
    },
    
    // Payment Card info
    card: {
        holder: "",
        number: "",
        expiry: "",
        cvv: ""
    }
};

// DOM Elements Cache
const DOM = {
    themeToggle: document.getElementById("theme-toggle"),
    steps: [
        document.getElementById("step-btn-1"),
        document.getElementById("step-btn-2"),
        document.getElementById("step-btn-3"),
        document.getElementById("step-btn-4"),
        document.getElementById("step-btn-5")
    ],
    progressLineFill: document.getElementById("progress-line-fill"),
    
    // Panels
    panelSearch: document.getElementById("panel-search"),
    panelSearching: document.getElementById("panel-searching"),
    panelFlights: document.getElementById("panel-flights"),
    panelSeat: document.getElementById("panel-seat"),
    panelPassenger: document.getElementById("panel-passenger"),
    panelTicket: document.getElementById("panel-ticket"),
    
    // Step 1: Search inputs
    tripTypeRadio: document.getElementsByName("trip-type"),
    inputFrom: document.getElementById("input-from"),
    inputTo: document.getElementById("input-to"),
    clearFrom: document.getElementById("clear-from"),
    clearTo: document.getElementById("clear-to"),
    suggestionsFrom: document.getElementById("suggestions-from"),
    suggestionsTo: document.getElementById("suggestions-to"),
    btnSwapAirports: document.getElementById("btn-swap-airports"),
    inputDeparture: document.getElementById("input-departure"),
    inputReturn: document.getElementById("input-return"),
    returnDateContainer: document.getElementById("return-date-container"),
    
    // Travelers dropdown
    travelersTrigger: document.getElementById("travelers-trigger"),
    travelersDisplay: document.getElementById("travelers-display"),
    travelersDropdownContent: document.getElementById("travelers-dropdown-content"),
    adultsVal: document.getElementById("adults-val"),
    adultsMinus: document.getElementById("adults-minus"),
    adultsPlus: document.getElementById("adults-plus"),
    childrenVal: document.getElementById("children-val"),
    childrenMinus: document.getElementById("children-minus"),
    childrenPlus: document.getElementById("children-plus"),
    classOptBtns: document.querySelectorAll(".class-opt-btn"),
    btnApplyTravelers: document.getElementById("btn-apply-travelers"),
    
    btnSearchFlights: document.getElementById("btn-search-flights"),
    destinationCards: document.querySelectorAll(".destination-card"),
    
    // Step 2: Flight Results Summary
    summaryFromCode: document.getElementById("summary-from-code"),
    summaryToCode: document.getElementById("summary-to-code"),
    summaryDate: document.getElementById("summary-date"),
    summaryTravelers: document.getElementById("summary-travelers"),
    summaryClass: document.getElementById("summary-class"),
    btnModifySearch: document.getElementById("btn-modify-search"),
    
    // Step 2 Filters
    priceRangeInput: document.getElementById("price-range"),
    priceFilterVal: document.getElementById("price-filter-val"),
    btnResetFilters: document.getElementById("btn-reset-filters"),
    airlinesCheckboxContainer: document.getElementById("airlines-checkbox-container"),
    sortFlightsSelect: document.getElementById("sort-flights-select"),
    flightsListWrapper: document.getElementById("flights-list-wrapper"),
    resultsCountText: document.getElementById("results-count-text"),
    
    // Step 3: Seating Map
    seatRowsContainer: document.getElementById("seat-rows-container"),
    seatSidebarAirline: document.getElementById("seat-sidebar-airline"),
    seatSidebarFrom: document.getElementById("seat-sidebar-from"),
    seatSidebarTo: document.getElementById("seat-sidebar-to"),
    seatSidebarClass: document.getElementById("seat-sidebar-class"),
    selectedSeatsListContainer: document.getElementById("selected-seats-list-container"),
    seatSidebarBaseFare: document.getElementById("seat-sidebar-base-fare"),
    seatSidebarUpgradeFee: document.getElementById("seat-sidebar-upgrade-fee"),
    seatSidebarTotal: document.getElementById("seat-sidebar-total"),
    btnConfirmSeats: document.getElementById("btn-confirm-seats"),
    
    // Step 4: Passenger Info Form
    passengersInputsContainer: document.getElementById("passengers-inputs-container"),
    contactEmail: document.getElementById("contact-email"),
    contactMobile: document.getElementById("contact-mobile"),
    passengerInfoForm: document.getElementById("passenger-info-form"),
    
    // Payment Card mirror
    creditCardPreview: document.getElementById("credit-card-preview"),
    ccNumberDisplay: document.getElementById("cc-number-display"),
    ccNameDisplay: document.getElementById("cc-name-display"),
    ccExpiryDisplay: document.getElementById("cc-expiry-display"),
    inputCardHolder: document.getElementById("card-holder"),
    inputCardNumber: document.getElementById("card-number"),
    inputCardExpiry: document.getElementById("card-expiry"),
    inputCardCvv: document.getElementById("card-cvv"),
    
    // Checkout Summary
    checkoutAirline: document.getElementById("checkout-airline"),
    checkoutFlightNum: document.getElementById("checkout-flight-num"),
    checkoutFromCode: document.getElementById("checkout-from-code"),
    checkoutFromTime: document.getElementById("checkout-from-time"),
    checkoutToCode: document.getElementById("checkout-to-code"),
    checkoutToTime: document.getElementById("checkout-to-time"),
    checkoutCabinClass: document.getElementById("checkout-cabin-class"),
    checkoutCountVal: document.getElementById("checkout-count-val"),
    checkoutBaseTotal: document.getElementById("checkout-base-total"),
    checkoutSeatTotal: document.getElementById("checkout-seat-total"),
    checkoutTaxes: document.getElementById("checkout-taxes"),
    checkoutFinalTotal: document.getElementById("checkout-final-total"),
    
    // Step 5: Ticket Complete
    ticketEmailText: document.getElementById("ticket-email-text"),
    ticketBoardingPassesContainer: document.getElementById("ticket-boarding-passes-container"),
    btnPrintTickets: document.getElementById("btn-print-tickets"),
    btnRestartBooking: document.getElementById("btn-restart-booking")
};

/* --------------------------------------------------------------------------
   Theme Handler (Light / Dark Mode toggle)
-------------------------------------------------------------------------- */
function initTheme() {
    const savedTheme = localStorage.getItem("aerolux-theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    updateThemeToggleIcon(savedTheme);
    
    DOM.themeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const newTheme = currentTheme === "light" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", newTheme);
        localStorage.setItem("aerolux-theme", newTheme);
        updateThemeToggleIcon(newTheme);
    });
}

function updateThemeToggleIcon(theme) {
    const icon = DOM.themeToggle.querySelector("i");
    if (theme === "light") {
        icon.setAttribute("data-lucide", "moon");
    } else {
        icon.setAttribute("data-lucide", "sun");
    }
    lucide.createIcons();
}

/* --------------------------------------------------------------------------
   Step Progress Routing Navigation
-------------------------------------------------------------------------- */
function goToStep(stepNum) {
    // Scroll to top of panel smoothly
    window.scrollTo({ top: 0, behavior: "smooth" });
    
    // Deactivate all panels
    const panels = [DOM.panelSearch, DOM.panelSearching, DOM.panelFlights, DOM.panelSeat, DOM.panelPassenger, DOM.panelTicket];
    panels.forEach(panel => {
        panel.classList.remove("active");
    });
    
    // Update bookingState step
    bookingState.currentStep = stepNum;
    
    // Determine which panel to show
    let activePanel;
    switch(stepNum) {
        case 1: activePanel = DOM.panelSearch; break;
        case 1.5: activePanel = DOM.panelSearching; break; // Radar loading step
        case 2: activePanel = DOM.panelFlights; break;
        case 3: activePanel = DOM.panelSeat; break;
        case 4: activePanel = DOM.panelPassenger; break;
        case 5: activePanel = DOM.panelTicket; break;
    }
    
    // Set active panel with a tiny delay to allow CSS transitions to trigger
    setTimeout(() => {
        activePanel.classList.add("active");
    }, 50);

    // Update Progress Bar UI (Steps 1 to 5)
    // Map internal decimal loading steps to progress visual steps
    const progressVisualStep = stepNum === 1.5 ? 2 : Math.floor(stepNum);
    
    // Update progress bar lines
    const fillPercent = ((progressVisualStep - 1) / 4) * 100;
    DOM.progressLineFill.style.width = `${fillPercent}%`;
    
    DOM.steps.forEach((stepElement, idx) => {
        const stepVal = idx + 1;
        stepElement.classList.remove("active", "completed");
        
        if (stepVal === progressVisualStep) {
            stepElement.classList.add("active");
        } else if (stepVal < progressVisualStep) {
            stepElement.classList.add("completed");
        }
    });
}

/* --------------------------------------------------------------------------
   Step 1: Flight Search Inputs & Dropdowns
-------------------------------------------------------------------------- */
function initStep1Search() {
    // Setup Default Dates: Today + 1 Day for departure, + 7 Days for return
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 8);
    
    DOM.inputDeparture.min = today.toISOString().split("T")[0];
    DOM.inputDeparture.value = tomorrow.toISOString().split("T")[0];
    
    DOM.inputReturn.min = tomorrow.toISOString().split("T")[0];
    DOM.inputReturn.value = nextWeek.toISOString().split("T")[0];
    
    // Sync state departure date
    bookingState.departureDate = DOM.inputDeparture.value;
    bookingState.returnDate = DOM.inputReturn.value;
    
    DOM.inputDeparture.addEventListener("change", (e) => {
        bookingState.departureDate = e.target.value;
        DOM.inputReturn.min = e.target.value;
        if (new Date(DOM.inputReturn.value) < new Date(e.target.value)) {
            DOM.inputReturn.value = e.target.value;
            bookingState.returnDate = e.target.value;
        }
    });
    
    DOM.inputReturn.addEventListener("change", (e) => {
        bookingState.returnDate = e.target.value;
    });

    // Trip Type Selector change events
    DOM.tripTypeRadio.forEach(radio => {
        radio.addEventListener("change", (e) => {
            bookingState.tripType = e.target.value;
            if (bookingState.tripType === "round-trip") {
                DOM.returnDateContainer.style.opacity = "1";
                DOM.returnDateContainer.style.pointerEvents = "auto";
                DOM.inputReturn.required = true;
            } else {
                DOM.returnDateContainer.style.opacity = "0.5";
                DOM.returnDateContainer.style.pointerEvents = "none";
                DOM.inputReturn.required = false;
            }
        });
    });

    // Autocomplete handling
    setupAutocomplete(DOM.inputFrom, DOM.suggestionsFrom, DOM.clearFrom, "from");
    setupAutocomplete(DOM.inputTo, DOM.suggestionsTo, DOM.clearTo, "to");
    
    // Swap Airports button
    DOM.btnSwapAirports.addEventListener("click", () => {
        const tempVal = DOM.inputFrom.value;
        DOM.inputFrom.value = DOM.inputTo.value;
        DOM.inputTo.value = tempVal;
        
        const tempState = { ...bookingState.from };
        bookingState.from = { ...bookingState.to };
        bookingState.to = tempState;
        
        // Toggle clears
        toggleClearButton(DOM.inputFrom, DOM.clearFrom);
        toggleClearButton(DOM.inputTo, DOM.clearTo);
    });

    // Travelers triggers & controls
    initTravelersDropdown();
    
    // Search click action
    DOM.btnSearchFlights.addEventListener("click", () => {
        performSearch();
    });

    // Trending Destinations click setup
    DOM.destinationCards.forEach(card => {
        card.addEventListener("click", () => {
            const destName = card.getAttribute("data-to");
            const airport = AIRPORTS.find(ap => ap.full === destName || ap.name === destName);
            if (airport) {
                DOM.inputTo.value = airport.full;
                bookingState.to = airport;
                toggleClearButton(DOM.inputTo, DOM.clearTo);
                performSearch();
            }
        });
    });
}

// Autocomplete Core Logic
function setupAutocomplete(inputEl, suggestionEl, clearBtn, stateKey) {
    toggleClearButton(inputEl, clearBtn);
    
    inputEl.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        toggleClearButton(inputEl, clearBtn);
        
        if (!query) {
            suggestionEl.innerHTML = "";
            suggestionEl.style.display = "none";
            return;
        }
        
        const filtered = AIRPORTS.filter(ap => 
            ap.name.toLowerCase().includes(query) || 
            ap.code.toLowerCase().includes(query) || 
            ap.full.toLowerCase().includes(query)
        );
        
        renderSuggestions(filtered, suggestionEl, inputEl, stateKey);
    });
    
    inputEl.addEventListener("focus", () => {
        // Show all suggestion dropdowns if query matches
        const query = inputEl.value.toLowerCase().trim();
        if (query) {
            const filtered = AIRPORTS.filter(ap => 
                ap.name.toLowerCase().includes(query) || 
                ap.code.toLowerCase().includes(query) || 
                ap.full.toLowerCase().includes(query)
            );
            renderSuggestions(filtered, suggestionEl, inputEl, stateKey);
        }
    });

    // Close suggestions when clicking outside
    document.addEventListener("click", (e) => {
        if (!inputEl.contains(e.target) && !suggestionEl.contains(e.target)) {
            suggestionEl.style.display = "none";
        }
    });
    
    clearBtn.addEventListener("click", () => {
        inputEl.value = "";
        suggestionEl.innerHTML = "";
        suggestionEl.style.display = "none";
        bookingState[stateKey] = null;
        toggleClearButton(inputEl, clearBtn);
        inputEl.focus();
    });
}

function toggleClearButton(inputEl, clearBtn) {
    if (inputEl.value) {
        clearBtn.style.display = "flex";
    } else {
        clearBtn.style.display = "none";
    }
}

function renderSuggestions(list, containerEl, inputEl, stateKey) {
    if (list.length === 0) {
        containerEl.innerHTML = `<div class="suggestion-item" style="cursor:default;color:var(--text-muted)">No airports found</div>`;
        containerEl.style.display = "block";
        return;
    }
    
    containerEl.innerHTML = list.map(ap => `
        <div class="suggestion-item" data-code="${ap.code}" data-name="${ap.name}" data-full="${ap.full}">
            <span class="airport-name">${ap.name}</span>
            <span class="airport-code">${ap.code}</span>
        </div>
    `).join("");
    
    containerEl.style.display = "block";
    
    // Bind click events to suggestion items
    containerEl.querySelectorAll(".suggestion-item").forEach(item => {
        item.addEventListener("click", () => {
            const selected = {
                name: item.getAttribute("data-name"),
                code: item.getAttribute("data-code"),
                full: item.getAttribute("data-full")
            };
            inputEl.value = selected.full;
            bookingState[stateKey] = selected;
            containerEl.style.display = "none";
            toggleClearButton(inputEl, containerEl.previousElementSibling.querySelector(".clear-input-btn") || inputEl.parentNode.querySelector(".clear-input-btn"));
        });
    });
}

// Travelers & Cabin class dropdown handlers
function initTravelersDropdown() {
    DOM.travelersTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        DOM.travelersTrigger.classList.toggle("active");
        
        const isDisplayed = window.getComputedStyle(DOM.travelersDropdownContent).display !== "none";
        DOM.travelersDropdownContent.style.display = isDisplayed ? "none" : "flex";
    });
    
    // Stop propagation inside dropdown clicks so it doesn't close immediately
    DOM.travelersDropdownContent.addEventListener("click", (e) => {
        e.stopPropagation();
    });
    
    // Close dropdown on click outside
    document.addEventListener("click", () => {
        DOM.travelersTrigger.classList.remove("active");
        DOM.travelersDropdownContent.style.display = "none";
    });
    
    // Increment/Decrement actions
    DOM.adultsPlus.addEventListener("click", () => {
        bookingState.travelers.adults++;
        updateTravelerCounters();
    });
    
    DOM.adultsMinus.addEventListener("click", () => {
        if (bookingState.travelers.adults > 1) {
            bookingState.travelers.adults--;
            updateTravelerCounters();
        }
    });

    DOM.childrenPlus.addEventListener("click", () => {
        bookingState.travelers.children++;
        updateTravelerCounters();
    });
    
    DOM.childrenMinus.addEventListener("click", () => {
        if (bookingState.travelers.children > 0) {
            bookingState.travelers.children--;
            updateTravelerCounters();
        }
    });

    // Cabin class button selector inside dropdown
    DOM.classOptBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            DOM.classOptBtns.forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            bookingState.cabinClass = e.target.getAttribute("data-class");
        });
    });

    // Apply button
    DOM.btnApplyTravelers.addEventListener("click", () => {
        DOM.travelersTrigger.classList.remove("active");
        DOM.travelersDropdownContent.style.display = "none";
        syncTravelersDisplay();
    });
}

function updateTravelerCounters() {
    DOM.adultsVal.textContent = bookingState.travelers.adults;
    DOM.childrenVal.textContent = bookingState.travelers.children;
    
    DOM.adultsMinus.disabled = bookingState.travelers.adults <= 1;
    DOM.childrenMinus.disabled = bookingState.travelers.children <= 0;
    
    // Limit to maximum 9 total passengers
    const total = bookingState.travelers.adults + bookingState.travelers.children;
    if (total >= 9) {
        DOM.adultsPlus.disabled = true;
        DOM.childrenPlus.disabled = true;
    } else {
        DOM.adultsPlus.disabled = false;
        DOM.childrenPlus.disabled = false;
    }
}

function syncTravelersDisplay() {
    const adults = bookingState.travelers.adults;
    const children = bookingState.travelers.children;
    const total = adults + children;
    
    const passengerText = total === 1 ? "1 Passenger" : `${total} Passengers`;
    const classText = bookingState.cabinClass;
    
    DOM.travelersDisplay.textContent = `${passengerText}, ${classText}`;
}

// Perform search action
function performSearch() {
    // Basic validation
    if (!bookingState.from) {
        alert("Please select a departure city.");
        DOM.inputFrom.focus();
        return;
    }
    if (!bookingState.to) {
        alert("Please select a destination.");
        DOM.inputTo.focus();
        return;
    }
    if (bookingState.from.code === bookingState.to.code) {
        alert("Departure and destination cannot be the same airport.");
        DOM.inputTo.focus();
        return;
    }
    if (!bookingState.departureDate) {
        alert("Please choose a departure date.");
        DOM.inputDeparture.focus();
        return;
    }

    // Enter Search Loader Radar
    goToStep(1.5);
    
    // Generate flights dynamically based on origin and destination
    bookingState.flights = generateMockFlights(bookingState.from, bookingState.to);
    
    // Simulate flight searching delay (2 seconds)
    setTimeout(() => {
        goToStep(2);
        renderFlights();
        initFiltersSidebar();
    }, 2200);
}

/* --------------------------------------------------------------------------
   Step 2: Flight Results & Generator
-------------------------------------------------------------------------- */
// Dynamic calculation of routes
function getRouteDistanceAndDuration(fromCode, toCode) {
    // Map distances in miles (rough values for simulation)
    const routes = {
        "JFK-LHR": { distance: 3450, duration: 440 }, // 7h 20m
        "JFK-DXB": { distance: 6840, duration: 740 }, // 12h 20m
        "JFK-HND": { distance: 6740, duration: 840 }, // 14h 00m
        "JFK-CDG": { distance: 3630, duration: 460 },
        "JFK-LAX": { distance: 2475, duration: 360 },
        "LHR-DXB": { distance: 3400, duration: 420 },
        "LHR-SIN": { distance: 6760, duration: 780 },
        "LAX-HND": { distance: 5450, duration: 690 },
        "CDG-SIN": { distance: 6470, duration: 730 },
        "DXB-BOM": { distance: 1200, duration: 190 }
    };
    
    const key = `${fromCode}-${toCode}`;
    const reverseKey = `${toCode}-${fromCode}`;
    
    if (routes[key]) return routes[key];
    if (routes[reverseKey]) return routes[reverseKey];
    
    // Default fallback calculation based on letters
    const charSum = (fromCode.charCodeAt(0) + toCode.charCodeAt(0)) * 20;
    return {
        distance: charSum + 800,
        duration: Math.floor(charSum / 3) + 120 // minutes
    };
}

function generateMockFlights(from, to) {
    const { distance, duration } = getRouteDistanceAndDuration(from.code, to.code);
    
    // Base seat ticket price calculation
    const baseTicketPrice = Math.floor(distance * 0.12 + 120);
    
    // Build 5 different flight alternatives
    return AIRLINES.map((airline, idx) => {
        // Randomize times
        const departureHour = 6 + (idx * 3.5);
        const depMin = idx % 2 === 0 ? "00" : "30";
        const formattedDepTime = `${Math.floor(departureHour) % 12 || 12}:${depMin} ${departureHour >= 12 && departureHour < 24 ? "PM" : "AM"}`;
        
        // Calculate arrival time
        const arrivalTimeMinutes = (Math.floor(departureHour) * 60 + (idx % 2 === 0 ? 0 : 30)) + duration;
        const arrivalHour = Math.floor(arrivalTimeMinutes / 60) % 24;
        const arrivalMin = arrivalTimeMinutes % 60;
        const formattedArrTime = `${arrivalHour % 12 || 12}:${arrivalMin < 10 ? '0' + arrivalMin : arrivalMin} ${arrivalHour >= 12 ? "PM" : "AM"}`;
        
        // Adjust duration per airline slightly (+/- 20 mins)
        const airlineDuration = duration + ((idx - 2) * 10);
        
        // Pricing per airline
        const flightPrice = Math.floor(baseTicketPrice * airline.baseFactor);
        
        // Layovers: index 2 has 1 layover, others non-stop
        const layovers = idx === 2 ? 1 : 0;
        const layoverCity = layovers > 0 ? "CDG" : "";
        
        return {
            id: `${airline.code}-${100 + idx * 54}`,
            airline: airline.name,
            airlineCode: airline.code,
            airlineIcon: airline.icon,
            flightNumber: `${airline.code}-${120 + idx * 23}`,
            departureTime: formattedDepTime,
            arrivalTime: formattedArrTime,
            duration: airlineDuration,
            layovers: layovers,
            layoverCity: layoverCity,
            basePrice: flightPrice,
            seatsLeft: 12 + (idx * 3)
        };
    });
}

function formatDuration(minutes) {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs}h ${mins}m`;
}

function renderFlights() {
    // Populate summaries
    DOM.summaryFromCode.textContent = bookingState.from.code;
    DOM.summaryToCode.textContent = bookingState.to.code;
    
    // Format departure date
    const dateObj = new Date(bookingState.departureDate);
    const formattedDate = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    DOM.summaryDate.textContent = formattedDate;
    
    const passengersCount = bookingState.travelers.adults + bookingState.travelers.children;
    DOM.summaryTravelers.textContent = passengersCount === 1 ? "1 Traveler" : `${passengersCount} Travelers`;
    DOM.summaryClass.textContent = CABIN_CLASSES[bookingState.cabinClass].label;
    
    // Apply filters and sorting
    let filteredFlights = [...bookingState.flights];
    
    // 1. Price range filter
    const maxPrice = parseFloat(DOM.priceRangeInput.value);
    filteredFlights = filteredFlights.filter(f => f.basePrice <= maxPrice);
    
    // 2. Stops filter
    const stopsChecked = Array.from(document.querySelectorAll("input[name='stops']:checked")).map(el => parseInt(el.value));
    filteredFlights = filteredFlights.filter(f => stopsChecked.includes(f.layovers));
    
    // 3. Airline filter
    const airlineChecked = Array.from(document.querySelectorAll("input[name='airlines']:checked")).map(el => el.value);
    if (airlineChecked.length > 0) {
        filteredFlights = filteredFlights.filter(f => airlineChecked.includes(f.airline));
    }
    
    // Sort
    const sortVal = DOM.sortFlightsSelect.value;
    if (sortVal === "cheapest") {
        filteredFlights.sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortVal === "fastest") {
        filteredFlights.sort((a, b) => a.duration - b.duration);
    } else if (sortVal === "departure") {
        // Simple string time compare (am/pm sorting)
        filteredFlights.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
    }
    
    // Render
    DOM.resultsCountText.textContent = `Showing ${filteredFlights.length} available flights`;
    
    if (filteredFlights.length === 0) {
        DOM.flightsListWrapper.innerHTML = `
            <div class="glass" style="padding:3rem; border-radius:var(--border-radius-lg); text-align:center; color:var(--text-muted)">
                <i data-lucide="info" style="width:40px; height:40px; margin-bottom:1rem; color:var(--accent-secondary)"></i>
                <h3>No Flights Match Your Criteria</h3>
                <p style="margin-top:0.5rem; font-size:0.9rem;">Try adjusting your filters or raising the price budget.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    DOM.flightsListWrapper.innerHTML = filteredFlights.map(flight => {
        const isSelectedFlight = bookingState.selectedFlight && bookingState.selectedFlight.id === flight.id;
        
        // Show cabin classes drawer inside if active
        let classDrawerHtml = "";
        if (isSelectedFlight) {
            classDrawerHtml = `
                <div class="flight-card-classes-drawer">
                    <span class="drawer-title">Choose Travel Comfort Class</span>
                    <div class="cabin-classes-grid">
                        ${Object.keys(CABIN_CLASSES).map(clsKey => {
                            const cls = CABIN_CLASSES[clsKey];
                            const calculatedClassPrice = Math.floor(flight.basePrice * cls.priceMultiplier);
                            const isClsSelected = bookingState.selectedCabinClass === clsKey;
                            
                            return `
                                <div class="class-card-option ${isClsSelected ? 'selected' : ''}" data-flight-id="${flight.id}" data-class="${clsKey}">
                                    <div class="class-card-header">
                                        <div>
                                            <div class="class-card-name">${clsKey}</div>
                                            <div class="class-card-price">$${calculatedClassPrice}</div>
                                        </div>
                                        <div class="class-select-indicator">
                                            <i data-lucide="check"></i>
                                        </div>
                                    </div>
                                    <ul class="class-features-list">
                                        ${cls.features.map(f => `<li><i data-lucide="check-circle-2"></i><span>${f}</span></li>`).join("")}
                                    </ul>
                                </div>
                            `;
                        }).join("")}
                    </div>
                    <div class="drawer-actions">
                        <button class="btn-primary" id="btn-proceed-to-seat">
                            <span>Proceed to Seat Selection</span>
                            <i data-lucide="armchair"></i>
                        </button>
                    </div>
                </div>
            `;
        }

        return `
            <div class="flight-card glass">
                <div class="flight-card-main">
                    <div class="airline-info">
                        <div class="airline-logo-circle">
                            <i data-lucide="${flight.airlineIcon}"></i>
                        </div>
                        <div class="airline-details">
                            <span class="airline-name">${flight.airline}</span>
                            <span class="flight-number">${flight.flightNumber}</span>
                        </div>
                    </div>
                    
                    <div class="time-node">
                        <span class="time">${flight.departureTime}</span>
                        <span class="code">${bookingState.from.code}</span>
                    </div>
                    
                    <div class="flight-duration-path">
                        <span class="duration-text">${formatDuration(flight.duration)}</span>
                        <div class="path-visual">
                            <div class="dot"></div>
                            <div class="line"></div>
                            <i data-lucide="plane"></i>
                            <div class="dot"></div>
                        </div>
                        <span class="layover-text">${flight.layovers > 0 ? `1 Stop (${flight.layoverCity})` : 'Non-stop'}</span>
                    </div>
                    
                    <div class="time-node">
                        <span class="time">${flight.arrivalTime}</span>
                        <span class="code">${bookingState.to.code}</span>
                    </div>
                    
                    <div class="price-booking">
                        <span class="price">$${flight.basePrice}</span>
                        <button class="btn-secondary btn-sm select-flight-trigger" data-flight-id="${flight.id}">
                            <span>${isSelectedFlight ? 'Hide Classes' : 'Select Class'}</span>
                        </button>
                    </div>
                </div>
                ${classDrawerHtml}
            </div>
        `;
    }).join("");
    
    // Bind triggers
    document.querySelectorAll(".select-flight-trigger").forEach(btn => {
        btn.addEventListener("click", () => {
            const flightId = btn.getAttribute("data-flight-id");
            const targetFlight = bookingState.flights.find(f => f.id === flightId);
            
            if (bookingState.selectedFlight && bookingState.selectedFlight.id === flightId) {
                // Toggle closing it
                bookingState.selectedFlight = null;
            } else {
                bookingState.selectedFlight = targetFlight;
            }
            renderFlights();
        });
    });

    // Class selection within dynamic drawer
    document.querySelectorAll(".class-card-option").forEach(card => {
        card.addEventListener("click", () => {
            const cls = card.getAttribute("data-class");
            bookingState.selectedCabinClass = cls;
            renderFlights();
        });
    });

    // Seat proceed
    const btnProceedToSeat = document.getElementById("btn-proceed-to-seat");
    if (btnProceedToSeat) {
        btnProceedToSeat.addEventListener("click", () => {
            // Load and build Seating Layout
            initSeatMapPanel();
            goToStep(3);
        });
    }

    lucide.createIcons();
}

// Modify search button back to Step 1
DOM.btnModifySearch.addEventListener("click", () => {
    goToStep(1);
});

// Filters sidebar items
function initFiltersSidebar() {
    // Generate airlines filter checkbox list dynamically
    const airlinesList = [...new Set(bookingState.flights.map(f => f.airline))];
    
    DOM.priceRangeInput.addEventListener("input", (e) => {
        DOM.priceFilterVal.textContent = `Up to $${e.target.value}`;
        renderFlights();
    });
    
    DOM.airlinesCheckboxContainer.innerHTML = airlinesList.map(airline => `
        <label class="checkbox-label">
            <input type="checkbox" name="airlines" value="${airline}" checked>
            <span class="custom-checkbox"></span>
            <span>${airline}</span>
        </label>
    `).join("");

    // Bind event listeners to new checkboxes
    document.querySelectorAll("input[name='airlines']").forEach(box => {
        box.addEventListener("change", renderFlights);
    });

    document.querySelectorAll("input[name='stops']").forEach(box => {
        box.addEventListener("change", renderFlights);
    });

    DOM.sortFlightsSelect.addEventListener("change", renderFlights);
}

// Reset filters button
DOM.btnResetFilters.addEventListener("click", () => {
    DOM.priceRangeInput.value = 2500;
    DOM.priceFilterVal.textContent = "Up to $2500";
    
    document.querySelectorAll("input[name='stops']").forEach(box => {
        box.checked = true;
    });

    document.querySelectorAll("input[name='airlines']").forEach(box => {
        box.checked = true;
    });
    
    DOM.sortFlightsSelect.value = "cheapest";
    renderFlights();
});

/* --------------------------------------------------------------------------
   Step 3: Seating Layout Panel
-------------------------------------------------------------------------- */
function initSeatMapPanel() {
    const flight = bookingState.selectedFlight;
    const cabin = bookingState.selectedCabinClass;
    
    DOM.seatSidebarAirline.textContent = flight.airline;
    DOM.seatSidebarFrom.textContent = bookingState.from.code;
    DOM.seatSidebarTo.textContent = bookingState.to.code;
    DOM.seatSidebarClass.textContent = CABIN_CLASSES[cabin].label;
    
    // Clear selections
    bookingState.selectedSeats = [];
    bookingState.seatFees = 0;
    updateSeatSelectionSummary();
    
    // Generate seating chart
    buildAircraftSeating();
}

function buildAircraftSeating() {
    DOM.seatRowsContainer.innerHTML = "";
    
    // Setup plane rows according to selected cabin class
    // Economy: Rows 13-30
    // Business: Rows 4-8
    // First Class: Rows 1-3
    // Premium Economy: Rows 9-12
    let rowsRange = [];
    let isBusinessOrFirst = false;
    
    const cabin = bookingState.selectedCabinClass;
    if (cabin === "First") {
        rowsRange = [1, 2, 3];
        isBusinessOrFirst = true;
    } else if (cabin === "Business") {
        rowsRange = [4, 5, 6, 7, 8];
        isBusinessOrFirst = true;
    } else if (cabin === "Premium") {
        rowsRange = [9, 10, 11, 12];
    } else {
        rowsRange = Array.from({ length: 14 }, (_, i) => i + 13); // 13 to 26
    }
    
    rowsRange.forEach(rowNum => {
        const rowEl = document.createElement("div");
        rowEl.className = "seat-row";
        
        // Add row identifier labels
        const rowNumEl = document.createElement("span");
        rowNumEl.className = "row-num";
        rowNumEl.textContent = rowNum;
        rowEl.appendChild(rowNumEl);
        
        // Columns setup (A, B, C, Aisle, D, E, F)
        // For First and Business, we make a roomier layout A, [Aisle], D, E, [Aisle], F or A, B, [Aisle], E, F. 
        // Let's keep grid dimensions consistent but block or style seats roomier.
        const seatsInRow = ["A", "B", "C", "Aisle", "D", "E", "F"];
        
        seatsInRow.forEach(seatLetter => {
            if (seatLetter === "Aisle") {
                const aisle = document.createElement("span");
                aisle.className = "aisle-space";
                rowEl.appendChild(aisle);
                return;
            }
            
            // Render Business/First seats roomier (e.g. no middle B & E seats)
            if (isBusinessOrFirst && (seatLetter === "B" || seatLetter === "E")) {
                const spacer = document.createElement("span");
                spacer.className = "seat-cell empty-space";
                rowEl.appendChild(spacer);
                return;
            }
            
            const seatId = `${rowNum}${seatLetter}`;
            const seatEl = document.createElement("div");
            seatEl.className = "seat-cell";
            seatEl.textContent = seatLetter;
            seatEl.setAttribute("data-seat-id", seatId);
            
            // Seat status mock logic (using deterministic generation based on seat name to keep consistency)
            const seed = (rowNum * 7) + seatLetter.charCodeAt(0);
            const isOccupied = seed % 3 === 0; // Approx 33% seats occupied
            
            if (isOccupied) {
                seatEl.className += " occupied";
                seatEl.title = "Seat Occupied";
            } else {
                seatEl.className += " available";
                
                // Add click listener
                seatEl.addEventListener("click", () => {
                    handleSeatClick(seatId, seatEl);
                });
            }
            
            rowEl.appendChild(seatEl);
        });
        
        DOM.seatRowsContainer.appendChild(rowEl);
    });
}

function handleSeatClick(seatId, seatEl) {
    const totalTravelers = bookingState.travelers.adults + bookingState.travelers.children;
    const seatIdx = bookingState.selectedSeats.indexOf(seatId);
    
    if (seatIdx !== -1) {
        // Seat already selected -> Unselect
        bookingState.selectedSeats.splice(seatIdx, 1);
        seatEl.classList.remove("selected");
    } else {
        // Check if traveler limit reached
        if (bookingState.selectedSeats.length >= totalTravelers) {
            // Remove the first selected seat to make room
            const firstSelectedSeatId = bookingState.selectedSeats.shift();
            const prevSelectedEl = document.querySelector(`.seat-cell.selected[data-seat-id="${firstSelectedSeatId}"]`);
            if (prevSelectedEl) prevSelectedEl.classList.remove("selected");
        }
        
        bookingState.selectedSeats.push(seatId);
        seatEl.classList.add("selected");
    }
    
    // Calculate custom seat fees (e.g. exit rows or front rows cost slightly more)
    let totalSeatUpgradeFees = 0;
    const upgradeRange = CABIN_CLASSES[bookingState.selectedCabinClass].seatUpgradeRange;
    
    bookingState.selectedSeats.forEach(seat => {
        const row = parseInt(seat);
        // Base upgrade fee for the cabin class plus small row factors
        const baseClassUpgradeFee = upgradeRange[0];
        const rowBonus = row % 5 === 0 ? 25 : 0; // Extra legroom mockup rows
        totalSeatUpgradeFees += (baseClassUpgradeFee + rowBonus);
    });
    
    bookingState.seatFees = totalSeatUpgradeFees;
    updateSeatSelectionSummary();
}

function updateSeatSelectionSummary() {
    const totalTravelers = bookingState.travelers.adults + bookingState.travelers.children;
    const selectedCount = bookingState.selectedSeats.length;
    
    DOM.selectedSeatsListContainer.innerHTML = "";
    
    if (selectedCount === 0) {
        DOM.selectedSeatsListContainer.innerHTML = `
            <div class="no-seat-placeholder">
                <i data-lucide="armchair"></i>
                <p>Choose exactly ${totalTravelers} seat${totalTravelers > 1 ? 's' : ''} to continue.</p>
            </div>
        `;
        DOM.btnConfirmSeats.disabled = true;
        
        DOM.seatSidebarBaseFare.textContent = "$0.00";
        DOM.seatSidebarUpgradeFee.textContent = "$0.00";
        DOM.seatSidebarTotal.textContent = "$0.00";
        lucide.createIcons();
        return;
    }
    
    // Add seat badges
    const flight = bookingState.selectedFlight;
    const ticketClass = bookingState.selectedCabinClass;
    const baseClassPrice = Math.floor(flight.basePrice * CABIN_CLASSES[ticketClass].priceMultiplier);
    
    bookingState.selectedSeats.forEach(seatId => {
        const row = parseInt(seatId);
        const upgradeRange = CABIN_CLASSES[ticketClass].seatUpgradeRange;
        const upgradePrice = upgradeRange[0] + (row % 5 === 0 ? 25 : 0);
        
        const badgeEl = document.createElement("div");
        badgeEl.className = "seat-summary-badge-item";
        badgeEl.innerHTML = `
            <div class="badge-details">
                <span class="seat-id">Seat ${seatId}</span>
                <span class="seat-type">${row % 5 === 0 ? 'Comfort Extra Legroom' : 'Standard Cabin'}</span>
            </div>
            <span class="badge-price">+$${upgradePrice}</span>
        `;
        DOM.selectedSeatsListContainer.appendChild(badgeEl);
    });
    
    // Pricing computations
    const baseTotal = baseClassPrice * totalTravelers;
    const seatFees = bookingState.seatFees;
    const grandTotal = baseTotal + seatFees;
    
    DOM.seatSidebarBaseFare.textContent = `$${baseTotal}`;
    DOM.seatSidebarUpgradeFee.textContent = `$${seatFees}`;
    DOM.seatSidebarTotal.textContent = `$${grandTotal}`;
    
    // Enable Proceed button only if all travelers have an assigned seat
    DOM.btnConfirmSeats.disabled = selectedCount !== totalTravelers;
    lucide.createIcons();
}

// Seat confirmation navigation to Passenger details
DOM.btnConfirmSeats.addEventListener("click", () => {
    initPassengerFormStep();
    goToStep(4);
});

/* --------------------------------------------------------------------------
   Step 4: Passengers Form details & Payment Visualizer
-------------------------------------------------------------------------- */
function initPassengerFormStep() {
    const totalTravelers = bookingState.travelers.adults + bookingState.travelers.children;
    const cabin = bookingState.selectedCabinClass;
    const flight = bookingState.selectedFlight;
    const basePrice = Math.floor(flight.basePrice * CABIN_CLASSES[cabin].priceMultiplier);
    
    // Checkout Summary syncing
    DOM.checkoutAirline.textContent = flight.airline;
    DOM.checkoutFlightNum.textContent = flight.flightNumber;
    DOM.checkoutFromCode.textContent = bookingState.from.code;
    DOM.checkoutFromTime.textContent = flight.departureTime;
    DOM.checkoutToCode.textContent = bookingState.to.code;
    DOM.checkoutToTime.textContent = flight.arrivalTime;
    DOM.checkoutCabinClass.textContent = CABIN_CLASSES[cabin].label;
    DOM.checkoutCountVal.textContent = totalTravelers;
    
    const baseTotalVal = basePrice * totalTravelers;
    const taxesVal = 45 * totalTravelers;
    const finalVal = baseTotalVal + bookingState.seatFees + taxesVal;
    
    DOM.checkoutBaseTotal.textContent = `$${baseTotalVal}`;
    DOM.checkoutSeatTotal.textContent = `$${bookingState.seatFees}`;
    DOM.checkoutTaxes.textContent = `$${taxesVal}`;
    DOM.checkoutFinalTotal.textContent = `$${finalVal}`;

    // Rebuild dynamic forms for N passengers
    DOM.passengersInputsContainer.innerHTML = "";
    
    // Generate passengers inputs
    let passengerIdx = 1;
    for (let i = 0; i < bookingState.travelers.adults; i++) {
        renderPassengerFormInputs(passengerIdx, "Adult", i === 0);
        passengerIdx++;
    }
    for (let i = 0; i < bookingState.travelers.children; i++) {
        renderPassengerFormInputs(passengerIdx, "Child", false);
        passengerIdx++;
    }
    
    // Add custom card updates events
    initPaymentFormEvents();
    
    // Initialize input values in input event triggers
    lucide.createIcons();
}

function renderPassengerFormInputs(index, type, isLead) {
    const pForm = document.createElement("div");
    pForm.className = "form-section";
    pForm.innerHTML = `
        <h3>Passenger ${index} (${type}${isLead ? ' - Lead Traveler' : ''})</h3>
        <div class="form-grid">
            <div class="form-group floating-label-group">
                <input type="text" id="p-name-${index}" class="passenger-name-input" placeholder=" " required autocomplete="off">
                <label for="p-name-${index}">First & Last Name</label>
                <i data-lucide="user" class="form-input-icon"></i>
            </div>
            
            <div class="form-group floating-label-group">
                <select id="p-gender-${index}" required>
                    <option value="" disabled selected></option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                </select>
                <label for="p-gender-${index}">Gender</label>
                <i data-lucide="sparkles" class="form-input-icon"></i>
            </div>

            <div class="form-group floating-label-group">
                <input type="text" id="p-passport-${index}" placeholder=" " required uppercase autocomplete="off">
                <label for="p-passport-${index}">Passport/ID Number</label>
                <i data-lucide="file-digit" class="form-input-icon"></i>
            </div>

            <div class="form-group floating-label-group">
                <input type="date" id="p-dob-${index}" placeholder=" " required>
                <label for="p-dob-${index}">Date of Birth</label>
                <i data-lucide="calendar" class="form-input-icon"></i>
            </div>
        </div>
    `;
    DOM.passengersInputsContainer.appendChild(pForm);
    
    // Hook up uppercase constraint for passport inputs
    const passInput = document.getElementById(`p-passport-${index}`);
    passInput.addEventListener("input", (e) => {
        e.target.value = e.target.value.toUpperCase();
    });

    // Setup first traveler name to sync with CC Cardholder name by default
    if (isLead) {
        const leadNameInput = document.getElementById(`p-name-${index}`);
        leadNameInput.addEventListener("input", (e) => {
            if (!DOM.inputCardHolder.value) {
                DOM.ccNameDisplay.textContent = e.target.value.toUpperCase() || "PASSENGER NAME";
            }
        });
    }
}

// Payment Visual card updates
function initPaymentFormEvents() {
    // Cardholder name mirror
    DOM.inputCardHolder.addEventListener("input", (e) => {
        DOM.ccNameDisplay.textContent = e.target.value.toUpperCase() || "PASSENGER NAME";
    });
    
    // Card number spacing format & mirror
    DOM.inputCardNumber.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let matches = value.match(/\d{4,16}/g);
        let match = matches && matches[0] || '';
        let parts = [];
        
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        
        if (parts.length > 0) {
            e.target.value = parts.join(' ');
        } else {
            e.target.value = value;
        }
        
        DOM.ccNumberDisplay.textContent = e.target.value || "•••• •••• •••• ••••";
    });
    
    // Expiry MM/YY formatting & mirror
    DOM.inputCardExpiry.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (value.length > 2) {
            e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
        } else {
            e.target.value = value;
        }
        DOM.ccExpiryDisplay.textContent = e.target.value || "MM/YY";
    });

    // CVV formatting & mirror
    DOM.inputCardCvv.addEventListener("input", (e) => {
        const cvvVal = document.getElementById("cc-cvv-display");
        if (cvvVal) {
            cvvVal.textContent = e.target.value || "•••";
        }
    });
    
    // Flip card mockup effect on CVV focus (Optional, nice aesthetics!)
    DOM.inputCardCvv.addEventListener("focus", () => {
        DOM.creditCardPreview.classList.add("flipped");
    });
    
    DOM.inputCardCvv.addEventListener("blur", () => {
        DOM.creditCardPreview.classList.remove("flipped");
    });
}

// Passenger Form Submit Event
DOM.passengerInfoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    // Capture passenger details
    bookingState.passengers = [];
    const totalTravelers = bookingState.travelers.adults + bookingState.travelers.children;
    for (let i = 1; i <= totalTravelers; i++) {
        bookingState.passengers.push({
            name: document.getElementById(`p-name-${i}`).value,
            gender: document.getElementById(`p-gender-${i}`).value,
            passport: document.getElementById(`p-passport-${i}`).value,
            dob: document.getElementById(`p-dob-${i}`).value,
            seat: bookingState.selectedSeats[i - 1]
        });
    }
    
    // Contact
    bookingState.contact.email = DOM.contactEmail.value;
    bookingState.contact.mobile = DOM.contactMobile.value;
    
    // Render Boarding tickets
    renderBoardingPasses();
    
    // Navigate to confirmation step
    goToStep(5);
});

/* --------------------------------------------------------------------------
   Step 5: Boarding Ticket Generator & Completion
-------------------------------------------------------------------------- */
function generatePNR() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let pnr = "";
    for (let i = 0; i < 6; i++) {
        pnr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pnr;
}

function renderBoardingPasses() {
    DOM.ticketEmailText.textContent = bookingState.contact.email;
    
    DOM.ticketBoardingPassesContainer.innerHTML = "";
    
    const flight = bookingState.selectedFlight;
    const cabin = bookingState.selectedCabinClass;
    const pnr = generatePNR();
    
    bookingState.passengers.forEach((passenger, idx) => {
        const passCard = document.createElement("div");
        passCard.className = "boarding-pass-card glass";
        
        passCard.innerHTML = `
            <!-- Pass Main -->
            <div class="pass-main-section">
                <div class="pass-header">
                    <div class="pass-logo">
                        <i data-lucide="${flight.airlineIcon}"></i>
                        <span>${flight.airline}</span>
                    </div>
                    <span class="pass-class">${CABIN_CLASSES[cabin].label}</span>
                </div>
                
                <div class="pass-route-row">
                    <div class="node">
                        <span class="code">${bookingState.from.code}</span>
                        <span class="city">${bookingState.from.name}</span>
                    </div>
                    <div class="flight-icon">
                        <i data-lucide="plane"></i>
                    </div>
                    <div class="node" style="align-items: flex-end;">
                        <span class="code">${bookingState.to.code}</span>
                        <span class="city">${bookingState.to.name}</span>
                    </div>
                </div>
                
                <div class="pass-details-grid">
                    <div class="pass-detail-item">
                        <span class="label">Passenger</span>
                        <span class="value" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 130px;" title="${passenger.name}">${passenger.name}</span>
                    </div>
                    <div class="pass-detail-item">
                        <span class="label">Flight</span>
                        <span class="value">${flight.flightNumber}</span>
                    </div>
                    <div class="pass-detail-item">
                        <span class="label">Departure</span>
                        <span class="value">${flight.departureTime}</span>
                    </div>
                    <div class="pass-detail-item">
                        <span class="label">Date</span>
                        <span class="value">${new Date(bookingState.departureDate).toLocaleDateString("en-US", {month: 'short', day: 'numeric', year: 'numeric'})}</span>
                    </div>
                </div>
            </div>
            
            <!-- Pass Stub -->
            <div class="pass-stub-section">
                <span class="pass-stub-header">BOARDING STUB</span>
                
                <div class="pass-stub-route">
                    <span>${bookingState.from.code}</span>
                    <i data-lucide="arrow-right"></i>
                    <span>${bookingState.to.code}</span>
                </div>
                
                <div class="pass-stub-details">
                    <div>
                        <span>Seat</span>
                        <strong>${passenger.seat}</strong>
                    </div>
                    <div>
                        <span>Gate</span>
                        <strong>B${12 + (idx * 2)}</strong>
                    </div>
                    <div>
                        <span>PNR</span>
                        <strong>${pnr}</strong>
                    </div>
                </div>
                
                <div class="pass-barcode-container">
                    <div class="pass-barcode"></div>
                </div>
            </div>
        `;
        
        DOM.ticketBoardingPassesContainer.appendChild(passCard);
    });
    
    lucide.createIcons();
}

// Download/Print button
DOM.btnPrintTickets.addEventListener("click", () => {
    window.print();
});

// Restart/Reset application booking
DOM.btnRestartBooking.addEventListener("click", () => {
    // Reset Form
    DOM.passengerInfoForm.reset();
    
    // Clear state
    bookingState.selectedFlight = null;
    bookingState.selectedCabinClass = "Economy";
    bookingState.selectedSeats = [];
    bookingState.seatFees = 0;
    
    // Reset inputs
    DOM.inputCardHolder.value = "";
    DOM.inputCardNumber.value = "";
    DOM.inputCardExpiry.value = "";
    DOM.inputCardCvv.value = "";
    
    DOM.ccNameDisplay.textContent = "PASSENGER NAME";
    DOM.ccNumberDisplay.textContent = "•••• •••• •••• ••••";
    DOM.ccExpiryDisplay.textContent = "MM/YY";
    
    goToStep(1);
});

/* --------------------------------------------------------------------------
   Init Entry Point
-------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initStep1Search();
});
