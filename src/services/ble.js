let device = null;
let server = null;
let writeCharacteristic = null;
let readCharacteristic = null;

const SERVICE_UUID = "0000ffe0-0000-1000-8000-00805f9b34fb";
const CHARACTERISTIC_UUID = "0000ffe1-0000-1000-8000-00805f9b34fb";

let onDataCallback = null;

// Подключение
export async function connect(callback) {
  try {
    onDataCallback = callback;

    device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [SERVICE_UUID],
    });

    server = await device.gatt.connect();
    const service = await server.getPrimaryService(SERVICE_UUID);

    readCharacteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);
    writeCharacteristic = readCharacteristic;

    // Подписка на получение данных
    await readCharacteristic.startNotifications();
    readCharacteristic.addEventListener("characteristicvaluechanged", handleData);

    console.log("Bluetooth connected");
    return true;
  } catch (err) {
    console.error("Bluetooth connection error:", err);
    return false;
  }
}

function handleData(event) {
  const value = new TextDecoder().decode(event.target.value);

  try {
    const data = JSON.parse(value);
    if (onDataCallback) onDataCallback(data);
  } catch (e) {
    console.log("Non-JSON data:", value);
  }
}

export async function sendCommand(cmd) {
  if (!writeCharacteristic) return;

  try {
    const msg = `%${cmd}#`;
    const data = new TextEncoder().encode(msg);
    await writeCharacteristic.writeValue(data);
  } catch (e) {
    console.error("Write error:", e);
  }
}

export function disconnect() {
  if (device && device.gatt.connected) {
    device.gatt.disconnect();
  }
  device = null;
  server = null;
  writeCharacteristic = null;
  readCharacteristic = null;
  console.log("Bluetooth disconnected");
}
