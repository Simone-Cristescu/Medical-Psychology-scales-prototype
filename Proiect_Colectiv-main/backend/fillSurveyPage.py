from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Mock survey questions for survey ID = 1
mock_questions = {
    1: [
        {"id": 101, "text": "How severe is your fatigue?", "type": "severity"},
        {"id": 102, "text": "Did you sleep well last night?", "type": "boolean"},
        {"id": 103, "text": "Do you have nausea?", "type": "boolean"},
        {"id": 104, "text": "Rate your overall pain level.", "type": "severity"},
    ]
}

# GET /api/surveys/<id>/questions
@app.route('/api/surveys/<int:survey_id>/questions', methods=['GET'])
def get_survey_questions(survey_id):
    questions = mock_questions.get(survey_id)
    if not questions:
        return jsonify({"error": "Survey not found"}), 404
    return jsonify(questions)

# POST /api/surveys/submit
@app.route('/api/surveys/submit', methods=['POST'])
def submit_survey():
    data = request.json
    print("Survey Submission Received:")
    print(f"Survey ID: {data.get('surveyId')}")
    print(f"User Info: {data.get('user')}")
    print(f"Answers: {data.get('answers')}")
    print(f"Submitted at: {datetime.now().isoformat()}")

    return jsonify({"message": "Survey submitted successfully!"}), 200

if __name__ == '__main__':
    app.run(debug=True)
