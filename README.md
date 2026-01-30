# LegalDoc AI - GenAI-Powered Legal Document Analyzer

## Overview

LegalDoc AI is an enterprise-grade AI system that analyzes legal contracts, detects risks, provides executive summaries, and allows interactive Q&A using RAG (Retrieval-Augmented Generation).

## Features

- **PDF Extraction**: Intelligent text extraction from legal documents.
- **Risk Heatmap**: Automatic detection of High, Medium, and Low risks with explanations and recommendations.
- **Executive Summary**: AI-generated concise summaries for quick review.
- **Legal Chatbot**: RAG-powered interface to ask specific questions about the contract.
- **Premium UI**: Modern, glassmorphic design with smooth animations.

## Tech Stack

- **Backend**: FastAPI, LangChain, OpenAI, FAISS, PyPDF.
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide Icons.

## Setup Instructions

### Pre-requisites

- Python 3.9+
- Node.js 18+
- OpenAI API Key

### Backend Setup

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Create a `.env` file and add your OpenAI API Key:
   ```env
   OPENAI_API_KEY=sk-xxxx...
   ```
4. Run the backend:
   ```bash
   python main.py
   ```

### Frontend Setup

1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the frontend:
   ```bash
   npm run dev
   ```

## Project Structure

- `backend/`: FastAPI server and AI service logic.
- `frontend/`: React dashboard and interactive components.
- `backend/services/ai_service.py`: Core AI logic (LangChain/RAG).
- `frontend/src/App.tsx`: Main dashboard implementation.

## Security Note

This is a demonstration project. Ensure you use production-grade authentication (like JWT) and secure storage for real-world legal data.
