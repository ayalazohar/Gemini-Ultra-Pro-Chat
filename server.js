import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;


const API_KEY = process.env.API_KEY;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// פונקציית עזר להמתנה (כמו Sleep)
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

app.post('/generate', async (req, res) => {
  try {
    const inputText = req.body.text;
    console.log('Sending to Gemini 2.5:', inputText);

    const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;
    
    // === כאן מתחיל המנגנון החדש ===
    let attempts = 0;
    const maxAttempts = 3; // ננסה מקסימום 3 פעמים
    let success = false;
    let data;

    while (attempts < maxAttempts && !success) {
      attempts++;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `נסח על פי הסגנון המתבקש:\n"${inputText}"` }] }]
        })
      });

      // בדיקה אם קיבלנו שגיאת עומס (429) או שגיאה דומה
      if (response.status === 429) {
        console.log(`ניסיון ${attempts} נכשל בגלל עומס. ממתין 20 שניות...`);
        await sleep(20000); // המתנה של 20 שניות (20,000 מילי-שניות)
        continue; // חוזר לתחילת הלולאה לניסיון נוסף
      }

      data = await response.json();
      success = true; // אם הגענו לפה, התשובה התקבלה (או שגיאה שאינה קשורה לעומס)
    }
    // === סוף המנגנון החדש ===

    if (data.error) {
      console.error('API Error:', data.error);
      return res.status(400).json({ generatedText: 'שגיאה: ' + data.error.message });
    }

    if (data.candidates && data.candidates[0].content) {
      const result = data.candidates[0].content.parts[0].text;
      res.json({ generatedText: result });
    } else {
      console.log('Full response:', data);
      res.json({ generatedText: 'המודל לא החזיר תשובה.' });
    }

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ generatedText: 'שגיאה בשרת Node.js' });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

API_KEY=AIzaSyDArNO1VtfDRu779y0j_GCGysD8cIVpaMiM

AIzaSyArNO1VtfDRu779y0j_GCGysD8cIVpaMiM