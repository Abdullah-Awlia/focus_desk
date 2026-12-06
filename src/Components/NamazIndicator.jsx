import React from 'react';

export default function NamazIndicator() {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} title="Namaz Time Active">
            <span style={{
                width: '8px',
                height: '8px',
                backgroundColor: '#10b981',
                borderRadius: '50%',
                display: 'inline-block',
                boxShadow: '0 0 0 rgba(16, 185, 129, 0.4)',
                animation: 'namazPulse 2s infinite'
            }} />
            <style>{`
                @keyframes namazPulse {
                    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
                    70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
                    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
                }
            `}</style>
        </div>
    );
}