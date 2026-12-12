
import "./Register.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setSuccess(false);

    // Validate role.
    if (role !== "Client" && role !== "Developer") {
      setMessage("Please select a valid role.");
      return;
    }

    // Validate passwords.
    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    if (formData.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    // Validate phone.
    if (!/^\d{10}$/.test(formData.phone)) {
      setMessage("Enter a valid 10-digit phone number.");
      return;
    }

    // Prepare common registration information.
    const payload = {
      username: formData.username.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      phone: formData.phone.trim(),
      role: role
    };

    // Add Client-specific information.
    if (role === "Client") {
      payload.companyName = formData.companyName.trim();
      payload.industry = formData.industry.trim();
      payload.projectType = formData.projectType.trim();
      payload.budget = formData.budget.trim();
      payload.projectDescription =
        formData.projectDescription.trim();
    }

    // Add Developer-specific information.
    if (role === "Developer") {
      payload.skills = formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      payload.experienceLevel = formData.experience;
      payload.portfolio = formData.portfolio.trim();
      payload.github = formData.github.trim();
      payload.bio = formData.bio.trim();
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/auth/register",
        payload
      );

      if (response.data.success) {
        setSuccess(true);
        setMessage(
          `${role} registration successful! Please login.`
        );

        // Redirect to login after successful registration.
        setTimeout(() => {
          navigate("/login", { replace: true });
        }, 1500);
      } else {
        setMessage(
          response.data.message || "Registration failed."
        );
      }

    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.msg ||
        "Unable to connect to the server. Please try again.";

      setMessage(errorMessage);

    } finally {
      setLoading(false);
    }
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

        {/* Role Selection */}
        <div className="role-options">

          <button
            type="button"
            className={role === "Client" ? "role active" : "role"}
            disabled={loading || success}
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
            disabled={loading || success}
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

        {/* Registration Form */}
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
              disabled={loading || success}
            />

            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={loading || success}
            />

            <label>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Minimum 8 characters"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
              disabled={loading || success}
            />

            <label>Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              disabled={loading || success}
            />

            <label>Phone Number</label>
            <input
              name="phone"
              type="tel"
              placeholder="10-digit phone number"
              value={formData.phone}
              onChange={handleChange}
              required
              disabled={loading || success}
            />

            {/* Client Details */}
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
                  disabled={loading || success}
                />

                <label>Industry</label>
                <input
                  name="industry"
                  placeholder="e.g. IT, Healthcare"
                  value={formData.industry}
                  onChange={handleChange}
                  required
                  disabled={loading || success}
                />

                <label>Project Type</label>
                <input
                  name="projectType"
                  placeholder="e.g. Web Development"
                  value={formData.projectType}
                  onChange={handleChange}
                  required
                  disabled={loading || success}
                />

                <label>Project Budget</label>
                <input
                  name="budget"
                  placeholder="Enter your budget"
                  value={formData.budget}
                  onChange={handleChange}
                  required
                  disabled={loading || success}
                />

                <label>Project Description</label>
                <textarea
                  name="projectDescription"
                  placeholder="Describe your project"
                  value={formData.projectDescription}
                  onChange={handleChange}
                  required
                  disabled={loading || success}
                />
              </>
            )}

            {/* Developer Details */}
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
                  disabled={loading || success}
                />

                <label>Experience Level</label>
                <select
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  required
                  disabled={loading || success}
                >
                  <option value="">Select experience</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Expert">Expert</option>
                </select>

                <label>Portfolio URL</label>
                <input
                  name="portfolio"
                  type="url"
                  placeholder="https://yourportfolio.com"
                  value={formData.portfolio}
                  onChange={handleChange}
                  disabled={loading || success}
                />

                <label>GitHub URL</label>
                <input
                  name="github"
                  type="url"
                  placeholder="https://github.com/username"
                  value={formData.github}
                  onChange={handleChange}
                  disabled={loading || success}
                />

                <label>Professional Bio</label>
                <textarea
                  name="bio"
                  placeholder="Tell us about yourself"
                  value={formData.bio}
                  onChange={handleChange}
                  required
                  disabled={loading || success}
                />
              </>
            )}

            {/* Submit Button */}
            <button
              className="submit-btn"
              type="submit"
              disabled={loading || success}
            >
              {loading
                ? "Creating Account..."
                : success
                  ? "Account Created"
                  : "Create Account"}
            </button>

            {/* Status Message */}
            {message && (
              <p
                className="message"
                role="status"
                style={{
                  color: success ? "green" : "red"
                }}
              >
                {message}
              </p>
            )}

          </form>
        )}

        {/* Login Link */}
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
