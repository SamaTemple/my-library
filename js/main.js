// Mount the React app

const App = window.App;

function mountApp() {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;
  if (window.ReactDOM && typeof window.ReactDOM.createRoot === 'function') {
    window.ReactDOM.createRoot(rootEl).render(<App />);
  } else {
    setTimeout(mountApp, 50);
  }
}
mountApp();
