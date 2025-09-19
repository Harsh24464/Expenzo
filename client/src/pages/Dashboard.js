import React, { useState, useEffect } from "react";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalExpenses: 0,
    totalIncome: 0,
    budgetRemaining: 0,
    goalsAchieved: 0,
  });

  useEffect(() => {
    // Load dashboard data from localStorage
    const savedStats = localStorage.getItem("dashboardStats");
    if (savedStats) {
      setStats(JSON.parse(savedStats));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setStats(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  const handleSave = () => {
    localStorage.setItem("dashboardStats", JSON.stringify(stats));
    alert("Dashboard data saved successfully!");
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Dashboard</h1>
      <div style={{ maxWidth: 400 }}>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5 }}>Total Expenses:</label>
          <input
            type="number"
            name="totalExpenses"
            value={stats.totalExpenses}
            onChange={handleInputChange}
            style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
          />
        </div>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5 }}>Total Income:</label>
          <input
            type="number"
            name="totalIncome"
            value={stats.totalIncome}
            onChange={handleInputChange}
            style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
          />
        </div>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5 }}>Budget Remaining:</label>
          <input
            type="number"
            name="budgetRemaining"
            value={stats.budgetRemaining}
            onChange={handleInputChange}
            style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
          />
        </div>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5 }}>Goals Achieved:</label>
          <input
            type="number"
            name="goalsAchieved"
            value={stats.goalsAchieved}
            onChange={handleInputChange}
            style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4 }}
          />
        </div>
        <button
          onClick={handleSave}
          style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
          Save Dashboard Data
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
