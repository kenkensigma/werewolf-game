import React from "react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[Werewolf ErrorBoundary] Caught render error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#0c0a09",
            color: "#f5f5f4",
            padding: "24px",
            fontFamily: "var(--font-sans, system-ui, sans-serif)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              background: "#1c1917",
              border: "1px solid rgba(198, 166, 107, 0.3)",
              borderRadius: "12px",
              padding: "36px 28px",
              maxWidth: "520px",
              width: "100%",
              boxShadow: "0 10px 40px rgba(0,0,0,0.8)",
            }}
          >
            <div
              style={{
                fontSize: "42px",
                marginBottom: "16px",
              }}
            >
              🌑
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display, serif)",
                color: "#eab308",
                fontSize: "22px",
                marginBottom: "12px",
                letterSpacing: "0.05em",
              }}
            >
              Disturbance in the Mists
            </h2>
            <p
              style={{
                color: "#a8a29e",
                fontSize: "14px",
                lineHeight: "1.6",
                marginBottom: "20px",
              }}
            >
              An unexpected shadow crossed the village screen. Your connection to the chamber can be restored.
            </p>
            {this.state.error?.message && (
              <div
                style={{
                  background: "#0c0a09",
                  padding: "10px 14px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  color: "#ef4444",
                  fontFamily: "monospace",
                  marginBottom: "24px",
                  wordBreak: "break-word",
                  textAlign: "left",
                }}
              >
                {this.state.error.message}
              </div>
            )}
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                type="button"
                onClick={this.handleReset}
                style={{
                  background: "transparent",
                  border: "1px solid #78716c",
                  color: "#d6d3d1",
                  padding: "10px 20px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                Recover View
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                style={{
                  background: "#854d0e",
                  border: "1px solid #ca8a04",
                  color: "#fef08a",
                  padding: "10px 20px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                Rejoin Chamber
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
