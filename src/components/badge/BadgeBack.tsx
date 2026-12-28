import { FaLinkedin } from "react-icons/fa";
import { badgeConfig } from "../../config/badgeConfig";
import LinkedInQR from "./LinkedInQR";
import "../../styles/badge.css";

export default function BadgeBack() {
  return (
    <div className="badge-back">
      <div className="badge-back-content">

        <div className="badge-slot" />

        <div className="linkedin-logo">
          <FaLinkedin />
        </div>

        <h2 className="connect-title">
          Let's Connect
        </h2>

        <div className="qr-frame">
          <LinkedInQR />
        </div>

        <p className="scan-text">
          SCAN TO CONNECT
        </p>

        <h3 className="back-name">
          {badgeConfig.name}
        </h3>

        <a
          className="linkedin-url"
          href={badgeConfig.socialLinks.linkedin}
          target="_blank"
          rel="noopener noreferrer"
        >
          linkedin.com/in/dehemiwijesuriya
        </a>

        <div className="badge-decoration" />

      </div>
    </div>
  );
}
