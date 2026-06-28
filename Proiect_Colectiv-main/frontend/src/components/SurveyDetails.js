import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './SurveyDetails.css';

const SurveyDetails = () => {
  // extrage parametrul 'id' din URL
  const { id } = useParams();
  // stare pentru titlul sondajului
  const [surveyTitle, setSurveyTitle] = useState('');
  // stare pentru scările/forme din sondaj
  const [scales, setScales] = useState([]);
  // stare pentru loading (incarcare)
  const [loading, setLoading] = useState(true);

  // incarcare structura sondajului la montarea componentei sau la schimbarea id-ului
  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/surveys/${id}/structure`)
      .then((res) => {
        setSurveyTitle(res.data.title); // seteaza titlul sondajului
        setScales(res.data.forms); // seteaza scările/forme din sondaj
      })
      .catch((err) => console.error('Failed to load survey structure:', err))
      .finally(() => setLoading(false)); // opreste loading-ul indiferent de rezultat
  }, [id]);

  // link-ul public de completare a sondajului
  const publicLink = `${window.location.origin}/survey/${id}/fill`;

  // functie pentru exportul datelor sondajului in CSV
  const handleExportCSV = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/surveys/${id}/export`, {
        responseType: 'blob', // asteapta un blob (fisier binar)
      });

      // creeaza un blob cu tipul text/csv din raspuns
      const blob = new Blob([res.data], { type: 'text/csv' });
      // creeaza un URL temporar pentru blob
      const url = window.URL.createObjectURL(blob);

      // creeaza un element <a> pentru descarcare
      const a = document.createElement('a');
      a.href = url;
      a.download = `survey_${id}_submissions.csv`; // numele fisierului descarcat
      a.click(); // simuleaza click-ul pentru descarcare
      window.URL.revokeObjectURL(url); // curata URL-ul temporar
    } catch (err) {
      console.error('Failed to export CSV:', err);
      alert('Could not export survey data.');
    }
  };

  return (
    <div className="survey-details-container">
      <h2>Survey Details</h2>

      {/* Afiseaza titlul sondajului deasupra ID-ului */}
      <p><strong>Survey Title:</strong> {surveyTitle}</p>
      <p><strong>Survey ID:</strong> {id}</p>

      {/* Afiseaza link-ul public de completare a sondajului */}
      <p>
        <strong>Shareable Link:</strong>{' '}
        <a href={publicLink} target="_blank" rel="noopener noreferrer">
          {publicLink}
        </a>
      </p>

      {/* Buton pentru exportul raspunsurilor in CSV */}
      <button onClick={handleExportCSV}>Export Answers to CSV</button>

      {/* Afiseaza mesaj de incarcare sau lista de scări */}
      {loading ? (
        <p>Loading survey structure...</p>
      ) : (
        <div className="scales-list">
          {scales.map((scale) => (
            <div key={scale.form_id} className="scale-block">
              <h3>{scale.form_name}</h3>

              {/* Afiseaza textul descriptiv al scalei daca exista */}
              {scale.text && (
                <div className="form-text">
                  <strong>{scale.text}</strong>
                  <br />
                  <br />
                </div>
              )}

              {/* Afiseaza intrebarile scalei */}
              {scale.questions.map((q, index) => (
                <div key={index} className="question-item">
                  <strong>{q.question}</strong>
                  <span className="type-label">(Options: {q.options_count})</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SurveyDetails;
