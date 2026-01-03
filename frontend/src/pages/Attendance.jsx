import React, { useState, useEffect } from 'react';
import { attendanceAPI } from '../utils/api';
import Card from '../components/Card';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Loading from '../components/Loading';

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const response = await attendanceAPI.getMyAttendance();
      setAttendance(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Date', accessor: 'date' },
    { header: 'Check In', accessor: 'check_in' },
    { header: 'Check Out', accessor: 'check_out' },
    { header: 'Hours', accessor: 'work_hours' },
    { 
      header: 'Status', 
      render: (row) => (
        <Badge variant={
          row.status === 'PRESENT' ? 'success' :
          row.status === 'ABSENT' ? 'danger' : 'warning'
        }>
          {row.status}
        </Badge>
      )
    },
  ];

  if (loading) return <Loading fullScreen />;

  return (
    <Card title="My Attendance">
      <Table columns={columns} data={attendance} />
    </Card>
  );
};

export default Attendance;
