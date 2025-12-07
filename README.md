ResumeIntelliX — AI Powered Resume Intelligence Platform

ResumeIntelliX is an AI based system that converts resumes (PDF, DOCX, PNG, JPG, scanned copies) into a clean, structured JSON format using a Hybrid Multi-Pass Extraction Engine.
The engine combines OCR, Gemini 2.5 Flash multimodal analysis, regex fallback logic, validation rules, and strict schema enforcement.
This repository contains the complete implementation of the UI, processing pipeline, services, and system logic.

Key Features

   1.Single and Bulk Resume Upload
   2.OCR and Vision Based Layout Understanding
   3.Gemini 2.5 Flash Structural Mapping
   4.Regex Fallback for missing fields (email, phone etc.)
   5.Validation and Data Cleaning Layer
   6.Confidence Score Calculation
   7.Domain and Skill Extraction
   8.Split View Resume Inspector (Visual View, JSON View, Raw Text View)
   9.JSON Export
   10.Timeline View for Education and Experience

System Architecture

   The architecture consists of the following layers:
   Client Side UI
   File Upload and Base64 Converter
   OCR Processing
   Gemini 2.5 Flash Vision API for layout understanding
   Regex Fallback Logic
   Validation and Anti Hallucination Module
   Clean JSON Output
   Resume Inspector UI
<img width="2181" height="1412" alt="image" src="https://github.com/user-attachments/assets/eda4dc0d-bd21-4679-9156-d2af88b80714" />



Hybrid Extraction Pipeline

Step 1: OCR Processing
Extract raw text from PDF or image files.

Step 2: AI Analysis
Gemini maps the visual layout and text into the structured JSON schema.

Step 3: Regex Fallback
If any essential field is missing, regex recovers emails, phone numbers and dates.

Step 4: Validation
Fixes invalid years, incorrect emails, empty arrays, and formats GPA or percentages.

Step 5: Confidence Scoring
Evaluates the completeness of extracted information.

Step 6: Final Output
Clean, structured JSON file.

Tech Stack

Frontend: React, TypeScript, Tailwind, Vite
AI Engine: Gemini 2.5 Flash API
Processing Logic: Hybrid Extraction Pipeline
Backend: Node.js and Express

Run Locally

Prerequisite: Node.js installed

Install dependencies
npm install

Create a .env.local file and add
GEMINI_API_KEY=your_key_here

Start the application
npm run dev

Application will run at
http://localhost:5173

Project Structure

ResumeIntelliX
src
components
services
pages
types
assets
public
server.js
package.json
README.md

License

MIT License
