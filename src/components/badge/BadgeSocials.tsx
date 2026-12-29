import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { FiMail } from "react-icons/fi";
import { badgeConfig } from "../../config/badgeConfig";

export default function BadgeSocials() {
  return (
    <div className="badge-socials">
      <a
        href={badgeConfig.socialLinks.github}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit GitHub"
      >
        <span aria-hidden="true"><FaGithub /></span>
      </a>

      <a
        href={badgeConfig.socialLinks.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Connect on LinkedIn"
      >
        <span aria-hidden="true"><FaLinkedinIn /></span>
      </a>

      <a
        href={`mailto:${badgeConfig.socialLinks.email}`}
        aria-label="Send me an Email"
      >
        <span aria-hidden="true"><FiMail /></span>
      </a>
    </div>
  );
}
