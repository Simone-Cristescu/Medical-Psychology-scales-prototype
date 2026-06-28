# Medical Psychology Scales Prototype

University project for the development of a prototype web application that enables the creation of medical psychology scales for measuring patient well-being.

**Programming Languages:**
- JavaScript (Frontend) & Python (Backend)

**Main Libraries:**
- React.js & Node.js

**Database:**
- MongoDB Atlas

**Development Environment:**
- Visual Studio Code


## General Application Flow

- The user accesses the frontend and is redirected to the questionnaire list page (SurveyListPage.js), where a request is sent to the backend to retrieve the list of surveys.

- The user can search for a questionnaire by name and, if selected, is redirected to the survey details page (SurveyDetails.js). Alternatively, they can choose to create a new questionnaire, which leads to the survey creation page (CreateSurveyPage.js).

- On the details page, information about the questionnaire is displayed. Stored responses can be exported as a .csv file, and there is also a link to the survey completion page (FillSurveyPage.js).


## Key Platform Features

### 1. Scale Configuration
- Visual interface where researchers can create questionnaires implementing the desired measurement scales
- Ability to define conditional logic between items
- Definition of scoring rules for automatic interpretation of results

### 2. Questionnaire Completion and Management
- Participants can access questionnaires via a link
- Validation and enforcement of response constraints (required fields, response limits)
- Saving completed questionnaires

### 3. Data Storage and Protection
- Support for local databases (PostgreSQL) or cloud storage (MongoDB Atlas)
- AES-256 encryption for sensitive data and personal user information
- Storage of completed data in export-compatible formats (.csv, .sav, .rds)

### 4. Advanced Statistical Validation of Stored Data
- Automatic calculation of Cronbach’s alpha coefficient
- Support for Exploratory Factor Analysis (EFA) and Confirmatory Factor Analysis (CFA)
- Automatic report generation
