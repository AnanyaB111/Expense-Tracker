import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(10000); // Default budget

  // 1. Define fetchExpenses FIRST so other functions can use it
  const fetchExpenses = async () => {
    try {
      const res = await axios.get('http://localhost:5000/get-expenses');
      setExpenses(res.data);
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };


  // 2. Run fetchExpenses when the app starts
  useEffect(() => {
    fetchExpenses();

    const fetchBudget = async () => {
      const res = await axios.get('http://localhost:5000/get-budget');
      setMonthlyBudget(res.data.budget);
    };

    fetchBudget();
  }, []);

  // 3. Define the Add function
  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const newExpense = { amount: parseFloat(amount), category, description };
      await axios.post('http://localhost:5000/add-expense', newExpense);
      alert("Saved!");
      setAmount('');
      setDescription('');
      fetchExpenses(); // Now it knows what fetchExpenses is!
    } catch (err) {
      alert("Save failed.");
    }
  };

  const total = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const percentUsed = (total / monthlyBudget) * 100;
  const remainingBalance = monthlyBudget - total;
  const isOverLimit = percentUsed >= 80;

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this?")) {
      try {
        await axios.delete(`http://localhost:5000/delete-expense/${id}`);
        fetchExpenses(); // This refreshes the list instantly!
      } catch (err) {
        alert("Delete failed!");
      }
    }
  };


  // PASTE STEP B HERE:
  const handleBudgetChange = async (newVal) => {
    setMonthlyBudget(newVal); 
    try {
      await axios.post('http://localhost:5000/update-budget', { budget: newVal });
    } catch (err) {
      console.error("Failed to save budget", err);
    }
  };


  return (
    <div style={{ maxWidth: '500px', margin: '40px auto', fontFamily: 'Arial', padding: '20px', border: '1px solid #ddd', borderRadius: '10px' }}>
      <h2 style={{ textAlign: 'center' }}>💸 Expenditure Tracker</h2>
      <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span>Monthly Budget: </span>
          <input 
            type="number" 
            value={monthlyBudget} 
            onChange={(e) => handleBudgetChange(e.target.value)} // Note: handleBudgetChange is used here
            style={{ width: '80px', border: 'none', borderBottom: '1px solid #ccc', fontWeight: 'bold' }}
          />
        </div>

        {/* Progress Bar Container */}
        <div style={{ width: '100%', height: '12px', background: '#eee', borderRadius: '10px', overflow: 'hidden' }}>
          <div style={{ 
            width: `${Math.min(percentUsed, 100)}%`, 
            height: '100%', 
            background: percentUsed > 90 ? '#ff4d4d' : percentUsed > 80 ? '#ffa500' : '#4caf50',
            transition: 'width 0.5s ease-in-out'
          }}></div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '14px' }}>
          <span style={{ color: '#666' }}>{percentUsed.toFixed(1)}% Used</span>
          <span style={{ color: remainingBalance < 0 ? 'red' : '#666', fontWeight: 'bold' }}>
            Remaining: ₹{remainingBalance.toLocaleString()}
          </span>
        </div>

        {/* ALERT BOX */}
        {isOverLimit && (
          <div style={{ 
            marginTop: '15px', 
            padding: '10px', 
            background: percentUsed >= 100 ? '#ffebee' : '#fff3e0', 
            color: percentUsed >= 100 ? '#c62828' : '#ef6c00',
            borderRadius: '5px',
            border: '1px solid',
            fontWeight: 'bold',
            textAlign: 'center'
          }}>
            ⚠️ {percentUsed >= 100 ? "BUDGET EXCEEDED!" : "Warning: You crossed 80% of your budget!"}
          </div>
        )}
      </div>
      
      <form onSubmit={handleAddExpense} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Shopping">Shopping</option>
        </select>
        <input type="text" placeholder="What was this for?" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="submit" style={{ padding: '10px', background: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Save Expense</button>
      </form>

      <hr style={{ margin: '30px 0' }} />

      <h3>History</h3>
      {expenses.length === 0 ? <p>No expenses yet.</p> : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {/* We use 'exp' here inside the map function */}
          {expenses.map((exp) => (
  <li key={exp.id} style={{ 
    background: '#f9f9f9', 
    padding: '10px', 
    marginBottom: '5px', 
    borderRadius: '5px', 
    display: 'flex', 
    justifyContent: 'space-between',
    alignItems: 'center' 
  }}>
    <span>{exp.description} <small>({exp.category})</small></span>
    <div>
      <strong style={{ marginRight: '15px' }}>₹{exp.amount}</strong>
      <button 
        onClick={() => handleDelete(exp.id)} 
        style={{ 
          background: '#ff4d4d', 
          color: 'white', 
          border: 'none', 
          borderRadius: '3px', 
          cursor: 'pointer',
          padding: '5px 8px'
        }}
      >
        Delete
      </button>
    </div>
  </li>
))}
        </ul>
      )}
    </div>
  );
}

export default App;