import "./App.css";

import { Navigate, Route, Routes } from "react-router";
import Dashboard from "./Dashboard"
import NotFound from "./NotFound";
import SignIn from "./SignIn";
import SignUp from "./SignUp";

function App() {
  return (
    <Routes>
      {/* Keep the default dashboard entry and public auth routes URL-addressable. */}
      <Route path="/" element={<Navigate to="/signup" replace />} />
      <Route path="/dashboard" element={<Navigate to="/dashboard/settings" replace />} />
      <Route path="/dashboard/:tab" element={<Dashboard />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/signin" element={<SignIn />} />
      {/* Unknown frontend paths receive a real page instead of a blank screen. */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
export default App;
