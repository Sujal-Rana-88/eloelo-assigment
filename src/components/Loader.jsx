const Loader = ({ label = "Loading" }) => (
  <div className="loader" role="status" aria-live="polite" aria-label={label}>
    <span className="loader__spinner" />
    <span className="loader__text">{label}</span>
  </div>
);

export default Loader;
