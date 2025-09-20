import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5100/api';

const CounselorDashboard = () => {
    const [pendingAppointments, setPendingAppointments] = useState([]);
    const [todayAppointments, setTodayAppointments] = useState([]);
    const [statistics, setStatistics] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedCounselor] = useState(1); // Mock counselor ID
    const [actionLoading, setActionLoading] = useState({});

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await fetch(`${API_URL}/counselors/${selectedCounselor}/dashboard`);
            const data = await response.json();
            
            if (data.success) {
                setPendingAppointments(data.data.pendingAppointments || []);
                setTodayAppointments(data.data.todayAppointments || []);
                setStatistics(data.data.statistics || {});
            } else {
                console.error('Dashboard API error:', data.message);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAppointmentAction = async (appointmentId, status, notes = '', rejectionReason = '') => {
        // Show loading for this specific appointment
        setActionLoading(prev => ({ ...prev, [appointmentId]: true }));

        try {
            const response = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    status,
                    counselor_notes: notes,
                    rejection_reason: rejectionReason
                })
            });

            const data = await response.json();
            
            if (data.success) {
                fetchDashboardData(); // Refresh all data
                alert(`✅ Appointment ${status} successfully!`);
            } else {
                alert(`❌ Error: ${data.message}`);
            }
        } catch (error) {
            console.error('Error updating appointment:', error);
            alert('❌ Network error occurred');
        } finally {
            setActionLoading(prev => ({ ...prev, [appointmentId]: false }));
        }
    };

    const approveAppointment = (appointmentId, studentName) => {
        const notes = prompt(`Approve appointment for ${studentName}.\n\nAdd any notes (optional):`);
        if (notes !== null) { // User didn't cancel
            handleAppointmentAction(appointmentId, 'approved', notes);
        }
    };

    const rejectAppointment = (appointmentId, studentName) => {
        const reason = prompt(`Reject appointment for ${studentName}.\n\nPlease provide a reason for rejection:`);
        if (reason && reason.trim()) {
            handleAppointmentAction(appointmentId, 'rejected', '', reason);
        } else if (reason !== null) { // User didn't cancel but provided empty reason
            alert('Please provide a reason for rejection.');
        }
    };

    const markCompleted = (appointmentId, studentName) => {
        if (window.confirm(`Mark appointment with ${studentName} as completed?`)) {
            const notes = prompt(`Session completed for ${studentName}.\n\nAdd session notes (optional):`);
            handleAppointmentAction(appointmentId, 'completed', notes || '');
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
                <div>Loading counselor dashboard...</div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ color: '#2c3e50', marginBottom: '2rem', textAlign: 'center' }}>
                🩺 Counselor Dashboard
            </h2>

            {/* Statistics Cards */}
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '1rem',
                marginBottom: '3rem'
            }}>
                <div style={{
                    backgroundColor: '#e3f2fd',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    border: '1px solid #2196f3',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ color: '#1976d2', margin: '0 0 0.5rem', fontSize: '2rem' }}>
                        {statistics.total_appointments || 0}
                    </h3>
                    <p style={{ margin: 0, color: '#666', fontWeight: '500' }}>Total Appointments</p>
                </div>
                <div style={{
                    backgroundColor: '#fff3e0',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    border: '1px solid #ff9800',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ color: '#f57c00', margin: '0 0 0.5rem', fontSize: '2rem' }}>
                        {statistics.pending_count || 0}
                    </h3>
                    <p style={{ margin: 0, color: '#666', fontWeight: '500' }}>Pending Approval</p>
                </div>
                <div style={{
                    backgroundColor: '#e8f5e8',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    border: '1px solid #4caf50',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ color: '#388e3c', margin: '0 0 0.5rem', fontSize: '2rem' }}>
                        {statistics.approved_count || 0}
                    </h3>
                    <p style={{ margin: 0, color: '#666', fontWeight: '500' }}>Approved</p>
                </div>
                <div style={{
                    backgroundColor: '#f3e5f5',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    border: '1px solid #9c27b0',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ color: '#7b1fa2', margin: '0 0 0.5rem', fontSize: '2rem' }}>
                        {statistics.completed_count || 0}
                    </h3>
                    <p style={{ margin: 0, color: '#666', fontWeight: '500' }}>Completed</p>
                </div>
            </div>

            {/* Pending Appointments */}
            <div style={{ marginBottom: '3rem' }}>
                <h3 style={{ color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    ⏰ Pending Appointments 
                    <span style={{ 
                        backgroundColor: '#ff9800', 
                        color: 'white', 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: '20px', 
                        fontSize: '0.8rem' 
                    }}>
                        {pendingAppointments.length}
                    </span>
                </h3>
                
                {pendingAppointments.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '12px',
                        color: '#6c757d'
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                        <h4>No Pending Appointments</h4>
                        <p>All appointments have been reviewed!</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {pendingAppointments.map(appointment => (
                            <div key={appointment.id} style={{
                                border: '2px solid #ffc107',
                                borderRadius: '12px',
                                padding: '1.5rem',
                                backgroundColor: '#fff8e1',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: '0 0 1rem', color: '#2c3e50', fontSize: '1.2rem' }}>
                                            👤 {appointment.student_name}
                                            {appointment.student_id && <span style={{ color: '#666', fontSize: '0.9rem' }}> (ID: {appointment.student_id})</span>}
                                        </h4>
                                        
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                            <div>
                                                <strong>📅 Date & Time:</strong>
                                                <div>{new Date(appointment.appointment_date).toLocaleDateString()} at {appointment.appointment_time}</div>
                                            </div>
                                            <div>
                                                <strong>📧 Contact:</strong>
                                                <div>{appointment.student_email}</div>
                                                {appointment.student_phone && <div>📞 {appointment.student_phone}</div>}
                                            </div>
                                            <div>
                                                <strong>📝 Type:</strong>
                                                <div style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                                                    {appointment.appointment_type}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {appointment.reason && (
                                            <div style={{ marginBottom: '1rem' }}>
                                                <strong>💭 Reason:</strong>
                                                <div style={{ 
                                                    marginTop: '0.5rem', 
                                                    padding: '0.75rem', 
                                                    backgroundColor: 'rgba(255,255,255,0.7)', 
                                                    borderRadius: '6px',
                                                    fontStyle: 'italic'
                                                }}>
                                                    "{appointment.reason}"
                                                </div>
                                            </div>
                                        )}
                                        
                                        <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                                            📝 Requested on: {new Date(appointment.created_at).toLocaleString()}
                                        </div>
                                    </div>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginLeft: '1rem' }}>
                                        <button
                                            onClick={() => approveAppointment(appointment.id, appointment.student_name)}
                                            disabled={actionLoading[appointment.id]}
                                            style={{
                                                padding: '0.75rem 1.25rem',
                                                backgroundColor: '#4caf50',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: actionLoading[appointment.id] ? 'not-allowed' : 'pointer',
                                                fontWeight: 'bold',
                                                opacity: actionLoading[appointment.id] ? 0.6 : 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem'
                                            }}
                                        >
                                            {actionLoading[appointment.id] ? '⏳' : '✅'} Approve
                                        </button>
                                        <button
                                            onClick={() => rejectAppointment(appointment.id, appointment.student_name)}
                                            disabled={actionLoading[appointment.id]}
                                            style={{
                                                padding: '0.75rem 1.25rem',
                                                backgroundColor: '#f44336',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                cursor: actionLoading[appointment.id] ? 'not-allowed' : 'pointer',
                                                fontWeight: 'bold',
                                                opacity: actionLoading[appointment.id] ? 0.6 : 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem'
                                            }}
                                        >
                                            {actionLoading[appointment.id] ? '⏳' : '❌'} Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Today's Appointments */}
            <div>
                <h3 style={{ color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    📅 Today's Appointments
                    <span style={{ 
                        backgroundColor: '#4caf50', 
                        color: 'white', 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: '20px', 
                        fontSize: '0.8rem' 
                    }}>
                        {todayAppointments.length}
                    </span>
                </h3>
                
                {todayAppointments.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '12px',
                        color: '#6c757d'
                    }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
                        <h4>No Appointments Today</h4>
                        <p>Your schedule is clear for today!</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {todayAppointments.map(appointment => (
                            <div key={appointment.id} style={{
                                border: '2px solid #4caf50',
                                borderRadius: '12px',
                                padding: '1.5rem',
                                backgroundColor: '#e8f5e8',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: '0 0 1rem', color: '#2c3e50', fontSize: '1.2rem' }}>
                                            👤 {appointment.student_name}
                                        </h4>
                                        
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                            <div>
                                                <strong>⏰ Time:</strong>
                                                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#2c3e50' }}>
                                                    {appointment.appointment_time}
                                                </div>
                                            </div>
                                            <div>
                                                <strong>📧 Contact:</strong>
                                                <div>{appointment.student_email}</div>
                                            </div>
                                            <div>
                                                <strong>📝 Type:</strong>
                                                <div style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                                                    {appointment.appointment_type}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {appointment.reason && (
                                            <div style={{ marginBottom: '1rem' }}>
                                                <strong>💭 Session Focus:</strong>
                                                <div style={{ marginTop: '0.25rem', fontStyle: 'italic' }}>
                                                    {appointment.reason}
                                                </div>
                                            </div>
                                        )}
                                        
                                        {appointment.counselor_notes && (
                                            <div style={{ marginBottom: '1rem' }}>
                                                <strong>📋 Notes:</strong>
                                                <div style={{ marginTop: '0.25rem', color: '#666' }}>
                                                    {appointment.counselor_notes}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    
                                    <button
                                        onClick={() => markCompleted(appointment.id, appointment.student_name)}
                                        disabled={actionLoading[appointment.id]}
                                        style={{
                                            padding: '0.75rem 1.25rem',
                                            backgroundColor: '#9c27b0',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '6px',
                                            cursor: actionLoading[appointment.id] ? 'not-allowed' : 'pointer',
                                            fontWeight: 'bold',
                                            marginLeft: '1rem',
                                            opacity: actionLoading[appointment.id] ? 0.6 : 1
                                        }}
                                    >
                                        {actionLoading[appointment.id] ? '⏳ Processing...' : '✅ Mark Completed'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CounselorDashboard;
