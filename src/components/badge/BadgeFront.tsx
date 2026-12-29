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

        <div className="badge-decoration" />

      </div>
    </div>
  );
}
