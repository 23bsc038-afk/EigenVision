# EigenVision - Neural PCA Face Recognition

A sophisticated, full-stack face recognition application using Principal Component Analysis (PCA) and Eigenfaces. Built with React, Express, and SQLite.

## 🚀 Deployment to Render

1. **Push to GitHub**: Create a new repository and push your code.
2. **Create Web Service on Render**:
   - **Service Type**: Select **Web Service**.
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variables**:
     - `NODE_ENV`: `production`
     - `GEMINI_API_KEY`: (Optional) Your Google Gemini API Key.
   - **Instance Type**: The free tier works, but for better performance during training, a paid instance is recommended.

> [!CAUTION]
> **Image Upload Limits**: If you are unable to upload images, ensure they are not too large. The server is configured for a 50MB payload limit, but browser or network timeouts may occur on the free tier.

> [!IMPORTANT]
> **SQLite Persistence**: Render's free tier has an ephemeral file system. Your trained model data will be lost when the service restarts. 
> **To fix this**: Use Render's **"Disks"** feature to mount a persistent volume at the root directory where `eigenvision.db` is stored.

## 🔑 API Keys

For the core face recognition logic, **no external API keys are required**. The recognition happens locally on your server using Linear Algebra.

However, if you want to use Google Gemini for advanced analysis:
1. Get a key from [Google AI Studio](https://aistudio.google.com/).
2. Add it to your environment variables as `GEMINI_API_KEY`.

## 🛠 Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, Recharts
- **Backend**: Node.js, Express, Better-SQLite3
- **Math**: Jimp (Image Processing), Math.js (Linear Algebra)
