import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/Card';

const Profile = () => {
  const { user, employee } = useAuth();

  return (
    <div>
      <Card title="User Profile">
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <strong>Username:</strong> {user?.username}
          </div>
          <div>
            <strong>Email:</strong> {user?.email}
          </div>
          <div>
            <strong>Name:</strong> {user?.first_name} {user?.last_name}
          </div>
          <div>
            <strong>Role:</strong> {user?.role}
          </div>
          {employee && (
            <>
              <div>
                <strong>Employee ID:</strong> {employee.employee_id}
              </div>
              <div>
                <strong>Department:</strong> {employee.department_name}
              </div>
              <div>
                <strong>Position:</strong> {employee.position}
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Profile;
