import BadgeFront from "./components/badge/BadgeFront";
import LinkedInQR from "./components/badge/LinkedInQR";
import "./App.css";

function App() {
  return (
    <main
      className="app-container"
      style={{
        gap: "40px",
        flexWrap: "wrap",
      }}
    >
      <BadgeFront />

      <div>
        <h2>LinkedIn QR Code</h2>
        <LinkedInQR />
      </div>
    </main>
  );
}

export default App;
