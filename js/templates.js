// --- HostelCare AI HTML Template Strings ---

const TEMPLATES = {
    header: `
        <div class="container nav-container">
            <div class="logo-wrapper">
                <div class="logo-icon">
                    <i data-lucide="home" style="width: 22px; height: 22px; stroke-width: 2.5;"></i>
                </div>
                <span class="logo-text">HostelCare AI</span>
            </div>
            
            <div class="nav-actions">
                <div class="static-role-badge" id="role-badge-container">
                    <span class="role-indicator student" id="role-indicator"></span>
                    <span id="role-label">Student Portal</span>
                </div>

                <div class="notif-wrapper">
                    <button class="nav-btn" id="notif-btn" title="Notifications" onclick="toggleNotifDropdown(event)">
                        <i data-lucide="bell" style="width: 20px; height: 20px;"></i>
                        <span class="badge-dot" id="notif-badge" style="display: none;"></span>
                    </button>
                    <div class="notif-dropdown glass-card" id="notif-dropdown" style="display: none;">
                        <div class="notif-dropdown-header">
                            <h3>Notifications</h3>
                            <button class="notif-clear-btn" id="notif-clear-btn" onclick="clearNotifications(event)">Clear All</button>
                        </div>
                        <div class="notif-dropdown-list" id="notif-dropdown-list">
                            <div class="notif-empty">No new notifications</div>
                        </div>
                    </div>
                </div>

                <div class="profile-widget">
                    <div class="profile-avatar" id="user-avatar">S</div>
                    <div class="profile-info">
                        <span class="profile-name" id="user-display-name">Sruthi M</span>
                        <span class="profile-role" id="user-display-role">Student</span>
                    </div>
                </div>

                <button class="nav-btn" id="logout-btn" title="Sign Out">
                    <i data-lucide="log-out" style="width: 18px; height: 18px;"></i>
                </button>
            </div>
        </div>
    `,

    auth: `
        <div class="auth-container glass-card">
            <div class="auth-header">
                <div class="logo-icon" style="margin: 0 auto; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                    <i data-lucide="home" style="width: 28px; height: 28px; stroke-width: 2.5;"></i>
                </div>
                <h2>HostelCare AI</h2>
                <p>Smart Complaint & Emergency Portal</p>
            </div>

            <div class="tab-group">
                <button class="tab-btn active" id="tab-student" onclick="setAuthRole('student')">Student Portal</button>
                <button class="tab-btn" id="tab-warden" onclick="setAuthRole('warden')">Admin / Warden</button>
            </div>

            <form id="auth-form" onsubmit="handleAuthSubmit(event)">
                <div class="form-group">
                    <label for="auth-email">Institutional Email</label>
                    <div class="input-wrapper">
                        <span class="input-icon">
                            <i data-lucide="mail" style="width: 18px; height: 18px;"></i>
                        </span>
                        <input type="email" id="auth-email" class="form-control" placeholder="username@university.edu" required value="sruthi@hostelcare.ai">
                    </div>
                </div>

                <div class="form-group">
                    <label for="auth-pass">Password</label>
                    <div class="input-wrapper">
                        <span class="input-icon">
                            <i data-lucide="lock" style="width: 18px; height: 18px;"></i>
                        </span>
                        <input type="password" id="auth-pass" class="form-control" placeholder="••••••••" required value="password123">
                    </div>
                </div>

                <div id="student-reg-fields">
                    <div class="form-group">
                        <label for="auth-name">Full Name</label>
                        <div class="input-wrapper">
                            <span class="input-icon">
                                <i data-lucide="user" style="width: 18px; height: 18px;"></i>
                            </span>
                            <input type="text" id="auth-name" class="form-control" placeholder="M. Sruthi" value="M. Sruthi">
                        </div>
                    </div>

                    <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 0;">
                        <div class="form-group">
                            <label for="auth-block">Block / Hostel</label>
                            <select id="auth-block" class="form-control form-select">
                                <option value="A-Block">A-Block (Women)</option>
                                <option value="B-Block">B-Block (Women)</option>
                                <option value="C-Block">C-Block (Men)</option>
                                <option value="D-Block">D-Block (Men)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="auth-room">Room No.</label>
                            <input type="text" id="auth-room" class="form-control" style="padding-left:1rem" placeholder="304-B" value="304-B">
                        </div>
                    </div>
                </div>

                <button type="submit" class="btn-submit" id="auth-submit-btn">Login as Student</button>
            </form>

            <div class="auth-footer">
                <span>Quick credentials for demo: Use default email & password, just hit login!</span>
            </div>
        </div>
    `,

    student: `
        <div class="student-hero">
            <div class="welcome-msg">
                <h1 id="student-welcome-title">Welcome back, Sruthi!</h1>
                <p>Track hostel maintenance or raise emergency requests instantly.</p>
            </div>
            <div class="emergency-action">
                <button class="sos-trigger-btn" onclick="openSosModal()">
                    <i data-lucide="alert-triangle" style="width: 20px; height: 20px; stroke-width: 2.5;"></i>
                    EMERGENCY SOS
                </button>
            </div>
        </div>

        <div class="student-grid">
            <div style="display: flex; flex-direction: column; gap: 2rem;">
                <div class="glass-card">
                    <h3 class="section-title" style="margin-bottom: 1.25rem;">
                        <span>Lodge Maintenance Complaint</span>
                        <span class="ai-preview-badge" id="ai-active-status" style="display: none;">
                            <div class="loading-spinner"></div> AI Processing...
                        </span>
                    </h3>

                    <div class="duplicate-warning" id="duplicate-alert" style="display: none;">
                        <i data-lucide="alert-circle" style="width: 18px; height: 18px;"></i>
                        <div>
                            <strong>Potential Duplicate Detected:</strong> A similar issue was registered in your block recently.
                        </div>
                    </div>

                    <form id="complaint-form" onsubmit="handleComplaintSubmit(event)">
                        <div class="form-group">
                            <label for="comp-title-input">Complaint Title</label>
                            <input type="text" id="comp-title-input" class="form-control" style="padding-left:1rem;" 
                                   placeholder="e.g. Electric spark in corridor light / Corridor bathroom tap leaking" 
                                   oninput="checkDuplicateComplaints(this.value)" required>
                        </div>

                        <div class="form-group">
                            <label for="comp-desc-input">Detailed Description</label>
                            <textarea id="comp-desc-input" class="form-control" style="padding-left:1rem; min-height: 90px; resize: vertical;" 
                                      placeholder="Describe the issue in detail to help staff locate and resolve it." required></textarea>
                        </div>

                        <div class="form-group" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div>
                                <label for="comp-category-preview">AI Suggested Category</label>
                                <input type="text" id="comp-category-preview" class="form-control" style="padding-left:1rem; font-weight:600;" 
                                       placeholder="Will auto-predict..." readonly>
                            </div>
                            <div>
                                <label for="comp-priority-preview">AI Suggested Priority</label>
                                <input type="text" id="comp-priority-preview" class="form-control" style="padding-left:1rem; font-weight:600;" 
                                       placeholder="Will auto-predict..." readonly>
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Upload Support Image (Optional)</label>
                            <div class="upload-zone" onclick="document.getElementById('comp-file-input').click()">
                                <i data-lucide="image" style="width: 24px; height: 24px; color: var(--text-muted); margin-bottom: 0.5rem;"></i>
                                <p style="font-size: 0.85rem; color: var(--text-muted);">Click to simulate uploading a photo</p>
                                <input type="file" id="comp-file-input" style="display:none;" accept="image/*" onchange="simulateImageUpload(event)" onclick="event.stopPropagation()">
                                <img id="image-upload-preview" class="upload-preview" alt="Upload preview">
                            </div>
                        </div>

                        <button type="submit" class="btn-submit" style="margin-top:0.5rem;">
                            Submit Complaint
                        </button>
                    </form>
                </div>

                <div>
                    <h3 class="section-title">
                        <span>My Registered Complaints</span>
                    </h3>
                    <div class="complaint-list" id="student-complaints-list"></div>
                </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 2rem;">
                <div class="glass-card">
                    <h3 style="font-size: 1.1rem; margin-bottom: 1rem;">My Dashboard Overview</h3>
                    <div class="stats-row">
                        <div class="stat-item">
                            <span style="font-size: 0.75rem; color: var(--text-muted);">Active</span>
                            <div class="stat-val active" id="user-stat-active">0</div>
                        </div>
                        <div class="stat-item">
                            <span style="font-size: 0.75rem; color: var(--text-muted);">Resolved</span>
                            <div class="stat-val resolved" id="user-stat-resolved">0</div>
                        </div>
                        <div class="stat-item">
                            <span style="font-size: 0.75rem; color: var(--text-muted);">SOS Alerts</span>
                            <div class="stat-val sos" id="user-stat-sos">0</div>
                        </div>
                    </div>
                    <div style="font-size: 0.8rem; color: var(--text-muted); border-top: 1px solid rgba(255, 255, 255, 0.05); padding-top: 0.75rem;">
                        Hostel Block Room: <strong id="student-room-badge" style="color:var(--text-main)">304-B</strong>
                    </div>
                </div>

                <div class="glass-card">
                    <h3 style="font-size: 1.1rem; margin-bottom: 0.25rem;">Health & Wellness Tips</h3>
                    <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1rem;">Daily advice for a healthy hostel life.</p>
                    
                    <div class="tips-grid" style="grid-template-columns: 1fr;">
                        <div class="tip-card glass-card" style="background: rgba(255,255,255,0.02)">
                            <span class="tip-icon">💧</span>
                            <h4 class="tip-title">Hydration reminder</h4>
                            <p class="tip-desc">Ensure you drink at least 2.5-3 liters of water. Keep a bottle on your desk during study hours.</p>
                        </div>
                        <div class="tip-card glass-card" style="background: rgba(255,255,255,0.02)">
                            <span class="tip-icon">🧘</span>
                            <h4 class="tip-title">Exams stress relief</h4>
                            <p class="tip-desc">Take 5 minutes regular breaks every hour. Do light stretches or deep breathing exercises.</p>
                        </div>
                        <div class="tip-card glass-card" style="background: rgba(255,255,255,0.02)">
                            <span class="tip-icon">🍎</span>
                            <h4 class="tip-title">Nutritious Diet</h4>
                            <p class="tip-desc">Complement mess meals with fresh fruits and dry nuts to bolster immunity and keep up energy levels.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,

    warden: `
        <div class="active-sos-alerts" id="warden-sos-banner-container"></div>

        <div class="student-hero">
            <div class="welcome-msg">
                <h1>Warden Administration Dashboard</h1>
                <p>Real-time complaints management, staff task assignment & emergency monitoring.</p>
            </div>
        </div>

        <div class="admin-stats-grid">
            <div class="glass-card admin-stat-card">
                <div class="admin-stat-info">
                    <h4>Total Complaints</h4>
                    <div class="stat-num" id="kpi-total">0</div>
                </div>
                <div class="admin-stat-icon">📊</div>
            </div>
            <div class="glass-card admin-stat-card">
                <div class="admin-stat-info">
                    <h4>Pending & Assigned</h4>
                    <div class="stat-num" id="kpi-pending" style="color:var(--warning)">0</div>
                </div>
                <div class="admin-stat-icon">⏳</div>
            </div>
            <div class="glass-card admin-stat-card">
                <div class="admin-stat-info">
                    <h4>Resolved Issues</h4>
                    <div class="stat-num" id="kpi-resolved" style="color:var(--success)">0</div>
                </div>
                <div class="admin-stat-icon">✅</div>
            </div>
            <div class="glass-card admin-stat-card sos" id="kpi-sos-card">
                <div class="admin-stat-info">
                    <h4>Active SOS Alerts</h4>
                    <div class="stat-num" id="kpi-sos">0</div>
                </div>
                <div class="admin-stat-icon">🚨</div>
            </div>
        </div>

        <div class="admin-charts-row">
            <div class="glass-card">
                <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem;">Complaints by Category</h3>
                <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1.5rem;">Volume of complaints auto-classified across core categories.</p>
                <div class="chart-container" id="admin-category-chart"></div>
            </div>

            <div class="glass-card" style="display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                    <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem;">Priority Distribution</h3>
                    <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1.5rem;">AI Predicted Priority Level spread.</p>
                </div>
                <div class="pie-mock">
                    <div class="pie-circle" id="priority-pie-circle">
                        <div class="pie-inner">
                            <span style="font-size:0.75rem; color:var(--text-muted)">Total</span>
                            <span style="font-size:1.5rem; font-weight:800; font-family:var(--font-heading)" id="pie-total-label">0</span>
                        </div>
                    </div>
                    <div class="pie-legend">
                        <div class="legend-item">
                            <div class="legend-color" style="background:var(--danger)"></div>
                            <span>High Priority</span>
                        </div>
                        <div class="legend-item">
                            <div class="legend-color" style="background:var(--warning)"></div>
                            <span>Medium Priority</span>
                        </div>
                        <div class="legend-item">
                            <div class="legend-color" style="background:var(--success)"></div>
                            <span>Low Priority</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="glass-card">
            <h3 class="section-title">
                <span>Manage Hostel Complaints</span>
            </h3>

            <div class="admin-table-controls">
                <div class="search-input-wrapper">
                    <span class="input-icon" style="left:0.75rem">
                        <i data-lucide="search" style="width: 16px; height: 16px;"></i>
                    </span>
                    <input type="text" class="form-control search-input" id="admin-search-input" 
                           placeholder="Search by title, student, room..." oninput="renderWardenDashboard()">
                </div>

                <div class="filter-group">
                    <select class="table-filter-select" id="admin-category-filter" onchange="renderWardenDashboard()">
                        <option value="all">All Categories</option>
                        <option value="Electrical">Electrical</option>
                        <option value="Plumbing">Plumbing</option>
                        <option value="Sanitation">Sanitation</option>
                        <option value="Security">Security</option>
                        <option value="Other">Other</option>
                    </select>
                    <select class="table-filter-select" id="admin-priority-filter" onchange="renderWardenDashboard()">
                        <option value="all">All Priorities</option>
                        <option value="High">High Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="Low">Low Priority</option>
                    </select>
                    <select class="table-filter-select" id="admin-status-filter" onchange="renderWardenDashboard()">
                        <option value="all">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </div>
            </div>

            <div class="admin-table-wrapper">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Student & Room</th>
                            <th>Complaint Title</th>
                            <th>Category</th>
                            <th>AI Priority</th>
                            <th>Assigned Staff</th>
                            <th>Status</th>
                            <th style="text-align:right">Action</th>
                        </tr>
                    </thead>
                    <tbody id="warden-complaints-tbody"></tbody>
                </table>
            </div>
        </div>
    `,

    modals: `
        <div class="modal-overlay" id="sos-modal">
            <div class="modal-content">
                <button class="modal-close" onclick="closeSosModal()">×</button>
                <h3 class="modal-title" style="color:var(--danger); display:flex; align-items:center; gap:0.5rem;">
                    <span>🚨 Send Emergency SOS Alert</span>
                </h3>
                <p style="font-size: 0.9rem; color:var(--text-muted); margin-bottom: 1.5rem;">
                    This will trigger an immediate high-priority flashing alert to all Wardens and hostel security officers on duty. Please select the type of emergency:
                </p>

                <div class="sos-type-grid">
                    <button class="sos-type-btn" id="sos-btn-medical" onclick="selectSosType('Medical', '🩺')">
                        <span class="sos-type-icon">🩺</span>
                        <span>Medical Care</span>
                    </button>
                    <button class="sos-type-btn" id="sos-btn-security" onclick="selectSosType('Security', '🛡️')">
                        <span class="sos-type-icon">🛡️</span>
                        <span>Security Threat</span>
                    </button>
                    <button class="sos-type-btn" id="sos-btn-fire" onclick="selectSosType('Fire', '🔥')">
                        <span class="sos-type-icon">🔥</span>
                        <span>Fire Outbreak</span>
                    </button>
                    <button class="sos-type-btn" id="sos-btn-other" onclick="selectSosType('Other', '⚠️')">
                        <span class="sos-type-icon">⚠️</span>
                        <span>Other Danger</span>
                    </button>
                </div>

                <div class="form-group" style="margin-top: 1.5rem;">
                    <label for="sos-details-input">Brief Details (Optional)</label>
                    <input type="text" id="sos-details-input" class="form-control" style="padding-left:1rem" placeholder="e.g. Asthmatic attack in room / Short circuit spark">
                </div>

                <div class="modal-footer">
                    <button class="btn-secondary" onclick="closeSosModal()">Cancel</button>
                    <button class="btn-submit" style="margin-top:0; width:auto; padding-left:2rem; padding-right:2rem; background:var(--danger);" onclick="triggerSosBroadcast()">
                        Broadcast SOS Alert
                    </button>
                </div>
            </div>
        </div>

        <div class="modal-overlay" id="details-modal">
            <div class="modal-content" style="max-width: 600px;">
                <button class="modal-close" onclick="closeDetailsModal()">×</button>
                
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1rem; flex-wrap:wrap; gap:0.5rem;">
                    <h3 class="modal-title" style="margin-bottom:0;" id="details-modal-title">Corridor light not working</h3>
                    <span class="status-badge" id="details-modal-status">Pending</span>
                </div>

                <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem;" id="details-modal-badges"></div>

                <div style="margin-bottom:1.5rem;">
                    <h4 style="font-size:0.85rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.4rem;">Description</h4>
                    <p style="font-size:0.95rem; white-space:pre-wrap;" id="details-modal-desc"></p>
                </div>

                <div style="margin-bottom:1.5rem; display:none;" id="details-modal-image-container">
                    <h4 style="font-size:0.85rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.4rem;">Attached Photo</h4>
                    <img id="details-modal-image" src="" alt="Complaint attachment" style="max-width:100%; max-height:220px; border-radius:8px; object-fit:cover; border:1px solid var(--border-color);">
                </div>

                <div style="margin-bottom:1.5rem; display:none;" id="details-modal-staff-container">
                    <h4 style="font-size:0.85rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.4rem;">Assigned Staff</h4>
                    <div class="staff-assigned-tag">
                        <span id="details-modal-staff-name"></span>
                    </div>
                </div>

                <div class="glass-card" style="padding:1rem; margin-bottom:1.5rem; background:rgba(6, 182, 212, 0.05); border-color:rgba(6,182,212,0.15)">
                    <div style="display:flex; align-items:center; gap:0.5rem; font-size:0.85rem; font-weight:600; color:var(--accent-cyan)">
                        <span>⚙️ HostelCare AI Classification Log:</span>
                    </div>
                    <ul style="font-size:0.8rem; color:var(--text-muted); margin-left:1.25rem; margin-top:0.35rem;">
                        <li>Category Classification confidence score: <strong>96.8%</strong></li>
                        <li>Priority Level determined based on: <strong id="details-modal-ai-rationale">corridor lighting safety hazards</strong></li>
                    </ul>
                </div>

                <h4 style="font-size:0.85rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.5rem;">Resolution Progress Timeline</h4>
                <div class="timeline" id="details-modal-timeline"></div>

                <div class="modal-footer" id="details-modal-footer">
                    <button class="btn-secondary" onclick="closeDetailsModal()">Close</button>
                </div>
            </div>
        </div>

        <div class="modal-overlay" id="assign-modal">
            <div class="modal-content" style="max-width: 480px;">
                <button class="modal-close" onclick="closeAssignModal()">×</button>
                <h3 class="modal-title">Assign Maintenance Staff</h3>
                
                <input type="hidden" id="assign-modal-complaint-id">

                <div class="form-group">
                    <label for="assign-staff-select">Select Available Staff Member</label>
                    <select id="assign-staff-select" class="form-control form-select"></select>
                </div>

                <div class="form-group">
                    <label for="assign-status-select">Update Ticket Status</label>
                    <select id="assign-status-select" class="form-control form-select">
                        <option value="Assigned">Assigned (Staff notified)</option>
                        <option value="In Progress">In Progress (Staff working)</option>
                        <option value="Resolved">Resolved (Fix completed)</option>
                    </select>
                </div>

                <div class="modal-footer">
                    <button class="btn-secondary" onclick="closeAssignModal()">Cancel</button>
                    <button class="btn-submit" style="margin-top:0; width:auto; padding-left:1.5rem; padding-right:1.5rem;" onclick="submitStaffAssignment()">
                        Save & Dispatch
                    </button>
                </div>
            </div>
        </div>
    `
};
