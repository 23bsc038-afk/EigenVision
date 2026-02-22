# EigenVision - Neural PCA Face Recognition

A sophisticated, full-stack face recognition application using Principal Component Analysis (PCA) and Eigenfaces. Built with React, Express, and SQLite.

## 🚀 Deployment to Render

1. **Push to GitHub**: Create a new repository and push your code.
2. **Create Web Service on Render**:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variables**:
     - `NODE_ENV`: `production`
     - `GEMINI_API_KEY`: (Optional) Your Google Gemini API Key if you add AI features.

> [!IMPORTANT]
> **SQLite Persistence**: Render's free tier has an ephemeral file system. Your trained model data will be lost when the service restarts. For production, use Render's "Disks" feature or connect to a persistent database like PostgreSQL.

## 🔑 API Keys

For the core face recognition logic, **no external API keys are required**. The recognition happens locally on your server using Linear Algebra.

However, if you want to use Google Gemini for advanced analysis:
1. Get a key from [Google AI Studio](https://aistudio.google.com/).
2. Add it to your environment variables as `GEMINI_API_KEY`.

## 🛠 Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, Recharts
- **Backend**: Node.js, Express, Better-SQLite3
- **Math**: Jimp (Image Processing), Math.js (Linear Algebra)
