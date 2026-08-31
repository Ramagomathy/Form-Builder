import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import './App.css';
import { store } from './store/store';
import { FormProvider } from './context/FormContext';
import TopNavigation from './components/TopNavigation';
import Builder from './pages/Builder';
import Preview from './pages/Preview';
import Embedded from './pages/Embedded';
import Submissions from './pages/Submissions';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import FormEntryPage from './FormBuilder/FormEntryPage';

function App() {
  return (
    <Provider store={store}>
      <FormProvider>
        <Router>
          <div className="app-container">
            <TopNavigation />
            <Routes>
              {/* <Route path="/" element={<Navigate to="/builder" replace />} /> */}
          <Route path="/" element={<FormEntryPage />} />
              <Route path="/builder" element={<Builder />} />
              <Route path="/preview" element={<Preview />} />
              <Route path="/embedded" element={<Embedded />} />
              <Route path="/submissions" element={<Submissions />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>
        </Router>
      </FormProvider>
    </Provider>
  );
}

export default App;
