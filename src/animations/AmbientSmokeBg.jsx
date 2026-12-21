import React from 'react';
import './AmbientSmokeBg.css';

export default function AmbientSmokeBg() {
    return (
        <div className="ambient-smoke-layer" aria-hidden="true">
            <span className="smoke-plume smoke-plume--primary" />
            <span className="smoke-plume smoke-plume--secondary" />
            <span className="smoke-plume smoke-plume--tertiary" />
            <span className="smoke-veil" />
        </div>
    );
}