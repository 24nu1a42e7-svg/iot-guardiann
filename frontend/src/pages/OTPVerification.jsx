import { Link, useNavigate } from "react-router-dom";

function OTPVerification() {
  const navigate = useNavigate();

  return (
    <div className="auth-page">
      <form
        className="auth-card"
        onSubmit={(e) => {
          e.preventDefault();
          navigate("/dashboard");
        }}
      >
        <div className="auth-logo">🔐</div>

        <h1>OTP Verification</h1>

        <p>
          Enter the OTP sent to your email.
        </p>

        <div className="form-group">
          <label>OTP</label>

          <input
            maxLength="6"
            placeholder="Enter 6-digit OTP"
            required
          />
        </div>

        <button className="primary-button full-button">
          Verify OTP
        </button>

        <p style={{ marginTop: 20 }}>
          <Link className="auth-link" to="/login">
            Back to Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default OTPVerification;