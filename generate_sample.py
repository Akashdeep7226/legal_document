try:
    from fpdf import FPDF
except ImportError:
    import sys
    print(f"Python path: {sys.path}")
    raise

def create_sample_contract():
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("helvetica", 'B', 16) # Arial replaced by helvetica in core fpdf2
    pdf.cell(200, 10, txt="SOFTWARE SERVICE AGREEMENT", ln=True, align='C')
    
    pdf.set_font("helvetica", size=12)
    pdf.ln(10)
    pdf.multi_cell(0, 10, txt="This AGREEMENT is made between TechCorp ('Client') and DevSolutions ('Service Provider').\n\n"
                            "1. SERVICES: Service Provider shall provide software development services.\n"
                            "2. PAYMENT: Client shall pay $10,000 upon completion. Failure to pay within 2 days results in a 50% penalty.\n"
                            "3. LIABILITY: Service Provider's liability is unlimited for any bugs or downtime.\n"
                            "4. TERMINATION: Client may terminate at any time without notice. Service Provider cannot terminate.\n"
                            "5. INTELLECTUAL PROPERTY: All code belongs to the Client.\n"
                            "6. CONFIDENTIALITY: Both parties shall keep information secret for 100 years.\n"
                            "7. JURISDICTION: This agreement is governed by the laws of Mars.")
    
    pdf.output("sample_contract.pdf")
    print("Sample contract 'sample_contract.pdf' generated.")

if __name__ == "__main__":
    create_sample_contract()
