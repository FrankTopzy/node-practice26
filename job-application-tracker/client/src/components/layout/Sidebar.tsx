import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-6">
      <h1 className="text-2xl font-bold mb-10">
        JobTracker
      </h1>

      <nav>
        <ul className="space-y-4">
          <li>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `block rounded-lg px-4 py-2 transition-colors ${ isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`}>
              Dashboard
            </NavLink>
          </li>

          <li>
            <NavLink 
              to="/applications" 
              className={({ isActive }) =>`block rounded-lg px-4 py-2 transition-colors ${ isActive ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white" }`}>
              Applications
            </NavLink>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;