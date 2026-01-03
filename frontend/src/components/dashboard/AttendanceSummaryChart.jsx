import React from 'react';
import './AttendanceSummaryChart.css';

/**
 * AttendanceSummaryChart Component
 * 
 * Displays attendance trends with a simple bar chart
 */
export const AttendanceSummaryChart = ({ data }) => {
  const maxValue = Math.max(...data.map((d) => d.present + d.absent + d.late));

  return (
    <div className="attendance-summary-chart">
      <div className="chart-bars">
        {data.map((item, index) => {
          const presentHeight = maxValue ? (item.present / maxValue) * 100 : 0;
          const absentHeight = maxValue ? (item.absent / maxValue) * 100 : 0;
          const lateHeight = maxValue ? (item.late / maxValue) * 100 : 0;

          return (
            <div key={index} className="chart-bar-group">
              <div className="chart-bar">
                <div
                  className="bar-segment present"
                  style={{ height: `${presentHeight}%` }}
                  title={`Present: ${item.present}`}
                />
                <div
                  className="bar-segment late"
                  style={{ height: `${lateHeight}%` }}
                  title={`Late: ${item.late}`}
                />
                <div
                  className="bar-segment absent"
                  style={{ height: `${absentHeight}%` }}
                  title={`Absent: ${item.absent}`}
                />
              </div>
              <span className="chart-label">{item.day}</span>
            </div>
          );
        })}
      </div>

      <div className="chart-legend">
        <div className="legend-item">
          <span className="legend-dot present"></span>
          <span className="legend-label">Present</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot late"></span>
          <span className="legend-label">Late</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot absent"></span>
          <span className="legend-label">Absent</span>
        </div>
      </div>
    </div>
  );
};

export default AttendanceSummaryChart;
