import React, { useState } from 'react';
import AppointmentBooking from './components/AppointmentBooking';
import AppointmentList from './components/AppointmentList';
import CounselorDashboard from './components/CounselorDashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('booking');

  return (
    <div style={{
      minHeight: '100vh',
      padding: '1rem'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        overflow: 'hidden'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)',
          color: 'white',
          padding: '2rem',
          textAlign: 'center'
        }}>
          <h1 style={{ margin: 0, fontSize: '2.5rem' }}>
            📅 Student Appointment Booking
          </h1>
          <p style={{ margin: '0.5rem 0 0', opacity: 0.9 }}>
            Book appointments with academic advisors and counselors
          </p>
        </div>

        {/* Updated Navigation */}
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
            <button
              onClick={() => setCurrentPage('booking')}
              style={{
                color: currentPage === 'booking' ? '#3498db' : '#ecf0f1',
                backgroundColor: currentPage === 'booking' ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '500'
              }}
            >
              📝 Book Appointment
            </button>
            <button
              onClick={() => setCurrentPage('list')}
              style={{
                color: currentPage === 'list' ? '#3498db' : '#ecf0f1',
                backgroundColor: currentPage === 'list' ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '500'
              }}
            >
              📋 My Appointments
            </button>
            <button
              onClick={() => setCurrentPage('counselor')}
              style={{
                color: currentPage === 'counselor' ? '#3498db' : '#ecf0f1',
                backgroundColor: currentPage === 'counselor' ? 'rgba(52, 152, 219, 0.1)' : 'transparent',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '500'
              }}
            >
              🩺 Counselor Dashboard
            </button>
          </div>
        </nav>

        <div style={{ padding: '2rem' }}>
          {currentPage === 'booking' && <AppointmentBooking />}
          {currentPage === 'list' && <AppointmentList />}
          {currentPage === 'counselor' && <CounselorDashboard />}
        </div>
      </div>
    </div>
  );
}

export default App;
