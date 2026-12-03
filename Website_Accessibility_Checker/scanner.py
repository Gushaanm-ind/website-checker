import re
from bs4 import BeautifulSoup

MAX_HTML_CHARACTERS = 500_000


def validate_and_parse_html(raw_html: str) -> dict:
    if not raw_html or not raw_html.strip():
        return {
            'valid': False,
            'error': 'HTML input is empty. Please paste HTML code or upload a valid .html file.'
        }

    if len(raw_html) > MAX_HTML_CHARACTERS:
        return {
            'valid': False,
            'error': f'HTML input exceeds maximum allowed length ({MAX_HTML_CHARACTERS} characters).'
        }

    warning = None
    if not re.search(r'<[a-zA-Z][^>]*>', raw_html):
        warning = 'Input did not contain standard HTML tags; analyzed as plain text inside a document body.'

    soup = BeautifulSoup(raw_html, 'html.parser')
    return {
        'valid': True,
        'soup': soup,
        'warning': warning
    }
