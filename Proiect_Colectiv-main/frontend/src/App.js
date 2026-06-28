import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
//import LoginPage  from './components/LoginPage';
//import SurveyListPage from './components/SurveyListPage'; // Assuming you have a SurveyList component
import LoginPage from './components/LoginPage';
import SurveyListPage from './components/SurveyListPage';
import SurveyDetails from './components/SurveyDetails';
import CreateSurvey from './components/CreateSurvey';
import FillSurveyPage from './components/FillSurveyPage';


function App() {
  return (
    <Router>
      <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<SurveyListPage />} />
          <Route path="/survey/:id/details" element={<SurveyDetails />} />
          <Route path="/create" element={<CreateSurvey />} />
          <Route path="/survey/:id/fill" element={<FillSurveyPage />} />
          {/* Add more routes as needed */}
        
        

      </Routes>
    </Router>
  );
}

export default App;