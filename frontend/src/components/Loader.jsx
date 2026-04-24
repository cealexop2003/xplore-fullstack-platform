/**
 * Loader Component
 * Loading spinner
 */

import React from 'react';
import PropTypes from 'prop-types';
import './Loader.css';

/**
 * Loader component
 * @param {Object} props - Component props
 */
const Loader = ({ size = 'medium', fullScreen = false, text }) => {
  const loaderClass = `loader loader-${size}`;

  if (fullScreen) {
    return (
      <div className="loader-fullscreen">
        <div className={loaderClass}></div>
        {text && <p className="loader-text">{text}</p>}
      </div>
    );
  }

  return (
    <div className="loader-container">
      <div className={loaderClass}></div>
      {text && <p className="loader-text">{text}</p>}
    </div>
  );
};

Loader.propTypes = {
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  fullScreen: PropTypes.bool,
  text: PropTypes.string
};

export default Loader;
