import "./AboutUs.css";
import aboutImg from "../assets/pic-aboutus.jpg";
import Navbar from "./Navbar";

function AboutUs() {
  return (
     <>
   
 <Navbar /> {/* ✅ GLOBAL */}
    <div className="about-page">

      {/* HERO */}
      <section className="about-hero">
        <h1>About Chemito</h1>
        <p>Engineering Intelligent Transportation Solutions</p>
      </section>

      {/* INTRO */}
      <section className="about-section">
        <div className="about-text">
          <h2>Who We Are</h2>
          <p>
            Chemito Technologies is part of the Toshniwal Group, a legacy enterprise
            that began its journey in 1962. What started as the manufacturing of
            electronic and electrochemical instruments has evolved into a globally
            recognized technology-driven organization.
          </p>

          <p>
            Today, Chemito is a professionally managed solution provider specializing
            in Intelligent Transportation Systems (ITS), delivering reliable hardware,
            firmware, and software solutions for public transport infrastructure.
          </p>
        </div>

        <div className="about-image">
          <img src={aboutImg} alt="Chemito Overview" />
        </div>
      </section>

      {/* MISSION */}
      <section className="about-section reverse">
        <div className="about-text">
          <h2>What We Do</h2>
          <p>
            Chemito designs and manufactures advanced passenger information systems
            for road and rail transport, including platform displays, audio announcement
            systems, and real-time information solutions.
          </p>

          <p>
            Our solutions enhance safety, operational efficiency, and passenger
            experience through accurate, real-time data delivery.
          </p>
        </div>

     
      </section>

      {/* GLOBAL */}
      <section className="about-global">
        <h2>Global Presence</h2>
        <p>
          Chemito serves customers across India, Europe, the Middle East, Southeast Asia,
          Africa, and SAARC nations. Our clients include public transport undertakings,
          bus OEMs, system integrators, and smart city project developers.
        </p>
      </section>

    </div>
    </>
  );
}

export default AboutUs;
