import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { GameApp } from "../game/GameApp";
import { GameErrorBoundary } from "../game/ErrorBoundary";
import { autoInstallUnityHost } from "../game/unityHost";

export const Route = createFileRoute("/")({
  // Client-only game shell — avoids SSR/localStorage hydration mismatch
  ssr: false,
  component: () => {
    useEffect(() => {
      autoInstallUnityHost();
    }, []);
    return (
      <GameErrorBoundary>
        <GameApp />
      </GameErrorBoundary>
    );
  },
});
