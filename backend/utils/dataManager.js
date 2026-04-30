const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data.json');

function loadData() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error loading data:', err);
    return { vehicles: [], staff: [], inventory: [], services: [] };
  }
}

function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error saving data:', err);
    return false;
  }
}

function getVehicles() {
  const data = loadData();
  return data.vehicles || [];
}

function addVehicle(vehicle) {
  const data = loadData();
  if (!data.vehicles) data.vehicles = [];
  data.vehicles.push(vehicle);
  saveData(data);
  return vehicle;
}

function updateVehicle(id, changes) {
  const data = loadData();
  const index = data.vehicles.findIndex(v => v.id === id);
  if (index !== -1) {
    data.vehicles[index] = { ...data.vehicles[index], ...changes };
    saveData(data);
    return data.vehicles[index];
  }
  return null;
}

function getStaff() {
  const data = loadData();
  return data.staff || [];
}

function addStaff(member) {
  const data = loadData();
  if (!data.staff) data.staff = [];
  data.staff.push(member);
  saveData(data);
  return member;
}

function updateStaff(id, changes) {
  const data = loadData();
  const index = data.staff.findIndex(s => s.id === id);
  if (index !== -1) {
    data.staff[index] = { ...data.staff[index], ...changes };
    saveData(data);
    return data.staff[index];
  }
  return null;
}

function removeStaff(id) {
  const data = loadData();
  data.staff = data.staff.filter(s => s.id !== id);
  saveData(data);
  return true;
}

function getInventory() {
  const data = loadData();
  return data.inventory || [];
}

function updateInventory(id, changes) {
  const data = loadData();
  const index = data.inventory.findIndex(item => item.id === id);
  if (index !== -1) {
    data.inventory[index] = { ...data.inventory[index], ...changes };
    saveData(data);
    return data.inventory[index];
  }
  return null;
}

function getServices() {
  const data = loadData();
  return data.services || [];
}

module.exports = {
  loadData,
  saveData,
  getVehicles,
  addVehicle,
  updateVehicle,
  getStaff,
  addStaff,
  updateStaff,
  removeStaff,
  getInventory,
  updateInventory,
  getServices,
};
