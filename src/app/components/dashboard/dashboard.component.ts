import {
  Component, OnInit, AfterViewInit,
  ViewChild, ElementRef, OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { forkJoin, interval, Subscription } from 'rxjs';
import { switchMap, startWith } from 'rxjs/operators';
import { TelemetryService } from '../../services/telemetry.service';
import { TelemetryRecord, DeviceSummary } from '../../models/telemetry.model';

Chart.register(...registerables);

const DEVICE_COLORS: Record<string, { line: string; fill: string }> = {
  alpha: { line: '#00d4ff', fill: 'rgba(0,212,255,0.08)' },
  beta:  { line: '#f0a500', fill: 'rgba(240,165,0,0.08)'  },
};
const FALLBACK = { line: '#7a8299', fill: 'rgba(122,130,153,0.08)' };

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('cpuChart') chartRef!: ElementRef<HTMLCanvasElement>;

  records: TelemetryRecord[] = [];
  summaries: DeviceSummary[] = [];
  loading = true;
  lastUpdated: Date | null = null;

  private chart: Chart | null = null;
  private pollSub?: Subscription;

  constructor(private svc: TelemetryService) {}

  ngOnInit(): void {
    this.pollSub = interval(30_000).pipe(
      startWith(0),
      switchMap(() => forkJoin({
        records:   this.svc.getAll(),
        summaries: this.svc.getSummary()
      }))
    ).subscribe({
      next: ({ records, summaries }) => {
        this.records   = records;
        this.summaries = summaries;
        this.lastUpdated = new Date();
        this.loading   = false;
        this.buildChart();
      },
      error: () => { this.loading = false; }
    });
  }

  ngAfterViewInit(): void {}
  ngOnDestroy(): void {
    this.pollSub?.unsubscribe();
    this.chart?.destroy();
  }

  private buildChart(): void {
    if (!this.chartRef) return;

    const allTimestamps = [...new Set(this.records.map(r => r.timestamp))].sort();
    const labels = allTimestamps.map(ts =>
      new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );

    const byDevice = this.records.reduce((acc, r) => {
      (acc[r.deviceId] ??= []).push(r);
      return acc;
    }, {} as Record<string, TelemetryRecord[]>);

    const datasets = Object.entries(byDevice).map(([deviceId, recs]) => {
      const color = DEVICE_COLORS[deviceId] ?? FALLBACK;
      const dataMap = Object.fromEntries(recs.map(r => [r.timestamp, r.cpuUsage]));
      return {
        label: deviceId.toUpperCase(),
        data: allTimestamps.map(ts => dataMap[ts] ?? null),
        borderColor: color.line,
        backgroundColor: color.fill,
        pointBackgroundColor: color.line,
        pointBorderColor: '#0b0e13',
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2,
        fill: true,
        tension: 0.35,
      };
    });

    if (this.chart) {
      this.chart.data = { labels, datasets };
      this.chart.update();
    } else {
      this.chart = new Chart(this.chartRef.nativeElement, {
        type: 'line',
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: true, position: 'top' },
            tooltip: { mode: 'index', intersect: false }
          },
          scales: {
            x: { grid: { color: '#1a1f2e' } },
            y: {
              min: 0, max: 100,
              ticks: { callback: v => `${v}%` }
            }
          }
        }
      });
    }
  }

  statusClass(status: string): string { return status?.toLowerCase() ?? 'ok'; }
  cpuBarWidth(avg: number): string    { return `${Math.min(avg, 100)}%`; }
  deviceColor(id: string): string     { return (DEVICE_COLORS[id] ?? FALLBACK).line; }
  totalReadings(): number             { return this.records.length; }
  alertCount(): number                { return this.records.filter(r => r.status === 'ALERT').length; }

  cpuBarColor(avg: number): string {
    if (avg >= 80) return '#ff4757';
    if (avg >= 60) return '#f0a500';
    return '#2ecc71';
  }
}