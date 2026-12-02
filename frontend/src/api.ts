import type { Device } from "./types";

function isDevice(value: unknown): value is Device {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.device_id === "string" &&
    typeof record.name === "string" &&
    typeof record.device_type === "string" &&
    typeof record.ip_address === "string" &&
    typeof record.status === "string"
  );
}

export async function fetchDevices(signal?: AbortSignal): Promise<Device[]> {
  const response = await fetch("/devices", { signal });
  if (!response.ok) {
    throw new Error(`Could not load devices (HTTP ${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload) || !payload.every(isDevice)) {
    throw new Error("The devices API returned data in an unexpected format.");
  }
  return payload;
}
