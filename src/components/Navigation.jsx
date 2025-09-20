import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navigation = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Book Appointment', icon: '📝' },
        { path: '/appointments', label: 'My Appointments', icon: '📋' }
    ];

    return (
        <nav style={{
            backgroundColor: '#34495e',
            padding: '1rem 2rem',
            borderBottom: '1px solid #e9ecef'
        }}>
            <div style={{
                display: 'flex',
                gap: '2rem',
                justifyContent: 'center'
            }}>
                {navItems.map(item => (
                    <Link
                        key={item.path}
                        to={item.path}
                        style={{
                            color: location.pathname === item.path ? '#3498db' : '#ecf0f1',
                            textDecoration: 'none',
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            backgroundColor: location.pathname === item.path ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                            transition: 'all 0.3s',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontWeight: '500'
                        }}
                    >
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                    </Link>
                ))}
            </div>
        </nav>
    );
};

export default Navigation;
