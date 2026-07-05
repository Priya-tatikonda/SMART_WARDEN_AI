// --- Notifications Management Logic ---

// Toggle notification dropdown open/close
function toggleNotifDropdown(event) {
    event.stopPropagation();
    const dropdown = document.getElementById("notif-dropdown");
    if (!dropdown) return;
    
    const isVisible = dropdown.style.display === "block";
    dropdown.style.display = isVisible ? "none" : "block";
    
    if (!isVisible) {
        // Clear unread indicator badge
        document.getElementById("notif-badge").style.display = "none";
        // Mark all as read
        markAllNotificationsAsRead();
    }
}

// Clear all notifications
function clearNotifications(event) {
    event.stopPropagation();
    state.notifications = [];
    saveNotificationsToStorage();
    renderNotifications();
}

// Close notifications dropdown when clicking outside
document.addEventListener("click", (e) => {
    const dropdown = document.getElementById("notif-dropdown");
    if (dropdown && dropdown.style.display === "block") {
        if (!dropdown.contains(e.target) && e.target.id !== "notif-btn" && !document.getElementById("notif-btn").contains(e.target)) {
            dropdown.style.display = "none";
        }
    }
});

// Load user notifications from local storage
function loadNotifications() {
    if (!state.currentUser) return;
    const key = `hostelcare_notifications_${state.currentUser.email}`;
    const stored = localStorage.getItem(key);
    if (stored) {
        state.notifications = JSON.parse(stored);
    } else {
        state.notifications = [];
    }
    renderNotifications();
}

// Save user notifications to local storage
function saveNotificationsToStorage() {
    if (!state.currentUser) return;
    const key = `hostelcare_notifications_${state.currentUser.email}`;
    localStorage.setItem(key, JSON.stringify(state.notifications));
}

// Add a new notification
function addNotification(title, desc, emoji, type, customId = null, targetId = null) {
    const notif = {
        id: customId || `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        title,
        desc,
        emoji,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type,
        read: false,
        targetId: targetId
    };
    state.notifications.unshift(notif);
    
    // Limit store size to 20
    if (state.notifications.length > 20) {
        state.notifications.pop();
    }
}

// Render notifications inside the dropdown list
function renderNotifications() {
    const list = document.getElementById("notif-dropdown-list");
    const badge = document.getElementById("notif-badge");
    if (!list) return;

    const unreadCount = state.notifications.filter(n => !n.read).length;
    if (badge) {
        if (unreadCount > 0) {
            badge.style.display = "block";
        } else {
            badge.style.display = "none";
        }
    }

    if (state.notifications.length === 0) {
        list.innerHTML = `<div class="notif-empty">No notifications yet</div>`;
        return;
    }

    list.innerHTML = state.notifications.map(n => `
        <div class="notif-item ${!n.read ? 'notif-item-unread' : ''} ${n.type === 'sos' ? 'notif-item-sos' : ''}" onclick="handleNotifClick('${n.id}', '${n.type}', '${n.targetId || ''}')">
            <span class="notif-item-icon">${n.emoji}</span>
            <div class="notif-item-content">
                <span class="notif-item-title">${escapeHtml(n.title)}</span>
                <span class="notif-item-desc">${escapeHtml(n.desc)}</span>
                <span class="notif-item-time">${n.time}</span>
            </div>
        </div>
    `).join("");
}

// Mark all notifications as read
function markAllNotificationsAsRead() {
    state.notifications.forEach(n => n.read = true);
    saveNotificationsToStorage();
    renderNotifications();
}

// Compare new data fetches with older cache to trigger alerts
function checkNewEvents(oldComplaints, newComplaints, oldSosAlerts, newSosAlerts) {
    if (!state.currentUser) return;
    let addedCount = 0;
    
    const email = state.currentUser.email;
    const role = state.currentUser.role;

    if (role === "Student") {
        // Only trigger status notifications if we already had data loaded (active session polling)
        if (oldComplaints.length > 0) {
            newComplaints.forEach(newC => {
                if (newC.studentEmail !== email) return;
                const oldC = oldComplaints.find(o => o.id === newC.id);
                if (oldC) {
                    if (oldC.status !== newC.status) {
                        addNotification(
                            `Ticket Status Update`,
                            `Your ticket "${newC.title}" is now ${newC.status}.`,
                            newC.status === "Resolved" ? "✅" : "⚙️",
                            "status_change",
                            null,
                            newC.id
                        );
                        addedCount++;
                        showNotification(`Ticket Status Update`, `Your ticket "${newC.title}" is now ${newC.status}.`);
                    }
                } else {
                    addNotification(
                        `Ticket Submitted`,
                        `Your ticket "${newC.title}" has been registered.`,
                        "📝",
                        "info",
                        null,
                        newC.id
                    );
                    addedCount++;
                    showNotification(`Ticket Submitted`, `Your ticket "${newC.title}" has been registered.`);
                }
            });
        }
    } else if (role === "Warden") {
        // Trigger new complaint notifications if we already had data loaded (active session polling)
        if (oldComplaints.length > 0) {
            newComplaints.forEach(newC => {
                const oldC = oldComplaints.find(o => o.id === newC.id);
                if (!oldC) {
                    addNotification(
                        `New Complaint Filed`,
                        `${newC.studentName} (Room ${newC.room}) registered: "${newC.title}"`,
                        "📥",
                        "new_complaint",
                        null,
                        newC.id
                    );
                    addedCount++;
                    showNotification(`New Complaint Filed`, `${newC.studentName} (Room ${newC.room}) registered: "${newC.title}"`);
                }
            });
        } else {
            // First load check on Warden login/refresh to catch offline/pending issues
            newComplaints.forEach(newC => {
                if (newC.status === "Pending" || newC.status === "Assigned" || newC.status === "In Progress") {
                    const exists = state.notifications.some(n => n.targetId === newC.id);
                    if (!exists) {
                        addNotification(
                            `Complaint Pending Action`,
                            `${newC.studentName} (Room ${newC.room}) registered: "${newC.title}"`,
                            "📥",
                            "new_complaint",
                            null,
                            newC.id
                        );
                        addedCount++;
                    }
                }
            });
        }

        // Always check active SOS alerts and sync them to the notifications list if not already logged
        newSosAlerts.forEach(newS => {
            if (newS.active) {
                const exists = state.notifications.some(n => n.id === `sos-${newS.id}`);
                if (!exists) {
                    addNotification(
                        `🚨 EMERGENCY SOS`,
                        `${newS.studentName} (Room ${newS.room}) triggered: ${newS.type} SOS!`,
                        newS.emoji || "🚨",
                        "sos",
                        `sos-${newS.id}`,
                        newS.id
                    );
                    addedCount++;
                    
                    // Show a toast notification popup for the new SOS on login/trigger
                    showNotification(`🚨 EMERGENCY SOS`, `${newS.studentName} (Room ${newS.room}) triggered ${newS.type} SOS!`);
                }
            }
        });
    }

    if (addedCount > 0) {
        saveNotificationsToStorage();
        renderNotifications();
    }
}

// Handle action triggers when clicking a notification list item
function handleNotifClick(notifId, type, targetId) {
    // Close notifications dropdown
    const dropdown = document.getElementById("notif-dropdown");
    if (dropdown) dropdown.style.display = "none";

    // Mark as read in list cache
    const notif = state.notifications.find(n => n.id === notifId);
    if (notif) {
        notif.read = true;
        saveNotificationsToStorage();
        renderNotifications();
    }

    if (!state.currentUser) return;

    if (state.currentUser.role === "Warden") {
        if (type === "new_complaint" && targetId) {
            // Directly launch the complaint details modal
            openDetailsModal(targetId);
            
            // Scroll to and highlight the corresponding table row in the dashboard
            setTimeout(() => {
                const titleEl = document.querySelector(`[onclick="openDetailsModal('${targetId}')"]`);
                if (titleEl) {
                    const row = titleEl.closest("tr");
                    if (row) {
                        row.scrollIntoView({ behavior: "smooth", block: "center" });
                        row.style.outline = "3px solid var(--primary)";
                        row.style.borderRadius = "8px";
                        setTimeout(() => {
                            row.style.outline = "none";
                        }, 3000);
                    }
                }
            }, 150);
        } else if (type === "sos") {
            // Scroll to Warden dashboard active SOS emergency alerts banner container
            const banner = document.getElementById("warden-sos-banner-container");
            if (banner) {
                banner.scrollIntoView({ behavior: "smooth", block: "center" });
                // Add flash outline focus visual
                banner.style.outline = "3px solid var(--danger)";
                banner.style.borderRadius = "12px";
                setTimeout(() => {
                    banner.style.outline = "none";
                }, 3000);
            }
        }
    } else if (state.currentUser.role === "Student") {
        if ((type === "status_change" || type === "info") && targetId) {
            // Directly launch student ticket progress details modal
            openDetailsModal(targetId);
            
            // Scroll to and highlight the corresponding card in the student dashboard
            setTimeout(() => {
                const titleEl = document.querySelector(`[onclick="openDetailsModal('${targetId}')"]`);
                if (titleEl) {
                    const card = titleEl.closest(".complaint-card");
                    if (card) {
                        card.scrollIntoView({ behavior: "smooth", block: "center" });
                        card.style.outline = "3px solid var(--primary)";
                        setTimeout(() => {
                            card.style.outline = "none";
                        }, 3000);
                    }
                }
            }, 150);
        }
    }
}
