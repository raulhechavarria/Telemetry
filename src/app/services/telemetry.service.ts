import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TelemetryRecord, DeviceSummary } from '../models/telemetry.model';

@Injectable({ providedIn: 'root' })
export class TelemetryService {
  private base = '/api/telemetry';

  constructor(private http: HttpClient) {}

  getAll(): Observable<TelemetryRecord[]> {
    return this.http.get<TelemetryRecord[]>(this.base);
  }

  getSummary(): Observable<DeviceSummary[]> {
    return this.http.get<DeviceSummary[]>(`${this.base}/summary`);
  }
}