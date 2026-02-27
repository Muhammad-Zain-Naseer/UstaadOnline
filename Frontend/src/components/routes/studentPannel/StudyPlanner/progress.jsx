import React from 'react';

const ProgressRing = ({ progress }) => {
    const radius = 16;
    const strokeWidth = 4;
    const normalizedRadius = radius - strokeWidth / 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative w-48 h-48 flex items-center justify-center">
            <svg
                className="w-full h-full transform -rotate-90"
                viewBox={`0 0 ${radius * 2} ${radius * 2}`}
            >
                <circle
                    stroke="#e0e0e0"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />

                <circle
                    stroke="#2563eb"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference + ' ' + circumference}
                    style={{ strokeDashoffset }}
                    strokeLinecap="round"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                    <span className="text-4xl font-bold text-blue-700">{Math.round(progress)}%</span>
                    <p className="text-sm text-gray-600">Completed</p>
                </div>
            </div>
        </div>
    );
};

export default ProgressRing;