# UV Sensor

A browser-based raw ultraviolet monitor for an Adafruit Feather ESP32-S3 and an
LTR390 sensor. The dashboard uses Web Serial to load a MicroPython program onto
the board, then graphs the sensor's unconverted 13-bit UV counts at the LTR390's
maximum 40 samples per second.

## Hardware

- Adafruit Feather ESP32-S3 running MicroPython
- LTR390 UV sensor
- USB data cable

Connect the LTR390 through the Feather's STEMMA QT connector, or wire it to the
board's I2C pins:

| LTR390 | Feather ESP32-S3 |
| --- | --- |
| VIN | 3.3V |
| GND | GND |
| SDA | GPIO 3 |
| SCL | GPIO 4 |

The sensor uses the fixed I2C address `0x53`.

## Use the dashboard

1. Flash MicroPython onto the Feather ESP32-S3.
2. Connect the Feather to the computer over USB.
3. Close Thonny or any other application using the board's serial port.
4. Open the dashboard in Chrome or Edge and select **Connect Feather**.

The page enters the MicroPython raw REPL, runs the bundled LTR390 program, and
starts charting raw UV counts locally. No sensor data leaves the browser.

Select **Export CSV** to download the retained readings with UTC timestamps and
raw UV counts.

The bundled program uses the datasheet's fastest combination: 13-bit conversion
(12.5 ms) with a 25 ms measurement period. The measurement period limits the
output to 40 new readings per second. Gain remains at 18× to maximize the raw
signal at the lower resolution.

For a standalone board-side program, copy [`device/main.py`](device/main.py) to
the Feather as `main.py`.

## Development

Requires Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Useful checks:

```sh
npm run lint
npm test
```

`npm test` builds the vinext application and verifies the rendered page.
