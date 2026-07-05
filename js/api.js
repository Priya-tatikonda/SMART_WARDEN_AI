// --- Backend API Services Module ---

// Load database from API endpoints
async function loadDatabase() {
    try {
        const [complaintsRes, sosRes] = await Promise.all([
            fetch("/api/complaints"),
            fetch("/api/sos")
        ]);
        
        if (complaintsRes.ok && sosRes.ok) {
            const newComplaints = await complaintsRes.json();
            const newSosAlerts = await sosRes.json();

            // Compare and run event triggers
            checkNewEvents(state.complaints, newComplaints, state.sosAlerts, newSosAlerts);

            state.complaints = newComplaints;
            state.sosAlerts = newSosAlerts;
        }
    } catch (err) {
        console.error("Error connecting to HostelCare AI backend:", err);
    }
}

// Fetch AI Categorization and Priority predictions from Backend API
let aiPredictTimeout = null;
function updateAiPreview(title, desc) {
    if (aiPredictTimeout) clearTimeout(aiPredictTimeout);

    if (!title) {
        document.getElementById("comp-category-preview").value = "";
        document.getElementById("comp-priority-preview").value = "";
        return;
    }

    // Debounce to prevent hit limits on keypress
    aiPredictTimeout = setTimeout(async () => {
        try {
            const res = await fetch("/api/predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, description: desc })
            });
            if (res.ok) {
                const data = await res.json();
                document.getElementById("comp-category-preview").value = data.category;
                document.getElementById("comp-priority-preview").value = data.priority;
            }
        } catch (err) {
            console.error("AI classification API error:", err);
        }
    }, 400);
}

// Check duplicates logic via Backend API
let duplicateTimeout = null;
function checkDuplicateComplaints(title) {
    if (duplicateTimeout) clearTimeout(duplicateTimeout);
    const duplicateAlert = document.getElementById("duplicate-alert");
    
    if (!title || title.length < 5) {
        duplicateAlert.style.display = "none";
        return;
    }

    duplicateTimeout = setTimeout(async () => {
        try {
            const res = await fetch("/api/check-duplicate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, block: state.currentUser.block })
            });
            if (res.ok) {
                const data = await res.json();
                if (data.duplicate) {
                    duplicateAlert.style.display = "flex";
                } else {
                    duplicateAlert.style.display = "none";
                }
            }
        } catch (err) {
            console.error("Duplicate check API error:", err);
        }
    }, 500);
}

// Complaint Submission via API
async function handleComplaintSubmit(event) {
    event.preventDefault();
    
    const titleInput = document.getElementById("comp-title-input");
    const descInput = document.getElementById("comp-desc-input");
    const title = titleInput.value.trim();
    const desc = descInput.value.trim();
    
    const aiActiveStatus = document.getElementById("ai-active-status");
    aiActiveStatus.style.display = "inline-flex";

    const category = document.getElementById("comp-category-preview").value;
    const priority = document.getElementById("comp-priority-preview").value;

    try {
        const res = await fetch("/api/complaints", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title,
                description: desc,
                studentName: state.currentUser.name,
                studentEmail: state.currentUser.email,
                room: state.currentUser.room,
                block: state.currentUser.block,
                category,
                priority,
                image: state.tempUploadedImage
            })
        });

        if (res.ok) {
            // Reset Form
            titleInput.value = "";
            descInput.value = "";
            document.getElementById("comp-category-preview").value = "";
            document.getElementById("comp-priority-preview").value = "";
            document.getElementById("image-upload-preview").style.display = "none";
            document.getElementById("image-upload-preview").src = "";
            document.getElementById("comp-file-input").value = "";
            document.getElementById("duplicate-alert").style.display = "none";
            state.tempUploadedImage = "";
            
            // Reload & update state
            await loadDatabase();
            renderStudentDashboard();
            showNotification("Success", "Your maintenance ticket has been registered on the server and auto-classified.");
        } else {
            showNotification("Error", "Could not submit complaint. Try again.");
        }
    } catch (err) {
        console.error("Submission error:", err);
    } finally {
        aiActiveStatus.style.display = "none";
    }
}

// Trigger SOS alert broadcast
async function triggerSosBroadcast() {
    const details = document.getElementById("sos-details-input").value.trim();
    
    try {
        const res = await fetch("/api/sos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                studentName: state.currentUser.name,
                studentEmail: state.currentUser.email,
                room: state.currentUser.room,
                block: state.currentUser.block,
                type: state.selectedSosType,
                emoji: state.selectedSosEmoji,
                details: details
            })
        });

        if (res.ok) {
            closeSosModal();
            await loadDatabase();
            renderStudentDashboard();
            showNotification("🚨 URGENT SOS FIRED", "An emergency notification has been broadcasted to all warden consoles.");
        }
    } catch (err) {
        console.error("SOS Trigger error:", err);
    }
}

// Acknowledge/Resolve SOS alert
async function resolveSosAlert(id) {
    try {
        const res = await fetch(`/api/sos/${id}/resolve`, { method: "POST" });
        if (res.ok) {
            await loadDatabase();
            renderWardenDashboard();
            showNotification("Success", `SOS alert marked as acknowledged and resolved.`);
        }
    } catch (err) {
        console.error("SOS Resolve error:", err);
    }
}

// Save staff assignment and update ticket details
async function submitStaffAssignment() {
    const id = document.getElementById("assign-modal-complaint-id").value;
    const staff = document.getElementById("assign-staff-select").value;
    const status = document.getElementById("assign-status-select").value;

    try {
        const res = await fetch(`/api/complaints/${id}/update`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ assignedStaff: staff, status: status })
        });

        if (res.ok) {
            closeAssignModal();
            await loadDatabase();
            renderWardenDashboard();
            showNotification("Success", `Ticket details updated successfully.`);
        }
    } catch (err) {
        console.error("Assign staff API error:", err);
    }
}
