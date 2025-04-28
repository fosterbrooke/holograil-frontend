import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import reportWebVitals from './reportWebVitals';
import AppWrapper from './App';
import { Provider } from 'react-redux';
import store from './redux/store';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { BrowserRouter as Router } from 'react-router-dom';
import ReactGA from 'react-ga4';
import { ToastContainer } from 'react-toastify';

ReactGA.initialize(import.meta.env.VITE_GTAG_ID);

ReactGA.send({
  hitType: 'pageview',
  page: window.location.pathname,
});

// Ensure that the root element is of type HTMLElement
const rootElement = document.getElementById('root') as HTMLElement;

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppWrapper />
      </Router>
      <SpeedInsights />
    </Provider>
    <ToastContainer />
  </React.StrictMode>
);

// Call reportWebVitals to measure performance
reportWebVitals();
