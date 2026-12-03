from flask import Flask, render_template, request, jsonify
from scanner import validate_and_parse_html
from accessibility import run_all_accessibility_checks
from scoring import calculate_accessibility_score
from demo import get_before_after_demo_data

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 2 * 1024 * 1024
ALLOWED_EXTENSIONS = {'html', 'htm'}


def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/', methods=['GET'])
def index():
    return render_template('index.html')


@app.route('/api/scan', methods=['POST'])
def scan_html():
    html_content = ''

    if 'file' in request.files:
        uploaded_file = request.files['file']
        if not uploaded_file or uploaded_file.filename == '':
            return jsonify({'error': 'No file selected for upload.'}), 400
        if not allowed_file(uploaded_file.filename):
            return jsonify({'error': 'Invalid file type. Only .html and .htm files are allowed.'}), 400
        html_content = uploaded_file.read().decode('utf-8', errors='replace')
    else:
        payload = request.get_json(silent=True) or {}
        html_content = payload.get('html', '')

    validation = validate_and_parse_html(html_content)
    if not validation['valid']:
        return jsonify({'error': validation['error']}), 400

    findings = run_all_accessibility_checks(validation['soup'], html_content)
    score_report = calculate_accessibility_score(findings)

    return jsonify({
        'score_report': score_report,
        'issues': findings['issues'],
        'passed_checks': findings['passed_checks'],
        'categories': findings['categories'],
        'heading_outline': findings['heading_outline'],
        'warning': validation.get('warning')
    })


@app.route('/api/demo', methods=['GET'])
def demo_comparison():
    return jsonify(get_before_after_demo_data())


if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
