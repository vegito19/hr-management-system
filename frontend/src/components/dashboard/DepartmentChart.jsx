import React from 'react';
import './DepartmentChart.css';

/**
 * DepartmentChart Component
 * 
 * Displays department-wise employee distribution
 */
export const DepartmentChart = ({ data }) => {
  const maxCount = Math.max(...data.map((d) => d.count || 0));

  return (
    <div className="department-chart">
      {data.map((department, index) => {
        const percentage = maxCount ? (department.count / maxCount) * 100 : 0;

        return (
          <div key={index} className="department-item">
            <div className="department-info">
              <span className="department-name">{department.name}</span>
              <span className="department-count">{department.count}</span>
            </div>
            <div className="department-bar">
              <div
                className="department-bar-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}

      {data.length === 0 && (
        <div className="empty-chart">
          <p>No department data available</p>
        </div>
      )}
    </div>
  );
};

export default DepartmentChart;
