// --- HostelCare AI Main Initialization & Polling Loop ---

// --- DOM Event Listeners & Binding ---
function initDOMListeners() {
    // Hook up title and description typing to show suggestions in real-time
    document.addEventListener("input", (e) => {
        if (e.target.id === "comp-title-input" || e.target.id === "comp-desc-input") {
            const title = document.getElementById("comp-title-input").value;
            const desc = document.getElementById("comp-desc-input").value;
            updateAiPreview(title, desc);
        }
    });

    // Logout
    document.getElementById("logout-btn").addEventListener("click", () => {
        localStorage.removeItem("hostelcare_session");
        state.currentUser = null;
        state.complaints = [];
        state.sosAlerts = [];
        state.notifications = [];
        stopPolling();
        
        // Hide UI elements
        document.getElementById("app-header").style.display = "none";
        const dropdown = document.getElementById("notif-dropdown");
        if (dropdown) dropdown.style.display = "none";
        
        showPanel("auth-panel");
    });

    // Populate staff dropdown
    const staffSelect = document.getElementById("assign-staff-select");
    if (staffSelect) {
        staffSelect.innerHTML = STAFF_LIST.map(staff => 
            `<option value="${staff.name} (${staff.role})">${staff.name} - ${staff.role}</option>`
        ).join("");
    }
}

// Check session in localStorage
async function checkExistingSession() {
    const userSession = localStorage.getItem("hostelcare_session");
    if (userSession) {
        state.currentUser = JSON.parse(userSession);
        await loadDatabase();
        setupUIForUser();
        startRealtimePolling();
    } else {
        showPanel("auth-panel");
        document.getElementById("app-header").style.display = "none";
        stopPolling();
    }
}

// Start polling for real-time SOS alerts and tickets synchronization
function startRealtimePolling() {
    if (state.pollInterval) {
        clearInterval(state.pollInterval);
    }
    state.pollInterval = setInterval(async () => {
        if (!state.currentUser) return;
        await loadDatabase();
        if (state.currentUser.role === "Warden") {
            renderWardenDashboard();
        } else {
            renderStudentDashboard();
        }
    }, 4000);
}

// Stop polling when signed out
const stopPolling = () => {
    if (state.pollInterval) {
        clearInterval(state.pollInterval);
        state.pollInterval = null;
    }
}

// --- Template Injection ---
function injectTemplates() {
    const header = document.getElementById("app-header");
    const auth = document.getElementById("auth-panel");
    const student = document.getElementById("student-panel");
    const warden = document.getElementById("warden-panel");
    const modals = document.getElementById("app-modals-container");

    if (header) header.innerHTML = TEMPLATES.header;
    if (auth) auth.innerHTML = TEMPLATES.auth;
    if (student) student.innerHTML = TEMPLATES.student;
    if (warden) warden.innerHTML = TEMPLATES.warden;
    if (modals) modals.innerHTML = TEMPLATES.modals;
}

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    injectTemplates();
    initDOMListeners();
    checkExistingSession();
    lucide.createIcons();
});
