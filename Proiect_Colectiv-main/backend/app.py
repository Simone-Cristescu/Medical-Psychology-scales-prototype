from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
from pymongo.mongo_client import MongoClient
from pymongo.server_api import ServerApi

import csv
from io import StringIO
from flask import Response

app = Flask(__name__)
CORS(app)

# MongoDB Atlas connection
uri = "mongodb+srv://andreipurle04:talos@box.ztf2q4z.mongodb.net/?retryWrites=true&w=majority&appName=Box"
client = MongoClient(uri, server_api=ServerApi('1'))
db = client["PC"]  # You can change 'PC' to your preferred database name

try:
    client.admin.command('ping')
    print("Pinged your deployment. You successfully connected to MongoDB!")
except Exception as e:
    print(e)

# --- Login Endpoint ---
VALID_EMAIL = "admin@example.com"
VALID_PASSWORD = "admin123"

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    if email == VALID_EMAIL and password == VALID_PASSWORD:
        return jsonify({"token": "fake-jwt-token"}), 200
    else:
        return jsonify({"message": "Invalid credentials"}), 401
#--- Survey Endpoint ---
import hashlib
import smtplib
from email.message import EmailMessage

def calculate_score(form, answers):
    formula = form.get("scoring_formula", {})
    formula_type = formula.get("type", "sum")

    if formula_type == "sum":
        return sum(int(val) for val in answers.values())

    elif formula_type == "reverse_sum":
        normal = formula.get("normal", [])
        reverse = formula.get("reverse", [])
        max_option = formula.get("max_option", 4)
        score = 0
        for idx_str, val in answers.items():
            idx = int(idx_str)
            v = int(val)
            if idx in reverse:
                v = max_option + 1 - v
            score += v
        return score

    elif formula_type == "sum_times":
        multiplier = formula.get("multiplier", 1)
        return sum(int(val) for val in answers.values()) * multiplier

    elif formula_type == "complex":
        vals = [int(val) for val in answers.values()]
        if not vals:
            return 0
        s = sum(vals)
        score = (((s / 6) - 1) / 3) * 100
        score = abs(score)
        return 100 - score

    return None

@app.route('/api/surveys/submit', methods=['POST'])
def submit_survey():
    data = request.json
    print("Survey Submission Received:")
    print(f"Survey ID: {data.get('surveyId')}")
    print(f"User Info: {data.get('user')}")
    print(f"Answers: {data.get('answers')}")
    print(f"Submitted at: {datetime.now().isoformat()}")

    def hash_string(s):
        return hashlib.sha256(s.encode('utf-8')).hexdigest()

    raw_user = data.get('user', {})
    consent = data.get('consent', {})
    follow_up = bool(consent.get('followUp'))
    survey_id = data.get('surveyId')
    survey = db.surveys.find_one({"survey_id": survey_id})
    if not survey:
        return jsonify({"error": "Survey not found"}), 404

    # Calculate scores for each form in the survey
    form_ids = survey.get('form_ids', [])
    forms = list(db.forms.find({ 'form_id': { '$in': form_ids } }))
    answers = data.get('answers', {})
    form_scores = {}
    for form in forms:
        # Collect answers for this form (by question key prefix)
        form_id = form.get('form_id')
        form_answers = {k.split('-', 1)[1]: v for k, v in answers.items() if k.startswith(form_id + '-')}
        score = calculate_score(form, form_answers)
        form_scores[form_id] = score
    total_score = sum(score for score in form_scores.values() if score is not None)

    creator_email = survey.get("creator_email")
    # If follow-up is requested, send an email with patient data and answers
    if follow_up:
        try:
            msg = EmailMessage()
            msg["Subject"] = f"New Follow-Up Request: {raw_user.get('name', 'Unknown')}"
            msg["From"] = "proiectcolectiv925@gmail.com"
            msg["To"] = creator_email    # Change this

            body = f"""New patient has requested follow-up:\n
Name: {raw_user.get('name', '')}
Email: {raw_user.get('email', '')}
Phone: {raw_user.get('phone', '')}
CNP: {raw_user.get('cnp', '')}
Age: {raw_user.get('age', '')}
Sex: {raw_user.get('sex', '')}
Height: {raw_user.get('height', '')}
Weight: {raw_user.get('weight', '')}

Answers:
"""
            for q, a in data.get("answers", {}).items():
                body += f"- {q}: {a}\n"
            body += "\nScores by form:\n"
            for form in forms:
                form_id = form.get('form_id')
                form_name = form.get('form_name', form_id)
                score = form_scores.get(form_id, '')
                body += f"- {form_name}: {score}\n"
            # Add total survey score
            body += f"\nTotal survey score: {total_score}\n"

            msg.set_content(body)

            # Setup SMTP server (example for Gmail)
            with smtplib.SMTP_SSL('smtp.gmail.com', 465) as smtp:
                smtp.login("proiectcolectiv925@gmail.com", "jxac tyql cqvv mfpm")
                smtp.send_message(msg)

            print("Follow-up email sent successfully.")
        except Exception as e:
            print("Failed to send email:", e)

    # Save data as hashed after email is sent
    user_to_save = {
        "email": hash_string(raw_user.get('email', '')),
        "name": hash_string(raw_user.get('name', '')),
        "phone": hash_string(raw_user.get('phone', '')),
        "cnp": hash_string(raw_user.get('cnp', '')),
        "age": raw_user.get('age', ''),
        "sex": raw_user.get('sex', ''),
        "height": raw_user.get('height', ''),
        "weight": raw_user.get('weight', '')
    }

    submission = {
        "surveyId": data.get('surveyId'),
        "user": user_to_save,
        "answers": data.get('answers'),
        "form_scores": form_scores,
        "total_score": total_score,
        "consent": {
            "followUp": follow_up
        },
        "submitted_at": datetime.now().isoformat()
    }
    db.submissions.insert_one(submission)

    return jsonify({"message": "Survey submitted successfully!"}), 200




# --- Create Survey Endpoint ---
@app.route('/api/surveys/create', methods=['POST'])
def create_survey():
    data = request.json
    # Expected: { "title": ..., "scaleIds": [...] }
    if not data.get("title") or not data.get("scaleIds"):
        return jsonify({"error": "Missing title or scales"}), 400

    from uuid import uuid4
    survey_id = str(uuid4())

    survey_doc = {
        "survey_id": survey_id,
        "title": data["title"],
        "creator_email": data["creatorEmail"],
        "form_ids": data["scaleIds"]  # List of form_ids included in this survey
    }
    db.surveys.insert_one(survey_doc)
    return jsonify({"message": "Survey created successfully!", "survey_id": survey_id}), 201

# --- Form Endpoint ---
@app.route('/api/forms/<form_id>', methods=['GET'])
def get_form(form_id):
    form = db.forms.find_one({"form_id": form_id}, {"_id": 0, "form_id": 1, "form_name": 1, "questions": 1, "text": 1})
    if not form:
        return jsonify({"error": "Form not found"}), 404
    return jsonify(form)

# --- List All Forms Endpoint ---
@app.route('/api/forms', methods=['GET'])
def list_forms():
    forms = list(db.forms.find({}, {"_id": 0, "form_id": 1, "form_name": 1, "questions": 1, "text": 1}))
    return jsonify(forms)
# --- List All Surveys Endpoint ---
@app.route('/api/surveys', methods=['GET'])
def list_surveys():
    surveys = list(db.surveys.find({}, {"_id": 0, "survey_id": 1, "title": 1, "form_ids": 1}))
    return jsonify(surveys)

# --- Get Survey Structure Endpoint ---
@app.route('/api/surveys/<survey_id>/structure', methods=['GET'])
def get_survey_structure(survey_id):
    survey = db.surveys.find_one({ 'survey_id': survey_id })

    if not survey:
        return jsonify({ 'error': 'Survey not found' }), 404

    form_ids = survey.get('form_ids', [])
    forms = list(db.forms.find({ 'form_id': { '$in': form_ids } }))

    # Optional: sanitize ObjectId
    for form in forms:
        form['_id'] = str(form['_id'])
        if 'text' not in form:
            form['text'] = ''

    return jsonify({
        'title': survey.get('title', 'Untitled Survey'),
        'survey_id': survey_id,
        'forms': forms
    })

# --- Get Form by ID Endpoint for FillSurveyPage ---
@app.route('/api/surveys/<survey_id>/fill', methods=['GET'])
def get_survey_fill_data(survey_id):
    survey = db.surveys.find_one({ 'survey_id': survey_id })
    if not survey:
        return jsonify({ 'error': 'Survey not found' }), 404

    form_ids = survey.get('form_ids', [])
    forms = list(db.forms.find({ 'form_id': { '$in': form_ids } }))

    for form in forms:
        form['_id'] = str(form['_id'])
        if 'text' not in form:
            form['text'] = ''

    return jsonify({
        'survey_id': survey_id,
        'title': survey.get('title', ''),
        'forms': forms
    }), 200

# --- Export Survey Submissions as CSV Endpoint ---
@app.route('/api/surveys/<survey_id>/export', methods=['GET'])
def export_survey_csv(survey_id):
    submissions = list(db.submissions.find({"surveyId": survey_id,"consent.followUp":True}))
    if not submissions:
        return Response("No submissions found", mimetype='text/plain'), 404

    output = StringIO()
    writer = csv.writer(output)

    # Extract all possible question keys from all answers
    all_question_keys = sorted({k for sub in submissions for k in sub["answers"].keys()})

    # Header
    headers = ["age", "sex", "height", "weight"] + all_question_keys
    writer.writerow(headers)

    # Rows
    for sub in submissions:
        user = sub["user"]
        row = [
            user.get("age", ""),
            user.get("sex", ""),
            user.get("height", ""),
            user.get("weight", ""),
        ]
        row += [sub["answers"].get(qk, "") for qk in all_question_keys]
        writer.writerow(row)

    output.seek(0)
    return Response(output.getvalue(), mimetype='text/csv',
                    headers={"Content-Disposition": f"attachment; filename=survey_{survey_id}_export.csv"})

if __name__ == '__main__':
    app.run(debug=True)