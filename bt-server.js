// bt-server.js
const { SerialPort } = require('serialport');
const express = require('express');

const app = express();
const HTTP_PORT = 3001;

// !!! ЗДЕСЬ УКАЗЫВАЕШЬ СВОЙ BLUETOOTH COM-ПОРТ !!!
const BLUETOOTH_COM = 'COM8'; // заменишь на свой: 'COM7', 'COM9', ...

let buffer = '';       // сюда будем накапливать куски строк
let latestData = {};   // последний корректный JSON от Arduino

// Открываем последовательный порт
const port = new SerialPort({
  path: BLUETOOTH_COM,
  baudRate: 9600,
});

// Лог на открытие
port.on('open', () => {
  console.log('✅ Serial port opened on', BLUETOOTH_COM);
});

// Чтение данных по кускам
port.on('data', (chunk) => {
  buffer += chunk.toString();       // добавляем кусок в буфер

  // обрабатываем построчно (до \n)
  let index;
  while ((index = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, index).trim();
    buffer = buffer.slice(index + 1);

    if (!line) continue;
    // ожидаем, что строка = JSON от Arduino
    try {
      const parsed = JSON.parse(line);
      latestData = parsed;
      console.log('📥 JSON from Arduino:', parsed);
    } catch (e) {
      console.log('⚠ Не JSON строка:', line);
    }
  }
});

port.on('error', (err) => {
  console.error('❌ Serial port error:', err.message);
});

// HTTP endpoint для React
app.get('/data', (req, res) => {
  res.json(latestData);
});

app.listen(HTTP_PORT, () => {
  console.log(`🌐 HTTP server listening on http://localhost:${HTTP_PORT}/data`);
});
