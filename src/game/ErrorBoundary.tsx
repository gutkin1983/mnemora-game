import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

/** Soft-launch safety net — never leave a blank white screen. */
export class GameErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[REVOXEL] crash", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#0a1620] px-6 text-center text-white">
          <div className="text-xs font-bold tracking-[0.3em] text-cyan-300">MNEMORA</div>
          <h1 className="mt-3 font-display text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 max-w-sm text-sm text-white/70">
            Progress is saved. Reload to continue your run meta.
          </p>
          <button
            type="button"
            className="mt-6 min-h-12 rounded-xl bg-cyan-400 px-8 font-bold text-slate-900"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
