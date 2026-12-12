import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import StudentProfilePage from "./pages/StudentProfilePage";
import HomePage from "./pages/HomePage";
import ModulesPage from "./pages/ModulesPage";
import ExperimentsPage from "./pages/ExperimentsPage";

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/profile" element={<StudentProfilePage />} />
          <Route path="/modules" element={<ModulesPage />} />
          <Route path="/experiments" element={<ExperimentsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
