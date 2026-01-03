import React from 'react';
import { useParams } from 'react-router-dom';
import Card from '../components/Card';

const EmployeeDetails = () => {
  const { id } = useParams();
  
  return (
    <div>
      <Card title="Employee Details">
        <p>Employee ID: {id}</p>
        <p>Details will be shown here...</p>
      </Card>
    </div>
  );
};

export default EmployeeDetails;
