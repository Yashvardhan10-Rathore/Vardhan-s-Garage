/**
 * useStore — shared localStorage-backed state for the entire app.
 * All pages read/write through this hook so data persists across refreshes
 * and is visible to every role (Security, Manager, etc.)
 */
import { useState, useEffect, useCallback } from 'react';

const KEYS = {
  vehicles: 'vsm_vehicles',
  staff:    'vsm_staff',
  inventory: 'vsm_inventory',
  services: 'vsm_services',
};

// Default inventory data
const DEFAULT_INVENTORY = [
  { id: 'SP001', name: 'Oil Filter', category: 'Filters', cost: 150, stock: 45, minStock: 10 },
  { id: 'SP002', name: 'Air Filter', category: 'Filters', cost: 250, stock: 30, minStock: 8 },
  { id: 'SP003', name: 'Spark Plug (Single)', category: 'Electrical', cost: 80, stock: 100, minStock: 20 },
  { id: 'SP004', name: 'Battery 12V 60Ah', category: 'Electrical', cost: 4500, stock: 8, minStock: 3 },
  { id: 'SP005', name: 'Brake Pad Set (Front)', category: 'Brakes', cost: 1200, stock: 15, minStock: 5 },
  { id: 'SP006', name: 'Brake Pad Set (Rear)', category: 'Brakes', cost: 900, stock: 12, minStock: 5 },
  { id: 'SP007', name: 'Brake Fluid (1L)', category: 'Brakes', cost: 350, stock: 25, minStock: 5 },
  { id: 'SP008', name: 'Engine Oil (1L)', category: 'Fluids', cost: 400, stock: 60, minStock: 20 },
  { id: 'SP009', name: 'Coolant (1L)', category: 'Fluids', cost: 300, stock: 40, minStock: 10 },
  { id: 'SP010', name: 'Transmission Fluid (1L)', category: 'Fluids', cost: 450, stock: 20, minStock: 5 },
  { id: 'SP011', name: 'Windshield Wiper Blade', category: 'Wipers', cost: 200, stock: 50, minStock: 15 },
  { id: 'SP012', name: 'Headlight Bulb (H7)', category: 'Lighting', cost: 500, stock: 40, minStock: 10 },
];

const DEFAULT_SERVICES = [
  { id: 'SRV001', name: 'Regular Oil Change', category: 'Maintenance', labor: 400, time: 0.5 },
  { id: 'SRV002', name: 'Engine Oil Filter Change', category: 'Maintenance', labor: 200, time: 0.25 },
  { id: 'SRV003', name: 'Air Filter Replacement', category: 'Maintenance', labor: 300, time: 0.5 },
  { id: 'SRV004', name: 'Cabin Air Filter Change', category: 'Maintenance', labor: 250, time: 0.5 },
  { id: 'SRV005', name: 'Battery Replacement', category: 'Electrical', labor: 500, time: 0.75 },
  { id: 'SRV006', name: 'Spark Plug Replacement', category: 'Electrical', labor: 600, time: 1.5 },
  { id: 'SRV007', name: 'Brake Pad Replacement (Front)', category: 'Brakes', labor: 1000, time: 1.5 },
  { id: 'SRV008', name: 'Brake Pad Replacement (Rear)', category: 'Brakes', labor: 800, time: 1.5 },
  { id: 'SRV009', name: 'Brake Fluid Flush', category: 'Brakes', labor: 1200, time: 1.5 },
  { id: 'SRV010', name: 'Wheel Alignment', category: 'Suspension', labor: 1500, time: 1.5 },
  { id: 'SRV011', name: 'Tire Rotation', category: 'Tires', labor: 400, time: 1 },
  { id: 'SRV012', name: 'Coolant Flush', category: 'Cooling System', labor: 1000, time: 1 },
  { id: 'SRV013', name: 'Radiator Cleaning', category: 'Cooling System', labor: 800, time: 2 },
  { id: 'SRV014', name: 'Transmission Fluid Change', category: 'Transmission', labor: 1500, time: 1.5 },
  { id: 'SRV015', name: 'Power Steering Fluid Change', category: 'Steering', labor: 900, time: 1 },
  { id: 'SRV016', name: 'Windshield Wiper Blade Replacement', category: 'Wipers', labor: 300, time: 0.5 },
  { id: 'SRV017', name: 'Headlight Bulb Replacement', category: 'Lighting', labor: 200, time: 0.5 },
  { id: 'SRV018', name: 'Engine Diagnostic Scan', category: 'Diagnostics', labor: 500, time: 1 },
  { id: 'SRV019', name: 'Drive Belt Replacement', category: 'Engine', labor: 1200, time: 1.5 },
  { id: 'SRV020', name: 'Timing Belt Replacement', category: 'Engine', labor: 3000, time: 4 },
];

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ── Vehicle status flow ──
export const STATUSES = [
  'CHECKED_IN',
  'WAITING_FOR_ADVISOR',
  'ADVISOR_ASSIGNED',
  'IN_SERVICE',
  'QC_PENDING',
  'READY_FOR_DELIVERY',
  'DELIVERED',
];

export const STATUS_COLORS = {
  CHECKED_IN:           '#6b7280',
  WAITING_FOR_ADVISOR:  '#f59e0b',
  ADVISOR_ASSIGNED:     '#3b82f6',
  IN_SERVICE:           '#8b5cf6',
  QC_PENDING:           '#f97316',
  READY_FOR_DELIVERY:   '#10b981',
  DELIVERED:            '#1a9e5c',
};

export function useStore() {
  const [vehicles, setVehiclesState] = useState(() => load(KEYS.vehicles, []));
  const [staff,    setStaffState]    = useState(() => load(KEYS.staff,    []));
  const [inventory, setInventoryState] = useState(() => load(KEYS.inventory, DEFAULT_INVENTORY));
  const [services, setServicesState]   = useState(() => load(KEYS.services, DEFAULT_SERVICES));

  // Sync with backend on mount
  useEffect(() => {
    const syncFromBackend = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/data/all');
        if (res.ok) {
          const data = await res.json();
          if (data.vehicles?.length > 0) setVehiclesState(data.vehicles);
          if (data.staff?.length > 0) setStaffState(data.staff);
          if (data.inventory?.length > 0) setInventoryState(data.inventory);
          if (data.services?.length > 0) setServicesState(data.services);
        }
      } catch (err) {
        console.log('Backend not available, using localStorage');
      }
    };
    syncFromBackend();
  }, []);

  // Persist on every change (localStorage + backend)
  useEffect(() => {
    save(KEYS.vehicles, vehicles);
    // Sync to backend
    fetch('http://localhost:5000/api/data/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vehicles, staff, inventory, services })
    }).catch(() => {});
  }, [vehicles, staff, inventory, services]);
  
  useEffect(() => { save(KEYS.staff, staff); }, [staff]);
  useEffect(() => { save(KEYS.inventory, inventory); }, [inventory]);
  useEffect(() => { save(KEYS.services, services); }, [services]);

  // ── Vehicle actions ──
  const addVehicle = useCallback((entry) => {
    setVehiclesState(prev => [entry, ...prev]);
  }, []);

  const updateVehicle = useCallback((id, changes) => {
    setVehiclesState(prev =>
      prev.map(v => v.id === id ? { ...v, ...changes } : v)
    );
  }, []);

  const updateVehicleStatus = useCallback((id, newStatus) => {
    setVehiclesState(prev =>
      prev.map(v => {
        if (v.id !== id) return v;
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const history = [...(v.statusHistory || []), { status: newStatus, time: now }];
        return { ...v, status: newStatus, statusHistory: history };
      })
    );
  }, []);

  // ── Staff actions ──
  const addStaff = useCallback((member) => {
    setStaffState(prev => [...prev, member]);
  }, []);

  const removeStaff = useCallback((id) => {
    setStaffState(prev => prev.filter(s => s.id !== id));
  }, []);

  const updateStaff = useCallback((id, changes) => {
    setStaffState(prev => prev.map(s => s.id === id ? { ...s, ...changes } : s));
  }, []);

  // ── Inventory actions ──
  const updateInventory = useCallback((id, changes) => {
    setInventoryState(prev => prev.map(item => item.id === id ? { ...item, ...changes } : item));
  }, []);

  const useInventoryPart = useCallback((partId, quantity = 1) => {
    setInventoryState(prev =>
      prev.map(item => item.id === partId ? { ...item, stock: Math.max(0, item.stock - quantity) } : item)
    );
  }, []);

  return {
    vehicles, staff, inventory, services,
    addVehicle, updateVehicle, updateVehicleStatus,
    addStaff, removeStaff, updateStaff,
    updateInventory, useInventoryPart,
  };
}
