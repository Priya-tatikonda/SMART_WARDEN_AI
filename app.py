import sqlite3
from datetime import datetime
# pyrefly: ignore [missing-import]
from flask import Flask, request, jsonify
from ai_engine import AIEngine

app = Flask(__name__, static_folder='.', static_url_path='')
ai = AIEngine()

DB_FILE = "hostelcare.db"

# --- Database Setup & Initialization ---
def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # 1. Complaints Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id TEXT PRIMARY KEY,
            studentName TEXT,
            studentEmail TEXT,
            room TEXT,
            block TEXT,
            title TEXT,
            description TEXT,
            category TEXT,
            priority TEXT,
            status TEXT,
            assignedStaff TEXT,
            image TEXT,
            createdAt TEXT
        )
    """)
    
    # 2. Timeline Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS timeline (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            complaint_id TEXT,
            status TEXT,
            time TEXT,
            note TEXT,
            FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
        )
    """)
    
    # 3. SOS Alerts Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sos_alerts (
            id TEXT PRIMARY KEY,
            studentName TEXT,
            studentEmail TEXT,
            room TEXT,
            block TEXT,
            type TEXT,
            emoji TEXT,
            details TEXT,
            time TEXT,
            active INTEGER DEFAULT 1
        )
    """)
    
    conn.commit()
    
    # Check if complaints table is empty, seed defaults
    cursor.execute("SELECT COUNT(*) FROM complaints")
    count = cursor.fetchone()[0]
    
    if count == 0:
        seed_db(cursor)
        conn.commit()
        
    conn.close()

def seed_db(cursor):
    print("Seeding database with default complaints...")
    
    # 1. Plumbing ticket
    id1 = "c-101"
    createdAt1 = (datetime.now()).strftime("%m/%d/%Y, %I:%M:%S %p")
    cursor.execute("""
        INSERT INTO complaints VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (id1, "M. Sruthi", "sruthi@hostelcare.ai", "304-B", "A-Block", 
          "Water leakage in corridor washbasin", 
          "The tap in the 3rd floor washbasin near room 304 is leaking continuously. Water is overflowing onto the floor and making it very slippery.",
          "Plumbing", "Medium", "Assigned", "Raju (Plumber)", "", createdAt1))
    
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id1, "Pending", createdAt1, "Complaint filed. AI predicted category: Plumbing, priority: Medium."))
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id1, "Assigned", createdAt1, "Warden assigned Raju (Plumber) to resolve the issue."))

    # 2. Electrical ticket
    id2 = "c-102"
    createdAt2 = (datetime.now()).strftime("%m/%d/%Y, %I:%M:%S %p")
    cursor.execute("""
        INSERT INTO complaints VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (id2, "K. Jaya Lakshmi", "jaya@hostelcare.ai", "112-A", "A-Block", 
          "Ceiling fan speed regulator broken", 
          "The speed regulator of the fan in room 112-A is spark-prone and stuck on level 5. It makes a lot of humming sound and smells like burnt plastic.",
          "Electrical", "High", "In Progress", "Ramesh (Electrician)", "", createdAt2))
    
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id2, "Pending", createdAt2, "Complaint filed. AI detected burning smell keyword. Raised priority to High."))
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id2, "Assigned", createdAt2, "Warden assigned Ramesh (Electrician) on high priority."))
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id2, "In Progress", createdAt2, "Ramesh is working in the room to replace the switchboard."))

    # 3. Sanitation ticket
    id3 = "c-103"
    createdAt3 = (datetime.now()).strftime("%m/%d/%Y, %I:%M:%S %p")
    cursor.execute("""
        INSERT INTO complaints VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (id3, "T. Priyanka", "priyanka@hostelcare.ai", "402-D", "B-Block", 
          "Mess corridor dustbin overflowing", 
          "The corridor dustbin is completely filled and stray garbage is falling outside. It is creating a foul smell in the nearby rooms.",
          "Sanitation", "Low", "Resolved", "Prasad (Housekeeping)", "", createdAt3))
    
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id3, "Pending", createdAt3, "Complaint filed. Auto-categorized as Sanitation."))
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id3, "Assigned", createdAt3, "Warden assigned Prasad (Housekeeping)."))
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id3, "In Progress", createdAt3, "Housekeeping cleaning in progress."))
    cursor.execute("INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)",
                   (id3, "Resolved", createdAt3, "Dustbin cleared, corridor swept, and disinfected."))


# --- Routing static pages ---
@app.route("/")
def index():
    return app.send_static_file("index.html")

# --- API ENDPOINTS ---

# 1. AI Suggestion Endpoint
@app.route("/api/predict", methods=["POST"])
def api_predict():
    data = request.get_json() or {}
    title = data.get("title", "")
    desc = data.get("description", "")
    
    category = ai.predict_category(title, desc)
    priority = ai.predict_priority(title, desc)
    
    return jsonify({
        "category": category,
        "priority": priority
    })

# 2. Duplicate checking
@app.route("/api/check-duplicate", methods=["POST"])
def api_check_duplicate():
    data = request.get_json() or {}
    title = data.get("title", "")
    block = data.get("block", "")
    
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM complaints")
    rows = cursor.fetchall()
    
    # Parse rows into list of dicts
    active_complaints = []
    for r in rows:
        active_complaints.append(dict(r))
    conn.close()
    
    duplicate = ai.check_duplicate(title, block, active_complaints)
    return jsonify({
        "duplicate": duplicate
    })

# 3. Get all complaints
@app.route("/api/complaints", methods=["GET"])
def get_complaints():
    conn = get_db()
    cursor = conn.cursor()
    
    # Get complaints
    cursor.execute("SELECT * FROM complaints")
    complaint_rows = cursor.fetchall()
    
    complaints = []
    for r in complaint_rows:
        comp = dict(r)
        
        # Fetch timeline logs for this complaint
        cursor.execute("SELECT status, time, note FROM timeline WHERE complaint_id = ? ORDER BY id ASC", (comp["id"],))
        timeline_rows = cursor.fetchall()
        comp["timeline"] = [dict(t) for t in timeline_rows]
        
        complaints.append(comp)
        
    conn.close()
    return jsonify(complaints)

# 4. Submit new complaint
@app.route("/api/complaints", methods=["POST"])
def create_complaint():
    data = request.get_json() or {}
    
    # Validate required fields
    title = data.get("title", "")
    desc = data.get("description", "")
    student_name = data.get("studentName", "Student")
    student_email = data.get("studentEmail", "")
    room = data.get("room", "101")
    block = data.get("block", "A-Block")
    image = data.get("image", "")
    
    if not title or not desc or not student_email:
        return jsonify({"error": "Missing required fields"}), 400
        
    # Get AI Classification
    category = data.get("category")
    priority = data.get("priority")
    
    if not category:
        category = ai.predict_category(title, desc)
    if not priority:
        priority = ai.predict_priority(title, desc)
        
    # Generate unique ID
    timestamp_id = str(int(datetime.now().timestamp()))[-6:]
    comp_id = f"c-{timestamp_id}"
    created_at = datetime.now().strftime("%m/%d/%Y, %I:%M:%S %p")
    
    conn = get_db()
    cursor = conn.cursor()
    
    # Save complaint
    cursor.execute("""
        INSERT INTO complaints VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (comp_id, student_name, student_email, room, block, title, desc, 
          category, priority, "Pending", "Unassigned", image, created_at))
    
    # Save initial timeline status
    note = f"Complaint filed. Auto-categorized: {category}, priority level: {priority}."
    cursor.execute("""
        INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)
    """, (comp_id, "Pending", created_at, note))
    
    conn.commit()
    conn.close()
    
    return jsonify({
        "id": comp_id,
        "studentName": student_name,
        "studentEmail": student_email,
        "room": room,
        "block": block,
        "title": title,
        "description": desc,
        "category": category,
        "priority": priority,
        "status": "Pending",
        "assignedStaff": "Unassigned",
        "image": image,
        "createdAt": created_at,
        "timeline": [{"status": "Pending", "time": created_at, "note": note}]
    }), 201


# 5. Assign staff and update ticket status
@app.route("/api/complaints/<complaint_id>/update", methods=["POST"])
def update_complaint(complaint_id):
    data = request.get_json() or {}
    assigned_staff = data.get("assignedStaff")
    status = data.get("status")
    
    if not assigned_staff or not status:
        return jsonify({"error": "Missing parameters"}), 400
        
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if complaint exists
    cursor.execute("SELECT * FROM complaints WHERE id = ?", (complaint_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Complaint not found"}), 404
        
    # Update details
    cursor.execute("""
        UPDATE complaints SET assignedStaff = ?, status = ? WHERE id = ?
    """, (assigned_staff, status, complaint_id))
    
    # Generate timeline log note
    timestamp = datetime.now().strftime("%m/%d/%Y, %I:%M:%S %p")
    log_note = f"Warden updated status to {status}."
    if status == "Assigned":
        log_note = f"Warden assigned ticket to {assigned_staff}."
    elif status == "In Progress":
        log_note = f"Staff member {assigned_staff} started maintenance work."
    elif status == "Resolved":
        log_note = f"Staff member {assigned_staff} confirmed issue resolution."
        
    # Replace existing status in timeline if exists, or append
    cursor.execute("SELECT id FROM timeline WHERE complaint_id = ? AND status = ?", (complaint_id, status))
    t_row = cursor.fetchone()
    
    if t_row:
        cursor.execute("UPDATE timeline SET time = ?, note = ? WHERE id = ?", (timestamp, log_note, t_row[0]))
    else:
        cursor.execute("""
            INSERT INTO timeline (complaint_id, status, time, note) VALUES (?, ?, ?, ?)
        """, (complaint_id, status, timestamp, log_note))
        
    conn.commit()
    conn.close()
    
    return jsonify({"success": True})


# 6. Get active SOS alerts
@app.route("/api/sos", methods=["GET"])
def get_sos():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM sos_alerts ORDER BY time DESC")
    rows = cursor.fetchall()
    
    alerts = []
    for r in rows:
        # Convert sqlite Row to standard dict and cast active column to boolean
        alert = dict(r)
        alert["active"] = bool(alert["active"])
        alerts.append(alert)
        
    conn.close()
    return jsonify(alerts)

# 7. Create SOS Alert
@app.route("/api/sos", methods=["POST"])
def trigger_sos():
    data = request.get_json() or {}
    
    student_name = data.get("studentName", "Student")
    student_email = data.get("studentEmail", "")
    room = data.get("room", "101")
    block = data.get("block", "A-Block")
    sos_type = data.get("type", "Medical")
    emoji = data.get("emoji", "🩺")
    details = data.get("details", "")
    
    if not student_email:
        return jsonify({"error": "Missing student email"}), 400
        
    sos_id = f"sos-{int(datetime.now().timestamp() * 1000)}"
    time_str = datetime.now().strftime("%I:%M:%S %p")
    
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO sos_alerts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    """, (sos_id, student_name, student_email, room, block, sos_type, emoji, details, time_str))
    
    conn.commit()
    conn.close()
    
    return jsonify({
        "id": sos_id,
        "studentName": student_name,
        "studentEmail": student_email,
        "room": room,
        "block": block,
        "type": sos_type,
        "emoji": emoji,
        "details": details,
        "time": time_str,
        "active": True
    }), 201

# 8. Resolve SOS Alert
@app.route("/api/sos/<sos_id>/resolve", methods=["POST"])
def resolve_sos(sos_id):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM sos_alerts WHERE id = ?", (sos_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "SOS Alert not found"}), 404
        
    cursor.execute("UPDATE sos_alerts SET active = 0 WHERE id = ?", (sos_id,))
    conn.commit()
    conn.close()
    
    return jsonify({"success": True})

# --- Server Start ---
if __name__ == "__main__":
    init_db()
    # Run server on port 5000
    app.run(host="0.0.0.0", port=5000, debug=True)
