import { Navigate, Route, Routes } from "react-router-dom";
import { MapPage } from "@/features/map/MapPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<MapPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
