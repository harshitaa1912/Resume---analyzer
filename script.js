const analyzeBtn = document.getElementById('analyzeBtn');
const results = document.getElementById('results');

analyzeBtn.addEventListener('click', async () => {
  const fileInput = document.getElementById('resumeFile');
  const jobDesc = document.getElementById('jobDesc').value.trim();
  results.textContent = "";

  if (!fileInput.files[0] || !jobDesc) {
    alert("Please select a resume and enter a job description.");
    return;
  }

  const file = fileInput.files[0];
  let resumeText = "";

  try {
    if(file.name.endsWith(".pdf")){
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      for(let i=1;i<=pdf.numPages;i++){
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        resumeText += textContent.items.map(item => item.str).join(' ') + '\n';
      }
    } else if(file.name.endsWith(".docx")){
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      resumeText = result.value;
    } else {
      alert("Unsupported file type!");
      return;
    }

    results.textContent = "Analyzing resume... Please wait.";

    const response = await fetch("http://localhost:3000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume: resumeText, job: jobDesc })
    });

    const data = await response.json();

    console.log("Backend response:", data); // 🔥 check what backend sends

    if (data.result) {
      results.innerText = data.result;
    } else if (data.error) {
      results.innerText = "Error: " + data.error;
    } else {
      results.innerText = "Unknown error";
    }

  } catch(err){
    console.error(err);
    results.textContent = "Error: " + err;
  }
});
console.log("Frontend JS loaded");

analyzeBtn.addEventListener('click', async () => {
  console.log("Analyze button clicked");
  const fileInput = document.getElementById('resumeFile');
  const jobDesc = document.getElementById('jobDesc').value.trim();
  console.log("Job Description:", jobDesc);
  
  if (!fileInput.files[0]) {
    console.log("No file selected");
  }
  if (!jobDesc) {
    console.log("No job description entered");
  }
});