import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from 'react';
import { db, firestore } from '../firebaseConfig';
import { ref, onValue, set } from 'firebase/database';
import { collection, query, onSnapshot, orderBy } from "firebase/firestore";
import { SensorReading, RelayState } from '../data/mockData';
import * as XLSX from 'xlsx';
import { NotificationService } from '../services/NotificationService';

// --- DEFINISI TIPE DATA ---
interface Notification {
  id: number;
  type: 'alert' | 'emergency';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  parameter?: string;
  value?: number;
}

interface GeneratorState {
  isRunning: boolean;
  startTime: Date | null;
  runtime: number;
}

interface MonitoringContextType {
  currentReading: SensorReading | null;
  historicalData: SensorReading[];
  isConnected: boolean;
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: number) => void;
  clearNotification: (id: number) => void;
  clearAllNotifications: () => void;
  generatorState: GeneratorState;
  startGenerator: () => void;
  stopGenerator: () => void;
  relayStates: RelayState[];
  toggleRelay: (relayId: string) => void;
  exportCSV: (data: any[], filename: string) => void;
  exportExcel: (data: any[], filename: string) => void;
}

const MonitoringContext = createContext<MonitoringContextType | undefined>(undefined);

export function MonitoringProvider({ children }: { children: ReactNode }) {
  const [currentReading, setCurrentReading] = useState<SensorReading | null>(null);
  const [historicalData, setHistoricalData] = useState<SensorReading[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [generatorState, setGeneratorState] = useState<GeneratorState>({ isRunning: false, startTime: null, runtime: 0 });
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [relayStates, setRelayStates] = useState<RelayState[]>([]);

  // Use refs to prevent notification flooding
  const notificationIdCounter = useRef(1);
  const lastCheckedValues = useRef<{ [key: string]: number }>({});
  const notificationTimeout = useRef<NodeJS.Timeout | null>(null);

  // --- PARAMETER THRESHOLDS (English Notifications) ---
  const getNotificationForParameter = useCallback((paramName: string, value: number, isLow: boolean): { type: 'alert' | 'emergency', title: string, message: string } | null => {
    const notificationMessages = {
      batteryCapacity: {
        low: { type: 'alert' as const, title: 'Battery Low Warning', message: 'WARNING: Battery below 20%. High risk of start failure. Please charge immediately.' },
        high: { type: 'emergency' as const, title: 'Battery Sensor Error', message: 'CRITICAL: Battery reading above 100%. Sensor error detected. Check sensor connections.' }
      },
      temperature: {
        low: { type: 'alert' as const, title: 'Battery Temperature Low', message: 'WARNING: Battery temperature below 19°C. Battery performance may decline.' },
        high: { type: 'emergency' as const, title: 'Battery Overheating Alert', message: 'DANGER: Battery temperature exceeds 60°C! Risk of overheating and permanent damage. Stop operation & cool down.' }
      },
      pressureHose: {
        low: { type: 'alert' as const, title: 'Low Hose Pressure', message: 'WARNING: Gas hose pressure below 0.4 psi. Weak gas flow, engine may shut down.' },
        high: { type: 'emergency' as const, title: 'High Hose Pressure', message: 'DANGER: Gas hose pressure exceeds 2.2 psi. High leak risk. Check regulator!' }
      },
      pressureGas: {
        low: { type: 'alert' as const, title: 'Gas Running Low', message: 'INFO: Gas tank pressure below 10 psi. Gas will run out soon. Prepare replacement.' },
        high: { type: 'emergency' as const, title: 'Gas Tank Overpressure', message: 'DANGER: Gas tank pressure exceeds 100 psi! Overpressure risk. Keep tank away from heat sources.' }
      },
      voltage: {
        low: { type: 'alert' as const, title: 'Undervoltage Warning', message: 'WARNING: Output voltage below 198V (Undervoltage). Electronic devices may be damaged.' },
        high: { type: 'emergency' as const, title: 'Overvoltage Alert', message: 'DANGER: Output voltage exceeds 231V (Overvoltage)! Risk of device damage. Reduce load immediately.' }
      },
      frequency: {
        low: { type: 'alert' as const, title: 'Low Frequency Warning', message: 'WARNING: Frequency below 49.4 Hz. Engine running too slow. Check load or governor.' },
        high: { type: 'alert' as const, title: 'High Frequency Warning', message: 'WARNING: Frequency above 50.6 Hz. Engine running too fast. Check load or governor.' }
      },
      current: {
        low: { type: 'alert' as const, title: 'Light Load Operation', message: 'INFO: Current below 0 A. Generator running with very light load.' },
        high: { type: 'emergency' as const, title: 'Overload Alert', message: 'DANGER: Current exceeds 10.1 A! Overload condition. Risk of generator damage. Reduce load immediately!' }
      },
      power: {
        low: { type: 'alert' as const, title: 'Light Load Operation', message: 'INFO: Power output below 1800 W. Light load.' },
        high: { type: 'emergency' as const, title: 'Power Overload Alert', message: 'DANGER: Power exceeds 2200 W! Overload condition. Risk of engine damage. Reduce load immediately!' }
      }
    };

    const paramNotifications = notificationMessages[paramName as keyof typeof notificationMessages];
    if (!paramNotifications) return null;

    return isLow ? paramNotifications.low : paramNotifications.high;
  }, []);

  // --- DEBOUNCED NOTIFICATION CHECK ---
  const checkParametersAndNotify = useCallback((reading: SensorReading) => {
    // Clear existing timeout
    if (notificationTimeout.current) {
      clearTimeout(notificationTimeout.current);
    }

    // Debounce notification checks to prevent rapid firing
    notificationTimeout.current = setTimeout(() => {
      const checks = [
        { param: 'batteryCapacity', value: reading.batteryCapacity, min: 20, max: 100 },
        { param: 'temperature', value: reading.temperature, min: 19, max: 60 },
        { param: 'pressureHose', value: reading.pressureHose, min: 0.4, max: 2.2 },
        { param: 'pressureGas', value: reading.pressureGas, min: 19, max: 91 },
        { param: 'voltage', value: reading.voltage, min: 198, max: 231 },
        { param: 'frequency', value: reading.frequency, min: 49.4, max: 50.6 },
        { param: 'current', value: reading.current, min: 0, max: 10 },
        { param: 'power', value: reading.power, min: 0, max: 2200 }
      ];

      const newNotifications: Notification[] = [];

      checks.forEach(({ param, value, min, max }) => {
        const lastValue = lastCheckedValues.current[param];

        // Only check if value changed significantly (hysteresis)
        if (lastValue === undefined || Math.abs(value - lastValue) > 0.1) {
          lastCheckedValues.current[param] = value;

          let notification = null;

          if (value < min) {
            notification = getNotificationForParameter(param, value, true);
          } else if (value > max) {
            notification = getNotificationForParameter(param, value, false);
          }

          if (notification) {
            newNotifications.push({
              id: notificationIdCounter.current++,
              type: notification.type,
              title: notification.title,
              message: notification.message,
              timestamp: new Date(),
              read: false,
              parameter: param,
              value: value
            });
          }
        }
      });

      // Update notifications only if there are changes
      if (newNotifications.length > 0) {
        setNotifications(prev => {
          // Remove old notifications for the same parameters
          const filteredPrev = prev.filter(n =>
            !newNotifications.some(newN => newN.parameter === n.parameter)
          );
          return [...filteredPrev, ...newNotifications];
        });

        // Send browser notifications for each new alert
        newNotifications.forEach(notification => {
          NotificationService.sendAlertNotification(
            notification.title,
            notification.message,
            notification.type
          );
        });
      }
    }, 1000); // 1 second debounce
  }, [getNotificationForParameter]);

  // --- AUTO-CLEAR NOTIFICATIONS (Every 5 minutes) ---
  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications([]);
      lastCheckedValues.current = {}; // Reset checked values
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, []);

  // --- REAL-TIME DATA ---
  useEffect(() => {
    const rootRef = ref(db, '/');
    const unsubscribe = onValue(rootRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const monitoringData = data.monitoring || {};
        const bateraiData = data.baterai || {};
        const gasData = data.gas || {};
        const fullReading: SensorReading = {
          id: monitoringData.time || new Date().toISOString(),
          timestamp: monitoringData.time || new Date().toISOString(),
          voltage: monitoringData.voltage ?? 0,
          current: monitoringData.current ?? 0,
          power: monitoringData.power ?? 0,
          frequency: monitoringData.frequency ?? 0,
          status: monitoringData.status ?? 'normal',
          temperature: bateraiData.temperature ?? 25,
          batteryCapacity: bateraiData.persentase ?? 70,
          pressureHose: gasData.press_hose ?? 0,
          pressureGas: gasData.press_gas ?? 0,
        };
        setCurrentReading(fullReading);
        setIsConnected(true);

        // Check parameters with debouncing
        checkParametersAndNotify(fullReading);
      }
    }, () => setIsConnected(false));

    return () => {
      unsubscribe();
      if (notificationTimeout.current) {
        clearTimeout(notificationTimeout.current);
      }
    };
  }, [checkParametersAndNotify]);

  // --- HISTORICAL DATA ---
  useEffect(() => {
    const q = query(collection(firestore, "genset_history"), orderBy("CreatedAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const history: SensorReading[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data && data.CreatedAt) {
          history.push({
            id: doc.id,
            timestamp: data.CreatedAt.toDate().toISOString(),
            voltage: data.Voltage ?? 0,
            current: data.Current ?? 0,
            power: data.Power ?? 0,
            frequency: data.Frequency ?? 0,
            temperature: data.Temperature ?? 0,
            pressureHose: data.PressureHose ?? 0,
            pressureGas: data.PressureGas ?? 0,
            batteryCapacity: data.BatteryCapacity ?? 0,
            status: data.Status ?? 'normal',
          });
        }
      });
      setHistoricalData(history);
    });
    return () => unsubscribe();
  }, []);

  // --- GENERATOR STATE FROM FIREBASE ---
  useEffect(() => {
    const starterRef = ref(db, '/starter_engine');
    const unsubscribe = onValue(starterRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Logika pembacaan status ini sudah benar
        const isRunning = data.relay?.toLowerCase() === "on" || data.status?.toLowerCase() === "running";
        setGeneratorState(prev => ({
          ...prev,
          isRunning
        }));
      }
    });
    return () => unsubscribe();
  }, []);

  // --- CONTROL FUNCTIONS ---

  // 🔽🔽🔽 PERUBAHAN DIMULAI DI SINI (Mode Uji Coba LENGKAP) 🔽🔽🔽
  const startGenerator = async () => {
    // 1. Kirim perintah utama ke ESP32
    await set(ref(db, '/starter_engine/master_control'), "ON");

    // 2. Simulasi respon ESP32 untuk UI Testing
    await set(ref(db, '/starter_engine/relay'), "ON");
    await set(ref(db, '/starter_engine/relay_off'), "ON"); // <-- INI YANG SEBELUMNYA HILANG
    await set(ref(db, '/starter_engine/status'), "running");
  };

  const stopGenerator = async () => {
    // 1. Kirim perintah utama ke ESP32
    await set(ref(db, '/starter_engine/master_control'), "OFF");

    // 2. Simulasi respon ESP32 untuk UI Testing
    await set(ref(db, '/starter_engine/relay'), "OFF");
    await set(ref(db, '/starter_engine/relay_off'), "OFF"); // <-- INI YANG SEBELUMNYA HILANG
    await set(ref(db, '/starter_engine/status'), "stopped");
  };
  // 🔼🔼🔼 PERUBAHAN BERAKHIR DI SINI 🔼🔼🔼

  // --- NOTIFICATION FUNCTIONS ---
  const markAsRead = useCallback((id: number) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: !n.read } : n)
    );
  }, []);

  const clearNotification = useCallback((id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    lastCheckedValues.current = {}; // Reset checked values
  }, []);

  // --- EXPORT FUNCTIONS ---
  const exportCSV = (data: SensorReading[], filename: string) => {
    if (data.length === 0) { alert("No data to export."); return; }
    const formattedData = data.map(row => ({
      "Timestamp": new Date(row.timestamp).toLocaleString(), "Status": row.status, "Voltage (V)": row.voltage,
      "Current (A)": row.current, "Power (W)": row.power, "Frequency (Hz)": row.frequency,
      "Battery Temperature (°C)": row.temperature, "Battery Capacity (%)": row.batteryCapacity,
      "Hose Pressure (PSI)": row.pressureHose, "Gas Pressure (PSI)": row.pressureGas
    }));
    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const csvOutput = XLSX.utils.sheet_to_csv(worksheet, { FS: ";" });
    const blob = new Blob(['\uFEFF' + csvOutput], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = (data: SensorReading[], filename: string) => {
    if (data.length === 0) { alert("No data to export."); return; }
    const formattedData = data.map(row => ({
      "Timestamp": new Date(row.timestamp).toLocaleString(), "Status": row.status, "Voltage (V)": row.voltage,
      "Current (A)": row.current, "Power (W)": row.power, "Frequency (Hz)": row.frequency,
      "Battery Temperature (°C)": row.temperature, "Battery Capacity (%)": row.batteryCapacity,
      "Hose Pressure (PSI)": row.pressureHose, "Gas Pressure (PSI)": row.pressureGas
    }));
    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Generator Data");
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  const toggleRelay = () => { };
  const unreadCount = notifications.filter(n => !n.read).length;

  const value: MonitoringContextType = {
    currentReading, historicalData, isConnected, notifications, unreadCount, markAsRead,
    clearNotification, clearAllNotifications, generatorState, startGenerator, stopGenerator,
    relayStates, toggleRelay, exportCSV, exportExcel
  };

  return (
    <MonitoringContext.Provider value={value}>
      {children}
    </MonitoringContext.Provider>
  );
}

export function useMonitoring() {
  const context = useContext(MonitoringContext);
  if (context === undefined) {
    throw new Error('useMonitoring must be used within a MonitoringProvider');
  }
  return context;
}