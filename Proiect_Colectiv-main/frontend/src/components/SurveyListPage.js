import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './SurveyListPage.css';

const SurveyListPage = () => {
  // stare pentru lista de sondaje
  const [surveys, setSurveys] = useState([]);
  // stare pentru textul din bara de cautare
  const [searchQuery, setSearchQuery] = useState('');
  // hook pentru navigare programatica
  const navigate = useNavigate();

  // useEffect va folosi comanda GET catre backend pentru a obtine lista de sondaje
  useEffect(() => {
    axios.get('http://localhost:5000/api/surveys')
      .then(res => setSurveys(res.data)) // actualizeaza starea cu sondajele primite
      .catch(err => console.error('Failed to load surveys:', err)); // afiseaza eroare in consola daca esueaza
  }, []);

  // filtreaza sondajele dupa titlu folosind textul din bara de cautare
  const filteredSurveys = surveys.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="survey-list-container">
      <div className="survey-header">
        <h2>Surveys</h2>
        {/* buton pentru adaugarea unui sondaj nou, navigheaza catre pagina de creare */}
        <button className="add-btn" onClick={() => navigate('/create')}>+ Add New Survey</button>
      </div>

      {/* input pentru cautare */}
      <input
        type="text"
        placeholder="Search surveys..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)} // actualizeaza textul cautarii la fiecare tasta apasata
        className="search-bar"
      />

      <div className="survey-buttons">
        {/* afiseaza mesaj daca nu sunt sondaje gasite dupa filtrare */}
        {filteredSurveys.length === 0 && <p>No surveys found.</p>}
        {/* afiseaza butoane pentru fiecare sondaj gasit */}
        {filteredSurveys.map(survey => (
          <button
            key={survey.id} // cheia unica pentru fiecare element din lista
            className="survey-btn"
            onClick={() => navigate(`/survey/${survey.survey_id}/details`)} // navigheaza la detaliile sondajului selectat
          >
            {survey.title}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SurveyListPage;
