import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Chip,
  Alert,
  LinearProgress,
  Paper,
  useTheme,
} from '@mui/material';
import {
  Add,
  Delete,
  AttachMoney,
  TrendingUp,
  PieChart,
  Category,
  DateRange,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

interface Expense {
  id: number;
  amount: number;
  category: string;
  description: string;
  date: string;
  username: string;
}

interface ExpenseCategory {
  name: string;
  color: string;
  budget: number;
  icon: string;
}

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const expenseCategories: Record<string, ExpenseCategory> = {
  'Food & Dining': {
    name: 'Food & Dining',
    color: '#4CAF50',
    budget: 500.0,
    icon: '🍽️',
  },
  Housing: { name: 'Housing', color: '#2196F3', budget: 1200.0, icon: '🏠' },
  Transportation: {
    name: 'Transportation',
    color: '#FF9800',
    budget: 300.0,
    icon: '🚗',
  },
  Shopping: { name: 'Shopping', color: '#E91E63', budget: 200.0, icon: '🛍️' },
  Utilities: { name: 'Utilities', color: '#9C27B0', budget: 150.0, icon: '⚡' },
  Entertainment: {
    name: 'Entertainment',
    color: '#00BCD4',
    budget: 100.0,
    icon: '🎬',
  },
  Healthcare: {
    name: 'Healthcare',
    color: '#F44336',
    budget: 200.0,
    icon: '🏥',
  },
  Education: { name: 'Education', color: '#8BC34A', budget: 150.0, icon: '📚' },
  Clothing: { name: 'Clothing', color: '#607D8B', budget: 100.0, icon: '👕' },
  Other: { name: 'Other', color: '#795548', budget: 100.0, icon: '📦' },
};

const ExpenseManager: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [username, setUsername] = useState('');
  const theme = useTheme();
  const queryClient = useQueryClient();

  // Fetch expenses
  const {
    data: expenses = [],
    isLoading,
    error,
  } = useQuery<Expense[]>({
    queryKey: ['expenses'],
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/expenses`);
      return response.data.data || [];
    },
  });

  // Add expense mutation
  const addExpenseMutation = useMutation({
    mutationFn: async (expense: Omit<Expense, 'id'>) => {
      const response = await axios.post(`${API_BASE_URL}/expenses`, expense);
      return response.data;
    },
    onSuccess: () => {
      setAmount('');
      setDescription('');
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
    },
  });

  // Delete expense mutation
  const deleteExpenseMutation = useMutation({
    mutationFn: async (expenseId: number) => {
      await axios.delete(`${API_BASE_URL}/expenses/${expenseId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
    },
  });

  const handleAddExpense = () => {
    if (!amount || !category || !description || !username) {
      return;
    }

    addExpenseMutation.mutate({
      amount: parseFloat(amount),
      category,
      description,
      date: new Date().toISOString(),
      username,
    });
  };

  const getCategoryBudgetUsage = (categoryName: string) => {
    const categoryExpenses = expenses.filter(
      (exp) => exp.category === categoryName
    );
    const totalSpent = categoryExpenses.reduce(
      (sum, exp) => sum + exp.amount,
      0
    );
    const budget = expenseCategories[categoryName]?.budget || 0;
    return {
      totalSpent,
      budget,
      percentage: budget > 0 ? (totalSpent / budget) * 100 : 0,
    };
  };

  const getTotalExpenses = () => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  };

  const getTotalBudget = () => {
    return Object.values(expenseCategories).reduce(
      (sum, cat) => sum + cat.budget,
      0
    );
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 3,
        }}
      >
        <AttachMoney sx={{ color: theme.palette.primary.main }} />
        Family Expense Manager
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Error loading expenses. Please check your connection.
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Add Expense Form */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <Add /> Add New Expense
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Your Name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Amount ($)"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      label="Category"
                    >
                      {Object.keys(expenseCategories).map((cat) => (
                        <MenuItem key={cat} value={cat}>
                          {expenseCategories[cat].icon} {cat}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    variant="outlined"
                    size="small"
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleAddExpense}
                    disabled={
                      addExpenseMutation.isPending ||
                      !amount ||
                      !category ||
                      !description ||
                      !username
                    }
                    startIcon={<Add />}
                  >
                    {addExpenseMutation.isPending ? 'Adding...' : 'Add Expense'}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Budget Overview */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <PieChart /> Budget Overview
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Spent: ${getTotalExpenses().toFixed(2)} / $
                  {getTotalBudget().toFixed(2)}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(
                    (getTotalExpenses() / getTotalBudget()) * 100,
                    100
                  )}
                  sx={{ mt: 1, height: 8, borderRadius: 1 }}
                />
              </Box>

              <Grid container spacing={1}>
                {Object.entries(expenseCategories)
                  .slice(0, 6)
                  .map(([name, cat]) => {
                    const usage = getCategoryBudgetUsage(name);
                    return (
                      <Grid item xs={6} key={name}>
                        <Paper sx={{ p: 1, textAlign: 'center' }}>
                          <Typography variant="caption" display="block">
                            {cat.icon} {name}
                          </Typography>
                          <Typography variant="body2" fontWeight="bold">
                            ${usage.totalSpent.toFixed(0)}/$
                            {usage.budget.toFixed(0)}
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(usage.percentage, 100)}
                            sx={{
                              mt: 0.5,
                              height: 4,
                              borderRadius: 1,
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: cat.color,
                              },
                            }}
                          />
                        </Paper>
                      </Grid>
                    );
                  })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Expenses */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <DateRange /> Recent Expenses ({expenses.length})
              </Typography>

              {isLoading ? (
                <Typography variant="body2" color="text.secondary">
                  Loading expenses...
                </Typography>
              ) : expenses.length === 0 ? (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  sx={{ py: 4 }}
                >
                  No expenses recorded yet. Add your first expense above!
                </Typography>
              ) : (
                <List>
                  {expenses.slice(0, 10).map((expense) => {
                    const cat = expenseCategories[expense.category];
                    return (
                      <ListItem
                        key={expense.id}
                        sx={{
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 2,
                          mb: 1,
                        }}
                      >
                        <ListItemIcon>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              backgroundColor:
                                cat?.color || theme.palette.grey[300],
                              color: 'white',
                              fontSize: '1.2rem',
                            }}
                          >
                            {cat?.icon || '💰'}
                          </Box>
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                              }}
                            >
                              <Typography variant="subtitle1">
                                ${expense.amount.toFixed(2)}
                              </Typography>
                              <Chip
                                label={expense.category}
                                size="small"
                                sx={{
                                  backgroundColor: cat?.color,
                                  color: 'white',
                                }}
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2">
                                {expense.description}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                by {expense.username} on{' '}
                                {new Date(expense.date).toLocaleDateString()}
                              </Typography>
                            </Box>
                          }
                        />
                        <IconButton
                          edge="end"
                          onClick={() =>
                            deleteExpenseMutation.mutate(expense.id)
                          }
                          disabled={deleteExpenseMutation.isPending}
                        >
                          <Delete />
                        </IconButton>
                      </ListItem>
                    );
                  })}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExpenseManager;
