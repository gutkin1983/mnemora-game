import { createFileRoute } from "@tanstack/react-router";
import { LiveDashboardPage } from "../components/LiveDashboardPage";

export const Route = createFileRoute("/ops")({
  ssr: false,
  component: LiveDashboardPage,
});
