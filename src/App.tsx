import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import DayPage from "./pages/DayPage";
import TestPage from "./pages/TestPage";
import WordListPage from "./pages/WordListPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="day/:dayNum" element={<DayPage />} />
        <Route path="test/:testNum" element={<TestPage />} />
        <Route path="words" element={<WordListPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
