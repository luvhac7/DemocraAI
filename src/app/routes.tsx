import { Routes, Route } from "react-router-dom";
import HomePage from "@/features/home/pages/HomePage";
import DashboardPage from "@/features/dashboard/pages/DashboardPage";
import FairnessDashboardPage from "@/features/fairness/pages/FairnessDashboardPage";
import LiveNewsPage from "@/features/intelligence/pages/LiveNewsPage";
import GuidelinesPage from "@/features/guidelines/pages/GuidelinesPage";
import ChatPage from "@/features/assistant/pages/ChatPage";
import SimulatorPage from "@/features/simulator/pages/SimulatorPage";
import NewsDetectorPage from "@/features/fact-check/pages/NewsDetectorPage";
import EvaluationPage from "@/features/audit/pages/EvaluationPage";
import TimelinePage from "@/features/timeline/pages/TimelinePage";
import VoterPage from "@/features/voter-guide/pages/VoterPage";
import QuizPage from "@/features/quiz/pages/QuizPage";
import ProfilePage from "@/features/profile/pages/ProfilePage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/fairness" element={<FairnessDashboardPage />} />
      <Route path="/live-news" element={<LiveNewsPage />} />
      <Route path="/guidelines" element={<GuidelinesPage />} />
      <Route path="/chat" element={<ChatPage />} />
      <Route path="/simulator" element={<SimulatorPage />} />
      <Route path="/detector" element={<NewsDetectorPage />} />
      <Route path="/audit" element={<EvaluationPage />} />
      <Route path="/timeline" element={<TimelinePage />} />
      <Route path="/voter-assistant" element={<VoterPage />} />
      <Route path="/quiz" element={<QuizPage />} />
      <Route path="/profile" element={<ProfilePage />} />
    </Routes>
  );
}
