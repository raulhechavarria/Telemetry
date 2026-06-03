export interface TelemetryRecord {
  id: number;
  timestamp: string;
  deviceId: string;
  cpuUsage: number;
  status: 'OK' | 'WARN' | 'ALERT';
}

export interface DeviceSummary {
  deviceId: string;
  avgCpuUsage: number;
  latestStatus: 'OK' | 'WARN' | 'ALERT';
}