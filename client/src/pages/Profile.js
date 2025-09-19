import React, { useState, useEffect } from "react";

const Profile = () => {
  const [user, setUser] = useState({
    name: "",
    email: "",
  });

  useEffect(() => {
    // Load user data from localStorage (set during login)
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser({
          name: parsedUser.name || "",
          email: parsedUser.email || "",
        });
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Profile</h1>
      <div style={{ maxWidth: 400 }}>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Name:</label>
          <div style={{
            padding: 8,
            border: '1px solid #ccc',
            borderRadius: 4,
            backgroundColor: '#f9f9f9',
            minHeight: '36px',
            display: 'flex',
            alignItems: 'center'
          }}>
            {user.name || "Not available"}
          </div>
        </div>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5, fontWeight: 'bold' }}>Email:</label>
          <div style={{
            padding: 8,
            border: '1px solid #ccc',
            borderRadius: 4,
            backgroundColor: '#f9f9f9',
            minHeight: '36px',
            display: 'flex',
            alignItems: 'center'
          }}>
            {user.email || "Not available"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
