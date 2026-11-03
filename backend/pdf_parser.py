"""
PlacePro - PDF Text & Metadata Extractor
Handles PDF parsing with fallback recovery and cleans formatting for ATS scanning.
"""
import io
import re
from typing import Dict, Any
from pypdf import PdfReader


def extract_text_from_pdf(file_bytes: bytes) -> Dict[str, Any]:
    """
    Extracts plain text and page metadata from a PDF file buffer.
    Returns:
        dict: {
            "success": bool,
            "text": str,
            "page_count": int,
            "word_count": int,
            "error": str or None
        }
    """
    try:
        pdf_stream = io.BytesIO(file_bytes)
        reader = PdfReader(pdf_stream)
        num_pages = len(reader.pages)
        
        extracted_pages = []
        for i, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            if text.strip():
                extracted_pages.append(text)
                
        full_text = "\n\n".join(extracted_pages).strip()
        
        # Clean up excess whitespace and non-standard characters
        clean_text = re.sub(r'[\r\t]+', ' ', full_text)
        clean_text = re.sub(r' +', ' ', clean_text)
        clean_text = re.sub(r'\n{3,}', '\n\n', clean_text)
        
        word_count = len(clean_text.split()) if clean_text else 0
        
        if not clean_text:
            return {
                "success": False,
                "text": "",
                "page_count": num_pages,
                "word_count": 0,
                "error": "No readable text found in PDF. The document might be a scanned image without OCR."
            }
            
        return {
            "success": True,
            "text": clean_text,
            "page_count": num_pages,
            "word_count": word_count,
            "error": None
        }
    except Exception as e:
        return {
            "success": False,
            "text": "",
            "page_count": 0,
            "word_count": 0,
            "error": f"Failed to parse PDF: {str(e)}"
        }
