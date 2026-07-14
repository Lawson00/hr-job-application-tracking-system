/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import JobVacanciesPage from "./pages/JobVacanciesPage";
import JobDetailsPage from "./pages/JobDetailsPage";
import JobApplicationPage from "./pages/JobApplicationPage";
import HrDashboardPage from "./pages/HrDashboardPage";
import ApplicationReviewPage from "./pages/ApplicationReviewPage";

// Newly added page endpoints
import ApplicationTrackingPage from "./pages/ApplicationTrackingPage";
import RecruitmentPipelinePage from "./pages/RecruitmentPipelinePage";
import HrJobsPage from "./pages/HrJobsPage";
import HrCreateJobPage from "./pages/HrCreateJobPage";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Candidate Portal Routes */}
        <Route path="/" element={<JobVacanciesPage />} />
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/apply/:id" element={<JobApplicationPage />} />
        <Route path="/track" element={<ApplicationTrackingPage />} />

        {/* HR backoffice admin routes */}
        <Route path="/hr" element={<HrDashboardPage />} />
        <Route path="/hr/pipeline" element={<RecruitmentPipelinePage />} />
        <Route path="/hr/jobs" element={<HrJobsPage />} />
        <Route path="/hr/jobs/create" element={<HrCreateJobPage />} />
        <Route
          path="/hr/applications/:id"
          element={<ApplicationReviewPage />}
        />

        {/* Fallback route */}
        <Route path="*" element={<JobVacanciesPage />} />
      </Routes>
    </HashRouter>
  );
}
