import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CreateSurvey.css';

const CreateSurvey = () => {
  // stare pentru titlul sondajului
  const [title, setTitle] = useState('');
  // stare pentru email-ul creatorului sondajului
  const [email, setEmail] = useState('');
  // stare pentru scările disponibile care pot fi adaugate in sondaj
  const [availableScales, setAvailableScales] = useState([]);
  // stare pentru scările selectate efectiv in sondajul creat
  const [selectedScales, setSelectedScales] = useState([]);
  // stare pentru scalea selectata momentan in dropdown
  const [selectedScaleId, setSelectedScaleId] = useState('');
  // stare pentru mesaje de eroare care pot aparea
  const [error, setError] = useState('');

  // useEffect pentru incarcare scale disponibile la montarea componentei
  useEffect(() => {
    axios.get('http://localhost:5000/api/forms')
      .then(res => setAvailableScales(res.data)) // seteaza scalele disponibile din raspunsul API-ului
      .catch(err => {
        setError('Failed to load available scales'); // afiseaza eroare daca nu se pot incarca scalele
        console.error(err);
      });
  }, []);

  // functie pentru adaugarea unei scale selectate in lista de scale din sondaj
  const addScale = async () => {
    // limita max 5 scale selectate
    if (selectedScales.length >= 5) {
      setError('You can select a maximum of 5 scales');
      return;
    }
    // nu adauga daca nu e nimic selectat sau scalea este deja adaugata
    if (!selectedScaleId || selectedScales.find(s => s.form_id === selectedScaleId)) return;

    try {
      // cerere pentru detaliile scalei selectate
      const res = await axios.get(`http://localhost:5000/api/forms/${selectedScaleId}`);
      // adauga scalea la lista de scale selectate
      setSelectedScales([...selectedScales, res.data]);
      // reseteaza dropdown-ul
      setSelectedScaleId('');
      // reseteaza eroarea daca era setata
      setError('');
    } catch (err) {
      setError('Failed to load form data'); // eroare daca nu se poate incarca detaliul scalei
      console.error(err);
    }
  };

  // functie pentru eliminarea unei scale din lista de scale selectate
  const removeScale = (form_id) => {
    // filtreaza lista pentru a elimina scalea cu id-ul respectiv
    setSelectedScales(selectedScales.filter(s => s.form_id !== form_id));
    // reseteaza eventualele erori
    setError('');
  };

  // functie apelata la trimiterea formularului
  const handleSubmit = async (e) => {
    e.preventDefault(); // previne comportamentul default de submit (refresh)

    // validari simple: titlu si email obligatorii
    if (!title || !email) {
      setError('Survey title and creator email are required');
      return;
    }
    // verifica daca macar o scale este selectata
    if (selectedScales.length === 0) {
      setError('Select at least one scale');
      return;
    }

    // construieste payload-ul pentru API
    const payload = {
      title,
      creatorEmail: email,
      scaleIds: selectedScales.map(s => s.form_id) // trimite doar id-urile scalelor
    };

    try {
      // trimite cererea POST catre backend pentru creare sondaj
      await axios.post('http://localhost:5000/api/surveys/create', payload);
      alert('Survey created successfully!');
    } catch (err) {
      console.error('Error creating survey:', err);
      alert('Error creating survey.');
    }
  };

  return (
    <div className="create-survey-container">
      <h2>Create New Survey</h2>
      {/* afiseaza eroarea daca exista */}
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Survey Title:</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)} // actualizeaza titlul la tastare
        />

        <label>Creator Email:</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)} // actualizeaza email-ul la tastare
        />

        <h3>Selected Scales:</h3>
        {/* afiseaza mesaj daca nu exista scale selectate */}
        {selectedScales.length === 0 && <p>No scales selected.</p>}
        <ul className="selected-scales">
          {selectedScales.map(scale => (
            <li key={scale.form_id} className="scale-preview-item">
              {/* buton pentru stergerea scalei */}
              <button
                type="button"
                className="remove-btn-corner"
                onClick={() => removeScale(scale.form_id)}
                title="Remove scale"
              >
                ✖
              </button>
              <div className="scale-header">
                <strong>{scale.form_name}</strong> ({scale.questions?.length || 0} questions)
              </div>
              {/* descriere optionala a scalei */}
              {scale.text && <p className="scale-description">{scale.text}</p>}
              <ul className="question-preview-list">
                {/* afiseaza fiecare intrebare din scalea selectata */}
                {scale.questions?.map((q, idx) => (
                  <li key={idx}>{q.question} ({q.options_count} options)</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="scale-selector">
          <label>Add a Scale:</label>
          <select
            value={selectedScaleId}
            onChange={(e) => setSelectedScaleId(e.target.value)} // actualizeaza scalea selectata in dropdown
          >
            <option value="">-- Select a scale --</option>
            {/* afiseaza optiunile disponibile in dropdown */}
            {availableScales.map(scale => (
              <option key={scale.form_id} value={scale.form_id}>
                {scale.form_name} ({scale.questions ? scale.questions.length : 0} questions)
              </option>
            ))}
          </select>
          {/* buton pentru adaugarea scalei selectate */}
          <button type="button" onClick={addScale} style={{ marginTop: '10px' }}>Add Scale</button>
        </div>

        {/* butonul de trimitere a formularului */}
        <button type="submit">Create Survey</button>
      </form>
    </div>
  );
};

export default CreateSurvey;
