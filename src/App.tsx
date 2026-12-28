import BadgeFront from "./components/badge/BadgeFront";
import BadgeBack from "./components/badge/BadgeBack";
import "./App.css";

function App() {
  return (
    <main className="app-container">

      <section className="badge-preview">
        <div className="preview-item">
          <h2>Front Side</h2>
          <BadgeFront />
        </div>

        <div className="preview-item">
          <h2>Back Side</h2>
          <BadgeBack />
        </div>
      </section>

    </main>
  );
}

export default App;
