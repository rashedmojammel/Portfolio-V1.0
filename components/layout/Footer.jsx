import VisitorCounter from './VisitorCounter';

export default function Footer() {
  return (
    <footer className="footer">
      <p>Designed & Built by <strong>Rashedul Alam</strong> · 2025</p>
      <p className="footer-sub">Thanks for visiting my portfolio</p>
      <VisitorCounter />
    </footer>
  );
}
