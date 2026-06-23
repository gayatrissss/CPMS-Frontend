import "./footer.css";
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
} from "react-icons/fa";

function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-content">

        <p className="footer-copy">
          © {new Date().getFullYear()} Chemito Infotech Pvt. Ltd.
        </p>

        <div className="footer-socials">
          <a
            href="https://www.facebook.com/people/Chemito-Infotech-Pvt-Ltd/100068389520280/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            <FaFacebookF />
          </a>

          <a
            href="https://www.instagram.com/chemito_infotech/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <FaInstagram />
          </a>

          <a
            href="https://www.youtube.com/channel/UC_fHn1_3C5WRGCj5gJwUntw"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube"
          >
            <FaYoutube />
          </a>

          <a
            href="https://www.linkedin.com/company/chemito-infotech-pvt-ltd"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <FaLinkedinIn />
          </a>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
