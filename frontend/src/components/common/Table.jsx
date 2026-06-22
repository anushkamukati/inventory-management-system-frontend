import React from 'react';

export default function Table({ headers = [], children, className = '' }) {
  return (
    <div className={`table-container ${className}`}>
      <table className="saas-table">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th 
                key={i} 
                className={h.sortable ? 'sortable' : ''} 
                onClick={h.onClick}
                style={h.style}
              >
                {h.label}
                {h.icon && <span style={{ marginLeft: 4 }}>{h.icon}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children}
        </tbody>
      </table>
    </div>
  );
}
