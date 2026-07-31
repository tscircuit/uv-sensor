from machine import I2C, Pin
from time import sleep_ms

# Enable power to the Feather's STEMMA QT connector.
i2c_power = Pin(7, Pin.OUT, value=1)
sleep_ms(10)

# Adafruit Feather ESP32-S3 I2C pins.
i2c = I2C(
    0,
    sda=Pin(3),
    scl=Pin(4),
    freq=400_000,
)

address = 0x53
devices = i2c.scan()

if address not in devices:
    raise OSError(
        "LTR390 not found. I2C devices: {}".format(
            [hex(device) for device in devices]
        )
    )

MAIN_CTRL = 0x00
MEAS_RATE = 0x04
GAIN = 0x05
PART_ID = 0x06
MAIN_STATUS = 0x07
UVS_DATA = 0x10

part_id = i2c.readfrom_mem(address, PART_ID, 1)[0]
if part_id != 0xB2:
    raise OSError(
        "Unexpected LTR390 part ID: {}".format(hex(part_id))
    )

# Fastest LTR390 mode: 13-bit conversion and 25 ms measurement interval.
# 0x50 = resolution 101 (13 bit) + measurement rate 000 (25 ms).
i2c.writeto_mem(address, MEAS_RATE, b"\x50")
i2c.writeto_mem(address, GAIN, b"\x04")

# Enable the sensor in UV mode.
i2c.writeto_mem(address, MAIN_CTRL, b"\x0A")
sleep_ms(25)

print("LTR390 detected at", hex(address))

while True:
    status = i2c.readfrom_mem(address, MAIN_STATUS, 1)[0]
    if status & 0x08:
        data = i2c.readfrom_mem(address, UVS_DATA, 3)
        raw_uv = data[0] | (data[1] << 8) | (data[2] << 16)

        print("UV Raw: {}".format(raw_uv))

    sleep_ms(1)
