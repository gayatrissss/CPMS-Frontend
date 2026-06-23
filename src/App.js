import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";  // <-- THIS LINE is required
import "./styles/globalResponsive.css";

/* ================= PUBLIC ================= */
import ProtectedRoute from "./components/ProtectedRoute";

import TaskManagement from "./pages/features/TaskManagement";
import TaskAutomation from "./pages/features/TaskAutomation";
import TimeTracking from "./pages/features/TimeTraking";
import ChartsReports from "./pages/features/ChartsReports";
import ResourcePlanning from "./pages/features/ResourcePlanning";
import Hero from "./components/Hero";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import TaskDiscussionWrapper from "./pages/TaskDiscussionWrapper";


/* ================= ADMIN ================= */
import AdminDashboard from "./pages/AdminDashboard";
import Departments from "./pages/admin/Departments";
import DepartmentDetails from "./pages/admin/DepartmentDetails";
import Employees from "./pages/Employees";
import Managers from "./pages/Managers";
import AdminProjects from "./pages/admin/AdminProjects";
import GanttChart from "./pages/admin/GanttChart";
import ProjectDetails from "./pages/admin/ProjectDetails";
import TaskMaster from "./pages/admin/TaskMaster";
import TaskCalendar from "./pages/admin/TaskCalendar";
import EmployeeWorkloadReport from "./pages/admin/Reports/EmployeeWorkloadReport";

/* REPORTS */
import UserActivityReport from "./pages/admin/Reports/UserActivityReport";
import ProjectProgressReport from "./pages/admin/Reports/ProjectProgressReport";
import DepartmentPerformance from "./pages/admin/Reports/DepartmentPerformance";
import AttendanceReport from "./pages/admin/Reports/AttendanceReport";


/* AUDIT LOGS */
import LoginLogs from "./pages/admin/AuditLogs/LoginLogs";


/* ================= MANAGER ================= */
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ProjectTasks from "./pages/manager/ProjectTasks";
import EmployeeWorkload from "./pages/manager/EmployeeWorkload";
import ManagerDailyStatus from "./pages/manager/ManagerDailyStatus";
import TeamTasks from "./pages/manager/TeamTasks";
import ManagerAttendance from "./pages/manager/ManagerAttendance";
import ManagerApprovals from "./pages/manager/ManagerApprovals";
import ManagerReports from "./pages/manager/ManagerReports";
import ManagerTeam from "./pages/manager/ManagerTeam";
import ManagerChangePassword from "./pages/manager/ManagerChangePassword";
import ManagerProfile from "./pages/manager/ManagerProfile";
import TaskGanttChart from "./pages/manager/TaskGanttChart";
import ManagerTaskCalendar from "./pages/manager/ManagerTaskCalendar";

/* ================= EMPLOYEE ================= */
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import EmployeeLayout from "./layouts/EmployeeLayout";
import EmployeeTasks from "./pages/employee/EmployeeTasks";
import EmployeeTaskHistory from "./pages/employee/EmployeeTaskHistory";
import EmployeeChangePassword from "./pages/employee/EmployeeChangePassword";
import EmployeeProfile from "./pages/employee/EmployeeProfile";
import AddDailyStatus from "./pages/employee/AddDailyStatus";
import DailyStatusList from "./pages/employee/DailyStatusList";
import EmployeeTeam from "./pages/employee/EmployeeTeam";
import MyTaskCalendar from "./pages/employee/MyTaskCalendar";

/* ================= LAYOUTS ================= */
import AdminLayout from "./layouts/AdminLayout";
import ManagerLayout from "./layouts/ManagerLayout";

/* ================= DATA ================= */
import AboutUs from "./components/AboutUs";

function App() {

  return (
    <>
     
      <Routes>
        
        {/* ================= PUBLIC ================= */}
        <Route path="/" element={<Hero />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/tasks/:taskId/discussion" element={<TaskDiscussionWrapper />} />
        <Route path="/features/task-management" element={<TaskManagement />} />
        <Route path="/features/task-automation" element={<TaskAutomation />} />
        <Route path="/features/time-tracking" element={<TimeTracking />} />
        <Route path="/features/charts-reports" element={<ChartsReports />} />
        <Route path="/features/resource-planning" element={<ResourcePlanning />} />
        {/* ================= EMPLOYEE ================= */}
       <Route element={<ProtectedRoute allowedRoles={["employee"]} />}>
        <Route path="/employee/employee-profile" element={<EmployeeProfile />} />
        <Route
          path="/employee-dashboard"
          element={
            <EmployeeLayout>
              <EmployeeDashboard />
            </EmployeeLayout>
          }
        />
        <Route
          path="/employee/tasks"
          element={
            <EmployeeLayout>
              <EmployeeTasks />
            </EmployeeLayout>
          }
        />
        <Route
          path="/employee/task-history"
          element={
            <EmployeeLayout>
              <EmployeeTaskHistory />
            </EmployeeLayout>
          }
        />
        <Route path="/employee/change-password" element={<EmployeeChangePassword />} />
        <Route
          path="/employee/daily-status/add"
          element={<AddDailyStatus />}
        />
        <Route
          path="/employee/daily-status"
          element={
            <EmployeeLayout>
              <DailyStatusList />
            </EmployeeLayout>
          }
        />
        <Route
          path="/employee/team"
          element={
            <EmployeeLayout>
              <EmployeeTeam />
            </EmployeeLayout>
          }
        />
        <Route
          path="/employee/task-calendar"
          element={
            <EmployeeLayout>
              <MyTaskCalendar />
            </EmployeeLayout>
          }
        />
    </Route>
        {/* ================= MANAGER ================= */}
        <Route element={<ProtectedRoute allowedRoles={["manager"]} />}>

        <Route
          path="/manager-dashboard"
          element={
            <ManagerLayout>
              <ManagerDashboard />
            </ManagerLayout>
          }
        />
        <Route
          path="/manager/projects"
          element={
            <ManagerLayout>
              <ProjectTasks />
            </ManagerLayout>
          }
        />
        <Route
          path="/manager/workload"
          element={
            <ManagerLayout>
              <EmployeeWorkload />
            </ManagerLayout>
          }
        />
        <Route
          path="/manager/daily-status"
          element={
            <ManagerLayout>
              <ManagerDailyStatus />
            </ManagerLayout>
          }
        />
        <Route
          path="/manager/tasks"
          element={
            <ManagerLayout>
              <TeamTasks />
            </ManagerLayout>
          }
        />
        <Route
          path="/manager/attendance"
          element={
            <ManagerLayout>
              <ManagerAttendance />
            </ManagerLayout>
          }
        />
        {/* Task Gantt Chart */}
<Route 
  path="/manager/task-gantt" 
  element={
    <ManagerLayout>
      <TaskGanttChart />
    </ManagerLayout>
  } 
/>
<Route
  path="/manager/task-calendar"
  element={
    <ManagerLayout>
      <ManagerTaskCalendar />
    </ManagerLayout>
  }
/>
        <Route
          path="/manager/approvals"
          element={
            <ManagerLayout>
              <ManagerApprovals />
            </ManagerLayout>
          }
        />
        <Route
          path="/manager/reports/*"
          element={
            <ManagerLayout>
              <ManagerReports />
            </ManagerLayout>
          }
        />
        <Route
          path="/manager/team"
          element={
            <ManagerLayout>
              <ManagerTeam />
            </ManagerLayout>
          }
        />
        <Route
          path="/manager/change-password"
          element={<ManagerChangePassword />}
        />
        <Route
          path="/manager/manager-profile"
          element={<ManagerProfile />}
        />
        </Route>
        {/* ================= ADMIN ================= */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>

        <Route
          path="/admin-dashboard"
          element={
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/departments"
          element={
            <AdminLayout>
              <Departments />
            </AdminLayout>
          }
        />
        <Route
          path="/departments"
          element={
            <AdminLayout>
              <DepartmentDetails />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/employees"
          element={
            <AdminLayout>
              <Employees />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/managers"
          element={
            <AdminLayout>
              <Managers />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/projects"
          element={
            <AdminLayout>
              <AdminProjects />
            </AdminLayout>
          }
        />

        <Route
          path="/projects"
          element={
            <AdminLayout>
              <ProjectDetails />
            </AdminLayout>
          }
        />
        <Route
          path="/projects/:projectId"
          element={
            <AdminLayout>
              <ProjectDetails />
            </AdminLayout>
          }
        />

        <Route
          path="/gantt"
          element={
            <AdminLayout>
              <GanttChart />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/task-master"
          element={
            <AdminLayout>
              <TaskMaster />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/task-calendar"
          element={
            <AdminLayout>
              <TaskCalendar />
            </AdminLayout>
          }
        />
        <Route
        path="/admin/daily-status"
        element={
          <AdminLayout>
            <ManagerDailyStatus />
          </AdminLayout>
        }
        />

        {/* ================= REPORTS ================= */}
        <Route
          path="/admin/reports/user-activity"
          element={
            <AdminLayout>
              <UserActivityReport />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/reports/project-progress"
          element={
            <AdminLayout>
              <ProjectProgressReport />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/reports/department-performance"
          element={
            <AdminLayout>
              <DepartmentPerformance />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/reports/attendance-summary"
          element={
            <AdminLayout>
              <AttendanceReport />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/reports/employee-workload"
          element={
            <AdminLayout>
              <EmployeeWorkloadReport />
            </AdminLayout>
          }
        />  
        

        {/* ================= AUDIT LOGS ================= */}
        <Route
          path="/admin/audit/login"
          element={
            <AdminLayout>
              <LoginLogs />
            </AdminLayout>
          }
        />
        </Route>
        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<Navigate to="/" />} />
        
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
    </>
  );
}

export default App;