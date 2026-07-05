// --- HostelCare AI Frontend Application State ---

const STAFF_LIST = [
    { name: "Unassigned", role: "None" },
    { name: "Ramesh", role: "Electrician" },
    { name: "Raju", role: "Plumber" },
    { name: "Prasad", role: "Housekeeping" },
    { name: "John", role: "Security Officer" },
    { name: "Sunitha", role: "Warden" }
];

let state = {
    currentUser: null, // Holds { name, email, role, block, room }
    currentAuthRole: "student", // "student" or "warden"
    complaints: [],
    sosAlerts: [],
    notifications: [], // Holds list of user notifications
    selectedSosType: "Medical",
    selectedSosEmoji: "🩺",
    tempUploadedImage: "",
    pollInterval: null
};
