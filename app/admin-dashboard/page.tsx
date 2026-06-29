'use client';

import { useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/auth";
import { useTasks } from "../context/tasks";
import { useProjects } from "../context/projects";
import { useMembers } from "../context/members";
import { useLeaveRequests } from "../context/leave request";
import { useTimeTracking } from "../context/timetracking";
import { RequestStatus, UserRole } from "../config/constants";
import { registerMemberAsUser } from "../context/auth/utils/authUtils";
import ProtectedRoute from "../components/protected-route";
import "../dashboard/admin-dashboard/admin-dashboard.css";

type TaskCreateState = {
  title: string;
  projectId: string;
  description?: string;
  date?: string;
  assignedTo?: number;
};

const AdminDashboard = () => {
  const { user, role, logout } = useAuth();
  const router = useRouter();
  const isAdmin = role === "admin";
  const { tasks, isLoading: tasksLoading, createTask, updateTaskStatus, deleteTask } = useTasks(user?.companyId);
  const { projects, createProject } = useProjects(user?.companyId, user?.email || user?.username);
  const { members: allMembers, createMember, deleteMember } = useMembers(user?.email || user?.username);
  const { leaveRequests, updateLeaveRequest, updateLeaveRequestStatus, deleteLeaveRequest } = useLeaveRequests(user?.companyId);
  const { timeLogs, isLoading: timeLogsLoading } = useTimeTracking(user?.companyId);

  const myCompanyId = user?.companyId;
  const companyMembers = useMemo(
    () => allMembers.filter((m) => m.companyId === myCompanyId || !m.companyId),
    [allMembers, myCompanyId]
  );
  const projectManagers = useMemo(
    () => companyMembers.filter((m) => m.role === UserRole.PROJECT_MANAGER),
    [companyMembers]
  );
  const pendingLeaves = useMemo(() => leaveRequests.filter((l) => l.status === RequestStatus.PENDING), [leaveRequests]);
  const inProgressTasks = useMemo(() => tasks.filter((t) => t.status === "In Progress"), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((t) => t.status === "Completed"), [tasks]);
  const completedTaskIds = useMemo(() => new Set(completedTasks.map((t) => t.id)), [completedTasks]);
  const visibleTasks = useMemo(
    () => (myCompanyId ? tasks.filter((t) => t.companyId === myCompanyId) : tasks),
    [tasks, myCompanyId]
  );

  const companyProjects = useMemo(
    () => (myCompanyId ? projects.filter((p) => p.companyId === myCompanyId) : projects),
    [projects, myCompanyId]
  );

  const visibleLeaveRequests = useMemo(
    () => (myCompanyId ? leaveRequests.filter((l) => l.companyId === myCompanyId) : leaveRequests),
    [leaveRequests, myCompanyId]
  );

  const visibleTimeLogs = useMemo(
    () => (myCompanyId ? timeLogs.filter((log) => log.companyId === myCompanyId) : timeLogs),
    [timeLogs, myCompanyId]
  );

  const [activeSection, setActiveSection] = useState<"tasks" | "projects" | "companyMembers" | "leaves" | "devlogs">("tasks");

  const [newTask, setNewTask] = useState<TaskCreateState>({ title: "", projectId: "", description: "", date: "", assignedTo: undefined });
  const [newProject, setNewProject] = useState({ name: "", description: "", date: "", assignedTo: "" });
  const [newMember, setNewMember] = useState<{ name: string; email: string; password: string; role: UserRole }>({ name: "", email: "", password: "", role: UserRole.DEV });
  const [editingLeaveId, setEditingLeaveId] = useState<number | null>(null);
  const [editingLeave, setEditingLeave] = useState({ requesterName: "", leaveType: "Casual" as "Casual" | "Sick" | "UnPaid", days: 1, reason: "", startDate: "", endDate: "" });

  const dateInputRef = useRef<HTMLInputElement>(null);

  if (!isAdmin) {
    return (
      <div className="admin-access">
        <div className="admin-access-card">
          <h1>Access Denied</h1>
          <p>You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title || !newTask.projectId || !myCompanyId) return;
    createTask({
      title: newTask.title,
      projectId: newTask.projectId,
      description: newTask.description || undefined,
      date: newTask.date || undefined,
      assignedTo: newTask.assignedTo,
      companyId: myCompanyId,
    });
    setNewTask({ title: "", projectId: "", description: "", date: "", assignedTo: undefined });
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim() || !myCompanyId) return;
    createProject({
      name: newProject.name,
      description: newProject.description || undefined,
      date: newProject.date || undefined,
      assignedTo: newProject.assignedTo ? Number(newProject.assignedTo) : undefined,
      companyId: myCompanyId,
    });
    setNewProject({ name: "", description: "", date: "", assignedTo: "" });
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.email.trim() || !newMember.password.trim() || !myCompanyId) return;
    await createMember({ name: newMember.name, email: newMember.email, password: newMember.password, role: newMember.role, companyId: myCompanyId, createdBy: user?.email ?? "" });
    registerMemberAsUser(newMember.name, newMember.email, newMember.password, newMember.role, myCompanyId);
    setNewMember({ name: "", email: "", password: "", role: UserRole.DEV });
  };

  const handleLeaveStatus = (id: number, status: RequestStatus) => {
    updateLeaveRequestStatus({ id, status });
  };

  const openDatePicker = () => {
    dateInputRef.current?.showPicker();
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-badge">A</div>
          <strong>{myCompanyId ? `${myCompanyId} Admin` : 'Admin Panel'}</strong>
        </div>

        <div className="admin-nav-links">
          <button className={`admin-nav-link ${activeSection === "tasks" ? "active" : ""}`} onClick={() => setActiveSection("tasks")}>
            <span className="nav-icon">📋</span> Tasks
          </button>
          <button className={`admin-nav-link ${activeSection === "projects" ? "active" : ""}`} onClick={() => setActiveSection("projects")}>
            <span className="nav-icon">📁</span> Projects
          </button>
          <button className={`admin-nav-link ${activeSection === "companyMembers" ? "active" : ""}`} onClick={() => setActiveSection("companyMembers")}>
            <span className="nav-icon">👥</span> Members
          </button>
          <button className={`admin-nav-link ${activeSection === "leaves" ? "active" : ""}`} onClick={() => setActiveSection("leaves")}>
            <span className="nav-icon">📝</span> Leaves
          </button>
          <button className={`admin-nav-link ${activeSection === "devlogs" ? "active" : ""}`} onClick={() => setActiveSection("devlogs")}>
            <span className="nav-icon">🕒</span> Developer Logs
          </button>
        </div>

        <div className="admin-user-area">
          <div className="admin-user-name">Signed in as:<br /><strong>{user?.name || user?.username}</strong></div>
          <span className="admin-role-badge">{myCompanyId ? `Company: ${myCompanyId}` : 'Admin'}</span>
        </div>
        <button className="admin-logout" onClick={handleLogout}>Logout</button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>Admin Dashboard</h1>
          <p>Welcome back, {user?.name || user?.username}. Here's what's happening right now.</p>
        </header>

        <div className="admin-kpi-grid">
          <div className="admin-kpi primary">
            <div className="admin-kpi-label">Total Tasks</div>
            <div className="admin-kpi-value">{visibleTasks.length}</div>
            <div className="admin-kpi-sub">{inProgressTasks.length} in progress</div>
          </div>
          <div className="admin-kpi success">
            <div className="admin-kpi-label">Completed</div>
            <div className="admin-kpi-value">{completedTasks.length}</div>
            <div className="admin-kpi-sub">Successful delivery</div>
          </div>
          <div className="admin-kpi warning">
            <div className="admin-kpi-label">Projects</div>
            <div className="admin-kpi-value">{companyProjects.length}</div>
            <div className="admin-kpi-sub">Active initiatives</div>
          </div>
          <div className="admin-kpi alert">
            <div className="admin-kpi-label">Leave Requests</div>
            <div className="admin-kpi-value">{visibleLeaveRequests.length}</div>
            <div className="admin-kpi-sub">{pendingLeaves.length} pending action</div>
          </div>
          <div className="admin-kpi">
            <div className="admin-kpi-label">Members</div>
            <div className="admin-kpi-value">{companyMembers.length}</div>
            <div className="admin-kpi-sub">Teams organized</div>
          </div>
        </div>

        {activeSection === "tasks" && (
          <section className="admin-section">
            <h2>Task Management</h2>
            <form onSubmit={handleCreateTask} className="admin-form">
              <div className="admin-form-row">
                <label>Task title</label>
                <input className="admin-input" type="text" placeholder="e.g. Fix payment bug" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} />
              </div>
              <div className="admin-form-row">
                <label>Project</label>
                <select className="admin-input" value={newTask.projectId} onChange={(e) => setNewTask({ ...newTask, projectId: e.target.value })}>
                  <option value="">Select project</option>
                  {companyProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="admin-form-row">
                <label>Assign to</label>
                <select
                  className="admin-input"
                  value={newTask.assignedTo ?? ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    setNewTask({ ...newTask, assignedTo: value ? parseInt(value, 10) : undefined });
                  }}
                >
                  <option value="">Unassigned</option>
                  {companyMembers.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                </select>
              </div>
              <div className="admin-form-row admin-date-row">
                <label>Date</label>
                <div className="admin-date-input-wrap">
                  <input ref={dateInputRef} className="admin-input" type="date" value={newTask.date} onChange={(e) => setNewTask({ ...newTask, date: e.target.value })} />
                  <button type="button" className="admin-date-icon" onClick={openDatePicker} aria-label="Open calendar">📅</button>
                </div>
              </div>
              <button type="submit" className="admin-btn admin-btn-success">Add Task</button>
            </form>
            {tasksLoading ? (
              <p className="admin-empty">Loading...</p>
            ) : visibleTasks.length === 0 ? (
              <p className="admin-empty admin-empty-detail">No tasks yet. Create one above to get started.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Project</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTasks.map((task) => (
                      <tr key={task.id}>
                        <td>{task.title}</td>
                        <td>{task.projectId}</td>
                        <td>
                          <span className={`status-badge status-${task.status?.toLowerCase()}`}>
                            {task.status || 'Pending'}
                          </span>
                        </td>
                        <td>
                          <button className="admin-action-btn" onClick={() => updateTaskStatus({ id: task.id, status: 'In Progress' })}>
                            Start
                          </button>
                          <button className="admin-action-btn" onClick={() => updateTaskStatus({ id: task.id, status: 'Completed' })}>
                            Complete
                          </button>
                          <button className="admin-action-btn delete" onClick={() => deleteTask(task.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeSection === "projects" && (
          <section className="admin-section">
            <h2>Project Management</h2>
            <form onSubmit={handleCreateProject} className="admin-form">
              <div className="admin-form-row">
                <label>Project name</label>
                <input className="admin-input" type="text" placeholder="e.g. Mobile App Redesign" value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} />
              </div>
              <div className="admin-form-row">
                <label>Description</label>
                <input className="admin-input" type="text" placeholder="Project description" value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} />
              </div>
              <button type="submit" className="admin-btn admin-btn-success">Add Project</button>
            </form>
            {companyProjects.length === 0 ? (
              <p className="admin-empty">No projects yet. Create one above.</p>
            ) : (
              <div className="admin-projects-grid">
                {companyProjects.map((project) => (
                  <div key={project.id} className="admin-project-card">
                    <h3>{project.name}</h3>
                    <p>{project.description}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === "companyMembers" && (
          <section className="admin-section">
            <h2>Member Management</h2>
            <form onSubmit={handleCreateMember} className="admin-form">
              <div className="admin-form-row">
                <label>Name</label>
                <input className="admin-input" type="text" placeholder="Full name" value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} />
              </div>
              <div className="admin-form-row">
                <label>Email</label>
                <input className="admin-input" type="email" placeholder="user@example.com" value={newMember.email} onChange={(e) => setNewMember({ ...newMember, email: e.target.value })} />
              </div>
              <div className="admin-form-row">
                <label>Password</label>
                <input className="admin-input" type="password" placeholder="Password" value={newMember.password} onChange={(e) => setNewMember({ ...newMember, password: e.target.value })} />
              </div>
              <div className="admin-form-row">
                <label>Role</label>
                <select className="admin-input" value={newMember.role} onChange={(e) => setNewMember({ ...newMember, role: e.target.value as UserRole })}>
                  <option value={UserRole.DEV}>Developer</option>
                  <option value={UserRole.PROJECT_MANAGER}>Project Manager</option>
                </select>
              </div>
              <button type="submit" className="admin-btn admin-btn-success">Add Member</button>
            </form>
            {companyMembers.length === 0 ? (
              <p className="admin-empty">No members yet.</p>
            ) : (
              <div className="admin-members-list">
                {companyMembers.map((member) => (
                  <div key={member.id} className="admin-member-item">
                    <div className="member-info">
                      <strong>{member.name}</strong>
                      <p>{member.email}</p>
                      <span className="member-role">{member.role}</span>
                    </div>
                    <button className="admin-action-btn delete" onClick={() => deleteMember(member.id)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === "leaves" && (
          <section className="admin-section">
            <h2>Leave Requests</h2>
            {visibleLeaveRequests.length === 0 ? (
              <p className="admin-empty">No leave requests.</p>
            ) : (
              <div className="admin-leaves-list">
                {visibleLeaveRequests.map((leave) => (
                  <div key={leave.id} className="admin-leave-item">
                    <div className="leave-info">
                      <strong>{leave.requesterName}</strong>
                      <p>{leave.reason}</p>
                      <span className={`leave-status status-${leave.status?.toLowerCase()}`}>{leave.status}</span>
                    </div>
                    <div className="leave-actions">
                      {leave.status === RequestStatus.PENDING && (
                        <>
                          <button className="admin-action-btn approve" onClick={() => handleLeaveStatus(leave.id, RequestStatus.APPROVED)}>
                            Approve
                          </button>
                          <button className="admin-action-btn reject" onClick={() => handleLeaveStatus(leave.id, RequestStatus.REJECTED)}>
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeSection === "devlogs" && (
          <section className="admin-section">
            <h2>Developer Time Logs</h2>
            {visibleTimeLogs.length === 0 ? (
              <p className="admin-empty">No time logs yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Developer</th>
                      <th>Hours</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTimeLogs.map((log) => (
                      <tr key={log.id}>
                        <td>{log.userName}</td>
                        <td>{log.hours}h</td>
                        <td>{log.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
      </div>
    </ProtectedRoute>
  );
};

export default AdminDashboard;
