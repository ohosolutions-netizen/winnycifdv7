import { Navigate, Route, Routes } from "react-router-dom";
import { CIFFormProvider } from "./context/CIFFormContext";
import CIFWorkspacePage from "./pages/CIFWorkspacePage";
import SuccessPage from "./pages/SuccessPage";

export default function App() {
  return (
    <CIFFormProvider>
      <Routes>
        <Route path="/" element={<CIFWorkspacePage />} />
        <Route path="/step-1" element={<Navigate to="/" replace />} />
        <Route path="/step-2" element={<Navigate to="/" replace />} />
        <Route path="/step-3" element={<Navigate to="/" replace />} />
        <Route path="/step-4" element={<Navigate to="/" replace />} />
        <Route path="/step-5" element={<Navigate to="/" replace />} />
        <Route path="/step-6" element={<Navigate to="/" replace />} />
        <Route path="/step-7" element={<Navigate to="/" replace />} />
        <Route path="/success" element={<SuccessPage />} />
      </Routes>
    </CIFFormProvider>
  );
}
