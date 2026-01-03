/**
 * Loading Spinner Component
 */
import React from 'react';
import './Loading.css';

const Loading = ({ size = 'md', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="loading-fullscreen">
        <div className={`spinner spinner-${size}`}></div>
      </div>
    );
  }

  return <div className={`spinner spinner-${size}`}></div>;
};

export default Loading;
