import React from 'react';

export default function NamazIndicator() {
    return (
        <span
            className="namaz-status-dot-wrap"
            title="Live Namaz clock"
            aria-hidden="true"
            style={{ display: 'inline-flex', alignItems: 'center' }}
        >
            <span
                style={{
                    width: '7px',
                    height: '7px',
                    backgroundColor: '#10b981',
                    borderRadius: '50%',
                    display: 'inline-block'
                }}
            />
        </span>
    );
}