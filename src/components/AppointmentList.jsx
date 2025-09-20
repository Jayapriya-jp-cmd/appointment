import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5100/api/appointments';

const AppointmentList = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const response = await fetch(`${API_URL}`);
            const data = await response.json();
            if (data.success) {
                setAppointments(data.data);
            }
        } catch (error) {
            console.error('Error fetching appointments:', error);
            // Mock data for demo if API is not available
            setAppointments([
                {
                    id: 1,
                    studentName: "Demo Student",
                    email: "demo@university.edu",
                    date: "2024-02-15",
                    time: "10:00",
                    type: "counseling",
                    reason: "Academic stress",
                    status: "scheduled",
                    createdAt: new Date().toISOString()
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const cancelAppointment = async (id) => {
        if (window.confirm('Are you sure you want to cancel this appointment?')) {
            try {
                const response = await fetch(`${API_URL}/${id}`, {
                    method: 'DELETE'
                });
                const data = await response.json();
                if (data.success) {
                    fetchAppointments();
                } else {
                    alert('Error cancelling appointment');
                }
            } catch (error) {
                console.error('Error cancelling appointment:', error);
                alert('Error cancelling appointment. Please check if backend is running.');
            }
        }
    };

    const getTypeIcon = (type) => {
        const icons = {
            counseling: '🧠',
            academic: '📚',
            career: '💼',
            financial: '💰',
            health: '🏥'
        };
        return icons[type] || '📅';
    };

    const getStatusColor = (status) => {
        const colors = {
            scheduled: '#28a745',
            completed: '#6c757d',
            cancelled: '#dc3545'
        };
        return colors[status] || '#007bff';
    };

    const filteredAppointments = appointments.filter(apt => {
        if (filter === 'all') return true;
        return apt.status === filter;
    });

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div>Loading appointments...</div>
            </div>
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: '#2c3e50', margin: 0 }}>
                    📋 My Appointments ({filteredAppointments.length})
                </h2>
                
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    style={{
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px'
                    }}
                >
                    <option value="all">All Appointments</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {filteredAppointments.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    padding: '3rem',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '8px',
                    color: '#6c757d'
                }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
                    <h3>No appointments found</h3>
                    <p>You haven't booked any appointments yet.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {filteredAppointments.map(appointment => (
                        <div
                            key={appointment.id}
                            style={{
                                border: '1px solid #e9ecef',
                                borderRadius: '8px',
                                padding: '1.5rem',
                                backgroundColor: 'white',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <span style={{ fontSize: '1.5rem' }}>
                                            {getTypeIcon(appointment.type)}
                                        </span>
                                        <h3 style={{ margin: 0, textTransform: 'capitalize' }}>
                                            {appointment.type} Appointment
                                        </h3>
                                        <span
                                            style={{
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                backgroundColor: getStatusColor(appointment.status),
                                                color: 'white',
                                                textTransform: 'uppercase'
                                            }}
                                        >
                                            {appointment.status}
                                        </span>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                        <div>
                                            <strong>📅 Date & Time:</strong>
                                            <div>{appointment.date} at {appointment.time}</div>
                                        </div>
                                        <div>
                                            <strong>👤 Student:</strong>
                                            <div>{appointment.studentName}</div>
                                            {appointment.studentId && <div>ID: {appointment.studentId}</div>}
                                        </div>
                                        <div>
                                            <strong>📧 Contact:</strong>
                                            <div>{appointment.email}</div>
                                            {appointment.phone && <div>{appointment.phone}</div>}
                                        </div>
                                    </div>

                                    {appointment.reason && (
                                        <div style={{ marginBottom: '1rem' }}>
                                            <strong>📝 Reason:</strong>
                                            <div style={{ marginTop: '0.25rem', color: '#666' }}>
                                                {appointment.reason}
                                            </div>
                                        </div>
                                    )}

                                    <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                                        Booked on: {new Date(appointment.createdAt).toLocaleDateString()} at {new Date(appointment.createdAt).toLocaleTimeString()}
                                    </div>
                                </div>

                                {appointment.status === 'scheduled' && (
                                    <button
                                        onClick={() => cancelAppointment(appointment.id)}
                                        style={{
                                            padding: '0.5rem 1rem',
                                            backgroundColor: '#dc3545',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '0.9rem'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AppointmentList;
