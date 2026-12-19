import React, { useState, useEffect, useCallback } from "react";
import { Search, Plus, SquarePen, Eye, Trash2, X } from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";

const API_URL = "http://localhost:5000/api/users";

const TABS = [
  "All Users",
  "Administrators",
  "Tour Guides",
  "Service Providers",
  "Tourists",
];

const ROLES = [
  "System Administrator",
  "Tour Guide",
  "Service Provider",
  "Zone Editor",
  "Hotel Manager",
  "Tourist",
];

const WOREDAS = [
  "Dessie",
  "Dessie Zuria",
  "Kalu",
  "Kutaber",
  "Tehuledere",
  "Ambasel",
  "Ambassel",
  "Sayint",
  "Kelala",
  "Legambo",
  "Mekdela",
  "Tenta",
  "Were Ilu",
  "Worebabu",
  "Werebabu",
  "Other",
];

const REGIONS = [
  "Amhara",
  "Afar",
  "Oromia",
  "Tigray",
  "Somali",
  "Sidama",
  "Addis Ababa",
  "Dire Dawa",
  "Harari",
  "Gambela",
  "Benishangul-Gumuz",
  "Central Ethiopia",
  "South Ethiopia",
  "South West Ethiopia Peoples",
];

const CITIES = [
  "Dessie",
  "Kombolcha",
  "Bahir Dar",
  "Gondar",
  "Woldiya",
  "Debre Birhan",
  "Addis Ababa",
  "Hawassa",
  "Mekelle",
  "Dire Dawa",
  "Other",
];

const ZONES = [
  "South Wollo",
  "North Wollo",
  "North Shewa",
  "South Gondar",
  "East Gojjam",
  "West Gojjam",
  "Oromia Zone",
  "Other",
];

const SEED_USERS = [
  {
    _id: "seed-1",
    fullName: "Abebe Kebede",
    email: "abebe.k@southwollotourism.gov.et",
    role: "System Administrator",
    woreda: "Dessie",
    createdAt: "2022-10-15T00:00:00.000Z",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
  },
  {
    _id: "seed-2",
    fullName: "Tigist Hailu",
    email: "tigist.h@guide.et",
    role: "Tour Guide",
    woreda: "Tehuledere",
    createdAt: "2023-01-20T00:00:00.000Z",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&h=100&fit=crop",
  },
  {
    _id: "seed-3",
    fullName: "Yonas Bekele",
    email: "yonas.b@serprovider.et",
    role: "Service Provider",
    woreda: "Kombolcha",
    createdAt: "2023-03-10T00:00:00.000Z",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
  },
  {
    _id: "seed-4",
    fullName: "Selamawit Girma",
    email: "selamawit.g@editor.et",
    role: "Zone Editor",
    woreda: "Ambasel",
    createdAt: "2023-05-05T00:00:00.000Z",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=100&h=100&fit=crop",
  },
  {
    _id: "seed-5",
    fullName: "Bereket Tesfaye",
    email: "bereket.t@guide.et",
    role: "Tour Guide",
    woreda: "Sayint",
    createdAt: "2023-08-12T00:00:00.000Z",
    status: "Pending",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop",
  },
  {
    _id: "seed-6",
    fullName: "Fatuma Mohammed",
    email: "fatuma.m@hotel.et",
    role: "Hotel Manager",
    woreda: "Kalu",
    createdAt: "2023-09-01T00:00:00.000Z",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop",
  },
];

const INITIAL_FORM = {
  fullName: "",
  email: "",
  phone: "",
  dob: "",
  sex: "",
  region: "",
  city: "",
  zone: "",
  password: "",
  confirmPassword: "",
  role: "",
  woreda: "",
  kebele: "",
  status: "Active",
  avatar: "",
};

const Users = ({ showSidebar = true, onSelectMenu }) => {
  const [activeTab, setActiveTab] = useState("All Users");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All Statuses");

  const [users, setUsers] = useState(SEED_USERS);
  const [usingSeedData, setUsingSeedData] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 3418,
    licensedGuides: 142,
    pendingApprovals: 19,
    newThisMonth: 264,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [feedback, setFeedback] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        tab: activeTab,
        search,
        role: roleFilter,
        status: statusFilter,
      });
      const res = await fetch(`${API_URL}?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.users)) {
        setUsers(data.users);
        setUsingSeedData(false);
      }
      if (data.stats) {
        setStats(data.stats);
      }
    } catch {
      // Keep current list if backend is unreachable
    }
  }, [activeTab, search, roleFilter, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openAdd = () => {
    setEditingUser(null);
    setForm(INITIAL_FORM);
    setFeedback("");
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone || "",
      dob: user.dob ? new Date(user.dob).toISOString().slice(0, 10) : "",
      sex: user.sex || "",
      region: user.region || "",
      city: user.city || "",
      zone: user.zone || "",
      password: "",
      confirmPassword: "",
      role: user.role,
      woreda: user.woreda || "",
      kebele: user.kebele || "",
      status: user.status,
      avatar: user.avatar || "",
    });
    setFeedback("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback("");

    if (form.password !== form.confirmPassword) {
      setFeedback("Passwords do not match.");
      return;
    }

    const payload = { ...form };
    delete payload.confirmPassword;
    if (!payload.avatar || (editingUser && payload.avatar === editingUser.avatar)) {
      delete payload.avatar;
    }
    if (editingUser && !payload.password) {
      delete payload.password;
    }

    if (usingSeedData) {
      const { password, ...userFields } = payload;
      const savedUser = {
        ...editingUser,
        ...userFields,
        _id: editingUser?._id || `local-${Date.now()}`,
        createdAt: editingUser?.createdAt || new Date().toISOString(),
        avatar:
          payload.avatar ||
          editingUser?.avatar ||
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
      };
      setUsers((prev) =>
        editingUser
          ? prev.map((user) => (user._id === editingUser._id ? savedUser : user))
          : [savedUser, ...prev]
      );
      setModalOpen(false);
      setFeedback("Demo user saved locally; connect the user API to persist changes.");
      return;
    }

    try {
      const res = await fetch(editingUser ? `${API_URL}/${editingUser._id}` : API_URL, {
        method: editingUser ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.message || "Unable to save user.");
        return;
      }
      setModalOpen(false);
      setFeedback(data.message || "User saved successfully.");
      fetchUsers();
    } catch {
      setFeedback("Network error while saving user.");
    }
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFeedback("Choose a JPG, PNG, or WebP photo.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFeedback("Choose a photo smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    event.target.value = "";

    try {
      let photo = file;
      if (file.size > 1024 * 1024) {
        setFeedback("Optimizing photo...");
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();
        try {
          await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = () => reject(new Error("Unable to open the selected photo."));
            image.src = objectUrl;
          });
        } finally {
          URL.revokeObjectURL(objectUrl);
        }

        const scale = Math.min(1, 1600 / image.naturalWidth, 1600 / image.naturalHeight);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to process the selected photo.");

        let quality = 0.9;
        let blob;
        while (true) {
          context.fillStyle = "#fff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          blob = await new Promise((resolve) =>
            canvas.toBlob(resolve, "image/jpeg", quality)
          );
          if (!blob) throw new Error("Unable to compress the selected photo.");
          if (blob.size <= 1024 * 1024) break;

          if (quality > 0.6) {
            quality = Math.max(0.6, quality - 0.1);
          } else if (Math.max(canvas.width, canvas.height) > 320) {
            canvas.width = Math.max(1, Math.floor(canvas.width * 0.8));
            canvas.height = Math.max(1, Math.floor(canvas.height * 0.8));
            quality = 0.8;
          } else {
            throw new Error("This photo could not be reduced below 1 MB.");
          }
        }
        photo = blob;
      }

      const reader = new FileReader();
      const avatar = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read the selected photo."));
        reader.readAsDataURL(photo);
      });
      setForm((prev) => ({ ...prev, avatar }));
      setFeedback("");
    } catch (error) {
      setFeedback(error.message || "Unable to process the selected photo.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    setFeedback("");
    if (usingSeedData || id.startsWith("seed-") || id.startsWith("local-")) {
      setUsers((prev) => prev.filter((user) => user._id !== id));
      setFeedback("Demo user removed locally; connect the user API to persist changes.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.message || "Unable to delete user.");
        return;
      }
      setUsers((prev) => prev.filter((user) => user._id !== id));
      setFeedback(data.message || "User deleted successfully.");
      fetchUsers();
    } catch {
      setFeedback("Network error while deleting user.");
    }
  };

  const visibleUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.woreda && u.woreda.toLowerCase().includes(q));

    const matchesTab =
      activeTab === "All Users" ||
      (activeTab === "Administrators" &&
        ["System Administrator", "Zone Editor"].includes(u.role)) ||
      (activeTab === "Tour Guides" && u.role === "Tour Guide") ||
      (activeTab === "Service Providers" &&
        ["Service Provider", "Hotel Manager"].includes(u.role)) ||
      (activeTab === "Tourists" && u.role === "Tourist");

    const matchesRole = roleFilter === "All Roles" || u.role === roleFilter;
    const matchesStatus = statusFilter === "All Statuses" || u.status === statusFilter;

    return matchesSearch && matchesTab && matchesRole && matchesStatus;
  });

  const content = (
    <div className="flex-1 bg-[#F4F6F9] p-6 min-h-screen text-slate-800">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Users</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage system administrators, licensed tour guides, service providers, and registered tourists.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-xs"
        >
          <Plus size={14} />
          <span>Add User</span>
        </button>
      </div>

      {/* Role Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-5 overflow-x-auto text-xs">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`pb-2.5 font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab
                ? "border-[#0D9488] text-[#0D9488]"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {feedback && !modalOpen && (
        <p
          role="status"
          className="mb-3 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700"
        >
          {feedback}
        </p>
      )}

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Total Users</p>
          <p className="text-xl font-bold text-slate-900">
            {Number(stats.totalUsers).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Licensed Guides</p>
          <p className="text-xl font-bold text-slate-900">{stats.licensedGuides}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">Pending Approvals</p>
          <p className="text-xl font-bold text-slate-900">{stats.pendingApprovals}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-4">
          <p className="text-[11px] text-slate-500 mb-1">New This Month</p>
          <p className="text-xl font-bold text-slate-900">{stats.newThisMonth}</p>
        </div>
      </div>

      {/* Filter Bar + Table */}
      <div className="bg-white rounded-lg border border-slate-200/80 overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full border border-slate-200 rounded-md pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-1.5 text-xs text-slate-700 bg-white focus:outline-none focus:border-[#0D9488]"
          >
            <option value="All Roles">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-1.5 text-xs text-slate-700 bg-white focus:outline-none focus:border-[#0D9488]"
          >
            <option value="All Statuses">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-600 bg-slate-50/50">
                <th className="py-2.5 px-4">User</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Woreda</th>
                <th className="py-2.5 px-3">Joined Date</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {visibleUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No users match the current filters.
                  </td>
                </tr>
              ) : visibleUsers.map((user) => (
                <tr key={user._id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={user.avatar}
                        alt={user.fullName}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <p className="font-semibold text-slate-900">{user.fullName}</p>
                        <p className="text-[11px] text-slate-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{user.role}</td>
                  <td className="py-2.5 px-3 text-slate-700">{user.woreda}</td>
                  <td className="py-2.5 px-3 text-slate-600">
                    {user.createdAt ? new Date(user.createdAt).toISOString().slice(0, 10) : "-"}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                        user.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : user.status === "Pending"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2 text-slate-500">
                      <button
                        type="button"
                        onClick={() => openEdit(user)}
                        className="hover:text-[#0D9488]"
                        title="Edit"
                        aria-label={`Edit ${user.fullName}`}
                      >
                        <SquarePen size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewingUser(user)}
                        className="hover:text-slate-900"
                        title="View"
                        aria-label={`View ${user.fullName}`}
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(user._id)}
                        className="hover:text-rose-600"
                        title="Delete"
                        aria-label={`Delete ${user.fullName}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editingUser ? "Edit User" : "Add User"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400">
                <X size={18} />
              </button>
            </div>

            {feedback && (
              <p className="mb-3 text-xs text-rose-600 bg-rose-50 p-2 rounded">{feedback}</p>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Profile Photo</label>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3">
                  <img
                    src={
                      form.avatar ||
                      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop"
                    }
                    alt="Profile preview"
                    className="h-14 w-14 rounded-full border border-slate-200 object-cover"
                  />
                  <label className="cursor-pointer rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-700 hover:bg-slate-50">
                    Upload Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                  </label>
                  <span className="text-[11px] text-slate-500">JPG, PNG, WebP · up to 10 MB (auto-compressed)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Phone Number *</label>
                  <input
                    type="tel"
                    required={!editingUser}
                    placeholder="+251 9XX XXX XXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Date of Birth</label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Sex *</label>
                  <select
                    required={!editingUser}
                    value={form.sex}
                    onChange={(e) => setForm({ ...form, sex: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  >
                    <option value="">Select Sex</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Region *</label>
                  <select
                    required={!editingUser}
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  >
                    <option value="">Select Region</option>
                    {REGIONS.map((region) => <option key={region} value={region}>{region}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">City *</label>
                  <select
                    required={!editingUser}
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  >
                    <option value="">Select City</option>
                    {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Zone *</label>
                  <select
                    required={!editingUser}
                    value={form.zone}
                    onChange={(e) => setForm({ ...form, zone: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  >
                    <option value="">Select Zone</option>
                    {ZONES.map((zone) => <option key={zone} value={zone}>{zone}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Woreda *</label>
                <select
                  required={!editingUser}
                  value={form.woreda}
                  onChange={(e) => setForm({ ...form, woreda: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                >
                  <option value="">Select Woreda</option>
                  {WOREDAS.map((woreda) => <option key={woreda} value={woreda}>{woreda}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    {editingUser ? "New Password" : "Password *"}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    minLength={8}
                    placeholder={editingUser ? "Leave blank to keep current" : "Create a strong password"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Confirm Password{editingUser ? "" : " *"}
                  </label>
                  <input
                    type="password"
                    required={!editingUser || Boolean(form.password)}
                    minLength={8}
                    placeholder="Confirm your password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Role *</label>
                <select
                  required
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                >
                  <option value="">Select your role</option>
                  {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Kebele (Optional)</label>
                <input
                  type="text"
                  placeholder="Enter your kebele"
                  value={form.kebele}
                  onChange={(e) => setForm({ ...form, kebele: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 outline-none focus:border-[#0D9488] focus:bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 border border-slate-300 rounded-md font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-[#0D9488] text-white rounded-md font-semibold"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewingUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-5 shadow-lg text-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">User Details</h2>
              <button type="button" onClick={() => setViewingUser(null)} className="text-slate-400">
                <X size={18} />
              </button>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <img
                src={viewingUser.avatar}
                alt={viewingUser.fullName}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <p className="font-bold text-sm text-slate-900">{viewingUser.fullName}</p>
                <p className="text-slate-500">{viewingUser.email}</p>
              </div>
            </div>
            <div className="space-y-1.5 border-t border-slate-100 pt-3">
              <p>
                <span className="font-semibold">Role:</span> {viewingUser.role}
              </p>
              <p>
                <span className="font-semibold">Woreda:</span> {viewingUser.woreda}
              </p>
              <p>
                <span className="font-semibold">Status:</span> {viewingUser.status}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (!showSidebar) return content;

  return (
    <div className="flex min-h-screen">
      <AdminSidebar activeMenu="Users" onSelectMenu={onSelectMenu} />
      {content}
    </div>
  );
};

export default Users;