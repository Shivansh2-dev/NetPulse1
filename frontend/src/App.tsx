import { useEffect, useState } from "react";

import { fetchDevices } from "./api";
import type { Device } from "./types";

type DashboardState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "loaded"; devices: Device[] };

function App() {
  const [state, setState] = useState<DashboardState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });

    fetchDevices(controller.signal)
      .then((devices) => setState({ status: "loaded", devices }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        const message =
          error instanceof Error ? error.message : "An unexpected error occurred.";
        setState({ status: "error", message });
      });

    return () => controller.abort();
  }, []);

  const devices = state.status === "loaded" ? state.devices : [];
  const onlineCount = devices.filter(
    (device) => device.status.toLowerCase() === "online",
  ).length;
  const offlineCount = devices.filter(
    (device) => device.status.toLowerCase() === "offline",
  ).length;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="NetPulse home">
          <span className="brand-mark" aria-hidden="true">
            N
          </span>
          <span>NetPulse</span>
        </a>
        <span className="live-indicator">
          <span aria-hidden="true" />
          Live inventory
        </span>
      </header>

      <section className="dashboard" aria-labelledby="page-title">
        <div className="page-heading">
          <div>
            <p className="eyebrow">NETWORK OPERATIONS</p>
            <h1 id="page-title">Device overview</h1>
            <p className="subtitle">
              Monitor the devices connected to your network.
            </p>
          </div>
          <div className="updated-note">
            <span className="pulse-dot" aria-hidden="true" />
            Synced from your inventory
          </div>
        </div>

        <section className="summary-grid" aria-label="Device summary">
          <SummaryCard
            label="Total Devices"
            value={state.status === "loaded" ? devices.length : "—"}
            detail="Across your network"
            icon="◎"
            tone="blue"
          />
          <SummaryCard
            label="Online Devices"
            value={state.status === "loaded" ? onlineCount : "—"}
            detail="Currently reachable"
            icon="↗"
            tone="green"
          />
          <SummaryCard
            label="Offline Devices"
            value={state.status === "loaded" ? offlineCount : "—"}
            detail="Need attention"
            icon="↘"
            tone="orange"
          />
        </section>

        <section className="inventory-panel" aria-labelledby="inventory-title">
          <div className="panel-heading">
            <div>
              <h2 id="inventory-title">Device inventory</h2>
              <p>All registered network devices</p>
            </div>
            {state.status === "loaded" && (
              <span className="device-count">
                {devices.length} {devices.length === 1 ? "device" : "devices"}
              </span>
            )}
          </div>

          {state.status === "loading" && (
            <div className="message-state" role="status">
              <span className="spinner" aria-hidden="true" />
              Loading device inventory…
            </div>
          )}
          {state.status === "error" && (
            <div className="message-state error-state" role="alert">
              <span className="state-icon" aria-hidden="true">
                !
              </span>
              <div>
                <strong>Unable to load devices</strong>
                <p>{state.message} Check that the NetPulse API is running.</p>
              </div>
            </div>
          )}
          {state.status === "loaded" && devices.length === 0 && (
            <div className="message-state" role="status">
              No devices found. Add devices to your inventory to see them here.
            </div>
          )}
          {state.status === "loaded" && devices.length > 0 && (
            <div className="table-scroll">
              <table>
                <caption className="sr-only">Network device inventory</caption>
                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Name</th>
                    <th scope="col">Type</th>
                    <th scope="col">IP address</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {devices.map((device) => (
                    <tr key={device.device_id}>
                      <td className="device-id" title={device.device_id}>
                        {device.device_id}
                      </td>
                      <td className="device-name">{device.name}</td>
                      <td>
                        <span className="type-label">{device.device_type}</span>
                      </td>
                      <td className="ip-address">{device.ip_address}</td>
                      <td>
                        <span
                          className={`status-badge ${device.status.toLowerCase() === "online" ? "status-online" : "status-offline"}`}
                        >
                          <span aria-hidden="true" />
                          {device.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <footer className="page-footer">
          <span>NetPulse Network Monitor</span>
          <span>Inventory data is served by your local API</span>
        </footer>
      </section>
    </main>
  );
}

type SummaryCardProps = {
  label: string;
  value: number | string;
  detail: string;
  icon: string;
  tone: "blue" | "green" | "orange";
};

function SummaryCard({ label, value, detail, icon, tone }: SummaryCardProps) {
  return (
    <article className="summary-card">
      <div className={`summary-icon icon-${tone}`} aria-hidden="true">
        {icon}
      </div>
      <p className="summary-label">{label}</p>
      <div className="summary-value">{value}</div>
      <p className="summary-detail">{detail}</p>
    </article>
  );
}

export default App;
