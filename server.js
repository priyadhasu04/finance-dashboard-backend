const express = require("express");
const app = express();
app.use(express.json());

// Mock DB
let users = [];
let records = [];

// Middleware (mock auth)
function auth(req, res, next) {
  req.user = { role: req.headers.role || "viewer" };
  next();
}

// Role check
function allow(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}

// USER APIs
app.post("/users", (req, res) => {
  const { name, role } = req.body;
  if (!name || !role) return res.status(400).json({ error: "Invalid input" });

  const user = { id: users.length + 1, name, role };
  users.push(user);
  res.json(user);
});

app.get("/users", (req, res) => {
  res.json(users);
});

// RECORD APIs
app.use("/records", auth);

app.post("/records", allow(["admin"]), (req, res) => {
  const { amount, type } = req.body;
  if (!amount || !type) return res.status(400).json({ error: "Invalid input" });

  const record = { id: records.length + 1, ...req.body };
  records.push(record);
  res.json(record);
});

app.get("/records", allow(["admin", "analyst"]), (req, res) => {
  res.json(records);
});

// DASHBOARD APIs
app.get("/dashboard/summary", auth, (req, res) => {
  let income = 0, expenses = 0;

  records.forEach(r => {
    if (r.type === "income") income += r.amount;
    else expenses += r.amount;
  });

  res.json({
    totalIncome: income,
    totalExpenses: expenses,
    netBalance: income - expenses
  });
});

app.listen(3000, () => console.log("Server running"));
