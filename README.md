# 🧠 AI Student Monitor & Productivity Coach

**An AI-powered web app that monitors student focus and productivity in real-time using computer vision and intelligent feedback.**
Built with **React + Vite**, **MediaPipe FaceMesh**, and **Recharts**, this app analyzes webcam input to track attention, visualize focus trends, and provide personalized coaching messages — all running locally in the browser.

---

## 🎯 Project Overview

The **AI Student Monitor & Productivity Coach** helps students build better focus habits while studying.
It continuously detects the user’s face, eyes, and posture via webcam (using **MediaPipe FaceMesh**) and computes a “focus percentage.”
A real-time chart displays focus patterns, and an integrated **rule-based AI Coach** provides motivational feedback based on performance.

No data is uploaded — all video analysis happens locally for privacy.

---

## ⚙️ Features

| Category | Features |
|-----------|-----------|
| 👀 **Focus Monitoring** | Detects face & eyes in real-time using **MediaPipe FaceMesh** |
| 📈 **Focus Analytics** | Displays focus percentage over time with live chart (Recharts) |
| 🤖 **AI Coach** | Provides motivational or corrective messages based on focus level |
| ⏱️ **Session Timer** | Built-in timer to track study sessions |
| 📝 **Task Manager** | Add, check off, and remove tasks; stored locally |
| 🔒 **Privacy** | All webcam data processed on-device — no uploads |
| 🌐 **Deployment** | Fully deployed on Vercel for public access |

---

## 🧩 Tech Stack

| Layer | Technologies |
|--------|---------------|
| **Frontend** | React + Vite + Tailwind CSS |
| **AI / Vision** | MediaPipe FaceMesh + Camera Utils |
| **Charts** | Recharts |
| **Build & Deploy** | Node.js, Vite, GitHub, Vercel |
| **Storage** | Browser LocalStorage (for tasks & sessions) |

---

## 🚀 Live Demo

👉 **[View Project on Vercel](https://ai-student-monitor.vercel.app)**
*(Works best on Google Chrome — allow camera access when prompted)*

---

## 💻 Run Locally

### 1️⃣ Clone this repository
```bash
git clone https://github.com/suyashkarekar1920-commits/ai-student-monitor.git
cd ai-student-monitor
```

### 2️⃣ Install dependencies
```bash
npm install
```

### 3️⃣ Start development server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🧠 How It Works

1. **Face Detection:** Uses **MediaPipe FaceMesh** to locate facial landmarks.
2. **Eye Tracking:** Calculates eye openness to determine attention.
3. **Focus Calculation:** Tracks how many frames show open eyes and face present.
4. **Visualization:** Updates a live focus graph every second.
5. **Coaching Logic:** Simple rule-based system that generates contextual tips:
   - Focus > 75% → “Awesome focus! Keep it up 🔥”
   - Focus 40–75% → “You’re doing okay, try to refocus 👀”
   - Focus < 40% → “Take a 2-min break and return 💡”

---

## 📊 Example Output

```
Focus: 85%   |  Face: Present
AI Coach: Awesome focus! Keep up this momentum 🔥
```

**Live Chart Example:**
> Shows focus variation for the last ~1 minute in a line graph.

---

## 📷 Screenshots (add yours here)

| Feature | Screenshot |
|----------|-------------|
| Dashboard View | ![Dashboard](screenshots/dashboard.png) |
| Focus Detection | ![Focus Detection](screenshots/focus.png) |
| Focus Chart | ![Chart](screenshots/chart.png) |

*(Create a `screenshots/` folder and upload your own images)*

---

## 🛠️ Future Improvements

- 🎤 Add voice assistant coach (“Hey StudyMate, how’s my focus?”)
- 📱 Create companion mobile app (React Native)
- ☁️ Add cloud storage for long-term focus analytics
- 🧠 Integrate OpenAI GPT for smarter personalized coaching
- 🎮 Gamify focus streaks and achievements

---

## 👤 Author

**👨‍💻 Suyash Shridhar Karekar**  
6th Semester, Computer Science Engineering  
📍 India  
🔗 [GitHub Profile](https://github.com/suyashkarekar1920-commits)

---

## 📜 License

This project is open-source under the [MIT License](LICENSE).

---

## 💬 Acknowledgements

- [MediaPipe FaceMesh](https://developers.google.com/mediapipe/solutions/vision/face_mesh)
- [Recharts](https://recharts.org/)
- [Vercel](https://vercel.com/) for deployment
- [React](https://reactjs.org/) for UI framework

---

✅ **Status:** Complete MVP (Deployed on Vercel, November 2025)  
Next milestone: Integrate OpenAI or local ML coach for personalized suggestions.
