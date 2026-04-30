const express = require('express');
const router = express.Router();
const dataManager = require('../utils/dataManager');

// Get all data
router.get('/all', (req, res) => {
  try {
    const data = dataManager.loadData();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load data' });
  }
});

// Vehicles
router.get('/vehicles', (req, res) => {
  res.json(dataManager.getVehicles());
});

router.post('/vehicles', (req, res) => {
  const vehicle = dataManager.addVehicle(req.body);
  res.json(vehicle);
});

router.put('/vehicles/:id', (req, res) => {
  const vehicle = dataManager.updateVehicle(parseInt(req.params.id), req.body);
  res.json(vehicle);
});

// Staff
router.get('/staff', (req, res) => {
  res.json(dataManager.getStaff());
});

router.post('/staff', (req, res) => {
  const member = dataManager.addStaff(req.body);
  res.json(member);
});

router.put('/staff/:id', (req, res) => {
  const member = dataManager.updateStaff(parseInt(req.params.id), req.body);
  res.json(member);
});

router.delete('/staff/:id', (req, res) => {
  dataManager.removeStaff(parseInt(req.params.id));
  res.json({ success: true });
});

// Inventory
router.get('/inventory', (req, res) => {
  res.json(dataManager.getInventory());
});

router.put('/inventory/:id', (req, res) => {
  const item = dataManager.updateInventory(req.params.id, req.body);
  res.json(item);
});

// Services
router.get('/services', (req, res) => {
  res.json(dataManager.getServices());
});

// Sync from frontend
router.post('/sync', (req, res) => {
  try {
    const { vehicles, staff, inventory, services } = req.body;
    const data = dataManager.loadData();
    
    if (vehicles) data.vehicles = vehicles;
    if (staff) data.staff = staff;
    if (inventory) data.inventory = inventory;
    if (services) data.services = services;
    
    dataManager.saveData(data);
    res.json({ success: true, message: 'Data synced successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Sync failed' });
  }
});

module.exports = router;
