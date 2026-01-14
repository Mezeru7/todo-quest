import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
    return (
        <div className="not-found-page">
            <div className="not-found-content">
                <span className="error-code">404</span>
                <h1>🗺️ Lost in the Wilderness!</h1>
                <p>The page you're looking for has vanished into the mist...</p>
                <div className="not-found-art">
                    <pre>{`
    ⚔️
   /|\\
    |
   / \\
                    `}</pre>
                </div>
                <Link to="/" className="btn btn-primary">
                    🏰 Return to Castle
                </Link>
            </div>
        </div>
    );
};

export default NotFound;
