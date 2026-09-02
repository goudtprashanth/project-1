# GYRO SLICE - Motion-Controlled Fruit Slicing Web Game

GYRO SLICE is a high-performance browser arcade fruit-slicing game with dark neon aesthetics, real-time parabolic physics, line-segment slice collision detection, and **three interchangeable motion control methods** (Smartphone Gyroscope, Index Finger Tracking, and Hands-Free Nose Tracking), all normalized into a common game engine pipeline.

---

## 🌟 Key Features

1. **Three Motion Controller Modes**:
   - **Gyroscope Mode**: Pair your smartphone by scanning a QR code or entering a 4-letter room code. Motion and orientation data are streamed to desktop over Socket.IO with touch/tilt baseline calibration.
   - **Finger Tracking Mode**: Tracks your index fingertip in real-time using MediaPipe Hand Landmarker vision models directly inside the browser.
   - **Hands-Free Nose Tracking Mode**: Tracks your face/nose tip using MediaPipe Face Landmarker so you can slice fruits hands-free!
   - **Mouse/Touch Debug Mode**: Instant developer & fallback touch control mode.
2. **Normalized Input Pipeline (`BladeInput`)**:
   All 3 motion controllers map into one unified `InputManager`, guaranteeing identical game mechanics, slicing physics, and scoring regardless of input device.
3. **Arcade Slicing Engine**:
   - 5 Fruit types (Watermelon, Apple, Banana, Orange, Strawberry) rendering high-fidelity vector graphics and flying split halves.
   - Hazard Bombs with glowing fuse sparks and explosion screen shake.
   - Glowing neon blade trail with velocity calculations and swept line-segment collision detection.
   - Combo multiplier system (2x, 3x, 4x!) with harmonic synth chimes.
   - Synthesized Web Audio API sound engine (zero external asset loading failures!).
4. **Privacy & Security**:
   - Camera processing runs 100% locally in browser Web Workers. Raw video frames are never uploaded or saved.
   - Express & Socket.IO backend gateway for pairing and motion streaming.

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- Node.js (v18+ or v20+ LTS recommended)
- npm or pnpm / yarn

### Installation
```bash
# Clone or navigate to the project folder
cd gyro-slice

# Install dependencies
npm install
```

### Running Local Development
To launch the Vite dev server and Express/Socket.IO backend server simultaneously:

```bash
# Start backend server (port 3001)
npm run server

# In a separate terminal, start frontend dev server (port 5173)
npm run dev
```

Open `http://localhost:5173` in your desktop web browser.

---

## 📱 Mobile Device & HTTPS Camera Testing

Modern web browsers restrict sensor APIs (`DeviceOrientationEvent`) and webcam access (`getUserMedia`) to **Secure Contexts (HTTPS)** or `localhost`.

### Testing Gyroscope Mode over Local Wi-Fi Network
1. Ensure your phone and desktop computer are connected to the same Wi-Fi network.
2. Find your local IP address (e.g. `192.168.1.100`).
3. Start Vite with host binding:
   ```bash
   npx vite --host 0.0.0.0
   ```
4. On your mobile phone, open `http://<YOUR_LOCAL_IP>:5173` or scan the QR code generated on the desktop pairing screen.
5. Tap **Enable Sensor Permission** and **Calibrate Baseline Posture** to align neutral tilt posture.

---

## 🧪 Running Automated Unit Tests

Run the Vitest test suite covering `InputManager` normalization, swept line-segment circle collision algorithms, and entity scoring:

```bash
npm run test
```

---

## 📦 Production Build & Deployment

Build the production React app and bundle:

```bash
npm run build
```

To run the production Express + Socket.IO server:
```bash
npm start
```

---

## 📄 License & Specification Baseline
Built according to **Gyro Slice SRS v1.0** specifications for Antigravity implementation target.
