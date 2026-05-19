import React, { useState } from 'react';
import { studentsAPI } from '../utils/studentsApi';

const Students = () => {
  const [student, setStudent] = useState({ name: '', email: '', age: '' });
  const [result, setResult] = useState(null);
  const [query, setQuery] = useState({ email: '' });

  const handleChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const handleQueryChange = (e) => {
    setQuery({ ...query, [e.target.name]: e.target.value });
  };

  const addStudent = async () => {
    const res = await studentsAPI.add(student);
    setResult(res.data);
  };

  const getStudent = async () => {
    const res = await studentsAPI.get(query);
    setResult(res.data);
  };

  const updateStudent = async () => {
    const res = await studentsAPI.update(query, student);
    setResult(res.data);
  };

  const deleteStudent = async () => {
    const res = await studentsAPI.delete(query);
    setResult(res.data);
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Students CRUD Demo</h2>
      <div className="mb-4">
        <input name="name" placeholder="Name" value={student.name} onChange={handleChange} className="border p-1 mr-2" />
        <input name="email" placeholder="Email" value={student.email} onChange={handleChange} className="border p-1 mr-2" />
        <input name="age" placeholder="Age" value={student.age} onChange={handleChange} className="border p-1 mr-2" />
        <button onClick={addStudent} className="bg-blue-500 text-white px-2 py-1 rounded">Add</button>
      </div>
      <div className="mb-4">
        <input name="email" placeholder="Query by Email" value={query.email} onChange={handleQueryChange} className="border p-1 mr-2" />
        <button onClick={getStudent} className="bg-green-500 text-white px-2 py-1 rounded mr-2">Get</button>
        <button onClick={updateStudent} className="bg-yellow-500 text-white px-2 py-1 rounded mr-2">Update</button>
        <button onClick={deleteStudent} className="bg-red-500 text-white px-2 py-1 rounded">Delete</button>
      </div>
      {result && (
        <pre className="bg-gray-100 p-2 rounded">{JSON.stringify(result, null, 2)}</pre>
      )}
    </div>
  );
};

export default Students;
