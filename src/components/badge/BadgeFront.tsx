import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { FiMail } from "react-icons/fi";
import { badgeConfig } from "../../config/badgeConfig";
import "../../styles/badge.css";

export default function BadgeFront() {
  return (
    <div className="badge-front">
      <div className="badge-content">

        <div className="badge-slot" />

        <div className="profile-ring">
          <img
            src={badgeConfig.profileImage}
            alt={badgeConfig.name}
            className="badge-profile-image"
          />
        </div>

        <div className="badge-role">
          <span />
          <p>{badgeConfig.role}</p>
          <span />
        </div>

        <h1 className="badge-name">
          {badgeConfig.name}
        </h1>

        <div className="badge-socials">
          <a
            href={badgeConfig.socialLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <FaGithub />
          </a>

          <a
            href={badgeConfig.socialLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <FaLinkedinIn />
          </a>

          <button
            type="button"
            disabled={!badgeConfig.socialLinks.email}
            aria-label="Email"
            onClick={() => {
              window.location.href =
                `mailto:${badgeConfig.socialLinks.email}`;
            }}
          >
            <FiMail />
          </button>
        </div>

        <div className="badge-decoration" />

      </div>
    </div>
  );
}
