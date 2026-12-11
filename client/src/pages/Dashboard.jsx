import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

const statuses = ["Applied", "Interview", "Selected", "Rejected"];

const emptyForm = {
  company: "",
  role: "",
  location: "",
  status: "Applied",
  appliedDate: new Date().toISOString().slice(0, 10),
  interviewDate: "",
  notes: ""
};

const chartColors = ["#6366f1", "#f59e0b", "#10b981", "#ef4444"];

const toDateInputValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

function Dashboard({ user, onLogout }) {
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("overview");

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/applications");
      setApplications(response.data?.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const stats = useMemo(() => ({
    total: applications.length,
    Applied: applications.filter((app) => app.status === "Applied").length,
    Interview: applications.filter((app) => app.status === "Interview").length,
    Selected: applications.filter((app) => app.status === "Selected").length,
    Rejected: applications.filter((app) => app.status === "Rejected").length
  }), [applications]);

  const filteredApplications = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return applications.filter((app) => {
      const company = (app.company || "").toLowerCase();
      const role = (app.role || "").toLowerCase();
      const matchesSearch =
        company.includes(searchText) || role.includes(searchText);
      const matchesStatus = filter === "All" || app.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, filter]);

  const chartData = useMemo(() => (
    statuses.map((status) => ({
      name: status,
      count: applications.filter((app) => app.status === status).length
    }))
  ), [applications]);

  const upcomingInterviews = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return applications
      .filter((app) => {
        if (!app.interviewDate) return false;
        if (app.status !== "Interview" && app.status !== "Selected") {
          return false;
        }

        const interviewDate = new Date(app.interviewDate);
        if (Number.isNaN(interviewDate.getTime())) return false;
        interviewDate.setHours(0, 0, 0, 0);
        return interviewDate >= today;
      })
      .sort(
        (a, b) =>
          new Date(a.interviewDate).getTime() -
          new Date(b.interviewDate).getTime()
      );
  }, [applications]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value
    }));
  };

  const openNewForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      appliedDate: new Date().toISOString().slice(0, 10)
    });
    setError("");
    setShowForm(true);
  };

  const handleEdit = (app) => {
    setEditingId(app._id);
    setForm({
      company: app.company || "",
      role: app.role || "",
      location: app.location || "",
      status: app.status || "Applied",
      appliedDate: toDateInputValue(app.appliedDate),
      interviewDate: toDateInputValue(app.interviewDate),
      notes: app.notes || ""
    });
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        appliedDate: form.appliedDate || undefined,
        interviewDate: form.interviewDate || null
      };

      if (editingId) {
        await api.put(`/applications/${editingId}`, payload);
      } else {
        await api.post("/applications", payload);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save application."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );
    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/applications/${id}`);
      await fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete application."
      );
    }
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const pageTitles = {
    overview: "Dashboard",
    applications: "My Applications",
    analytics: "Application Analytics",
    interviews: "Upcoming Interviews",
    profile: "My Profile"
  };

  const renderOverview = () => (
    <>
      <section id="overview" className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon blue">▦</span>
          <p>Total Applications</p>
          <h2>{stats.total}</h2>
        </div>
        <div className="stat-card">
          <span className="stat-icon purple">◷</span>
          <p>Applied</p>
          <h2>{stats.Applied}</h2>
        </div>
        <div className="stat-card">
          <span className="stat-icon orange">◎</span>
          <p>Interviews</p>
          <h2>{stats.Interview}</h2>
        </div>
        <div className="stat-card">
          <span className="stat-icon green">✓</span>
          <p>Selected</p>
          <h2>{stats.Selected}</h2>
        </div>
        <div className="stat-card">
          <span className="stat-icon red">×</span>
          <p>Rejected</p>
          <h2>{stats.Rejected}</h2>
        </div>
      </section>

      <section className="applications-section">
        <div className="section-heading">
          <div>
            <h2>Recent Applications</h2>
            <p>Your latest job application activity.</p>
          </div>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => setActivePage("applications")}
          >
            View all
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            No applications yet. Add your first job application!
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="application-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Status</th>
                  <th>Applied Date</th>
                </tr>
              </thead>
              <tbody>
                {applications.slice(0, 5).map((app) => (
                  <tr key={app._id}>
                    <td><strong>{app.company}</strong></td>
                    <td>{app.role}</td>
                    <td>
                      <span className={`status-badge ${(app.status || "").toLowerCase()}`}>
                        {app.status}
                      </span>
                    </td>
                    <td>{formatDate(app.appliedDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="overview-bottom-grid">
        <div className="chart-card">
          <h3>Applications Overview</h3>
          <p className="chart-description">Applications grouped by status</p>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 15, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" name="Applications" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3>Upcoming Interviews</h3>
          <p className="chart-description">Your next scheduled interviews</p>
          {upcomingInterviews.length === 0 ? (
            <div className="chart-empty">No upcoming interviews.</div>
          ) : (
            <div className="overview-interview-list">
              {upcomingInterviews.slice(0, 3).map((app) => (
                <div className="overview-interview-item" key={app._id}>
                  <div>
                    <strong>{app.company}</strong>
                    <small>{app.role}</small>
                  </div>
                  <span>{formatDate(app.interviewDate)}</span>
                </div>
              ))}
              <button
                type="button"
                className="text-link-btn"
                onClick={() => setActivePage("interviews")}
              >
                View interviews
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );

  const renderApplications = () => (
    <section id="applications" className="applications-section">
      <div className="section-heading">
        <div>
          <h2>My Applications</h2>
          <p>Manage and monitor your applications.</p>
        </div>
        <span className="application-count">
          {filteredApplications.length} Records
        </span>
      </div>

      <div className="table-controls">
        <input
          type="search"
          placeholder="Search company or role..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      <div className="table-wrapper">
        <table className="application-table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Job Role</th>
              <th>Location</th>
              <th>Status</th>
              <th>Applied Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="empty-state">Loading applications...</td>
              </tr>
            ) : filteredApplications.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-state">
                  No applications found. Add your first job application!
                </td>
              </tr>
            ) : (
              filteredApplications.map((app) => (
                <tr key={app._id}>
                  <td><strong>{app.company}</strong></td>
                  <td>{app.role}</td>
                  <td>{app.location || "Not specified"}</td>
                  <td>
                    <span className={`status-badge ${(app.status || "").toLowerCase()}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>{formatDate(app.appliedDate)}</td>
                  <td>
                    <div className="action-buttons">
                      <button type="button" className="edit-btn" onClick={() => handleEdit(app)}>
                        Edit
                      </button>
                      <button type="button" className="delete-btn" onClick={() => handleDelete(app._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderAnalytics = () => (
    <section id="analytics" className="analytics-section">
      <div className="analytics-heading">
        <div>
          <h2>Application Analytics</h2>
          <p>Understand your job application progress.</p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="chart-card">
          <h3>Applications Overview</h3>
          <p className="chart-description">Applications grouped by status</p>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 15, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" name="Applications" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3>Status Distribution</h3>
          <p className="chart-description">Application status breakdown</p>
          <div className="chart-container">
            {applications.length === 0 ? (
              <div className="chart-empty">Add applications to see analytics.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.filter((item) => item.count > 0)}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={90}
                    innerRadius={55}
                    paddingAngle={4}
                  >
                    {chartData.filter((item) => item.count > 0).map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[statuses.indexOf(entry.name)]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </section>
  );

  const renderInterviews = () => (
    <section id="interviews" className="interviews-section">
      <div className="interviews-heading">
        <div>
          <h2>Upcoming Interviews</h2>
          <p>Stay prepared for your next opportunity.</p>
        </div>
        <span className="interview-count">
          {upcomingInterviews.length} Upcoming
        </span>
      </div>

      {upcomingInterviews.length === 0 ? (
        <div className="interview-empty">
          <div className="interview-empty-icon">📅</div>
          <h3>No upcoming interviews</h3>
          <p>Add an interview date to an application to see it here.</p>
        </div>
      ) : (
        <div className="interview-list">
          {upcomingInterviews.map((app) => (
            <div className="interview-card" key={app._id}>
              <div className="interview-company-icon">
                {app.company?.charAt(0)?.toUpperCase() || "C"}
              </div>
              <div className="interview-details">
                <h3>{app.company}</h3>
                <p>{app.role}</p>
                <span>📍 {app.location || "Location not specified"}</span>
              </div>
              <div className="interview-date">
                <span>INTERVIEW DATE</span>
                <strong>{formatDate(app.interviewDate)}</strong>
              </div>
              <span className={`status-badge ${(app.status || "").toLowerCase()}`}>
                {app.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const renderProfile = () => (
    <section id="profile" className="profile-page">
      <div className="profile-page-heading">
        <h1>My Profile</h1>
        <p>Your HireFlow account information.</p>
      </div>

      <div className="profile-page-card">
        <div className="profile-page-avatar">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <h2>{user?.name || "User"}</h2>
        <p>{user?.email || "No email available"}</p>

        <div className="profile-detail">
          <span>Full Name</span>
          <strong>{user?.name || "Not available"}</strong>
        </div>
        <div className="profile-detail">
          <span>Email Address</span>
          <strong>{user?.email || "Not available"}</strong>
        </div>
        <div className="profile-detail">
          <span>Account</span>
          <strong>HireFlow Member</strong>
        </div>

        <button type="button" className="profile-logout" onClick={onLogout}>
          Logout
        </button>
      </div>
    </section>
  );

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-logo">H</span>
          <h2>Hire<span>Flow</span></h2>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={`sidebar-link ${activePage === "overview" ? "active" : ""}`}
            onClick={() => setActivePage("overview")}
          >
            <span>▦</span> Overview
          </button>
          <button
            type="button"
            className={`sidebar-link ${activePage === "applications" ? "active" : ""}`}
            onClick={() => setActivePage("applications")}
          >
            <span>📋</span> Applications
          </button>
          <button
            type="button"
            className={`sidebar-link ${activePage === "analytics" ? "active" : ""}`}
            onClick={() => setActivePage("analytics")}
          >
            <span>📊</span> Analytics
          </button>
          <button
            type="button"
            className={`sidebar-link ${activePage === "interviews" ? "active" : ""}`}
            onClick={() => setActivePage("interviews")}
          >
            <span>📅</span> Interviews
          </button>
          <button
            type="button"
            className={`sidebar-link ${activePage === "profile" ? "active" : ""}`}
            onClick={() => setActivePage("profile")}
          >
            <span>👤</span> My Profile
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-info">
            <div className="avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <strong>{user?.name || "User"}</strong>
              <small>{user?.email || ""}</small>
            </div>
          </div>
          <button type="button" className="sidebar-logout" onClick={onLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>{pageTitles[activePage]}</h1>
            <p>Track your job search and career progress.</p>
          </div>
          {activePage !== "profile" && (
            <button type="button" className="primary-btn" onClick={openNewForm}>
              + Add Application
            </button>
          )}
        </header>

        {error && (
          <div className="dashboard-error" role="alert">
            {error}
            <button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button>
          </div>
        )}

        {activePage === "overview" && renderOverview()}
        {activePage === "applications" && renderApplications()}
        {activePage === "analytics" && renderAnalytics()}
        {activePage === "interviews" && renderInterviews()}
        {activePage === "profile" && renderProfile()}
      </main>

      {showForm && (
        <div className="modal-overlay">
          <div className="application-modal">
            <div className="modal-heading">
              <div>
                <h2>{editingId ? "Edit Application" : "Add Application"}</h2>
                <p>Enter your job application details.</p>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="input-group">
                  <label htmlFor="company">Company *</label>
                  <input
                    id="company"
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Company name"
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="role">Job Role *</label>
                  <input
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    placeholder="Software Developer"
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="location">Location</label>
                  <input
                    id="location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Bangalore"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label htmlFor="appliedDate">Applied Date</label>
                  <input
                    id="appliedDate"
                    type="date"
                    name="appliedDate"
                    value={form.appliedDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="interviewDate">Interview Date</label>
                  <input
                    id="interviewDate"
                    type="date"
                    name="interviewDate"
                    value={form.interviewDate}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="notes">Notes</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Add application notes..."
                  rows="3"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-btn" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Application"
                      : "Save Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
