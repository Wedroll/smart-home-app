import { useState } from "react";
import { connect, disconnect, sendCommand } from "./services/ble";
import "./App.css";

function App() {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  // Управление устройствами
  const [led, setLed] = useState(false);
  const [fan, setFan] = useState(false);
  const [door, setDoor] = useState(false);
  const [windowState, setWindow] = useState(false);
  const [gate, setGate] = useState(false);

  // Датчики
  const [sensors, setSensors] = useState({
    temp: 0,
    light: 0,
    water: 0,
    soil: 0,
    sound: 0,
    flame: 0,
    photo: 0,
  });

  async function handleConnect() {
    setLoading(true);

    const ok = await connect((data) => {
      console.log("DATA:", data);
      setSensors(data);
    });

    setConnected(ok);
    setLoading(false);
  }

  function handleDisconnect() {
    disconnect();
    setConnected(false);
  }

  return (
    <div className="App">
      <header className="header">
        <h1>Умный дом</h1>

        {!connected ? (
          <button onClick={handleConnect} disabled={loading} className="connect-btn">
            {loading ? "Подключение..." : "Подключиться по Bluetooth"}
          </button>
        ) : (
          <div className="status">
            <span className="connected">Подключено</span>
            <button className="disconnect-btn" onClick={handleDisconnect}>Отключиться</button>
          </div>
        )}
      </header>

      {connected && (
        <>
          {/* --- Красивые карточки датчиков --- */}
          <div className="sensor-grid">
            <SensorCard name="Температура" value={sensors.temp + " raw"} />
            <SensorCard name="Освещённость" value={sensors.light} />
            <SensorCard name="Уровень воды" value={sensors.water} />
            <SensorCard name="Влажность почвы" value={sensors.soil} />
            <SensorCard name="Шум" value={sensors.sound} />
            <SensorCard name="Пламя" value={sensors.flame ? "Обнаружено" : "Нет"} />
            <SensorCard name="Фотоэлемент" value={sensors.photo ? "Преграда" : "Чисто"} />
          </div>

          {/* --- Управление устройствами --- */}
          <h2 className="section-title">Управление устройствами</h2>

          <div className="control-grid">
            <ControlCard
              title="Свет"
              state={led}
              on={() => { sendCommand("A"); setLed(true); }}
              off={() => { sendCommand("B"); setLed(false); }}
            />

            <ControlCard
              title="Вентилятор"
              state={fan}
              on={() => { sendCommand("E"); setFan(true); }}
              off={() => { sendCommand("F"); setFan(false); }}
            />

            <ControlCard
              title="Дверь"
              state={door}
              on={() => { sendCommand("O"); setDoor(true); }}
              off={() => { sendCommand("C"); setDoor(false); }}
            />

            <ControlCard
              title="Окно"
              state={windowState}
              on={() => { sendCommand("W"); setWindow(true); }}
              off={() => { sendCommand("V"); setWindow(false); }}
            />

            <ControlCard
              title="Ворота"
              state={gate}
              on={() => { sendCommand("P"); setGate(true); }}
              off={() => { sendCommand("Q"); setGate(false); }}
            />
          </div>
        </>
      )}
    </div>
  );
}

function SensorCard({ name, value }) {
  return (
    <div className="sensor-card">
      <h3>{name}</h3>
      <p>{value}</p>
    </div>
  );
}

function ControlCard({ title, on, off, state }) {
  return (
    <div className="control-card">
      <h3>{title}</h3>
      <div className="control-buttons">
        <button className={state ? "btn on active" : "btn on"} onClick={on}>Включить</button>
        <button className={!state ? "btn off active" : "btn off"} onClick={off}>Выключить</button>
      </div>
    </div>
  );
}

export default App;
