import React from 'react';

const AdminPage = () => {
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-2">Admin Dashboard</h2>
      <p>Only users with the admin role can see this page.</p>
    </div>
  );
};

export default AdminPage;
