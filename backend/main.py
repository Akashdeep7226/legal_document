from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
from fastapi.responses import FileResponse
from fpdf import FPDF
import uvicorn
from dotenv import load_dotenv
import os

from services.ai_service import AIService
from utils.pdf_parser import extract_text_from_pdf

load_dotenv()

app = FastAPI(title="LegalDoc AI - Backend")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ai_service = AIService()

# In-memory storage for demo purposes
# In production, use database and session management
contract_data = {
    "current_text": "",
    "analysis": [],
    "summary": "",
    "safety_score": 0
}

class ChatRequest(BaseModel):
    question: str

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    contents = await file.read()
    text = extract_text_from_pdf(contents)
    
    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from PDF")
    
    contract_data["current_text"] = text
    
    # Initialize RAG
    ai_service.segment_and_index(text)
    
    # Analyze Risks
    analysis = await ai_service.analyze_risks(text)
    contract_data["analysis"] = analysis
    
    # Generate Summary
    summary = await ai_service.generate_summary(text)
    contract_data["summary"] = summary
    
    # Calculate a pseudo safety score (0-100)
    high_risks = len([r for r in analysis if r.get('risk_level') == 'High'])
    score = max(0, 100 - (high_risks * 20) - (len(analysis) * 5))
    contract_data["safety_score"] = score

    return {
        "message": "File uploaded and analyzed successfully",
        "analysis": analysis,
        "summary": summary,
        "safety_score": score
    }

@app.get("/download")
async def download_report():
    if not contract_data["analysis"]:
        raise HTTPException(status_code=400, detail="No analysis results available")
    
    pdf = FPDF()
    pdf.add_page()
    
    # Title
    pdf.set_font("Arial", 'B', 20)
    pdf.cell(200, 10, txt="LegalDoc AI Audit Report", ln=True, align='C')
    pdf.ln(10)
    
    # Safety Score
    pdf.set_font("Arial", 'B', 14)
    pdf.cell(200, 10, txt=f"Contract Safety Score: {contract_data['safety_score']}%", ln=True)
    pdf.ln(5)
    
    # Summary
    pdf.set_font("Arial", 'B', 12)
    pdf.cell(200, 10, txt="Executive Summary:", ln=True)
    pdf.set_font("Arial", size=10)
    pdf.multi_cell(0, 10, txt=contract_data["summary"])
    pdf.ln(10)
    
    # Risk Analysis
    pdf.set_font("Arial", 'B', 12)
    pdf.cell(200, 10, txt="Detailed Risk Analysis:", ln=True)
    pdf.ln(5)
    
    for risk in contract_data["analysis"]:
        pdf.set_font("Arial", 'B', 10)
        pdf.cell(200, 10, txt=f"Clause: {risk['clause']} ({risk['risk_level']} Risk)", ln=True)
        pdf.set_font("Arial", size=9)
        pdf.multi_cell(0, 7, txt=f"Explanation: {risk['explanation']}")
        pdf.multi_cell(0, 7, txt=f"Recommendation: {risk['recommendation']}")
        pdf.ln(5)
    
    report_path = "audit_report.pdf"
    pdf.output(report_path)
    
    return FileResponse(
        path=report_path,
        filename="Legal_Audit_Report.pdf",
        media_type='application/pdf'
    )

@app.post("/chat")
async def chat(request: ChatRequest):
    if not contract_data["current_text"]:
        raise HTTPException(status_code=400, detail="No contract uploaded")
    
    response = await ai_service.ask_question(request.question)
    return {"response": response}

@app.get("/")
async def root():
    return {"message": "Legal AI API is running"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
