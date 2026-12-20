import "./App.css";

import { Navigate, Route, Routes } from "react-router";
import SignUp from "./SignUp";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/signup" replace />} />
      <Route path="/signup" element={<SignUp />} />
    </Routes>
  );
}
export default App;
