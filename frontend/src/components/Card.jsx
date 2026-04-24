/**
 * Card Component
 * Reusable card container
 */

import React from 'react';
import PropTypes from 'prop-types';
import './Card.css';

/**
 * Card component
 * @param {Object} props - Component props
 */
const Card = ({
  children,
  title,
  subtitle,
  footer,
  hoverable = false,
  clickable = false,
  onClick,
  className = '',
  ...rest
}) => {
  const cardClass = [
    'card',
    hoverable && 'card-hoverable',
    clickable && 'card-clickable',
    className
  ]
    .filter(Boolean)
    .join(' ');

  const handleClick = () => {
    if (clickable && onClick) {
      onClick();
    }
  };

  return (
    <div className={cardClass} onClick={handleClick} {...rest}>
      {(title || subtitle) && (
        <div className="card-header">
          {title && <h3 className="card-title">{title}</h3>}
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
      )}
      <div className="card-content">{children}</div>
      {footer && <div className="card-footer">{footer}</div>}
    </div>
  );
};

Card.propTypes = {
  children: PropTypes.node.isRequired,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  footer: PropTypes.node,
  hoverable: PropTypes.bool,
  clickable: PropTypes.bool,
  onClick: PropTypes.func,
  className: PropTypes.string
};

export default Card;
