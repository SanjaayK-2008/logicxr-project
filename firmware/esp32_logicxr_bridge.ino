/*
 * LOGICXR - ESP32 Physical Digital Logic Laboratory Bridge Firmware
 * Target: ESP32 Dev Module (WROOM-32 / ESP32-S3)
 * Baud: 115200, 8-N-1
 *
 * Provides safe 3.3V GPIO driving and sensing for 74HC-series digital ICs:
 * - 74HC00 Quad 2-Input NAND
 * - 74HC08 Quad 2-Input AND
 * - 74HC32 Quad 2-Input OR
 * - 74HC86 Quad 2-Input XOR
 */

#include <Arduino.h>

#define SYNC_BYTE 0xAA
#define CMD_WRITE_GPIO 0x01
#define CMD_READ_GPIO  0x02
#define CMD_TEST_NAND  0x03
#define CMD_TEST_FA    0x04

// Safe GPIO Pins (3.3V Logic Level)
const int PIN_IN_A   = 16; // Driven by ESP32 to 74HC input A
const int PIN_IN_B   = 17; // Driven by ESP32 to 74HC input B
const int PIN_IN_CIN = 18; // Driven by ESP32 to 74HC input CIN
const int PIN_OUT_Y  = 19; // Sampled by ESP32 from 74HC output Y / SUM
const int PIN_OUT_C  = 21; // Sampled by ESP32 from 74HC output COUT

void setup() {
  Serial.begin(115200);
  while (!Serial && millis() < 2000);

  pinMode(PIN_IN_A, OUTPUT);
  pinMode(PIN_IN_B, OUTPUT);
  pinMode(PIN_IN_CIN, OUTPUT);
  pinMode(PIN_OUT_Y, INPUT_PULLDOWN);
  pinMode(PIN_OUT_C, INPUT_PULLDOWN);

  digitalWrite(PIN_IN_A, LOW);
  digitalWrite(PIN_IN_B, LOW);
  digitalWrite(PIN_IN_CIN, LOW);

  Serial.println(F("{\"status\":\"ready\",\"device\":\"LOGICXR_ESP32_BRIDGE_V1\",\"baud\":115200}"));
}

void loop() {
  if (Serial.available() >= 4) {
    byte header = Serial.read();
    if (header == SYNC_BYTE) {
      byte cmd = Serial.read();
      byte p1 = Serial.read();
      byte p2 = Serial.read();

      switch (cmd) {
        case CMD_WRITE_GPIO:
          digitalWrite(PIN_IN_A, (p1 & 0x01) ? HIGH : LOW);
          digitalWrite(PIN_IN_B, (p1 & 0x02) ? HIGH : LOW);
          digitalWrite(PIN_IN_CIN, (p1 & 0x04) ? HIGH : LOW);
          delayMicroseconds(5); // Settle gate propagation

          // Read back
          {
            int y = digitalRead(PIN_OUT_Y);
            int c = digitalRead(PIN_OUT_C);
            Serial.printf("{\"evt\":\"gpio_ack\",\"y\":%d,\"cout\":%d}\n", y, c);
          }
          break;

        case CMD_TEST_NAND:
          run74HC00NandTest();
          break;

        case CMD_TEST_FA:
          runFullAdderTest();
          break;

        default:
          break;
      }
    }
  }
}

void run74HC00NandTest() {
  // Test all 4 input combinations for 74HC00 NAND: (00->1, 01->1, 10->1, 11->0)
  int vectors[4][3] = {
    {0, 0, 1},
    {0, 1, 1},
    {1, 0, 1},
    {1, 1, 0}
  };

  bool passed = true;
  for (int i = 0; i < 4; i++) {
    digitalWrite(PIN_IN_A, vectors[i][0] ? HIGH : LOW);
    digitalWrite(PIN_IN_B, vectors[i][1] ? HIGH : LOW);
    delayMicroseconds(10);
    int measured = digitalRead(PIN_OUT_Y);
    if (measured != vectors[i][2]) passed = false;
  }

  Serial.printf("{\"evt\":\"test_nand_result\",\"passed\":%s,\"chip\":\"74HC00\"}\n", passed ? "true" : "false");
}

void runFullAdderTest() {
  // Test 8 vectors for 74HC Full Adder
  int vectors[8][5] = {
    {0, 0, 0,  0, 0},
    {0, 0, 1,  1, 0},
    {0, 1, 0,  1, 0},
    {0, 1, 1,  0, 1},
    {1, 0, 0,  1, 0},
    {1, 0, 1,  0, 1},
    {1, 1, 0,  0, 1},
    {1, 1, 1,  1, 1}
  };

  bool passed = true;
  for (int i = 0; i < 8; i++) {
    digitalWrite(PIN_IN_A, vectors[i][0] ? HIGH : LOW);
    digitalWrite(PIN_IN_B, vectors[i][1] ? HIGH : LOW);
    digitalWrite(PIN_IN_CIN, vectors[i][2] ? HIGH : LOW);
    delayMicroseconds(15);
    int measuredSum = digitalRead(PIN_OUT_Y);
    int measuredCout = digitalRead(PIN_OUT_C);
    if (measuredSum != vectors[i][3] || measuredCout != vectors[i][4]) {
      passed = false;
    }
  }

  Serial.printf("{\"evt\":\"test_fa_result\",\"passed\":%s,\"chip\":\"74HC_FULL_ADDER\"}\n", passed ? "true" : "false");
}
