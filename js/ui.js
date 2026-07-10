// --- UI Rendering & Event Handling Module ---

// Switch between Student/Warden role on Login portal
function setAuthRole(role) {
    state.currentAuthRole = role;
    const tabStudent = document.getElementById("tab-student");
    const tabWarden = document.getElementById("tab-warden");
    const regFields = document.getElementById("student-reg-fields");
    const submitBtn = document.getElementById("auth-submit-btn");

    if (role === "student") {
        tabStudent.classList.add("active");
        tabWarden.classList.remove("active");
        regFields.style.display = "block";
        submitBtn.innerText = "Login as Student";
        
        // Load default student credentials
        document.getElementById("auth-email").value = "sruthi@hostelcare.ai";
        document.getElementById("auth-name").value = "M. Sruthi";
        document.getElementById("auth-block").value = "A-Block";
        document.getElementById("auth-room").value = "304-B";
    } else {
        tabStudent.classList.remove("active");
        tabWarden.classList.add("active");
        regFields.style.display = "none";
        submitBtn.innerText = "Login as Warden / Admin";
        
        // Load default warden credentials
        document.getElementById("auth-email").value = "sunitha@hostelcare.ai";
    }
}

// Handle login/register submission
async function handleAuthSubmit(event) {
    event.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    
    if (state.currentAuthRole === "student") {
        const name = document.getElementById("auth-name").value.trim() || "Student";
        const block = document.getElementById("auth-block").value;
        const room = document.getElementById("auth-room").value.trim() || "101";

        state.currentUser = {
            name: name,
            email: email,
            role: "Student",
            block: block,
            room: room
        };
    } else {
        state.currentUser = {
            name: "K. Sunitha",
            email: email,
            role: "Warden",
            block: "A-Block",
            room: "Office-101"
        };
    }

    localStorage.setItem("hostelcare_session", JSON.stringify(state.currentUser));
    await loadDatabase();
    setupUIForUser();
    startRealtimePolling();
}

// Configure dashboard screens based on current role
function setupUIForUser() {
    const user = state.currentUser;
    if (!user) return;

    document.getElementById("app-header").style.display = "flex";
    
    // Header tags updates
    const avatar = document.getElementById("user-avatar");
    const roleIndicator = document.getElementById("role-indicator");
    const roleLabel = document.getElementById("role-label");
    const nameLabel = document.getElementById("user-display-name");
    const roleSubLabel = document.getElementById("user-display-role");

    avatar.innerText = user.name.charAt(0);
    nameLabel.innerText = user.name;
    roleSubLabel.innerText = user.role;

    // Load recent notifications
    loadNotifications();

    if (user.role === "Student") {
        roleIndicator.className = "role-indicator student";
        roleLabel.innerText = "Student Portal";
        document.getElementById("student-welcome-title").innerText = `Welcome back, ${user.name.split(" ")[0]}!`;
        document.getElementById("student-room-badge").innerText = `${user.block} - Room ${user.room}`;
        showPanel("student-panel");
        renderStudentDashboard();
    } else {
        roleIndicator.className = "role-indicator admin";
        roleLabel.innerText = "Warden Portal";
        showPanel("warden-panel");
        renderWardenDashboard();
    }
}

// SPA Screen switching helper
function showPanel(panelId) {
    document.getElementById("auth-panel").style.display = "none";
    document.getElementById("student-panel").style.display = "none";
    document.getElementById("warden-panel").style.display = "none";
    
    document.getElementById(panelId).style.display = (panelId === "auth-panel") ? "flex" : "block";
    window.scrollTo(0, 0);
}

// Render Student Dashboard UI
function renderStudentDashboard() {
    const listContainer = document.getElementById("student-complaints-list");
    const userComplaints = state.complaints.filter(c => c.studentEmail === state.currentUser.email);
    
    // Sort descending by date
    userComplaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Stats updates
    const activeCount = userComplaints.filter(c => c.status !== "Resolved").length;
    const resolvedCount = userComplaints.filter(c => c.status === "Resolved").length;
    
    // Active SOS counts from same user email
    const userSosCount = state.sosAlerts.filter(s => s.studentEmail === state.currentUser.email && s.active).length;

    document.getElementById("user-stat-active").innerText = activeCount;
    document.getElementById("user-stat-resolved").innerText = resolvedCount;
    document.getElementById("user-stat-sos").innerText = userSosCount;

    if (userComplaints.length === 0) {
        listContainer.innerHTML = `
            <div class="glass-card" style="text-align:center; padding: 3rem; color:var(--text-muted);">
                <p>No complaints lodged yet. If you have any issue, use the form above to register it.</p>
            </div>
        `;
        return;
    }

    listContainer.innerHTML = userComplaints.map(c => `
        <div class="glass-card complaint-card interactive">
            <div class="comp-main-info" onclick="openDetailsModal('${c.id}')">
                <div class="comp-header">
                    <span class="comp-title">${escapeHtml(c.title)}</span>
                    <span class="badge badge-${c.category.toLowerCase()}">${c.category}</span>
                    <span class="badge badge-${c.priority.toLowerCase()}">AI: ${c.priority}</span>
                </div>
                <div class="comp-desc">${escapeHtml(c.description)}</div>
                <div class="comp-meta">
                    <span>Room: ${c.room}</span>
                    <span>•</span>
                    <span>${c.createdAt}</span>
                </div>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.5rem;">
                <span class="status-badge status-${c.status.toLowerCase().replace(' ', '')}">${c.status}</span>
                <button class="btn-details" onclick="openDetailsModal('${c.id}')">View Progress</button>
            </div>
        </div>
    `).join("");
}

// Simulate Support Photo Upload
function simulateImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        state.tempUploadedImage = e.target.result;
        const preview = document.getElementById("image-upload-preview");
        preview.src = e.target.result;
        preview.style.display = "block";
    };
    reader.readAsDataURL(file);
}

// Render Warden Dashboard UI
function renderWardenDashboard() {
    const tbody = document.getElementById("warden-complaints-tbody");
    const searchValue = document.getElementById("admin-search-input").value.toLowerCase();
    const catFilter = document.getElementById("admin-category-filter").value;
    const priFilter = document.getElementById("admin-priority-filter").value;
    const statFilter = document.getElementById("admin-status-filter").value;

    let filtered = [...state.complaints];

    // Filter by Search text
    if (searchValue) {
        filtered = filtered.filter(c => 
            c.title.toLowerCase().includes(searchValue) ||
            c.description.toLowerCase().includes(searchValue) ||
            c.studentName.toLowerCase().includes(searchValue) ||
            c.room.toLowerCase().includes(searchValue) ||
            c.id.toLowerCase().includes(searchValue)
        );
    }

    // Filter dropdowns
    if (catFilter !== "all") {
        filtered = filtered.filter(c => c.category === catFilter);
    }
    if (priFilter !== "all") {
        filtered = filtered.filter(c => c.priority === priFilter);
    }
    if (statFilter !== "all") {
        filtered = filtered.filter(c => c.status === statFilter);
    }

    // Sort descending by date
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Stats calculations
    const totalCount = state.complaints.length;
    const pendingCount = state.complaints.filter(c => c.status === "Pending" || c.status === "Assigned" || c.status === "In Progress").length;
    const resolvedCount = state.complaints.filter(c => c.status === "Resolved").length;
    
    // Alerts queue
    const activeSosList = state.sosAlerts.filter(s => s.active);
    const activeSosCount = activeSosList.length;

    // Update KPI panels
    document.getElementById("kpi-total").innerText = totalCount;
    document.getElementById("kpi-pending").innerText = pendingCount;
    document.getElementById("kpi-resolved").innerText = resolvedCount;
    document.getElementById("kpi-sos").innerText = activeSosCount;

    const sosCard = document.getElementById("kpi-sos-card");
    if (activeSosCount > 0) {
        sosCard.classList.add("sos");
    } else {
        sosCard.classList.remove("sos");
    }

    // Render Emergency SOS alerts queue
    const sosBannerContainer = document.getElementById("warden-sos-banner-container");
    const alertsSection = document.querySelector(".active-sos-alerts");
    
    if (activeSosCount > 0) {
        alertsSection.style.display = "block";
        sosBannerContainer.innerHTML = activeSosList.map(sos => `
            <div class="sos-alert-card" style="margin-bottom: 0.75rem;">
                <div class="sos-alert-info">
                    <span class="sos-alert-icon">${sos.emoji}</span>
                    <div class="sos-alert-text">
                        <h3>EMERGENCY SOS: ${sos.type} REQUESTED</h3>
                        <p>Student: <strong>${escapeHtml(sos.studentName)}</strong> (Room ${sos.room}) • Block: ${sos.block} • Details: ${sos.details ? escapeHtml(sos.details) : 'N/A'} • Triggered: ${sos.time}</p>
                    </div>
                </div>
                <button class="btn-sos-resolve" onclick="resolveSosAlert('${sos.id}')">Acknowledge & Dispatch</button>
            </div>
        `).join("");
    } else {
        alertsSection.style.display = "none";
    }

    // Render visual category bars
    renderCategoryChart();

    // Render priority donut text
    document.getElementById("pie-total-label").innerText = totalCount;
    const pieCircle = document.getElementById("priority-pie-circle");
    
    const countHigh = state.complaints.filter(c => c.priority === "High").length;
    const countMed = state.complaints.filter(c => c.priority === "Medium").length;
    const countLow = state.complaints.filter(c => c.priority === "Low").length;
    
    if (totalCount > 0) {
        const pctHigh = Math.round((countHigh / totalCount) * 100);
        const pctMed = Math.round((countMed / totalCount) * 100);
        const pctLow = Math.round((countLow / totalCount) * 100);
        
        pieCircle.style.background = `conic-gradient(
            var(--danger) 0% ${pctHigh}%,
            var(--warning) ${pctHigh}% ${pctHigh + pctMed}%,
            var(--success) ${pctHigh + pctMed}% 100%
        )`;
    } else {
        pieCircle.style.background = `rgba(0,0,0,0.05)`;
    }

    // Render table rows
    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center; padding: 3rem; color:var(--text-muted);">
                    No complaints matching filters were found.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(c => `
        <tr>
            <td>
                <div class="table-user-cell">
                    <div class="table-user-avatar">${c.studentName.charAt(0)}</div>
                    <div class="table-user-info">
                        <strong>${escapeHtml(c.studentName)}</strong>
                        <span class="table-user-room">${c.block} • Room ${c.room}</span>
                    </div>
                </div>
            </td>
            <td>
                <div style="font-weight:600; color:var(--text-main); cursor:pointer;" onclick="openDetailsModal('${c.id}')">
                    ${escapeHtml(c.title)}
                </div>
                <div class="comp-desc" style="max-width:280px; font-size:0.78rem;">${escapeHtml(c.description)}</div>
            </td>
            <td>
                <span class="badge badge-${c.category.toLowerCase()}">${c.category}</span>
            </td>
            <td>
                <span class="badge badge-${c.priority.toLowerCase()}">${c.priority}</span>
            </td>
            <td>
                <div class="staff-assigned-tag">
                    <span>${escapeHtml(c.assignedStaff)}</span>
                </div>
            </td>
            <td>
                <span class="status-badge status-${c.status.toLowerCase().replace(' ', '')}">${c.status}</span>
            </td>
            <td style="text-align:right">
                <button class="btn-details" style="padding: 0.35rem 0.75rem;" onclick="openAssignModal('${c.id}', '${c.assignedStaff}', '${c.status}')">
                    Assign/Update
                </button>
            </td>
        </tr>
    `).join("");
}

// Generate the visual category analytics bar chart elements
function renderCategoryChart() {
    const categories = ["Plumbing", "Electrical", "Sanitation", "Security", "Other"];
    const container = document.getElementById("admin-category-chart");
    if (!container) return;
    
    const totals = {};
    categories.forEach(cat => {
        totals[cat] = state.complaints.filter(c => c.category === cat).length;
    });

    const maxVal = Math.max(...Object.values(totals), 1);

    container.innerHTML = categories.map(cat => {
        const value = totals[cat];
        const heightPercent = (value / maxVal) * 80;
        return `
            <div class="chart-bar-wrapper">
                <div class="chart-bar" style="height: ${heightPercent}%;">
                    <span class="chart-bar-value">${value}</span>
                </div>
                <span class="chart-bar-label">${cat}</span>
            </div>
        `;
    }).join("");
}

// SOS Modal handlers
function openSosModal() {
    document.getElementById("sos-details-input").value = "";
    document.getElementById("sos-modal").classList.add("active");
    selectSosType("Medical", "🩺");
}

function closeSosModal() {
    document.getElementById("sos-modal").classList.remove("active");
}

function selectSosType(type, emoji) {
    state.selectedSosType = type;
    state.selectedSosEmoji = emoji;

    document.querySelectorAll(".sos-type-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    const activeBtn = document.getElementById(`sos-btn-${type.toLowerCase()}`);
    if (activeBtn) activeBtn.classList.add("active");
}

// Detail view modal
function openDetailsModal(id) {
    const complaint = state.complaints.find(c => c.id === id);
    if (!complaint) return;

    document.getElementById("details-modal-title").innerText = complaint.title;
    
    const statusBadge = document.getElementById("details-modal-status");
    statusBadge.innerText = complaint.status;
    statusBadge.className = `status-badge status-${complaint.status.toLowerCase().replace(' ', '')}`;

    const badgesRow = document.getElementById("details-modal-badges");
    badgesRow.innerHTML = `
        <span class="badge badge-${complaint.category.toLowerCase()}">${complaint.category}</span>
        <span class="badge badge-${complaint.priority.toLowerCase()}">Priority: ${complaint.priority}</span>
        <span style="font-size:0.75rem; color:var(--text-muted); align-self:center;">Filed: ${complaint.createdAt}</span>
    `;

    document.getElementById("details-modal-desc").innerText = complaint.description;

    const imgContainer = document.getElementById("details-modal-image-container");
    const imgElement = document.getElementById("details-modal-image");
    if (complaint.image) {
        imgElement.src = complaint.image;
        imgContainer.style.display = "block";
    } else {
        imgElement.src = "";
        imgContainer.style.display = "none";
    }

    const staffContainer = document.getElementById("details-modal-staff-container");
    const staffName = document.getElementById("details-modal-staff-name");
    if (complaint.assignedStaff && complaint.assignedStaff !== "Unassigned") {
        staffName.innerText = complaint.assignedStaff;
        staffContainer.style.display = "inline-flex";
    } else {
        staffContainer.style.display = "none";
    }

    let auditRationale = "corridor lighting safety hazards";
    if (complaint.category === "Plumbing") auditRationale = "leakage & sanitation damage prevention rules";
    if (complaint.category === "Sanitation") auditRationale = "mess hall hygiene and waste management protocols";
    if (complaint.category === "Security") auditRationale = "block safety access check policies";
    document.getElementById("details-modal-ai-rationale").innerText = auditRationale;

    const timeline = document.getElementById("details-modal-timeline");
    const steps = ["Pending", "Assigned", "In Progress", "Resolved"];
    
    timeline.innerHTML = steps.map(step => {
        const item = complaint.timeline.find(t => t.status === step);
        const isActive = complaint.status === step;
        const isCompleted = item !== undefined;

        let dateStr = "";
        let bodyNote = "";
        if (item) {
            dateStr = item.time;
            bodyNote = item.note || `Ticket set to ${step}.`;
        } else {
            bodyNote = `Awaiting action...`;
        }

        return `
            <div class="timeline-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}">
                <div class="timeline-dot"></div>
                <div class="timeline-title" style="color:${isCompleted ? 'var(--text-main)' : 'var(--text-muted)'}">${step}</div>
                ${dateStr ? `<div class="timeline-date">${dateStr}</div>` : ''}
                <div class="timeline-body">${bodyNote}</div>
            </div>
        `;
    }).join("");

    const footer = document.getElementById("details-modal-footer");
    if (state.currentUser.role === "Warden" && complaint.status !== "Resolved") {
        footer.innerHTML = `
            <button class="btn-secondary" onclick="closeDetailsModal()">Close</button>
            <button class="btn-submit" style="margin-top:0; width:auto; padding-left:1.5rem; padding-right:1.5rem;" onclick="closeDetailsModal(); openAssignModal('${complaint.id}', '${complaint.assignedStaff}', '${complaint.status}')">
                Dispatch & Update Status
            </button>
        `;
    } else {
        footer.innerHTML = `<button class="btn-secondary" onclick="closeDetailsModal()">Close</button>`;
    }

    document.getElementById("details-modal").classList.add("active");
}

function closeDetailsModal() {
    document.getElementById("details-modal").classList.remove("active");
}

// Staff assignment modal handlers
function openAssignModal(id, currentStaff, currentStatus) {
    document.getElementById("assign-modal-complaint-id").value = id;
    
    const select = document.getElementById("assign-staff-select");
    if (currentStaff && currentStaff !== "Unassigned") {
        select.value = currentStaff;
    } else {
        select.selectedIndex = 0;
    }

    document.getElementById("assign-status-select").value = currentStatus;
    document.getElementById("assign-modal").classList.add("active");
}

function closeAssignModal() {
    document.getElementById("assign-modal").classList.remove("active");
}

// Toast UI notifications helper
function showNotification(title, message) {
    const notif = document.createElement("div");
    notif.className = "glass-card";
    notif.style.position = "fixed";
    notif.style.bottom = "20px";
    notif.style.right = "20px";
    notif.style.zIndex = "9999";
    notif.style.padding = "1rem 1.5rem";
    notif.style.maxWidth = "350px";
    notif.style.borderLeft = "4px solid var(--primary)";
    notif.style.animation = "slideInRight 0.35s ease-out";
    
    if (title.includes("SOS")) {
        notif.style.borderLeftColor = "var(--danger)";
    }

    notif.innerHTML = `
        <div style="font-weight:700; margin-bottom:0.25rem; font-family:var(--font-heading)">${title}</div>
        <div style="font-size:0.8rem; color:var(--text-muted)">${message}</div>
    `;

    document.body.appendChild(notif);
    
    if (!document.getElementById("notif-animation-style")) {
        const style = document.createElement("style");
        style.id = "notif-animation-style";
        style.innerHTML = `
            @keyframes slideInRight {
                from { transform: translateX(110%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                to { opacity: 0; transform: translateY(10px); }
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        notif.style.animation = "fadeOut 0.5s forwards";
        setTimeout(() => {
            notif.remove();
        }, 500);
    }, 4000);
}

function escapeHtml(str) {
    if (!str) return '';
    return str
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}
