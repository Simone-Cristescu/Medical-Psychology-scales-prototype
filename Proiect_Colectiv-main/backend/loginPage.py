from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Allow requests from frontend

# Hardcoded test credentials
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

if __name__ == '__main__':
    app.run(debug=True)