
import "./Register.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Link } from "react-router-dom";
function Register() {
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    companyName: "",
    industry: "",
    projectType: "",
    budget: "",
    projectDescription: "",
    skills: "",
    experience: "",
    portfolio: "",
    github: "",
    bio: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    if (formData.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setMessage("Enter a valid 10-digit phone number.");
      return;
    }

    setMessage("Registration completed successfully!");
  };

  return (
    <main className="page">
      <section className="register-card">

        <div className="logo">
          SkillSync <span>AI</span>
        </div>

        <h1>Create Your Account</h1>
        <p className="subtitle">
          Connect talent with opportunity.
        </p>

        <h3>Select your role</h3>

        <div className="role-options">
          <button
            type="button"
            className={role === "Client" ? "role active" : "role"}
            onClick={() => {
              setRole("Client");
              setMessage("");
            }}
          >
            <span>🏢</span>
            <strong>Client</strong>
            <small>Hire talented developers</small>
          </button>

          <button
            type="button"
            className={role === "Developer" ? "role active" : "role"}
            onClick={() => {
              setRole("Developer");
              setMessage("");
            }}
          >
            <span>💻</span>
            <strong>Developer</strong>
            <small>Showcase your skills</small>
          </button>
        </div>

        {role && (
          <form onSubmit={handleSubmit}>

            <h2>{role} Registration</h2>

            <label>Username</label>
            <input
              name="username"
              placeholder="Enter username"
              value={formData.username}
              onChange={handleChange}
              required
            />

            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <label>Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />

            <label>Phone Number</label>
            <input
              name="phone"
              type="tel"
              placeholder="10-digit phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />

            {role === "Client" && (
              <>
                <h3>Company Details</h3>

                <label>Company Name</label>
                <input
                  name="companyName"
                  placeholder="Enter company name"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                />

                <label>Industry</label>
                <input
                  name="industry"
                  placeholder="e.g. IT, Healthcare"
                  value={formData.industry}
                  onChange={handleChange}
                  required
                />

                <label>Project Type</label>
                <input
                  name="projectType"
                  placeholder="e.g. Web Development"
                  value={formData.projectType}
                  onChange={handleChange}
                  required
                />

                <label>Project Budget</label>
                <input
                  name="budget"
                  placeholder="Enter your budget"
                  value={formData.budget}
                  onChange={handleChange}
                  required
                />

                <label>Project Description</label>
                <textarea
                  name="projectDescription"
                  placeholder="Describe your project"
                  value={formData.projectDescription}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            {role === "Developer" && (
              <>
                <h3>Developer Details</h3>

                <label>Technical Skills</label>
                <input
                  name="skills"
                  placeholder="React, JavaScript, Python..."
                  value={formData.skills}
                  onChange={handleChange}
                  required
                />

                <label>Experience Level</label>
                <select
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select experience</option>
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Expert</option>
                </select>

                <label>Portfolio URL</label>
                <input
                  name="portfolio"
                  type="url"
                  placeholder="https://yourportfolio.com"
                  value={formData.portfolio}
                  onChange={handleChange}
                />

                <label>GitHub URL</label>
                <input
                  name="github"
                  type="url"
                  placeholder="https://github.com/username"
                  value={formData.github}
                  onChange={handleChange}
                />

                <label>Professional Bio</label>
                <textarea
                  name="bio"
                  placeholder="Tell us about yourself"
                  value={formData.bio}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            <button className="submit-btn" type="submit">
              Create Account
            </button>

            {message && (
              <p className="message">{message}</p>
            )}

          </form>
        )}

        {/* Login link outside registration form */}
        <div className="login-link">
          <p>
            Already registered?{" "}
            <Link to="/login">Login</Link>
          </p>
        </div>

      </section>
    </main>
  );
}

export default Register;
