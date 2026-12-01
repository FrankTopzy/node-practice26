import { Route, Routes } from "react-router-dom"
import LoginPage from "../features/auth/pages/LoginPage"
import ProtectedRoute from "./ProtectedRoute"


function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<h1>Welcome</h1>} />
      <Route path="/login" element={<LoginPage/>} />
      <Route path="/register" element={<h1>Register Page</h1>} />
      
      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<h1>Dashboard</h1>} />
        <Route path="/applications" element={<h1>Applications</h1>} />
      </Route>
    </Routes>
  )
}

export default AppRouter
