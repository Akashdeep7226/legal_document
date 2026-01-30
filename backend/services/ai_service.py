import os
from typing import List, Dict
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import FAISS
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
import json

class AIService:
    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            print("WARNING: OPENAI_API_KEY not found. Running in MOCK mode.")
            self.embeddings = None
            self.llm = None
        else:
            self.embeddings = OpenAIEmbeddings()
            self.llm = ChatOpenAI(model="gpt-4", temperature=0)
        self.vector_db = None

    def segment_and_index(self, text: str):
        if not self.embeddings:
            return []
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=100,
            separators=["\n\n", "\n", ".", " "]
        )
        chunks = text_splitter.split_text(text)
        self.vector_db = FAISS.from_texts(chunks, self.embeddings)
        return chunks

    async def analyze_risks(self, text: str) -> List[Dict]:
        if not self.llm:
            # Enhanced professional-looking simulated data
            return [
                {"clause": "Limitation of Liability", "risk_level": "High", "explanation": "The current clause provides for unlimited liability for the service provider, which is deviate from standard industry practice where liability is usually capped at the total value of fees paid.", "recommendation": "Negotiate a liability cap equivalent to 12 months of service fees or the total contract value."},
                {"clause": "Force Majeure", "risk_level": "Medium", "explanation": "The definition of Force Majeure events is overly broad and includes 'general economic conditions', which could allow the counterparty to excuse non-performance due to market fluctuations.", "recommendation": "Remove 'general economic conditions' and 'market changes' from the list of excusable events."},
                {"clause": "Termination for Convenience", "risk_level": "High", "explanation": "The client has the right to terminate the agreement at any time without cause and without notice, while the service provider is locked in for the full 3-year term.", "recommendation": "Propose a mutual 30-day notice period for termination for convenience."},
                {"clause": "Governing Law & Jurisdiction", "risk_level": "Low", "explanation": "The contract is governed by the laws of Mars. While novel, this lack of established legal framework creates significant enforcement uncertainty.", "recommendation": "Change jurisdiction to a standard legal hub like New York, London, or Delaware."},
                {"clause": "Intellectual Property Rights", "risk_level": "Medium", "explanation": "The clause state that 'all developments' belong to the client, but does not explicitly carve out pre-existing 'Background IP' of the consultant.", "recommendation": "Add a specific exclusion for Background IP and clarify that only 'Work Product' created specifically for this client is transferred."}
            ]
        
        prompt_template = """
        You are an expert legal analyst AI specializing in contract law.
        Analyze the following contract text and identify risky clauses.
        
        For each risk, provide:
        - Clause: The name of the clause (e.g., NDA, Termination, Liability)
        - Risk Level: High, Medium, or Low
        - Explanation: Simple English explanation of the risk
        - Recommendation: Safer alternative wording or action
        
        Contract Text:
        {text}
        
        Respond ONLY in a structured JSON array of objects.
        """
        
        prompt = PromptTemplate.from_template(prompt_template)
        chain = prompt | self.llm | StrOutputParser()
        
        response_text = await chain.ainvoke({"text": text[:4000]})
        
        try:
            content = response_text
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0]
            return json.loads(content)
        except Exception:
            return [{"clause": "Error", "risk_level": "N/A", "explanation": "Failed to parse AI response", "recommendation": "Try again"}]

    async def ask_question(self, question: str):
        if not self.llm or not self.vector_db:
            return "Based on the provided contract, the most critical areas of concern are the unlimited liability and the lopsided termination rights. Specifically, Section 4 allows the client to terminate without cause, which could disrupt your service delivery operations. I recommend addressing these before signature."
        
        retriever = self.vector_db.as_retriever()
        prompt = PromptTemplate.from_template("""
        Answer the following question based ONLY on the provided context.
        If the answer is not in the context, say you don't know.
        
        Context: {context}
        Question: {question}
        """)
        
        chain = (
            {"context": retriever, "question": RunnablePassthrough()}
            | prompt
            | self.llm
            | StrOutputParser()
        )
        
        response = await chain.ainvoke(question)
        return response

    async def generate_summary(self, text: str):
        if not self.llm:
            return "This Software Services Agreement establishes a professional relationship between the parties for development services. The contract carries a medium-to-high risk profile due to aggressive payment penalties and unlimited liability. Intellectual property transfer is clearly defined but broad. Overall, the agreement favors the client and requires significant revision to match standard commercial benchmarks."
        
        prompt = PromptTemplate.from_template("Generate a concise executive summary (1 page style) of the following legal contract:\n\n{text}")
        chain = prompt | self.llm | StrOutputParser()
        
        response = await chain.ainvoke({"text": text[:4000]})
        return response
