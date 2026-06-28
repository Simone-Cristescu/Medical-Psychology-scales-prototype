import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './FillSurveyPage.css';

const FillSurveyPage = () => {
  // preia parametrul "id" din URL (id-ul sondajului)
  const { id } = useParams();

  // stare pentru informatiile utilizatorului (formular user)
  const [userInfo, setUserInfo] = useState({
    name: '',
    phone: '',
    email: '',
    cnp: '',
    age: '',
    sex: '',
    height: '',
    weight: ''
  });

  // stare pentru sondajul incarcat (titlu, descriere etc.)
  const [survey, setSurvey] = useState(null);

  // stare pentru formele/scarile din sondaj (liste de intrebari)
  const [forms, setForms] = useState([]);

  // stare pentru raspunsurile completate (cheie: intrebare, valoare: raspuns)
  const [answers, setAnswers] = useState({});

  // stare pentru afisarea mesajului de incarcare
  const [loading, setLoading] = useState(true);

  // stare pentru validarea campurilor formularului (erori)
  const [validationErrors, setValidationErrors] = useState({});

  // stare pentru consimtamantul utilizatorului (checkbox-uri)
  const [consent, setConsent] = useState({
    followUp: false,
    statistics: false,
  });

  // la montarea componentei, se face request pentru a prelua structura sondajului
  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/surveys/${id}/fill`) // cere datele sondajului dupa id
      .then((res) => {
        setSurvey(res.data); // seteaza datele sondajului (titlu, descriere)
        setForms(res.data.forms); // seteaza formele (scările/intrebările sondajului)
      })
      .catch((err) => {
        console.error("Failed to load survey:", err); // eroare la incarcare
      })
      .finally(() => {
        setLoading(false); // opreste loading-ul indiferent de rezultat
      });
  }, [id]);

  // functie ce actualizeaza starea userInfo la schimbarea inputurilor
  const handleUserInfoChange = (e) => {
    setUserInfo({ ...userInfo, [e.target.name]: e.target.value });
  };

  // functie ce actualizeaza raspunsurile la intrebarile sondajului
  const handleAnswerChange = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  // functie ce actualizeaza consimtamantul utilizatorului (checkbox-uri)
  const handleConsentChange = (e) => {
    const { name, checked } = e.target;
    setConsent({ ...consent, [name]: checked });
  };

  // functie apelata la submit-ul formularului
  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = {};

    // validare numar de telefon: trebuie sa inceapa cu 07 si sa aiba 10 cifre
    if (!/^07[0-9]{8}$/.test(userInfo.phone)) {
      errors.phone = 'Phone number must be 10 digits and start with 07';
    }

    // validare email - format simplu
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userInfo.email)) {
      errors.email = 'Invalid email format';
    }

    // validare CNP - 13 cifre, prima cifra intre 1 si 8
    if (!/^[1-8][0-9]{12}$/.test(userInfo.cnp)) {
      errors.cnp = 'CNP must be 13 digits and start with 1–8';
    }

    // seteaza erorile pentru afisare
    setValidationErrors(errors);

    // daca exista erori, nu trimite formularul
    if (Object.keys(errors).length > 0) {
      return;
    }

    // datele care vor fi trimise catre backend
    const payload = {
      surveyId: id,
      user: userInfo,
      answers: answers,
      consent: consent,
    };

    try {
      // trimite datele completate catre server
      await axios.post('http://localhost:5000/api/surveys/submit', payload);
      alert('Survey submitted successfully!');
      window.close(); // inchide fereastra/tab-ul dupa trimitere
    } catch (err) {
      console.error('Submission failed:', err);
      alert('Failed to submit survey.');
    }
  };

  // afiseaza mesaj de incarcare daca sondajul nu e gata
  if (loading) return <div>Loading...</div>;
  // afiseaza mesaj daca nu s-a gasit sondajul sau nu are forme
  if (!survey || forms.length === 0) return <div>Survey not found.</div>;

  return (
    <div className="survey-fill-container">
      <h2>{survey.title}</h2>

      <form onSubmit={handleSubmit}>
        {/* Sectiunea informatii utilizator */}
        <div className="user-info">
          <label>Name:</label>
          <input
            type="text"
            name="name"
            required
            value={userInfo.name}
            onChange={handleUserInfoChange}
          />

          <label>Phone:</label>
          <input
            type="tel"
            name="phone"
            required
            value={userInfo.phone}
            onChange={handleUserInfoChange}
          />
          {/* Afiseaza mesajul de eroare la telefon */}
          {validationErrors.phone && <p className="error">{validationErrors.phone}</p>}

          <label>Email:</label>
          <input
            type="email"
            name="email"
            required
            value={userInfo.email}
            onChange={handleUserInfoChange}
          />
          {/* Afiseaza mesajul de eroare la email */}
          {validationErrors.email && <p className="error">{validationErrors.email}</p>}

          <label>CNP:</label>
          <input
            type="text"
            name="cnp"
            required
            value={userInfo.cnp}
            onChange={handleUserInfoChange}
          />
          {/* Afiseaza mesajul de eroare la CNP */}
          {validationErrors.cnp && <p className="error">{validationErrors.cnp}</p>}

          <label>Age:</label>
          <input
            type="number"
            name="age"
            min="0"
            required
            value={userInfo.age}
            onChange={handleUserInfoChange}
          />

          <label>Sex:</label>
          <select
            name="sex"
            required
            value={userInfo.sex}
            onChange={handleUserInfoChange}
          >
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <br />

          <label>Height (cm):</label>
          <input
            type="number"
            name="height"
            min="0"
            required
            value={userInfo.height}
            onChange={handleUserInfoChange}
          />

          <label>Weight (kg):</label>
          <input
            type="number"
            name="weight"
            min="0"
            required
            value={userInfo.weight}
            onChange={handleUserInfoChange}
          />
        </div>

        {/* Sectiunea cu formularele si intrebarile sondajului */}
        {forms.map((form) => (
          <div key={form.form_id} className="form-section">
            <h3>{form.form_name}</h3>
            {/* descriere optionala a formularului */}
            {form.text && <p className="form-description">{form.text}</p>}
            {/* afiseaza intrebarile cu optiuni */}
            {form.questions.map((q, idx) => {
              // cheia unica a intrebarii, pentru identificare in answers
              const questionKey = `${form.form_id}-${idx}`;
              return (
                <div key={questionKey} className="question-block">
                  <label>{q.question}</label>
                  <div className="scale-options">
                    {/* creeaza optiunile radio pentru raspuns */}
                    {[...Array(q.options_count)].map((_, i) => (
                      <label key={i}>
                        <input
                          type="radio"
                          name={questionKey}
                          value={i + 1}
                          checked={answers[questionKey] === String(i + 1)}
                          onChange={(e) => handleAnswerChange(questionKey, e.target.value)}
                          required
                        />
                        {i + 1}
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* Sectiunea consimtamant - checkbox-uri */}
        <div className="consent-section">
          <label>
            <input
              type="checkbox"
              name="followUp"
              checked={consent.followUp}
              onChange={handleConsentChange}
            />
            I agree to be contacted for medical follow-up.
          </label>
          <br />
          <label>
            <input
              type="checkbox"
              name="statistics"
              checked={consent.statistics}
              onChange={handleConsentChange}
            />
            I allow my data to be used in general studies and statistical analyses.
          </label>
        </div>

        {/* Butonul pentru trimiterea formularului */}
        <button type="submit">Submit Survey</button>
      </form>
    </div>
  );
};

export default FillSurveyPage;
