const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const OPENAI_KEY = "sk-proj-BOxUeopxmAVbQnHZvwdKP3bj0hkgNmclpXYSJG"; // 🔴 Replace with your real OpenAI key

app.post("/analyze", async (req, res) => {
  try {
    const { resume, job } = req.body;

    if (!resume || !job) {
      return res.status(400).json({ error: "Resume or Job description missing" });
    }

    const prompt = `
You are an expert resume analyzer.

Resume:
${resume}

Job Description:
${job}

Please provide:
1. ATS Score (0-100)
2. Missing Skills
3. Suggestions to improve the resume
Format your answer clearly.
`;

    const response = await fetch("https://api.openai.com/v1/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "text-davinci-003",
        prompt: prompt,
        max_tokens: 700
      }),
    });

    const data = await response.json();

    if (data.choices && data.choices.length > 0) {
      res.json({ result: data.choices[0].text });
    } else {
      res.json({ result: "No response from AI" });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
