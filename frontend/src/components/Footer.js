import React from 'react';

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <p>&copy; {new Date().getFullYear()} Community Food Donation Platform</p>
        <p>Connecting donors with communities in need</p>
      </div>
    </footer>
  );
}

export default Footer;