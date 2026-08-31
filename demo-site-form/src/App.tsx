import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Contact from './pages/Contact';
import Survey from './pages/Survey';
import SurveySubmit from './pages/SurveySubmit';
import CheckBalance from './pages/CheckBalance';
import ApplyLoan from './pages/ApplyLoan';
import TransferFunds from './pages/TransferFunds';
import OpenAccount from './pages/OpenAccount';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/survey" element={<Survey />} />
          <Route path="/survey/submit" element={<SurveySubmit />} />
          <Route path="/check-balance" element={<CheckBalance />} />
          <Route path="/apply-loan" element={<ApplyLoan />} />
          <Route path="/transfer" element={<TransferFunds />} />
          <Route path="/open-account" element={<OpenAccount />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
