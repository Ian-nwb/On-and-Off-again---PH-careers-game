import { Component, type ReactNode } from 'react';

/** If a screen breaks, the player sees this instead of nothing. Progress is already saved by then. */
export class Crash extends Component<{ children: ReactNode }, { error: string | null }> {
  override state = { error: null as string | null };

  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) };
  }

  override render() {
    if (this.state.error === null) return this.props.children;
    return (
      <main className="crash" role="alert">
        <h1>Well, this is embarrassing</h1>
        <p>The game stopped working. You know what to do: turn it off and on again. Your progress is saved.</p>
        <button type="button" className="key go wide" onClick={() => location.reload()}>
          <span className="key-text">Restart the game</span>
        </button>
        <small>For the ticket: {this.state.error}</small>
      </main>
    );
  }
}
